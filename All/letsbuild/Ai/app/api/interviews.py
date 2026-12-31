"""Interview lifecycle endpoints: availability, start, answers, mode switch, finish."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import APIError, get_authorized_session, get_groq_client
from app.database import get_db
from app.models.entities import InterviewSession, Question
from app.schemas.interview import (
    AvailabilityResponse,
    FinishSessionResponse,
    ModeSwitchRequest,
    StartInterviewRequest,
    StartInterviewResponse,
    SubmitAnswerRequest,
    SubmitAnswerResponse,
)
from app.services.evaluator import evaluate_session
from app.services.groq_client import GroqClient, ProviderError
from app.services.interview_engine import (
    EngineError,
    start_interview,
    submit_answer,
    switch_to_text_mode,
    to_question_out,
)
from app.services.video_service import close_active_video_sessions, get_mode_availability

router = APIRouter(prefix="/api/v1/sessions/{session_id}", tags=["interviews"])


@router.get("/availability", response_model=AvailabilityResponse)
def mode_availability(
    session: InterviewSession = Depends(get_authorized_session),
) -> AvailabilityResponse:
    return get_mode_availability(session.id)


@router.post("/start", response_model=StartInterviewResponse)
def start_session_interview(
    payload: StartInterviewRequest,
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> StartInterviewResponse:
    if payload.mode == "video":
        avail = get_mode_availability(session.id)
        if not avail.video_available:
            raise APIError(
                "VIDEO_UNAVAILABLE",
                avail.video_reason or "Video mode is unavailable.",
                status_code=503,
                retryable=False,
            )

    try:
        current_q = start_interview(db, session, payload.mode)
    except EngineError as exc:
        raise APIError(exc.code, exc.message, status_code=exc.status_code) from exc

    total_primary = (
        db.query(Question)
        .filter(Question.session_id == session.id, Question.primary_question_id.is_(None))
        .count()
    )

    return StartInterviewResponse(
        session_id=session.id,
        state=session.state,
        mode=session.current_mode or payload.mode,
        current_question=to_question_out(current_q),
        total_primary_questions=total_primary,
    )


@router.post("/answers", response_model=SubmitAnswerResponse)
async def commit_answer(
    payload: SubmitAnswerRequest,
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
    groq_client: GroqClient = Depends(get_groq_client),
) -> SubmitAnswerResponse:
    try:
        is_dup, next_q = await submit_answer(
            db=db,
            session=session,
            question_id=payload.question_id,
            client_turn_id=payload.client_turn_id,
            answer_text=payload.answer,
            skipped=payload.skipped,
            source_mode=payload.source_mode,
            transcript_confirmed=payload.transcript_confirmed,
            groq_client=groq_client,
        )
    except EngineError as exc:
        raise APIError(exc.code, exc.message, status_code=exc.status_code) from exc

    questions = db.query(Question).filter(Question.session_id == session.id).all()
    primary_questions = [q for q in questions if q.primary_question_id is None]
    answered_primary = sum(1 for q in primary_questions if q.answer is not None)
    followups_used = sum(1 for q in questions if q.primary_question_id is not None)

    return SubmitAnswerResponse(
        session_id=session.id,
        state=session.state,
        committed_question_id=payload.question_id,
        duplicate=is_dup,
        next_question=to_question_out(next_q) if next_q else None,
        interview_completed=(next_q is None),
        answered_primary_questions=answered_primary,
        total_primary_questions=len(primary_questions),
        followups_used=followups_used,
    )


@router.post("/mode", response_model=StartInterviewResponse)
def switch_mode(
    payload: ModeSwitchRequest,
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> StartInterviewResponse:
    close_active_video_sessions(db, session.id, status="SWITCHED_TO_TEXT")
    try:
        current_q = switch_to_text_mode(db, session)
    except EngineError as exc:
        raise APIError(exc.code, exc.message, status_code=exc.status_code) from exc

    if current_q is None:
        raise APIError("NO_QUESTIONS_REMAINING", "All questions have already been answered.", status_code=409)

    total_primary = (
        db.query(Question)
        .filter(Question.session_id == session.id, Question.primary_question_id.is_(None))
        .count()
    )

    return StartInterviewResponse(
        session_id=session.id,
        state=session.state,
        mode="text",
        current_question=to_question_out(current_q),
        total_primary_questions=total_primary,
    )


@router.post("/finish", response_model=FinishSessionResponse, status_code=status.HTTP_202_ACCEPTED)
async def finish_session(
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
    groq_client: GroqClient = Depends(get_groq_client),
) -> FinishSessionResponse:
    from app.models.entities import SessionState

    if session.state not in (
        SessionState.IN_PROGRESS.value,
        SessionState.INTERRUPTED.value,
        SessionState.READY.value,
    ):
        if session.state == SessionState.COMPLETED.value and session.report is not None:
            return FinishSessionResponse(
                session_id=session.id,
                state=session.state,
                completion_status=session.report.completion_status,
                report_ready=True,
            )
        raise APIError(
            "INVALID_STATE",
            f"Cannot finish session when in state {session.state}.",
            status_code=409,
        )

    close_active_video_sessions(db, session.id, status="FINISHED")

    try:
        report = await evaluate_session(db, session, groq_client)
    except ProviderError as exc:
        raise APIError(exc.code, exc.message, status_code=exc.status_code, retryable=exc.retryable) from exc

    return FinishSessionResponse(
        session_id=session.id,
        state=session.state,
        completion_status=report.completion_status,
        report_ready=True,
    )
