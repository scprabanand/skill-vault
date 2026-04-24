# models.py
# Pydantic v2 models for Skill-Vault Orchestrator
# Mirrors the MongoDB nested document structure exactly.

from __future__ import annotations
from pydantic import BaseModel, Field, EmailStr, field_validator
from datetime import datetime
from typing import List, Optional
from enum import Enum
import uuid


# ── Enums ─────────────────────────────────────────────────────────────────────

class TaskStatus(str, Enum):
    pending     = "Pending"
    in_progress = "In Progress"
    auditing    = "Auditing"
    verified    = "Verified"


# ── ShortTermTask ──────────────────────────────────────────────────────────────

class ShortTermTaskCreate(BaseModel):
    """Input model for creating a new task."""
    title:       str = Field(..., min_length=3, max_length=120)
    description: str = Field(..., min_length=10, max_length=500)
    deadline:    datetime
    status:      TaskStatus = TaskStatus.pending

    @field_validator("deadline")
    @classmethod
    def deadline_must_be_future(cls, v: datetime) -> datetime:
        if v <= datetime.utcnow():
            raise ValueError("deadline must be in the future")
        return v


class ShortTermTask(ShortTermTaskCreate):
    """Full task document stored in MongoDB."""
    taskId:           str = Field(default_factory=lambda: f"TASK-{uuid.uuid4().hex[:8].upper()}")
    verificationUrl:  Optional[str]      = None
    verificationHash: Optional[str]      = None
    verifiedAt:       Optional[datetime] = None
    createdAt:        datetime           = Field(default_factory=datetime.utcnow)

    class Config:
        use_enum_values = True


# ── LongTermGoal ───────────────────────────────────────────────────────────────

class LongTermGoalCreate(BaseModel):
    """Input model for creating a new career goal."""
    title: str = Field(..., min_length=10, max_length=300,
                       description="Long-term career aspiration, e.g. 'Become a Blockchain Security Researcher'")


class LongTermGoal(LongTermGoalCreate):
    """Full goal document, nested inside User."""
    goalId:         str = Field(default_factory=lambda: f"GOAL-{uuid.uuid4().hex[:8].upper()}")
    shortTermTasks: List[ShortTermTask] = Field(default_factory=list)
    createdAt:      datetime            = Field(default_factory=datetime.utcnow)


# ── User ───────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    """Input model for student registration."""
    name:  str      = Field(..., min_length=2, max_length=100)
    email: EmailStr

class User(UserCreate):
    """Full user document stored as a MongoDB root document."""
    userId:        str = Field(default_factory=lambda: f"USR-{uuid.uuid4().hex[:8].upper()}")
    longTermGoals: List[LongTermGoal] = Field(default_factory=list)
    createdAt:     datetime           = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True


# ── Response models ────────────────────────────────────────────────────────────

class UserResponse(BaseModel):
    userId:        str
    name:          str
    email:         str
    longTermGoals: List[LongTermGoal]
    createdAt:     datetime

    class Config:
        from_attributes = True
