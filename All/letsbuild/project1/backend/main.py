from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# SQL functions anni curdoperations.py nundi teesukuntunnam
import curdoperations

# FastAPI server app create chesthunnam
app = FastAPI()

# Frontend (React localhost:5173) backend tho matladataniki permission (CORS) isthunnam
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Frontend nundi login ki ravalsina data format
class LoginRequest(BaseModel):
    email: str
    password: str


# Frontend nundi course join ki ravalsina data format
class JoinCourseRequest(BaseModel):
    course_id: str


# 1. Login API (React login.jsx ikkadiki request pampisthundi)
@app.post("/api/login")
def login(data: LoginRequest):
    user = curdoperations.login_or_register_user(data.email, data.password)
    if not user:
        # Password thappu aithe 401 error frontend ki pampisthundi
        raise HTTPException(status_code=401, detail="Wrong password")
    return user


# 2. Anni courses frontend ki pampinche API
@app.get("/api/courses")
def get_courses():
    return curdoperations.get_all_courses()


# 3. User join ayina courses teesukune API
@app.get("/api/users/{user_id}/courses")
def get_user_courses(user_id: int):
    return curdoperations.get_user_courses(user_id)


# 4. User course join ayye API
@app.post("/api/users/{user_id}/courses/join")
def join_course(user_id: int, data: JoinCourseRequest):
    return curdoperations.join_user_course(user_id, data.course_id)


# 5. Lesson progress update chese API
@app.patch("/api/users/{user_id}/courses/{course_id}/progress")
def advance_lesson(user_id: int, course_id: str):
    return curdoperations.advance_user_lesson(user_id, course_id)


# 6. Course leave chese API
@app.delete("/api/users/{user_id}/courses/{course_id}")
def leave_course(user_id: int, course_id: str):
    return curdoperations.remove_user_course(user_id, course_id)