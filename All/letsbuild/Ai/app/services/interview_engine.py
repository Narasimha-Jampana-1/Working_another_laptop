"""Shared interview engine: profile extraction, question planning, turn state, and follow-ups."""

import logging
import uuid
from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.entities import Answer, InterviewMode, InterviewSession, Question, Resume, SessionState
from app.prompts.templates import (
    FOLLOWUP_SYSTEM_PROMPT,
    QUESTION_PLAN_SYSTEM_PROMPT,
    RESUME_EXTRACTION_SYSTEM_PROMPT,
    build_followup_user_prompt,
    build_question_plan_user_prompt,
    build_resume_extraction_user_prompt,
)
from app.schemas.interview import QuestionOut, QuestionPlanItem, QuestionPlanResponse
from app.schemas.resume import ResumeProfile
from app.services.groq_client import GroqClient, ProviderError
from app.services.resume_parser import ExtractedResume

logger = logging.getLogger(__name__)


class EngineError(Exception):
    """Domain error for invalid state transitions or interview operations."""

    def __init__(self, code: str, message: str, status_code: int = 409):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


class FollowupDecision(BaseModel):
    should_followup: bool = False
    followup_text: str = Field(default="", max_length=500)
    rationale: str = Field(default="", max_length=300)


def _new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


def _merge_profiles(profiles: list[ResumeProfile]) -> ResumeProfile:
    """Merge multiple page-chunk ResumeProfile objects without duplicates."""
    merged = ResumeProfile()
    seen_skills: set[str] = set()
    seen_projects: set[str] = set()
    seen_edu: set[str] = set()
    seen_exp: set[str] = set()
    seen_certs: set[str] = set()

    for p in profiles:
        for s in p.skills:
            key = s.name.strip().lower()
            if key and key not in seen_skills:
                seen_skills.add(key)
                merged.skills.append(s)
        for pr in p.projects:
            key = pr.name.strip().lower()
            if key and key not in seen_projects:
                seen_projects.add(key)
                merged.projects.append(pr)
        for ed in p.education:
            key = f"{ed.qualification.strip().lower()}|{ed.field.strip().lower()}"
            if key not in seen_edu:
                seen_edu.add(key)
                merged.education.append(ed)
        for ex in p.experience:
            key = f"{ex.role.strip().lower()}|{ex.organization.strip().lower()}"
            if key not in seen_exp:
                seen_exp.add(key)
                merged.experience.append(ex)
        for cert in p.certifications:
            key = cert.name.strip().lower()
            if key and key not in seen_certs:
                seen_certs.add(key)
                merged.certifications.append(cert)

    unknowns = []
    if not merged.skills:
        unknowns.append("skills")
    if not merged.projects:
        unknowns.append("projects")
    if not merged.education:
        unknowns.append("education")
    if not merged.experience:
        unknowns.append("experience")
    if not merged.certifications:
        unknowns.append("certifications")
    merged.unknown_fields = unknowns
    return merged


async def extract_resume_profile(
    groq_client: GroqClient,
    extracted: ExtractedResume,
) -> ResumeProfile:
    """Extract structured ResumeProfile via Groq, chunking by pages if needed."""
    max_chunk_chars = 12000
    chunks: list[str] = []
    current_buf = ""

    for page_text in extracted.pages:
        if current_buf and len(current_buf) + len(page_text) + 2 > max_chunk_chars:
            chunks.append(current_buf)
            current_buf = page_text
        else:
            current_buf = f"{current_buf}\n\n{page_text}".strip() if current_buf else page_text
    if current_buf:
        chunks.append(current_buf)

    profiles: list[ResumeProfile] = []
    for chunk in chunks:
        user_prompt = build_resume_extraction_user_prompt(chunk)
        profile, _usage = await groq_client.complete_structured(
            RESUME_EXTRACTION_SYSTEM_PROMPT,
            user_prompt,
            ResumeProfile,
        )
        profiles.append(profile)

    return _merge_profiles(profiles)


