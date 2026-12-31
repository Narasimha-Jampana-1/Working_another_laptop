from sqlalchemy import (
    Column, BigInteger, String,
    Integer, ForeignKey, DateTime
)

from database import Base


# 1. STUDENT MODEL

class Student(Base):

    __tablename__ = "students"

    id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=False
    )

    name = Column(String(100), nullable=False)

    age = Column(Integer, nullable=False)

    department = Column(String(50), nullable=False)

    email = Column(String(255), nullable=False)


# 2. USER MODEL

class User(Base):

    __tablename__ = "users"

    id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    email = Column(
        String(255),
        nullable=False,
        unique=True
    )

    password_hash = Column(
        String(255),
        nullable=False
    )

    role = Column(String(20), nullable=False)

    student_id = Column(
        BigInteger,
        ForeignKey("students.id", ondelete="CASCADE"),
        unique=True,
        nullable=True
    )


# 3. SESSION MODEL

class UserSession(Base):

    __tablename__ = "user_sessions"

    token_hash = Column(
        String(64),
        primary_key=True
    )

    user_id = Column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    expires_at = Column(
        DateTime,
        nullable=False
    )