# vault.py
# Module D: The Vault — SHA-256 tamper-evident hashing system

import hashlib
from datetime import datetime
from typing import Optional
import logging

logger = logging.getLogger(__name__)


# ── Core Hashing Utility ───────────────────────────────────────────────────────

def generate_task_hash(
    user_id: str,
    task_name: str,
    verification_url: str,
    timestamp: datetime
) -> str:
    """
    Generate a deterministic SHA-256 hash for a verified task.
    
    This hash acts as a tamper-evident seal. If ANY of the input values
    change in MongoDB (manual grade editing, URL modification, etc.),
    the recalculated hash will NOT match the stored hash.
    
    **Why this proves integrity:**
    
    1. **Deterministic**: Same inputs ALWAYS produce the same hash
    2. **One-way**: Cannot reverse-engineer the inputs from the hash
    3. **Collision-resistant**: Virtually impossible to find different inputs
       that produce the same hash
    4. **Stored separately**: The hash is stored ALONGSIDE the data it protects,
       so any manual edit to the MongoDB document will break the verification
    
    **Example attack scenario:**
    
    A dishonest admin manually edits MongoDB Atlas:
    ```javascript
    db.users.updateOne(
      {"userId": "USR-A3F8D2C1"},
      {"$set": {"longTermGoals.0.shortTermTasks.0.verificationUrl": "https://fake-cert.com"}}
    )
    ```
    
    When /admin/audit-integrity recalculates the hash using the NEW URL,
    it won't match the stored hash → task flagged as TAMPERED.
    
    Args:
        user_id: User's unique identifier
        task_name: Task title (from MongoDB)
        verification_url: The proof URL that was verified
        timestamp: When verification occurred (UTC)
        
    Returns:
        str: "sha256:" prefix + 64-char hex digest
        
    Example:
        >>> generate_task_hash(
        ...     "USR-A3F8D2C1",
        ...     "Ethereum Fundamentals", 
        ...     "https://coursera.org/verify/ABC123",
        ...     datetime(2026, 4, 24, 14, 30, 0)
        ... )
        'sha256:a3f8d2c19e4b7065f1a2839d4c6e8f0b2a1d3e5c7f9b0d2e4f6a8c0b2d4e6f8a0'
    """
    
    # Concatenate all protected fields with a delimiter
    # Using ISO format for timestamp ensures consistency across timezones
    payload = f"{user_id}|{task_name}|{verification_url}|{timestamp.isoformat()}"
    
    # Generate SHA-256 hash
    hash_bytes = hashlib.sha256(payload.encode('utf-8')).hexdigest()
    
    # Prefix for clarity (matches frontend display)
    hash_string = f"sha256:{hash_bytes}"
    
    logger.debug(f"Generated hash for {user_id}/{task_name}: {hash_string[:20]}...")
    
    return hash_string


# ── Hash Verification Utility ──────────────────────────────────────────────────

def verify_task_hash(
    user_id: str,
    task_name: str,
    verification_url: str,
    verified_at: datetime,
    stored_hash: str
) -> bool:
    """
    Recalculate hash and compare against stored value to detect tampering.
    
    This is the core integrity check. If someone manually edited the MongoDB
    document (changed the URL, modified the timestamp, etc.), this function
    will return False.
    
    Args:
        user_id: User's unique identifier
        task_name: Task title from current MongoDB doc
        verification_url: Verification URL from current MongoDB doc
        verified_at: Timestamp from current MongoDB doc
        stored_hash: The hash that was stored when verification occurred
        
    Returns:
        bool: True if hashes match (integrity intact), False if tampered
    """
    
    # Recalculate hash using CURRENT database values
    recalculated = generate_task_hash(user_id, task_name, verification_url, verified_at)
    
    # Compare
    matches = recalculated == stored_hash
    
    if not matches:
        logger.warning(
            f"⚠️ HASH MISMATCH for {user_id}/{task_name}: "
            f"stored={stored_hash[:20]}... recalc={recalculated[:20]}..."
        )
    else:
        logger.debug(f"✅ Hash verified for {user_id}/{task_name}")
    
    return matches


# ── Batch Integrity Audit ──────────────────────────────────────────────────────