def build_fallback_question_plan(target_role: str, profile: ResumeProfile) -> QuestionPlanResponse:
    """Deterministic vetted starter bank when Groq is unavailable."""
    top_skill = profile.skills[0].name if profile.skills else "your primary programming language or tool"
    top_project = profile.projects[0].name if profile.projects else "a recent academic or personal project"

    items = [
        QuestionPlanItem(
            category="introduction",
            difficulty="easy",
            grounded_topic="Role motivation",
            rationale="Establish candidate background and motivation for the target role.",
            text=f"Please introduce yourself briefly and explain what draws you to the {target_role} role.",
            evaluation_criteria=["Clear background summary", "Specific motivation for the role"],
        ),
        QuestionPlanItem(
            category="foundational_knowledge",
            difficulty="medium",
            grounded_topic=f"Core {target_role} concepts",
            rationale="Assess core domain fundamentals.",
            text=f"What are the most important engineering principles or best practices you apply when working as a {target_role}?",
            evaluation_criteria=["Technical accuracy", "Structured explanation"],
        ),
        QuestionPlanItem(
            category="resume_skill_deep_dive",
            difficulty="medium",
            grounded_topic=top_skill,
            rationale="Probe depth in a confirmed resume skill.",
            text=f"Your profile highlights {top_skill}. Can you explain a challenging concept or trade-off you encountered while using it?",
            evaluation_criteria=["Depth of skill knowledge", "Concrete trade-off analysis"],
        ),
        QuestionPlanItem(
            category="project_contribution",
            difficulty="medium",
            grounded_topic=top_project,
            rationale="Verify personal ownership and architecture decisions.",
            text=f"Walk me through {top_project}: what was your specific contribution, and how did you design or test it?",
            evaluation_criteria=["Clear personal contribution", "Design and testing rigor"],
        ),
        QuestionPlanItem(
            category="practical_scenario",
            difficulty="hard",
            grounded_topic="Debugging and reliability",
            rationale="Test practical troubleshooting approach.",
            text=f"Imagine a production issue arises in a {target_role} system where latency spikes suddenly under load. How would you diagnose and resolve it?",
            evaluation_criteria=["Systematic debugging", "Root-cause and mitigation plan"],
        ),
        QuestionPlanItem(
            category="behavioral",
            difficulty="medium",
            grounded_topic="Collaboration and problem-solving",
            rationale="Evaluate teamwork and adaptability.",
            text="Tell me about a time you received critical feedback or hit a major blocker on a deadline. How did you handle it?",
            evaluation_criteria=["Constructive response", "Actionable outcome and reflection"],
        ),
    ]
    return QuestionPlanResponse(questions=items)


async def generate_question_plan(
    groq_client: GroqClient,
    target_role: str,
    profile: ResumeProfile,
) -> tuple[QuestionPlanResponse, bool]:
    """Generate 6-question plan via Groq, falling back to starter bank if unavailable.

    Returns (plan, used_fallback).
    """
    if not groq_client.is_configured:
        return build_fallback_question_plan(target_role, profile), True

    try:
        user_prompt = build_question_plan_user_prompt(target_role, profile.model_dump())
        plan, _usage = await groq_client.complete_structured(
            QUESTION_PLAN_SYSTEM_PROMPT,
            user_prompt,
            QuestionPlanResponse,
        )
        # Ensure distinct texts
        seen_texts: set[str] = set()
        for q in plan.questions:
            norm = q.text.strip().lower()
            if norm in seen_texts:
                raise ValueError("Duplicate question generated")
            seen_texts.add(norm)
        return plan, False
    except (ProviderError, ValueError) as exc:
        logger.warning("question_plan_fallback reason=%s", type(exc).__name__)
        return build_fallback_question_plan(target_role, profile), True


