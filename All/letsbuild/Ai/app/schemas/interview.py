"""Interview flow, questions, answers, and video schemas."""

from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator


class QuestionPlanItem(BaseModel):
    category: str = Field(..., min_length=1, max_length=64)
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    grounded_topic: str = Field(default="", max_length=160)
    rationale: str = Field(default="", max_length=300)
    text: str = Field(..., min_length=10, max_length=600)
    evaluation_criteria: List[str] = Field(default_factory=list)


class QuestionPlanResponse(BaseModel):
    questions: List[QuestionPlanItem] = Field(..., min_length=6, max_length=6)


class QuestionOut(BaseModel):
    question_id: str
    order_index: int
    primary_question_id: Optional[str] = None
    is_followup: bool = False
    category: str
    difficulty: str
    text: str


class CommittedTurn(BaseModel):
    question_id: str
    order_index: int
    is_followup: bool
    category: str
    question_text: str
    answer_text: str
    skipped: bool
    source_mode: str
    created_at: datetime


class AvailabilityResponse(BaseModel):
    session_id: str
    text_available: bool
    video_available: bool
    video_reason: Optional[str] = None
    max_video_seconds: int


class StartInterviewRequest(BaseModel):
    mode: Literal["text", "video"] = "text"


class StartInterviewResponse(BaseModel):
    session_id: str
    state: str
    mode: str
    current_question: QuestionOut
    total_primary_questions: int


class SubmitAnswerRequest(BaseModel):
    question_id: str = Field(..., min_length=1, max_length=64)
    client_turn_id: str = Field(..., min_length=1, max_length=64)
    answer: str = Field(default="", max_length=4000)
    skipped: bool = False
    source_mode: Optional[Literal["text", "video"]] = None
    transcript_confirmed: bool = True

    @field_validator("answer")
    @classmethod
    def strip_answer(cls, v: str) -> str:
        return v.strip()


class SubmitAnswerResponse(BaseModel):
    session_id: str
    state: str
    committed_question_id: str
    duplicate: bool = False
    next_question: Optional[QuestionOut] = None
    interview_completed: bool = False
    answered_primary_questions: int
    total_primary_questions: int
    followups_used: int


class VideoTokenResponse(BaseModel):
    session_id: str
    room_id: str
    livekit_url: str
    token: str
    max_video_seconds: int
    mock_mode: bool = False


class ModeSwitchRequest(BaseModel):
    target_mode: Literal["text"] = "text"


class FinishSessionResponse(BaseModel):
    session_id: str
    state: str
    completion_status: str
    report_ready: bool