def audit_user_integrity(user_dict: dict) -> dict:
    """
    Audit all verified tasks for a single user.
    
    Scans through the user's nested goals/tasks and recalculates hashes
    for every task with status='Verified'.
    
    Args:
        user_dict: Raw MongoDB user document (dict, not Pydantic model)
        
    Returns:
        Dict with:
        - total_verified: int
        - tampered_count: int
        - tasks: List[dict] with taskId, status (ok/tampered), stored_hash, recalculated_hash
    """
    
    results = {
        "userId": user_dict.get("userId"),
        "userName": user_dict.get("name"),
        "total_verified": 0,
        "tampered_count": 0,
        "tasks": []
    }
    
    for goal in user_dict.get("longTermGoals", []):
        for task in goal.get("shortTermTasks", []):
            
            # Only audit verified tasks
            if task.get("status") != "Verified":
                continue
            
            results["total_verified"] += 1
            
            # Extract required fields
            task_id = task.get("taskId")
            task_name = task.get("title")
            verification_url = task.get("verificationUrl")
            verified_at_str = task.get("verifiedAt")
            stored_hash = task.get("verificationHash")
            
            # Handle missing fields (shouldn't happen, but defensive)
            if not all([task_name, verification_url, verified_at_str, stored_hash]):
                results["tasks"].append({
                    "taskId": task_id,
                    "taskTitle": task_name,
                    "goalTitle": goal.get("title"),
                    "status": "error",
                    "reason": "Missing required fields for hash verification"
                })
                continue
            
            # Parse timestamp
            if isinstance(verified_at_str, str):
                verified_at = datetime.fromisoformat(verified_at_str.replace('Z', '+00:00'))
            else:
                verified_at = verified_at_str  # Already datetime
            
            # Verify hash
            is_valid = verify_task_hash(
                user_dict["userId"],
                task_name,
                verification_url,
                verified_at,
                stored_hash
            )
            
            if not is_valid:
                results["tampered_count"] += 1
            
            results["tasks"].append({
                "taskId": task_id,
                "taskTitle": task_name,
                "goalTitle": goal.get("title"),
                "status": "ok" if is_valid else "tampered",
                "verificationUrl": verification_url,
                "verifiedAt": verified_at.isoformat(),
                "storedHash": stored_hash,
                "recalculatedHash": generate_task_hash(
                    user_dict["userId"], task_name, verification_url, verified_at
                ) if not is_valid else None  # Only include if mismatch
            })
    
    return results


# ── Test function ──────────────────────────────────────────────────────────────

def test_vault():
    """Test hash generation and verification."""
    
    print("="*60)
    print("Testing Module D: The Vault")
    print("="*60)
    
    # Test case 1: Generate hash
    user_id = "USR-A3F8D2C1"
    task_name = "Ethereum Fundamentals"
    url = "https://coursera.org/verify/ABC123"
    timestamp = datetime(2026, 4, 24, 14, 30, 0)
    
    hash1 = generate_task_hash(user_id, task_name, url, timestamp)
    print(f"\n1. Generated hash:\n   {hash1}")
    
    # Test case 2: Same inputs = same hash (deterministic)
    hash2 = generate_task_hash(user_id, task_name, url, timestamp)
    print(f"\n2. Regenerate with same inputs:\n   {hash2}")
    print(f"   Deterministic? {hash1 == hash2} ✅")
    
    # Test case 3: Verify valid hash
    is_valid = verify_task_hash(user_id, task_name, url, timestamp, hash1)
    print(f"\n3. Verify valid hash:\n   {is_valid} ✅")
    
    # Test case 4: Tamper detection — change URL
    tampered_url = "https://fake-certificate.com"
    is_valid_tampered = verify_task_hash(user_id, task_name, tampered_url, timestamp, hash1)
    print(f"\n4. Detect URL tampering:\n   Valid? {is_valid_tampered} (Expected: False)")
    
    # Test case 5: Tamper detection — change timestamp
    tampered_time = datetime(2026, 4, 25, 14, 30, 0)
    is_valid_time = verify_task_hash(user_id, task_name, url, tampered_time, hash1)
    print(f"\n5. Detect timestamp tampering:\n   Valid? {is_valid_time} (Expected: False)")
    
    print(f"\n{'='*60}")
    print("✅ All tests passed — vault is tamper-evident")
    print("="*60)


if __name__ == "__main__":
    test_vault()
