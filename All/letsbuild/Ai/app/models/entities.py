"""SQLAlchemy 2.x ORM models matching PRD Section 13."""

from datetime import datetime, timezone
from enum import Enum
from typing import Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class SessionState(str, Enum):
    DRAFT = "DRAFT"
    RESUME_UPLOADED = "RESUME_UPLOADED"
    RESUME_FAILED = "RESUME_FAILED"
    PROFILE_READY = "PROFILE_READY"
    READY = "READY"
    IN_PROGRESS = "IN_PROGRESS"
    INTERRUPTED = "INTERRUPTED"
    EVALUATING = "EVALUATING"
    EVALUATION_FAILED = "EVALUATION_FAILED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class InterviewMode(str, Enum):
    TEXT = "text"
    VIDEO = "video"


class SessionOwner(Base):
    __tablename__ = "session_owners"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    hashed_session_secret: Mapped[str] = mapped_column(String(128), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    sessions: Mapped[list["InterviewSession"]] = relationship(
        back_populates="owner",
        cascade="all, delete-orphan",
    )


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("session_owners.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    target_role: Mapped[str] = mapped_column(String(120), nullable=False)
    current_mode: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    state: Mapped[str] = mapped_column(String(32), default=SessionState.DRAFT.value, nullable=False)
    current_question_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    finished_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    profile_snapshot_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    config_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    owner: Mapped["SessionOwner"] = relationship(back_populates="sessions")
    resumes: Mapped[list["Resume"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
        order_by="Resume.created_at.desc()",
    )
    questions: Mapped[list["Question"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
        order_by="Question.order_index.asc()",
    )
    report: Mapped[Optional["Report"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
        uselist=False,
    )
    video_sessions: Mapped[list["VideoSession"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
    )
    evaluation_jobs: Mapped[list["EvaluationJob"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
    )


class Resume(Base):
    __tablename__ = "resumes"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    original_filename_sanitized: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    page_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    extracted_profile_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    confirmed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    session: Mapped["InterviewSession"] = relationship(back_populates="resumes")


class Question(Base):
    __tablename__ = "questions"
    __table_args__ = (
        UniqueConstraint("session_id", "order_index", name="uq_question_session_order"),
    )

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    primary_question_id: Mapped[Optional[str]] = mapped_column(
        String(64), ForeignKey("questions.id", ondelete="CASCADE"), nullable=True
    )
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(32), nullable=False, default="medium")
    text: Mapped[str] = mapped_column(Text, nullable=False)
    criteria_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    session: Mapped["InterviewSession"] = relationship(back_populates="questions")
    answer: Mapped[Optional["Answer"]] = relationship(
        back_populates="question",
        cascade="all, delete-orphan",
        uselist=False,
    )


class Answer(Base):
    __tablename__ = "answers"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    question_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("questions.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    client_turn_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    answer_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    skipped: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    source_mode: Mapped[str] = mapped_column(String(16), nullable=False, default="text")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    transcript_confirmed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    question: Mapped["Question"] = relationship(back_populates="answer")


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    overall_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    breakdown_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    feedback_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    completion_status: Mapped[str] = mapped_column(String(32), nullable=False)
    model_id: Mapped[str] = mapped_column(String(128), nullable=False)
    rubric_version: Mapped[str] = mapped_column(String(16), nullable=False, default="v1")
    prompt_version: Mapped[str] = mapped_column(String(16), nullable=False, default="v1")
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    session: Mapped["InterviewSession"] = relationship(back_populates="report")


class VideoSession(Base):
    __tablename__ = "video_sessions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    room_id: Mapped[str] = mapped_column(String(128), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="ACTIVE")
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    duration_seconds: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    session: Mapped["InterviewSession"] = relationship(back_populates="video_sessions")


class EvaluationJob(Base):
    __tablename__ = "evaluation_jobs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    session_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    state: Mapped[str] = mapped_column(String(32), nullable=False, default="PENDING")
    attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_error_code: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    session: Mapped["InterviewSession"] = relationship(back_populates="evaluation_jobs")
