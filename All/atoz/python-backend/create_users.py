from getpass import getpass

from sqlalchemy import select

from database import SessionLocal

from models import User, Student

from security import hash_password


def create_account(db, email, role, student_id=None):

    existing = db.scalar(
        select(User).where(User.email == email)
    )

    if existing:

        print(f"{email} already exists")
        return

    if student_id is not None:

        if db.get(Student, student_id) is None:
            raise ValueError("Student does not exist")

        linked = db.scalar(
            select(User).where(
                User.student_id == student_id
            )
        )

        if linked:
            raise ValueError("Student already has an account")

    password = getpass(
        f"Create password for {email}: "
    )

    if not 12 <= len(password) <= 128:

        raise ValueError(
            "Password must contain 12 to 128 characters"
        )

    confirm = getpass("Confirm password: ")

    if password != confirm:

        raise ValueError("Passwords do not match")

    user = User(
        email=email,
        password_hash=hash_password(password),
        role=role,
        student_id=student_id
    )

    db.add(user)
    db.commit()

    print(f"{role} account created successfully")


with SessionLocal() as db:

    create_account(
        db,
        "admin@example.com",
        "ADMIN"
    )

    create_account(
        db,
        "student@example.com",
        "STUDENT",
        student_id=1
    )