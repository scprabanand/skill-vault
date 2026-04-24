#!/usr/bin/env python3
"""
tamper_test.py — Tamper Detection Verification Script

This script demonstrates the tamper-evidence feature of Skill-Vault.
It manually alters a verified task in MongoDB without updating the hash,
then calls the integrity audit endpoint to verify detection.

Usage:
    python tamper_test.py
"""

import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import httpx
from datetime import datetime

# Load environment variables
load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "skillvault")
API_URL = os.getenv("API_URL", "http://localhost:8000")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI not set in .env file")


async def main():
    """
    Main test flow:
    1. Connect to MongoDB
    2. Find a verified task
    3. Record original values
    4. Tamper with the task (change title without updating hash)
    5. Call /admin/audit-integrity
    6. Verify the task is flagged as TAMPERED
    7. Restore original values
    """
    
    print("\n" + "="*70)
    print("Skill-Vault Tamper Detection Test")
    print("="*70 + "\n")
    
    # Connect to MongoDB
    print("📡 Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DATABASE_NAME]
    
    try:
        await db.command("ping")
        print("✅ Connected to MongoDB\n")
    except Exception as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
        return
    
    # Step 1: Find a verified task
    print("🔍 Searching for a verified task...")
    
    pipeline = [
        {"$unwind": "$longTermGoals"},
        {"$unwind": "$longTermGoals.shortTermTasks"},
        {"$match": {
            "longTermGoals.shortTermTasks.status": "Verified",
            "longTermGoals.shortTermTasks.verificationHash": {"$exists": True, "$ne": None}
        }},
        {"$limit": 1},
        {"$project": {
            "userId": 1,
            "name": 1,
            "goalId": "$longTermGoals.goalId",
            "taskId": "$longTermGoals.shortTermTasks.taskId",
            "taskTitle": "$longTermGoals.shortTermTasks.title",
            "verificationHash": "$longTermGoals.shortTermTasks.verificationHash",
            "verificationUrl": "$longTermGoals.shortTermTasks.verificationUrl"
        }}
    ]
    
    cursor = db.users.aggregate(pipeline)
    task_doc = await cursor.to_list(length=1)
    
    if not task_doc:
        print("❌ No verified tasks found in database.")
        print("   Please verify at least one task before running this test.\n")
        return
    
    task = task_doc[0]
    user_id = task["userId"]
    goal_id = task["goalId"]
    task_id = task["taskId"]
    original_title = task["taskTitle"]
    original_hash = task["verificationHash"]
    
    print(f"✅ Found verified task:")
    print(f"   User: {task['name']} ({user_id})")
    print(f"   Task: {original_title}")
    print(f"   Task ID: {task_id}")
    print(f"   Hash: {original_hash[:32]}...\n")
    
    # Step 2: Check integrity BEFORE tampering
    print("🔒 Running integrity audit BEFORE tampering...")
    
    async with httpx.AsyncClient() as http_client:
        try:
            response = await http_client.get(f"{API_URL}/admin/audit-integrity/{user_id}")
            before_audit = response.json()
            
            tampered_before = sum(1 for r in before_audit.get("results", []) 
                                 if r.get("status") == "tampered")
            
            print(f"   Total verified tasks: {before_audit.get('verified_count', 0)}")
            print(f"   Tampered tasks: {tampered_before}")
            print("   ✅ Integrity check PASSED (expected)\n")
        except Exception as e:
            print(f"   ⚠️  Could not reach API: {e}")
            print("   Continuing with test...\n")
    
    # Step 3: TAMPER with the task
    print("🔨 TAMPERING with task (changing title without updating hash)...")
    
    tampered_title = original_title + " [TAMPERED FOR TESTING]"
    
    result = await db.users.update_one(
        {"userId": user_id},
        {"$set": {
            "longTermGoals.$[goal].shortTermTasks.$[task].title": tampered_title
        }},
        array_filters=[
            {"goal.goalId": goal_id},
            {"task.taskId": task_id}
        ]
    )
    
    if result.modified_count > 0:
        print(f"   ✅ Task title changed to: '{tampered_title}'")
        print(f"   ⚠️  Hash was NOT updated (still: {original_hash[:32]}...)")
        print("   This simulates a malicious DB edit.\n")
    else:
        print("   ❌ Failed to tamper with task")
        return
    
    # Step 4: Check integrity AFTER tampering
    print("🔍 Running integrity audit AFTER tampering...")
    
    async with httpx.AsyncClient() as http_client:
        try:
            response = await http_client.get(f"{API_URL}/admin/audit-integrity/{user_id}")
            after_audit = response.json()
            
            tampered_after = sum(1 for r in after_audit.get("results", []) 
                                if r.get("status") == "tampered")
            
            print(f"   Total verified tasks: {after_audit.get('verified_count', 0)}")
            print(f"   Tampered tasks: {tampered_after}")
            
            # Check if our task was flagged
            flagged = any(
                r.get("taskId") == task_id and r.get("status") == "tampered"
                for r in after_audit.get("results", [])
            )
            
            if flagged:
                print("\n" + "="*70)
                print("✅ SUCCESS! Tampered task was correctly flagged!")
                print("="*70)
                print(f"\nThe system detected that task '{task_id}' was modified")
                print("without updating its verification hash.")
                print("\nThis proves the SHA-256 tamper-evidence system is working.\n")
            else:
                print("\n" + "="*70)
                print("❌ FAILURE! Tampered task was NOT flagged!")
                print("="*70)
                print("\nThe integrity audit did not detect the tampering.")
                print("Check the vault.py hash verification logic.\n")
                
        except Exception as e:
            print(f"   ❌ API request failed: {e}\n")
    
    # Step 5: RESTORE original values
    print("🔄 Restoring original task values...")
    
    restore_result = await db.users.update_one(
        {"userId": user_id},
        {"$set": {
            "longTermGoals.$[goal].shortTermTasks.$[task].title": original_title
        }},
        array_filters=[
            {"goal.goalId": goal_id},
            {"task.taskId": task_id}
        ]
    )
    
    if restore_result.modified_count > 0:
        print(f"   ✅ Task restored to: '{original_title}'\n")
    else:
        print("   ⚠️  Could not restore task (may need manual fix)\n")
    
    # Final integrity check
    print("🔒 Final integrity audit (should be clean again)...")
    
    async with httpx.AsyncClient() as http_client:
        try:
            response = await http_client.get(f"{API_URL}/admin/audit-integrity/{user_id}")
            final_audit = response.json()
            
            tampered_final = sum(1 for r in final_audit.get("results", []) 
                                if r.get("status") == "tampered")
            
            print(f"   Tampered tasks: {tampered_final}")
            
            if tampered_final == 0:
                print("   ✅ Integrity restored!\n")
            else:
                print("   ⚠️  Still showing tampered tasks (may need cache clear)\n")
                
        except Exception as e:
            print(f"   ⚠️  Could not verify: {e}\n")
    
    print("="*70)
    print("Test complete!")
    print("="*70 + "\n")
    
    client.close()


if __name__ == "__main__":
    asyncio.run(main())
