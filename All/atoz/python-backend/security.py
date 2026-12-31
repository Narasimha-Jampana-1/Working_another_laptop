import secrets
import hashlib

from pwdlib import PasswordHash

from fastapi import Depends, HTTPException

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session

from datetime import datetime, timezone

from database import get_db

from models import User, UserSession


# 1. PASSWORD HASHING

password_hasher = PasswordHash.recommended()

DUMMY_HASH = password_hasher.hash(
    secrets.token_urlsafe(32)
)


def hash_password(password: str):

    return password_hasher.hash(password)


def verify_password(password: str, hashed_password: str):

    return password_hasher.verify(
        password,
        hashed_password
    )


# 2. SESSION TOKEN

def generate_token():

    return secrets.token_urlsafe(32)


def hash_token(token: str):

    return hashlib.sha256(
        token.encode()
    ).hexdigest()


def utc_now():

    return datetime.now(timezone.utc).replace(
        tzinfo=None
    )


# 3. AUTHENTICATION

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):

    unauthorized = HTTPException(
        status_code=401,
        detail="Invalid or expired session",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if credentials is None:
        raise unauthorized

    session = db.get(
        UserSession,
        hash_token(credentials.credentials)
    )

    if session is None:
        raise unauthorized

    if session.expires_at <= utc_now():
        raise unauthorized

    user = db.get(User, session.user_id)

    if user is None:
        raise unauthorized

    return user


# 4. ADMIN AUTHORIZATION

def require_admin(
    user: User = Depends(get_current_user)
):

    if user.role != "ADMIN":

        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return user