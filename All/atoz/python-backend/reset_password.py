from getpass import getpass

from sqlalchemy import select, delete

from database import SessionLocal
from models import User, UserSession
from security import hash_password

with SessionLocal() as db:

    user = db.scalar(
        select(User).where(
            User.email == "admin@example.com"
        )
    )

    if user is None:
        raise ValueError("Admin account not found")

    password = getpass("New admin password: ")
    confirm = getpass("Confirm password: ")

    if password != confirm or not 12 <= len(password) <= 128:
        raise ValueError("Invalid password or mismatch")

    user.password_hash = hash_password(password)

    db.execute(
        delete(UserSession).where(
            UserSession.user_id == user.id
        )
    )

    db.commit()

    print("Password changed and old sessions revoked")