def persist_question_plan(
    db: Session,
    session: InterviewSession,
    plan: QuestionPlanResponse,
) -> list[Question]:
    """Persist the 6 primary questions with spaced order_index (10, 20, ..., 60)."""
    # Clear any prior unstarted questions if re-confirming profile in PROFILE_READY
    for existing in list(session.questions):
        db.delete(existing)
    db.flush()

    created: list[Question] = []
    for idx, item in enumerate(plan.questions, start=1):
        q = Question(
            id=_new_id("q"),
            session_id=session.id,
            primary_question_id=None,
            order_index=idx * 10,
            category=item.category,
            difficulty=item.difficulty,
            text=item.text,
            criteria_json={
                "grounded_topic": item.grounded_topic,
                "rationale": item.rationale,
                "evaluation_criteria": item.evaluation_criteria,
            },
        )
        db.add(q)
        created.append(q)
    db.flush()
    return created


def to_question_out(q: Question) -> QuestionOut:
    return QuestionOut(
        question_id=q.id,
        order_index=q.order_index,
        primary_question_id=q.primary_question_id,
        is_followup=q.primary_question_id is not None,
        category=q.category,
        difficulty=q.difficulty,
        text=q.text,
    )


def get_next_unanswered_question(db: Session, session_id: str) -> Optional[Question]:
    """Return the lowest order_index question without a committed answer."""
    return (
        db.query(Question)
        .outerjoin(Answer, Question.id == Answer.question_id)
        .filter(Question.session_id == session_id, Answer.id.is_(None))
        .order_by(Question.order_index.asc())
        .first()
    )


def start_interview(
    db: Session,
    session: InterviewSession,
    mode: str,
) -> Question:
    """Transition session from READY (or INTERRUPTED) to IN_PROGRESS and return current question."""
    if session.state not in (SessionState.READY.value, SessionState.INTERRUPTED.value, SessionState.IN_PROGRESS.value):
        raise EngineError(
            "INVALID_STATE",
            f"Cannot start interview when session is in state {session.state}.",
            status_code=409,
        )

    next_q = get_next_unanswered_question(db, session.id)
    if next_q is None:
        raise EngineError("NO_QUESTIONS_REMAINING", "All questions have already been answered.", status_code=409)

    if session.started_at is None:
        session.started_at = datetime.now(timezone.utc)
    session.current_mode = mode
    session.state = SessionState.IN_PROGRESS.value
    session.current_question_id = next_q.id
    db.commit()
    db.refresh(session)
    return next_q


async def maybe_generate_followup(
    groq_client: GroqClient,
    db: Session,
    session: InterviewSession,
    primary_question: Question,
    answer_text: str,
    skipped: bool,
) -> Optional[Question]:
    """Conditionally generate and persist at most one follow-up for a primary question, up to MAX_FOLLOWUPS."""
    settings = get_settings()
    if skipped or len(answer_text.strip()) < 15:
        return None
    if primary_question.primary_question_id is not None:
        return None
    if not groq_client.is_configured:
        return None

    followups_count = (
        db.query(Question)
        .filter(Question.session_id == session.id, Question.primary_question_id.isnot(None))
        .count()
    )
    if followups_count >= settings.MAX_FOLLOWUPS:
        return None

    # Check if this primary question already has a follow-up
    existing_fu = (
        db.query(Question)
        .filter(Question.primary_question_id == primary_question.id)
        .first()
    )
    if existing_fu is not None:
        return None

    latest_resume = (
        db.query(Resume)
        .filter(Resume.session_id == session.id)
        .order_by(Resume.created_at.desc())
        .first()
    )
    profile_json = latest_resume.extracted_profile_json if latest_resume and latest_resume.extracted_profile_json else {}

    try:
        user_prompt = build_followup_user_prompt(
            session.target_role,
            primary_question.text,
            answer_text,
            profile_json,
        )
        decision, _usage = await groq_client.complete_structured(
            FOLLOWUP_SYSTEM_PROMPT,
            user_prompt,
            FollowupDecision,
        )
        if decision.should_followup and decision.followup_text.strip():
            fu = Question(
                id=_new_id("q"),
                session_id=session.id,
                primary_question_id=primary_question.id,
                order_index=primary_question.order_index + 1,
                category=f"{primary_question.category}_followup",
                difficulty=primary_question.difficulty,
                text=decision.followup_text.strip(),
                criteria_json={"rationale": decision.rationale, "is_followup": True},
            )
            db.add(fu)
            db.flush()
            return fu
    except ProviderError as exc:
        logger.warning("followup_skipped_provider_err=%s", exc.code)
    return None


