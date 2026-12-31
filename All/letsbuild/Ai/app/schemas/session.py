"""Session creation and detail schemas."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator

from app.schemas.interview import CommittedTurn, QuestionOut


class CreateSessionRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    target_role: str = Field(..., min_length=2, max_length=120)

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        cleaned = " ".join(v.strip().split())
        if not cleaned or len(cleaned) > 80:
            raise ValueError("Name must be between 1 and 80 characters.")
        return cleaned

    @field_validator("target_role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        cleaned = " ".join(v.strip().split())
        if len(cleaned) < 2 or len(cleaned) > 120:
            raise ValueError("Target role must be between 2 and 120 characters.")
        return cleaned


class CreateSessionResponse(BaseModel):
    session_id: str
    state: str


class SessionDetailResponse(BaseModel):
    session_id: str
    name: str
    target_role: str
    state: str
    current_mode: Optional[str] = None
    current_question: Optional[QuestionOut] = None
    total_primary_questions: int = 0
    answered_primary_questions: int = 0
    followups_used: int = 0
    max_followups: int = 2
    committed_turns: List[CommittedTurn] = Field(default_factory=list)
    started_at: Optional[datetime] = None
    finished_at: Optional[datetime] = None
    has_profile: bool = False
