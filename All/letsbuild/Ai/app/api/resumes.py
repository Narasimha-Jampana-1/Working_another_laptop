"""Resume upload, profile retrieval, and profile confirmation endpoints."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import APIError, get_authorized_session, get_groq_client
from app.database import get_db
from app.models.entities import InterviewSession, Resume, SessionState
from app.schemas.resume import ProfileResponse, ResumeProfile, ResumeUploadResponse
from app.services.groq_client import GroqClient, ProviderError
from app.services.interview_engine import (
    extract_resume_profile,
    generate_question_plan,
    persist_question_plan,
)
from app.services.resume_parser import ResumeValidationError, validate_and_extract_pdf

router = APIRouter(prefix="/api/v1/sessions/{session_id}", tags=["resumes"])


@router.post("/resume", response_model=ResumeUploadResponse, status_code=status.HTTP_202_ACCEPTED)
async def upload_resume(
    file: UploadFile = File(...),
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
    groq_client: GroqClient = Depends(get_groq_client),
) -> ResumeUploadResponse:
    if session.state not in (
        SessionState.DRAFT.value,
        SessionState.RESUME_UPLOADED.value,
        SessionState.RESUME_FAILED.value,
        SessionState.PROFILE_READY.value,
    ):
        raise APIError(
            "INVALID_STATE",
            f"Cannot upload resume when session is in state {session.state}.",
            status_code=409,
        )

    raw_bytes = await file.read()
    try:
        extracted = validate_and_extract_pdf(
            raw_bytes=raw_bytes,
            filename=file.filename or "resume.pdf",
            content_type=file.content_type,
        )
    except ResumeValidationError as exc:
        session.state = SessionState.RESUME_FAILED.value
        db.commit()
        raise APIError(exc.code, exc.message, status_code=exc.status_code, retryable=False) from exc

    resume = Resume(
        id=f"res_{uuid.uuid4().hex[:16]}",
        session_id=session.id,
        original_filename_sanitized=extracted.sanitized_filename,
        status="EXTRACTED_TEXT",
        page_count=extracted.page_count,
    )
    db.add(resume)
    session.state = SessionState.RESUME_UPLOADED.value
    db.commit()

    try:
        profile = await extract_resume_profile(groq_client, extracted)
    except ProviderError as exc:
        resume.status = "EXTRACTION_FAILED"
        session.state = SessionState.RESUME_FAILED.value
        db.commit()
        raise APIError(exc.code, exc.message, status_code=exc.status_code, retryable=exc.retryable) from exc

    resume.extracted_profile_json = profile.model_dump()
    resume.status = "PROFILE_READY"
    session.state = SessionState.PROFILE_READY.value
    db.commit()

    return ResumeUploadResponse(
        resume_id=resume.id,
        session_id=session.id,
        status=resume.status,
        page_count=resume.page_count,
        profile=profile,
    )


@router.get("/profile", response_model=ProfileResponse)
def get_profile(
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> ProfileResponse:
    resume = (
        db.query(Resume)
        .filter(Resume.session_id == session.id, Resume.extracted_profile_json.isnot(None))
        .order_by(Resume.created_at.desc())
        .first()
    )
    if resume is None or resume.extracted_profile_json is None:
        raise APIError("PROFILE_NOT_READY", "Resume profile is not ready yet.", status_code=404)

    return ProfileResponse(
        session_id=session.id,
        resume_id=resume.id,
        status=resume.status,
        confirmed=resume.confirmed_at is not None,
        confirmed_at=resume.confirmed_at,
        profile=ResumeProfile.model_validate(resume.extracted_profile_json),
    )


@router.put("/profile", response_model=ProfileResponse)
async def confirm_profile(
    payload: ResumeProfile,
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
    groq_client: GroqClient = Depends(get_groq_client),
) -> ProfileResponse:
    if session.state not in (SessionState.PROFILE_READY.value, SessionState.READY.value):
        raise APIError(
            "INVALID_STATE",
            f"Cannot confirm profile when session is in state {session.state}.",
            status_code=409,
        )

    resume = (
        db.query(Resume)
        .filter(Resume.session_id == session.id, Resume.extracted_profile_json.isnot(None))
        .order_by(Resume.created_at.desc())
        .first()
    )
    if resume is None:
        raise APIError("PROFILE_NOT_FOUND", "No extracted resume profile found to confirm.", status_code=404)

    resume.extracted_profile_json = payload.model_dump()
    resume.confirmed_at = datetime.now(timezone.utc)
    resume.status = "CONFIRMED"
    session.profile_snapshot_id = resume.id

    plan, _used_fallback = await generate_question_plan(groq_client, session.target_role, payload)
    created_questions = persist_question_plan(db, session, plan)
    session.state = SessionState.READY.value
    session.current_question_id = created_questions[0].id if created_questions else None
    db.commit()
    db.refresh(resume)

    return ProfileResponse(
        session_id=session.id,
        resume_id=resume.id,
        status=resume.status,
        confirmed=True,
        confirmed_at=resume.confirmed_at,
        profile=payload,
    )