async def submit_answer(
    db: Session,
    session: InterviewSession,
    question_id: str,
    client_turn_id: str,
    answer_text: str,
    skipped: bool,
    source_mode: Optional[str],
    transcript_confirmed: bool,
    groq_client: GroqClient,
) -> tuple[bool, Optional[Question]]:
    """Idempotently commit an answer or skip and return (is_duplicate, next_question)."""
    if session.state != SessionState.IN_PROGRESS.value:
        raise EngineError(
            "INVALID_STATE",
            f"Answers cannot be submitted while session is in state {session.state}.",
            status_code=409,
        )

    # Idempotency check by client_turn_id
    existing_by_turn = (
        db.query(Answer)
        .join(Question, Answer.question_id == Question.id)
        .filter(Question.session_id == session.id, Answer.client_turn_id == client_turn_id)
        .first()
    )
    if existing_by_turn is not None:
        next_q = get_next_unanswered_question(db, session.id)
        return True, next_q

    question = (
        db.query(Question)
        .filter(Question.id == question_id, Question.session_id == session.id)
        .first()
    )
    if question is None:
        raise EngineError("QUESTION_NOT_FOUND", "Question not found for this session.", status_code=404)

    if session.current_question_id and session.current_question_id != question.id:
        raise EngineError(
            "OUT_OF_ORDER_QUESTION",
            "Submitted question does not match the active question.",
            status_code=409,
        )

    existing_for_q = db.query(Answer).filter(Answer.question_id == question.id).first()
    if existing_for_q is not None:
        raise EngineError("ALREADY_ANSWERED", "This question has already been answered.", status_code=409)

    if not skipped and not answer_text.strip():
        raise EngineError("EMPTY_ANSWER", "Please provide an answer or choose Skip.", status_code=422)

    effective_mode = source_mode or session.current_mode or InterviewMode.TEXT.value
    ans = Answer(
        id=_new_id("ans"),
        question_id=question.id,
        client_turn_id=client_turn_id,
        answer_text="" if skipped else answer_text.strip(),
        skipped=skipped,
        source_mode=effective_mode,
        transcript_confirmed=transcript_confirmed,
    )
    db.add(ans)
    db.flush()

    # Adaptive follow-up check (only for primary questions)
    if question.primary_question_id is None:
        await maybe_generate_followup(
            groq_client=groq_client,
            db=db,
            session=session,
            primary_question=question,
            answer_text=ans.answer_text,
            skipped=skipped,
        )

    next_q = get_next_unanswered_question(db, session.id)
    session.current_question_id = next_q.id if next_q else None
    db.commit()
    db.refresh(session)
    return False, next_q


def switch_to_text_mode(db: Session, session: InterviewSession) -> Optional[Question]:
    """Switch active session from video to text, preserving committed turns and current question."""
    if session.state in (
        SessionState.COMPLETED.value,
        SessionState.EVALUATING.value,
        SessionState.CANCELLED.value,
    ):
        raise EngineError(
            "INVALID_STATE",
            f"Cannot switch mode when session is in state {session.state}.",
            status_code=409,
        )

    session.current_mode = InterviewMode.TEXT.value
    if session.state == SessionState.INTERRUPTED.value:
        session.state = SessionState.IN_PROGRESS.value
    next_q = get_next_unanswered_question(db, session.id)
    session.current_question_id = next_q.id if next_q else None
    db.commit()
    db.refresh(session)
    return next_q
