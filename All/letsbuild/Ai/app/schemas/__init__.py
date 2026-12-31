"""Pydantic schemas package."""

from app.schemas.common import ErrorDetail, ErrorResponse, HealthResponse
from app.schemas.interview import (
    AvailabilityResponse,
    CommittedTurn,
    FinishSessionResponse,
    ModeSwitchRequest,
    QuestionOut,
    QuestionPlanItem,
    QuestionPlanResponse,
    StartInterviewRequest,
    StartInterviewResponse,
    SubmitAnswerRequest,
    SubmitAnswerResponse,
    VideoTokenResponse,
)
from app.schemas.report import (
    CriterionBreakdown,
    QuestionEvaluationOut,
    ReportResponse,
)
from app.schemas.resume import (
    CertificationItem,
    EducationItem,
    ExperienceItem,
    ProfileResponse,
    ProjectItem,
    ResumeProfile,
    ResumeUploadResponse,
    SkillItem,
)
from app.schemas.session import (
    CreateSessionRequest,
    CreateSessionResponse,
    SessionDetailResponse,
)

__all__ = [
    "ErrorDetail",
    "ErrorResponse",
    "HealthResponse",
    "CreateSessionRequest",
    "CreateSessionResponse",
    "SessionDetailResponse",
    "SkillItem",
    "ProjectItem",
    "EducationItem",
    "ExperienceItem",
    "CertificationItem",
    "ResumeProfile",
    "ResumeUploadResponse",
    "ProfileResponse",
    "QuestionPlanItem",
    "QuestionPlanResponse",
    "AvailabilityResponse",
    "StartInterviewRequest",
    "StartInterviewResponse",
    "SubmitAnswerRequest",
    "SubmitAnswerResponse",
    "QuestionOut",
    "CommittedTurn",
    "VideoTokenResponse",
    "ModeSwitchRequest",
    "FinishSessionResponse",
    "CriterionBreakdown",
    "QuestionEvaluationOut",
    "ReportResponse",
]
