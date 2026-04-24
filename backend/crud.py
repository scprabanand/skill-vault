# crud.py
# CRUD operations for nested MongoDB documents using Motor

from motor.motor_asyncio import AsyncIOMotorDatabase
from models import User, UserCreate, LongTermGoal, LongTermGoalCreate, ShortTermTask, ShortTermTaskCreate
from datetime import datetime
from typing import Optional
from fastapi import HTTPException
import logging

logger = logging.getLogger(__name__)


# ── User Operations ────────────────────────────────────────────────────────────

async def create_user(db: AsyncIOMotorDatabase, user_data: UserCreate) -> User:
    """
    Initialize a new student user.
    
    Args:
        db: MongoDB database instance
        user_data: UserCreate model with name and email
        
    Returns:
        User: Created user document
        
    Raises:
        HTTPException: If email already exists
    """
    # Check for duplicate email
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=409, detail=f"User with email {user_data.email} already exists")
    
    # Create new user
    user = User(**user_data.model_dump())
    result = await db.users.insert_one(user.model_dump())
    
    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to create user")
    
    logger.info(f"Created user {user.userId} ({user.email})")
    return user


async def get_user_by_id(db: AsyncIOMotorDatabase, user_id: str) -> Optional[User]:
    """Fetch a user by userId."""
    doc = await db.users.find_one({"userId": user_id})
    if not doc:
        return None
    return User(**doc)


async def get_user_by_email(db: AsyncIOMotorDatabase, email: str) -> Optional[User]:
    """Fetch a user by email."""
    doc = await db.users.find_one({"email": email})
    if not doc:
        return None
    return User(**doc)


# ── LongTermGoal Operations ────────────────────────────────────────────────────

async def add_goal_to_user(
    db: AsyncIOMotorDatabase,
    user_id: str,
    goal_data: LongTermGoalCreate
) -> LongTermGoal:
    """
    Add a LongTermGoal to an existing user's nested array.
    
    Args:
        db: MongoDB database instance
        user_id: Target user's userId
        goal_data: LongTermGoalCreate with goal title
        
    Returns:
        LongTermGoal: The newly created goal
        
    Raises:
        HTTPException: If user not found or update fails
    """
    # Verify user exists
    user = await get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail=f"User {user_id} not found")
    
    # Create new goal
    new_goal = LongTermGoal(**goal_data.model_dump())
    
    # Push to MongoDB using $push
    result = await db.users.update_one(
        {"userId": user_id},
        {"$push": {"longTermGoals": new_goal.model_dump()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=500, detail="Failed to add goal to user")
    
    logger.info(f"Added goal {new_goal.goalId} to user {user_id}")
    return new_goal


async def get_goal_by_id(
    db: AsyncIOMotorDatabase,
    user_id: str,
    goal_id: str
) -> Optional[LongTermGoal]:
    """Fetch a specific goal from a user's nested array."""
    user = await get_user_by_id(db, user_id)
    if not user:
        return None
    
    for goal in user.longTermGoals:
        if goal.goalId == goal_id:
            return goal
    return None


# ── ShortTermTask Operations ───────────────────────────────────────────────────

async def add_task_to_goal(
    db: AsyncIOMotorDatabase,
    user_id: str,
    goal_id: str,
    task_data: ShortTermTaskCreate
) -> ShortTermTask:
    """
    Push a ShortTermTask into a specific goal's nested array.
    
    Args:
        db: MongoDB database instance
        user_id: Target user's userId
        goal_id: Target goal's goalId
        task_data: ShortTermTaskCreate with task details
        
    Returns:
        ShortTermTask: The newly created task
        
    Raises:
        HTTPException: If user/goal not found or update fails
    """
    # Verify goal exists within user
    goal = await get_goal_by_id(db, user_id, goal_id)
    if not goal:
        raise HTTPException(
            status_code=404,
            detail=f"Goal {goal_id} not found for user {user_id}"
        )
    
    # Create new task
    new_task = ShortTermTask(**task_data.model_dump())
    
    # Push to nested array using arrayFilters
    result = await db.users.update_one(
        {"userId": user_id},
        {"$push": {"longTermGoals.$[goal].shortTermTasks": new_task.model_dump()}},
        array_filters=[{"goal.goalId": goal_id}]
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=500, detail="Failed to add task to goal")
    
    logger.info(f"Added task {new_task.taskId} to goal {goal_id}")
    return new_task


async def get_task_by_id(
    db: AsyncIOMotorDatabase,
    user_id: str,
    goal_id: str,
    task_id: str
) -> Optional[ShortTermTask]:
    """Fetch a specific task from nested arrays."""
    goal = await get_goal_by_id(db, user_id, goal_id)
    if not goal:
        return None
    
    for task in goal.shortTermTasks:
        if task.taskId == task_id:
            return task
    return None


async def update_task_status(
    db: AsyncIOMotorDatabase,
    user_id: str,
    goal_id: str,
    task_id: str,
    new_status: str
) -> bool:
    """Update task status using arrayFilters for nested update."""
    result = await db.users.update_one(
        {"userId": user_id},
        {"$set": {
            "longTermGoals.$[goal].shortTermTasks.$[task].status": new_status
        }},
        array_filters=[
            {"goal.goalId": goal_id},
            {"task.taskId": task_id}
        ]
    )
    return result.modified_count > 0


async def update_task_verification(
    db: AsyncIOMotorDatabase,
    user_id: str,
    goal_id: str,
    task_id: str,
    verification_url: str,
    verification_hash: Optional[str] = None,
    verified_at: Optional[datetime] = None
) -> bool:
    """
    Update task with verification details (Module C + D).
    """
    update_fields = {
        "longTermGoals.$[goal].shortTermTasks.$[task].verificationUrl": verification_url,
    }
    
    if verification_hash:
        update_fields["longTermGoals.$[goal].shortTermTasks.$[task].verificationHash"] = verification_hash
    
    if verified_at:
        update_fields["longTermGoals.$[goal].shortTermTasks.$[task].verifiedAt"] = verified_at
    
    result = await db.users.update_one(
        {"userId": user_id},
        {"$set": update_fields},
        array_filters=[
            {"goal.goalId": goal_id},
            {"task.taskId": task_id}
        ]
    )
    
    return result.modified_count > 0


async def save_audit_log(
    db: AsyncIOMotorDatabase,
    audit_data: dict
) -> str:
    """
    Save an audit log entry to MongoDB for admin review.
    
    Returns: Inserted audit log ID
    """
    result = await db.audit_logs.insert_one({
        **audit_data,
        "createdAt": datetime.utcnow()
    })
    
    logger.info(f"Saved audit log: {result.inserted_id}")
    return str(result.inserted_id)
