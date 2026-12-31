"""FastAPI dependencies for authentication, session ownership, and Groq client."""

import hashlib
import hmac
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, Request, Response
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models.entities import InterviewSession, SessionOwner, VideoSession
from app.services.groq_client import GroqClient

OWNER_COOKIE_NAME = "isa_owner"


class APIError(Exception):
    """Structured API exception rendered as PRD ErrorResponse."""

    def __init__(self, code: str, message: str, status_code: int = 400, retryable: bool = False):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.retryable = retryable


def _hash_secret(raw_secret: str) -> str:
    return hashlib.sha256(raw_secret.encode("utf-8")).hexdigest()


def _sign_cookie(owner_id: str, raw_secret: str) -> str:
    settings = get_settings()
    payload = f"{owner_id}.{raw_secret}"
    sig = hmac.new(settings.SESSION_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def _verify_cookie(cookie_val: str) -> Optional[tuple[str, str]]:
    if not cookie_val:
        return None
    parts = cookie_val.split(".")
    if len(parts) != 3:
        return None
    owner_id, raw_secret, sig = parts
    settings = get_settings()
    payload = f"{owner_id}.{raw_secret}"
    expected_sig = hmac.new(
        settings.SESSION_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        return None
    return owner_id, raw_secret


def get_or_create_owner(request: Request, response: Response, db: Session) -> SessionOwner:
    """Return existing valid SessionOwner from cookie or create a new one and set cookie."""
    settings = get_settings()
    cookie_val = request.cookies.get(OWNER_COOKIE_NAME)
    parsed = _verify_cookie(cookie_val) if cookie_val else None

    if parsed:
        owner_id, raw_secret = parsed
        owner = db.query(SessionOwner).filter(SessionOwner.id == owner_id).first()
        if owner is not None:
            expires = owner.expires_at.replace(tzinfo=timezone.utc) if owner.expires_at.tzinfo is None else owner.expires_at
            if expires > datetime.now(timezone.utc) and hmac.compare_digest(
                owner.hashed_session_secret, _hash_secret(raw_secret)
            ):
                return owner

    owner_id = f"own_{uuid.uuid4().hex[:16]}"
    raw_secret = secrets.token_urlsafe(24)
    expires_at = datetime.now(timezone.utc) + timedelta(days=settings.RETENTION_DAYS)
    owner = SessionOwner(
        id=owner_id,
        hashed_session_secret=_hash_secret(raw_secret),
        expires_at=expires_at,
    )
    db.add(owner)
    db.flush()

    signed = _sign_cookie(owner_id, raw_secret)
    response.set_cookie(
        key=OWNER_COOKIE_NAME,
        value=signed,
        httponly=True,
        samesite="lax",
        secure=(settings.APP_ENV == "production"),
        max_age=settings.RETENTION_DAYS * 86400,
        path="/",
    )
    return owner


def get_authorized_session(
    session_id: str,
    request: Request,
    db: Session = Depends(get_db),
) -> InterviewSession:
    """Verify either owner cookie or authenticated internal voice-agent header."""
    settings = get_settings()

    # 1. Check internal voice-agent service auth (bound to active room_id + session_id)
    agent_secret = request.headers.get("X-Agent-Secret")
    if agent_secret:
        if not hmac.compare_digest(agent_secret, settings.INTERNAL_AGENT_SECRET):
            raise APIError("UNAUTHORIZED", "Invalid agent credentials.", status_code=401)
        room_id = request.headers.get("X-Room-Id", "")
        session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
        if session is None:
            raise APIError("SESSION_NOT_FOUND", "Interview session not found.", status_code=404)
        vs = (
            db.query(VideoSession)
            .filter(
                VideoSession.session_id == session_id,
                VideoSession.room_id == room_id,
                VideoSession.status == "ACTIVE",
            )
            .first()
        )
        if vs is None:
            raise APIError("FORBIDDEN", "Agent is not bound to an active room for this session.", status_code=403)
        return session

    # 2. Standard browser owner cookie auth
    cookie_val = request.cookies.get(OWNER_COOKIE_NAME)
    parsed = _verify_cookie(cookie_val) if cookie_val else None
    if not parsed:
        raise APIError("UNAUTHORIZED", "Missing or invalid session cookie.", status_code=401)

    owner_id, raw_secret = parsed
    owner = db.query(SessionOwner).filter(SessionOwner.id == owner_id).first()
    if owner is None or not hmac.compare_digest(owner.hashed_session_secret, _hash_secret(raw_secret)):
        raise APIError("UNAUTHORIZED", "Session owner is not valid.", status_code=401)

    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if session is None:
        raise APIError("SESSION_NOT_FOUND", "Interview session not found.", status_code=404)

    if session.owner_id != owner.id:
        raise APIError("FORBIDDEN", "You do not have access to this interview session.", status_code=403)

    expires = session.expires_at.replace(tzinfo=timezone.utc) if session.expires_at.tzinfo is None else session.expires_at
    if expires <= datetime.now(timezone.utc):
        raise APIError("SESSION_EXPIRED", "This interview session has expired.", status_code=404)

    return session


def get_groq_client() -> GroqClient:
    return GroqClient()
