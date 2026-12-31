"""Video room token endpoint."""

from fastapi import APIRouter, Depends

from app.api.deps import APIError, get_authorized_session
from app.database import get_db
from app.models.entities import InterviewSession, SessionState
from app.schemas.interview import VideoTokenResponse
from app.services.interview_engine import EngineError
from app.services.video_service import create_video_token
from sqlalchemy.orm import Session

router = APIRouter(prefix="/api/v1/sessions/{session_id}", tags=["video"])


@router.post("/video/token", response_model=VideoTokenResponse)
def issue_video_token(
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> VideoTokenResponse:
    if session.state not in (SessionState.READY.value, SessionState.IN_PROGRESS.value, SessionState.INTERRUPTED.value):
        raise APIError(
            "INVALID_STATE",
            f"Cannot issue video token when session is in state {session.state}.",
            status_code=409,
        )

    try:
        return create_video_token(db, session)
    except EngineError as exc:
        raise APIError(exc.code, exc.message, status_code=exc.status_code, retryable=False) from exc
