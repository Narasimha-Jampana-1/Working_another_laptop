import enum
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


class SessionState(str, enum.Enum):
    DRAFT = "DRAFT"
    RESUME_UPLOADED = "RESUME_UPLOADED"
    PROFILE_READY = "PROFILE_READY"
    READY = "READY"
    IN_PROGRESS = "IN_PROGRESS"
    EVALUATING = "EVALUATING"
    COMPLETED = "COMPLETED"
    RESUME_FAILED = "RESUME_FAILED"
    INTERRUPTED = "INTERRUPTED"
    EVALUATION_FAILED = "EVALUATION_FAILED"
    CANCELLED = "CANCELLED"


class SessionOwner(Base):
    __tablename__ = "session_owners"
    id = Column(String, primary_key=True)
    secret_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    expires_at = Column(DateTime)
    sessions = relationship("InterviewSession", back_populates="owner")


class InterviewSession(Base):
    __tablename__ = "interview_sessions"
    id = Column(String, primary_key=True)
    owner_id = Column(String, ForeignKey("session_owners.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(80), nullable=False)
    target_role = Column(String(120), nullable=False)
    current_mode = Column(String)
    state = Column(String, default=SessionState.DRAFT)
    current_question_id = Column(String)
    started_at = Column(DateTime)
    finished_at = Column(DateTime)
    expires_at = Column(DateTime)
    config_json = Column(JSON, default=dict)
    owner = relationship("SessionOwner", back_populates="sessions")
    resumes = relationship("Resume", back_populates="session", cascade="all, delete-orphan")
    questions = relationship("Question", back_populates="session", cascade="all, delete-orphan")
    report = relationship("Report", back_populates="session", uselist=False, cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"
    id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False)
    original_filename = Column(String)
    status = Column(String)
    page_count = Column(Integer)
    extracted_profile_json = Column(JSON)
    confirmed_at = Column(DateTime)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    session = relationship("InterviewSession", back_populates="resumes")


class Question(Base):
    __tablename__ = "questions"
    __table_args__ = (UniqueConstraint("session_id", "order_index"),)
    id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False)
    primary_question_id = Column(String)
    order_index = Column(Integer, nullable=False)
    category = Column(String)
    difficulty = Column(String)
    text = Column(Text)
    criteria_json = Column(JSON)
    session = relationship("InterviewSession", back_populates="questions")
    answers = relationship("Answer", back_populates="question", cascade="all, delete-orphan")


class Answer(Base):
    __tablename__ = "answers"
    __table_args__ = (UniqueConstraint("question_id", "client_turn_id"),)
    id = Column(String, primary_key=True)
    question_id = Column(String, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    client_turn_id = Column(String, nullable=False)
    answer_text = Column(Text)
    skipped = Column(Boolean, default=False)
    source_mode = Column(String)
    transcript_confirmed = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    question = relationship("Question", back_populates="answers")


class Report(Base):
    __tablename__ = "reports"
    id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("interview_sessions.id", ondelete="CASCADE"), unique=True, nullable=False)
    overall_score = Column(Float)
    breakdown_json = Column(JSON)
    feedback_json = Column(JSON)
    completion_status = Column(String)
    model_id = Column(String)
    rubric_version = Column(String)
    prompt_version = Column(String)
    generated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    session = relationship("InterviewSession", back_populates="report")
