"""LiveKit room token issuance and video session lifecycle management."""

import json
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.entities import InterviewSession, VideoSession
from app.schemas.interview import AvailabilityResponse, VideoTokenResponse
from app.services.interview_engine import EngineError


def get_mode_availability(session_id: str) -> AvailabilityResponse:
    settings = get_settings()
    text_available = True
    video_available = settings.is_video_configured
    video_reason = None
    if not settings.VIDEO_ENABLED:
        video_reason = "Video mode is disabled in server configuration (VIDEO_ENABLED=false)."
    elif not video_available:
        video_reason = "LiveKit or Beyond Presence credentials are not configured."

    return AvailabilityResponse(
        session_id=session_id,
        text_available=text_available,
        video_available=video_available,
        video_reason=video_reason,
        max_video_seconds=settings.MAX_VIDEO_SECONDS,
    )


def create_video_token(db: Session, session: InterviewSession) -> VideoTokenResponse:
    """Issue a short-lived room-scoped LiveKit token and enforce max 1 active video room."""
    settings = get_settings()
    if not settings.is_video_configured:
        raise EngineError(
            "VIDEO_UNAVAILABLE",
            "Video interview mode is not currently available. Please continue in text mode.",
            status_code=503,
        )

    # Close any stale active rooms for this session so at most one active room exists
    close_active_video_sessions(db, session.id, status="REPLACED")

    room_id = f"interview_{session.id}_{uuid.uuid4().hex[:8]}"
    metadata = json.dumps(
        {
            "session_id": session.id,
            "target_role": session.target_role,
            "max_video_seconds": settings.MAX_VIDEO_SECONDS,
        }
    )

    from livekit import api as livekit_api

    token = (
        livekit_api.AccessToken(settings.LIVEKIT_API_KEY, settings.LIVEKIT_API_SECRET)
        .with_identity(f"candidate_{session.id}")
        .with_name(session.name)
        .with_metadata(metadata)
        .with_ttl(timedelta(seconds=settings.MAX_VIDEO_SECONDS + 60))
        .with_grants(
            livekit_api.VideoGrants(
                room_join=True,
                room=room_id,
                can_publish=True,
                can_subscribe=True,
                can_publish_data=True,
            )
        )
        .to_jwt()
    )

    vs = VideoSession(
        id=f"vid_{uuid.uuid4().hex[:16]}",
        session_id=session.id,
        room_id=room_id,
        status="ACTIVE",
    )
    db.add(vs)
    db.commit()

    return VideoTokenResponse(
        session_id=session.id,
        room_id=room_id,
        livekit_url=settings.LIVEKIT_URL,
        token=token,
        max_video_seconds=settings.MAX_VIDEO_SECONDS,
        mock_mode=False,
    )


def close_active_video_sessions(db: Session, session_id: str, status: str = "ENDED") -> None:
    now = datetime.now(timezone.utc)
    active = (
        db.query(VideoSession)
        .filter(VideoSession.session_id == session_id, VideoSession.status == "ACTIVE")
        .all()
    )
    for vs in active:
        started = vs.started_at.replace(tzinfo=timezone.utc) if vs.started_at.tzinfo is None else vs.started_at
        vs.status = status
        vs.ended_at = now
        vs.duration_seconds = max(0, int((now - started).total_seconds()))
    if active:
        db.commit()
