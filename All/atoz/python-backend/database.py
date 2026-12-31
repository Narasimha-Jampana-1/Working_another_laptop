# 1. IMPORT REQUIRED PACKAGES

import os

from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker, declarative_base


# 2. DATABASE CONFIGURATION

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username="root",
    password=os.environ["DB_PASSWORD"],
    host="localhost",
    port=3306,
    database="student_management"
)


# 3. CREATE DATABASE ENGINE

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


# 4. CREATE DATABASE SESSION

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# 5. CREATE MODEL BASE

Base = declarative_base()


# 6. DATABASE SESSION MANAGEMENT

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()