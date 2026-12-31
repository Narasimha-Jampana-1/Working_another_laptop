# =====================================
# 1. IMPORT REQUIRED PACKAGES
# =====================================

from fastapi import FastAPI, HTTPException, Depends, Response

from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text, select
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError, IntegrityError

from database import engine, get_db

from models import Student

from schemas import StudentCreate, StudentResponse

# Existing authentication router
from auth import router as auth_router

# NEW: Account management router
from account import router as account_router

# Admin security
from security import require_admin


# =====================================
# 2. CREATE APPLICATION
# =====================================

app = FastAPI(
    title="Student Management System",
    description="Advanced Python Full Stack Backend",
    version="3.0.0"
)


# =====================================
# 3. CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],

    allow_credentials=False,

    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "DELETE"
    ],

    allow_headers=[
        "Authorization",
        "Content-Type"
    ]
)


# =====================================
# 4. REGISTER AUTHENTICATION ROUTERS
# =====================================

# Login, logout and student profile
app.include_router(auth_router)

# NEW: Registration, email verification,
# forgot password and reset password
app.include_router(account_router)


# =====================================
# 5. HOME API
# =====================================

@app.get("/")
def home():

    return {
        "message": "Python Backend Running Successfully",
        "version": "3.0.0"
    }


# =====================================
# 6. HEALTH CHECK API
# =====================================

@app.get("/api/health")
def health():

    return {
        "status": "ok"
    }


# =====================================
# 7. DATABASE CONNECTION TEST
# =====================================

@app.get("/api/database")
def check_database():

    try:

        with engine.connect() as connection:

            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "MySQL Connected Successfully"
        }

    except SQLAlchemyError:

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )


# =====================================
# 8. GET ALL STUDENTS
# ADMIN ONLY
# =====================================

@app.get(
    "/api/students",
    response_model=list[StudentResponse],
    dependencies=[Depends(require_admin)],
    tags=["Students"]
)
def get_students(
    db: Session = Depends(get_db)
):

    try:

        students = db.scalars(
            select(Student).order_by(Student.id)
        ).all()

        return students

    except SQLAlchemyError:

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve students"
        )


# =====================================
# 9. GET STUDENT BY ID
# ADMIN ONLY
# =====================================

@app.get(
    "/api/students/{student_id}",
    response_model=StudentResponse,
    dependencies=[Depends(require_admin)],
    tags=["Students"]
)
def get_student(
    student_id: int,
    db: Session = Depends(get_db)
):

    student = db.get(Student, student_id)

    if student is None:

        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student


# =====================================
# 10. CREATE STUDENT
# ADMIN ONLY
# =====================================

@app.post(
    "/api/students",
    response_model=StudentResponse,
    status_code=201,
    dependencies=[Depends(require_admin)],
    tags=["Students"]
)
def create_student(
    student: StudentCreate,
    db: Session = Depends(get_db)
):

    existing_student = db.get(
        Student,
        student.id
    )

    if existing_student is not None:

        raise HTTPException(
            status_code=409,
            detail="Student ID already exists"
        )

    new_student = Student(
        **student.model_dump()
    )

    try:

        db.add(new_student)

        db.commit()

        db.refresh(new_student)

        return new_student

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Student data conflicts with existing records"
        )

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create student"
        )


# =====================================
# 11. UPDATE STUDENT
# ADMIN ONLY
# =====================================

@app.put(
    "/api/students/{student_id}",
    response_model=StudentResponse,
    dependencies=[Depends(require_admin)],
    tags=["Students"]
)
def update_student(
    student_id: int,
    updated_student: StudentCreate,
    db: Session = Depends(get_db)
):

    student = db.get(Student, student_id)

    if student is None:

        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    if student_id != updated_student.id:

        raise HTTPException(
            status_code=400,
            detail="Student ID cannot be changed"
        )

    # Update student details

    student.name = updated_student.name

    student.age = updated_student.age

    student.department = updated_student.department

    student.email = updated_student.email

    try:

        db.commit()

        db.refresh(student)

        return student

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Student data conflicts with existing records"
        )

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update student"
        )


# =====================================
# 12. DELETE STUDENT
# ADMIN ONLY
# =====================================

@app.delete(
    "/api/students/{student_id}",
    status_code=204,
    dependencies=[Depends(require_admin)],
    tags=["Students"]
)
def delete_student(
    student_id: int,
    db: Session = Depends(get_db)
):

    student = db.get(Student, student_id)

    if student is None:

        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    try:

        db.delete(student)

        db.commit()

        return Response(status_code=204)

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete student"
        )


# =====================================
# END OF APPLICATION
# =====================================