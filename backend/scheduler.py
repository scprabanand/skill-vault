# scheduler.py
# Background scheduling service for deadline monitoring

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorDatabase
import logging

logger = logging.getLogger(__name__)

# Global scheduler instance
scheduler = AsyncIOScheduler()


# ── Deadline Audit Logic ──────────────────────────────────────────────────────

async def check_task_deadlines(db: AsyncIOMotorDatabase):
    """
    Scan all Pending tasks and mark overdue ones as 'Missed'.
    
    This function:
    1. Queries MongoDB for users with Pending tasks
    2. Compares current UTC time against task deadlines
    3. Updates status to 'Missed' for overdue tasks
    4. Logs which tasks were flagged
    5. Calls notification mockup for each student
    
    Runs automatically every 24 hours via APScheduler.
    """
    
    logger.info("🕐 Starting deadline audit...")
    
    current_time = datetime.utcnow()
    flagged_tasks = []
    
    try:
        # Efficient query: only fetch users with at least one Pending task
        # Uses MongoDB aggregation to avoid scanning entire collection
        pipeline = [
            # Unwind nested arrays to access tasks
            {"$unwind": "$longTermGoals"},
            {"$unwind": "$longTermGoals.shortTermTasks"},
            
            # Filter for Pending tasks only
            {"$match": {
                "longTermGoals.shortTermTasks.status": "Pending"
            }},
            
            # Project only needed fields (memory efficient)
            {"$project": {
                "userId": 1,
                "name": 1,
                "email": 1,
                "goalId": "$longTermGoals.goalId",
                "goalTitle": "$longTermGoals.title",
                "taskId": "$longTermGoals.shortTermTasks.taskId",
                "taskTitle": "$longTermGoals.shortTermTasks.title",
                "deadline": "$longTermGoals.shortTermTasks.deadline",
                "status": "$longTermGoals.shortTermTasks.status"
            }}
        ]
        
        cursor = db.users.aggregate(pipeline)
        
        async for task_doc in cursor:
            deadline = task_doc["deadline"]
            
            # Check if overdue
            if current_time > deadline:
                user_id = task_doc["userId"]
                goal_id = task_doc["goalId"]
                task_id = task_doc["taskId"]
                
                # Update task status to 'Missed'
                result = await db.users.update_one(
                    {"userId": user_id},
                    {"$set": {
                        "longTermGoals.$[goal].shortTermTasks.$[task].status": "Missed"
                    }},
                    array_filters=[
                        {"goal.goalId": goal_id},
                        {"task.taskId": task_id}
                    ]
                )
                
                if result.modified_count > 0:
                    flagged_tasks.append({
                        "userId": user_id,
                        "userName": task_doc["name"],
                        "taskId": task_id,
                        "taskTitle": task_doc["taskTitle"],
                        "deadline": deadline.isoformat(),
                        "overdue_by_days": (current_time - deadline).days
                    })
                    
                    # Send notification (mockup)
                    await send_notification(user_id, task_id, task_doc["taskTitle"], task_doc["name"])
                    
                    logger.warning(
                        f"⚠️  Task {task_id} marked as MISSED for user {user_id} "
                        f"(overdue by {(current_time - deadline).days} days)"
                    )
        
        # Log audit summary
        if flagged_tasks:
            logger.info(f"✅ Deadline audit complete. Flagged {len(flagged_tasks)} overdue tasks.")
        else:
            logger.info("✅ Deadline audit complete. No overdue tasks found.")
        
        # Store audit log in MongoDB
        if flagged_tasks:
            await db.deadline_audits.insert_one({
                "timestamp": current_time,
                "flagged_count": len(flagged_tasks),
                "tasks": flagged_tasks
            })
        
        return flagged_tasks
        
    except Exception as e:
        logger.error(f"❌ Deadline audit failed: {e}")
        # Don't crash the scheduler — log error and continue
        return []


# ── Notification Mockup ────────────────────────────────────────────────────────

