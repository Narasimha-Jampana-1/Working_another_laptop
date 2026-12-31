from datetime import timedelta

from fastapi import (
    APIRouter, Depends, HTTPException
)

from sqlalchemy import select

from sqlalchemy.orm import Session

from database import get_db

from models import User, Student, UserSession

from schemas import (
    LoginRequest,
    LoginResponse,
    UserResponse,
    StudentResponse
)

from security import (
    verify_password,
    generate_token,
    hash_token,
    utc_now,
    get_current_user,
    bearer_scheme,
    DUMMY_HASH
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# 1. LOGIN

@router.post(
    "/login",
    response_model=LoginResponse
)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):

    user = db.scalar(
        select(User).where(
            User.email == data.email.lower()
        )
    )

    stored_hash = (
        user.password_hash if user else DUMMY_HASH
    )

    valid = verify_password(
        data.password,
        stored_hash
    )

    if not user or not valid:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = generate_token()

    session = UserSession(
        token_hash=hash_token(token),
        user_id=user.id,
        expires_at=utc_now() + timedelta(hours=2)
    )

    db.add(session)
    db.commit()

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }


# 2. CURRENT USER

@router.get("/me", response_model=UserResponse)
def current_user(
    user: User = Depends(get_current_user)
):

    return user


# 3. STUDENT PROFILE

@router.get(
    "/profile",
    response_model=StudentResponse
)
def student_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if user.student_id is None:

        raise HTTPException(
            status_code=404,
            detail="No linked student profile"
        )

    student = db.get(Student, user.student_id)

    if student is None:

        raise HTTPException(
            status_code=404,
            detail="Student profile not found"
        )

    return student


# 4. LOGOUT

@router.post("/logout")
def logout(
    credentials=Depends(bearer_scheme),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    session = db.get(
        UserSession,
        hash_token(credentials.credentials)
    )

    if session:
        db.delete(session)
        db.commit()

    return {
        "message": "Logout successful"
    }