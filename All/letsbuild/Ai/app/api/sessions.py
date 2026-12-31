"""Health, session creation, retrieval, and deletion endpoints."""

import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import OWNER_COOKIE_NAME, get_authorized_session, get_or_create_owner
from app.config import get_settings
from app.database import get_db
from app.models.entities import InterviewSession, Question, Resume, SessionState
from app.schemas.common import HealthResponse
from app.schemas.interview import CommittedTurn
from app.schemas.session import CreateSessionRequest, CreateSessionResponse, SessionDetailResponse
from app.services.interview_engine import get_next_unanswered_question, to_question_out
from app.services.video_service import close_active_video_sessions

router = APIRouter(prefix="/api/v1", tags=["sessions"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        app="Interview Studio AI",
        groq_configured=settings.is_groq_configured,
        video_enabled=settings.is_video_configured,
    )


@router.post("/sessions", response_model=CreateSessionResponse, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: CreateSessionRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> CreateSessionResponse:
    settings = get_settings()
    owner = get_or_create_owner(request, response, db)
    session_id = f"sess_{uuid.uuid4().hex[:16]}"
    expires_at = datetime.now(timezone.utc) + timedelta(days=settings.RETENTION_DAYS)

    session = InterviewSession(
        id=session_id,
        owner_id=owner.id,
        name=payload.name,
        target_role=payload.target_role,
        state=SessionState.DRAFT.value,
        config_json={
            "primary_question_count": settings.PRIMARY_QUESTION_COUNT,
            "max_followups": settings.MAX_FOLLOWUPS,
            "max_video_seconds": settings.MAX_VIDEO_SECONDS,
        },
        expires_at=expires_at,
    )
    db.add(session)
    db.commit()
    return CreateSessionResponse(session_id=session.id, state=session.state)


@router.get("/sessions/{session_id}", response_model=SessionDetailResponse)
def get_session_detail(
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> SessionDetailResponse:
    settings = get_settings()
    questions = (
        db.query(Question)
        .filter(Question.session_id == session.id)
        .order_by(Question.order_index.asc())
        .all()
    )
    primary_questions = [q for q in questions if q.primary_question_id is None]
    followups_used = sum(1 for q in questions if q.primary_question_id is not None)
    answered_primary = sum(1 for q in primary_questions if q.answer is not None)

    committed_turns: list[CommittedTurn] = []
    for q in questions:
        if q.answer is not None:
            committed_turns.append(
                CommittedTurn(
                    question_id=q.id,
                    order_index=q.order_index,
                    is_followup=q.primary_question_id is not None,
                    category=q.category,
                    question_text=q.text,
                    answer_text=q.answer.answer_text,
                    skipped=q.answer.skipped,
                    source_mode=q.answer.source_mode,
                    created_at=q.answer.created_at,
                )
            )

    current_q = None
    if session.state in (SessionState.READY.value, SessionState.IN_PROGRESS.value, SessionState.INTERRUPTED.value):
        nq = get_next_unanswered_question(db, session.id)
        if nq is not None:
            current_q = to_question_out(nq)

    has_profile = (
        db.query(Resume)
        .filter(Resume.session_id == session.id, Resume.extracted_profile_json.isnot(None))
        .first()
        is not None
    )

    return SessionDetailResponse(
        session_id=session.id,
        name=session.name,
        target_role=session.target_role,
        state=session.state,
        current_mode=session.current_mode,
        current_question=current_q,
        total_primary_questions=len(primary_questions),
        answered_primary_questions=answered_primary,
        followups_used=followups_used,
        max_followups=settings.MAX_FOLLOWUPS,
        committed_turns=committed_turns,
        started_at=session.started_at,
        finished_at=session.finished_at,
        has_profile=has_profile,
    )


@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    response: Response,
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> Response:
    close_active_video_sessions(db, session.id, status="DELETED")
    owner_id = session.owner_id
    db.delete(session)
    db.commit()

    # If owner has no remaining sessions, clear cookie
    remaining = db.query(InterviewSession).filter(InterviewSession.owner_id == owner_id).count()
    if remaining == 0:
        response.delete_cookie(OWNER_COOKIE_NAME, path="/")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