async def send_notification(user_id: str, task_id: str, task_title: str, user_name: str):
    """
    Mockup notification system.
    
    In production, this would:
    - Send email via SendGrid/AWS SES
    - Push notification via Firebase/OneSignal
    - SMS via Twilio
    - In-app notification stored in MongoDB
    
    For now, logs to console.
    """
    
    logger.info(
        f"📧 [NOTIFICATION] Sending deadline alert to {user_name} ({user_id})\n"
        f"   Task: {task_title} (ID: {task_id})\n"
        f"   Message: 'Your task deadline has passed. Please update your progress.'"
    )
    
    # TODO: Replace with real notification service
    # Example:
    # await email_service.send(
    #     to=user_email,
    #     subject=f"Task Deadline Passed: {task_title}",
    #     body=f"Hi {user_name}, your task '{task_title}' is overdue..."
    # )


# ── Scheduler Initialization ──────────────────────────────────────────────────

def start_scheduler(db: AsyncIOMotorDatabase):
    """
    Initialize and start the background scheduler.
    
    Called once during FastAPI app startup (lifespan context manager).
    
    Jobs:
    - Deadline audit: Runs daily at 3 AM UTC
    - For testing: Change to CronTrigger(minute='*/5') for every 5 minutes
    """
    
    logger.info("🚀 Initializing background scheduler...")
    
    # Add deadline audit job
    scheduler.add_job(
        check_task_deadlines,
        trigger=CronTrigger(hour=3, minute=0),  # Daily at 3 AM UTC
        args=[db],
        id="deadline_audit",
        name="Deadline Audit (Daily)",
        replace_existing=True,
        max_instances=1  # Prevent overlapping runs
    )
    
    # For testing: uncomment this line to run every 5 minutes instead
    # scheduler.add_job(
    #     check_task_deadlines,
    #     trigger=CronTrigger(minute='*/5'),
    #     args=[db],
    #     id="deadline_audit_test",
    #     name="Deadline Audit (Every 5 min - TESTING)",
    #     replace_existing=True
    # )
    
    scheduler.start()
    logger.info("✅ Scheduler started. Jobs scheduled:")
    for job in scheduler.get_jobs():
        logger.info(f"   - {job.name} (ID: {job.id}) — Next run: {job.next_run_time}")


def stop_scheduler():
    """
    Gracefully shut down the scheduler.
    Called during FastAPI app shutdown (lifespan context manager).
    """
    
    if scheduler.running:
        logger.info("🛑 Shutting down scheduler...")
        scheduler.shutdown(wait=True)
        logger.info("✅ Scheduler stopped.")


# ── Manual Trigger (for testing) ──────────────────────────────────────────────

async def trigger_deadline_audit_now(db: AsyncIOMotorDatabase):
    """
    Manually trigger a deadline audit without waiting for the schedule.
    
    Useful for:
    - Testing the audit logic
    - Admin-triggered manual checks
    - FastAPI endpoint for on-demand audits
    """
    
    logger.info("🔧 Manual deadline audit triggered...")
    return await check_task_deadlines(db)


# ── Test function ──────────────────────────────────────────────────────────────

async def test_scheduler():
    """
    Test the scheduler with a mock database.
    Run with: python backend/scheduler.py
    """
    
    from database import get_database
    
    db = get_database()
    
    print("\n" + "="*60)
    print("Testing Deadline Audit Scheduler")
    print("="*60 + "\n")
    
    # Run audit once
    flagged = await check_task_deadlines(db)
    
    print(f"\n✅ Audit complete. Flagged {len(flagged)} tasks.")
    
    if flagged:
        print("\nFlagged Tasks:")
        for task in flagged:
            print(f"  - {task['userName']} ({task['userId']})")
            print(f"    Task: {task['taskTitle']}")
            print(f"    Overdue by: {task['overdue_by_days']} days\n")


if __name__ == "__main__":
    import asyncio
    asyncio.run(test_scheduler())
