import logging
import time

from collections import defaultdict, deque
from threading import Lock
from datetime import timedelta

from fastapi import (
    APIRouter, Depends, HTTPException,
    BackgroundTasks, Request
)

from pydantic import BaseModel, EmailStr, Field

from sqlalchemy import text, select, delete
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import get_db

from models import Student, User, UserSession

from security import (
    hash_password,
    generate_token,
    hash_token,
    utc_now
)

from email_service import send_email


router = APIRouter(
    prefix="/api/auth",
    tags=["Account Management"]
)

FRONTEND_URL = "http://localhost:5173"

logger = logging.getLogger(__name__)

# Local development rate limiting

attempts = defaultdict(deque)
attempt_lock = Lock()


def check_rate(request: Request):

    ip = request.client.host if request.client else "unknown"
    now = time.monotonic()

    with attempt_lock:

        queue = attempts[ip]

        while queue and now - queue[0] > 300:
            queue.popleft()

        if len(queue) >= 10:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Try again later."
            )

        queue.append(now)


def deliver_email(email, subject, body):

    try:
        send_email(email, subject, body)

    except Exception:
        logger.error("Account email delivery failed")


# =====================================
# INPUT SCHEMAS
# =====================================

class RegisterRequest(BaseModel):

    student_id: int = Field(gt=0)
    email: EmailStr = Field(max_length=255)


class EmailRequest(BaseModel):

    email: EmailStr = Field(max_length=255)


class PasswordRequest(BaseModel):

    token: str = Field(min_length=20, max_length=128)

    password: str = Field(
        min_length=15,
        max_length=128
    )


# =====================================
# 1. REQUEST REGISTRATION
# =====================================

@router.post(
    "/register",
    dependencies=[Depends(check_rate)]
)
def register(
    data: RegisterRequest,
    background: BackgroundTasks,
    db: Session = Depends(get_db)
):

    result = {
        "message": (
            "If your student details are eligible, "
            "a verification email will be sent."
        )
    }

    email = data.email.lower()

    student = db.get(Student, data.student_id)

    if not student:
        return result

    if student.email.lower() != email:
        return result

    existing = db.scalar(
        select(User).where(
            (User.email == email) |
            (User.student_id == student.id)
        )
    )

    if existing:
        return result

    token = generate_token()

    db.execute(
        text("""
            INSERT INTO registration_tokens
            (token_hash, student_id, email, expires_at)
            VALUES (:token, :student_id, :email, :expiry)
        """),
        {
            "token": hash_token(token),
            "student_id": student.id,
            "email": email,
            "expiry": utc_now() + timedelta(minutes=15)
        }
    )

    db.commit()

    link = (
        f"{FRONTEND_URL}/verify-email"
        f"#token={token}"
    )

    background.add_task(
        deliver_email,
        email,
        "Verify your student account",
        f"Create your account using this link:\n{link}"
        "\n\nThis link expires in 15 minutes."
    )

    return result


# =====================================
# 2. VERIFY EMAIL AND CREATE ACCOUNT
# =====================================

@router.post(
    "/verify-email",
    dependencies=[Depends(check_rate)]
)
def verify_email(
    data: PasswordRequest,
    db: Session = Depends(get_db)
):

    token_hash = hash_token(data.token)

    record = db.execute(
        text("""
            SELECT student_id, email, expires_at
            FROM registration_tokens
            WHERE token_hash = :token
            FOR UPDATE
        """),
        {"token": token_hash}
    ).mappings().first()

    if not record or record["expires_at"] <= utc_now():

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification link"
        )

    student = db.get(Student, record["student_id"])

    if not student or student.email.lower() != record["email"]:

        raise HTTPException(
            status_code=400,
            detail="Student information has changed"
        )

    user = User(
        email=record["email"],
        password_hash=hash_password(data.password),
        role="STUDENT",
        student_id=record["student_id"]
    )

    try:

        db.add(user)
        db.flush()

        db.execute(
            text("""
                DELETE FROM registration_tokens
                WHERE token_hash = :token
            """),
            {"token": token_hash}
        )

        db.commit()

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Account already exists"
        )

    return {
        "message": "Account created successfully"
    }


# =====================================
# 3. FORGOT PASSWORD
# =====================================

@router.post(
    "/forgot-password",
    dependencies=[Depends(check_rate)]
)
def forgot_password(
    data: EmailRequest,
    background: BackgroundTasks,
    db: Session = Depends(get_db)
):

    result = {
        "message": (
            "If an account exists, "
            "a password reset email will be sent."
        )
    }

    user = db.scalar(
        select(User).where(
            User.email == data.email.lower()
        )
    )

    if not user:
        return result

    token = generate_token()

    db.execute(
        text("""
            INSERT INTO password_reset_tokens
            (token_hash, user_id, expires_at)
            VALUES (:token, :user_id, :expiry)
        """),
        {
            "token": hash_token(token),
            "user_id": user.id,
            "expiry": utc_now() + timedelta(minutes=15)
        }
    )

    db.commit()

    link = (
        f"{FRONTEND_URL}/reset-password"
        f"#token={token}"
    )

    background.add_task(
        deliver_email,
        user.email,
        "Reset your password",
        f"Reset your password using this link:\n{link}"
        "\n\nThis link expires in 15 minutes."
    )

    return result


# =====================================
# 4. RESET PASSWORD
# =====================================

@router.post(
    "/reset-password",
    dependencies=[Depends(check_rate)]
)
def reset_password(
    data: PasswordRequest,
    db: Session = Depends(get_db)
):

    token_hash = hash_token(data.token)

    record = db.execute(
        text("""
            SELECT user_id
            FROM password_reset_tokens
            WHERE token_hash = :token
        """),
        {"token": token_hash}
    ).mappings().first()

    if not record:

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link"
        )

    user = db.scalar(
        select(User).where(
            User.id == record["user_id"]
        ).with_for_update()
    )

    valid_token = db.execute(
        text("""
            SELECT user_id, expires_at
            FROM password_reset_tokens
            WHERE token_hash = :token
            FOR UPDATE
        """),
        {"token": token_hash}
    ).mappings().first()

    if (
        not user
        or not valid_token
        or valid_token["expires_at"] <= utc_now()
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link"
        )

    user.password_hash = hash_password(data.password)

    # Revoke all previous login sessions

    db.execute(
        delete(UserSession).where(
            UserSession.user_id == user.id
        )
    )

    # Invalidate all reset links for this account

    db.execute(
        text("""
            DELETE FROM password_reset_tokens
            WHERE user_id = :user_id
        """),
        {"user_id": user.id}
    )

    db.commit()

    return {
        "message": "Password reset successfully"
    }