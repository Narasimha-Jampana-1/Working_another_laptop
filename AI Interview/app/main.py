import hashlib
import secrets
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile, File, Request, Response, Depends
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session

from app.database import Base, engine, SessionLocal
from app.models import (
    Answer, InterviewSession, Question, Report, Resume,
    SessionOwner, SessionState,
)
from app.schemas import CreateSession, ConfirmProfile, StartInterview, SubmitAnswer
from app.services.resume_parser import parse_pdf, build_local_profile
from app.services.groq_client import extract_profile
from app.services.interview_engine import starter_questions
from app.services.evaluator import evaluate_answer
from app.config import settings


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Interview Studio AI", version="1.0")
BASE_DIR = Path(__file__).resolve().parent
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def owner_from_request(request: Request) -> str:
    token = request.cookies.get("isa_owner")
    if not token:
        raise HTTPException(401, "Authentication required.")
    return hashlib.sha256(token.encode()).hexdigest()


def get_session(db: Session, session_id: str, owner_hash: str) -> InterviewSession:
    item = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not item:
        raise HTTPException(404, "Session not found.")
    owner = db.query(SessionOwner).filter(SessionOwner.id == item.owner_id).first()
    if not owner or owner.secret_hash != owner_hash:
        raise HTTPException(403, "Access denied.")
    return item


def error(code: str, message: str, status: int = 400, retryable: bool = False):
    raise HTTPException(status, detail={"error": {"code": code, "message": message, "retryable": retryable}})


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(request, "index.html")


@app.get("/health")
def health():
    return {"status": "ready", "service": "Interview Studio AI"}


@app.post("/api/v1/sessions", status_code=201)
def create_session(payload: CreateSession, response: Response, db: Session = Depends(get_db)):
    name = payload.name.strip()
    role = payload.target_role.strip()
    if not name or not role:
        error("INVALID_INPUT", "Name and target role are required.")
    owner_token = secrets.token_urlsafe(32)
    owner_hash = hashlib.sha256(owner_token.encode()).hexdigest()
    owner = SessionOwner(id=str(uuid.uuid4()), secret_hash=owner_hash)
    db.add(owner)
    db.flush()
    session_id = f"sess_{uuid.uuid4().hex}"
    item = InterviewSession(
        id=session_id,
        owner_id=owner.id,
        name=name,
        target_role=role,
        state=SessionState.DRAFT,
    )
    db.add(item)
    db.commit()
    response.set_cookie(
        "isa_owner", owner_token,
        httponly=True, samesite="lax", secure=False,
        max_age=30 * 24 * 60 * 60,
    )
    return {"session_id": session_id, "state": item.state}


@app.post("/api/v1/sessions/{session_id}/resume")
async def upload_resume(
    session_id: str,
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    owner_hash = owner_from_request(request)
    item = get_session(db, session_id, owner_hash)
    content = await file.read()
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        error("UNSUPPORTED_TYPE", "Only PDF files are accepted.", 415)
    try:
        page_count, text = parse_pdf(content, file.filename)
    except ValueError as exc:
        item.state = SessionState.RESUME_FAILED
        db.commit()
        error("INVALID_PDF", str(exc), 422)

    profile = await extract_profile(text)
    if profile is None:
        profile = build_local_profile(text)

    resume = Resume(
        id=f"resume_{uuid.uuid4().hex}",
        session_id=session_id,
        original_filename=file.filename[:255],
        status="EXTRACTED",
        page_count=page_count,
        extracted_profile_json=profile,
    )
    db.add(resume)
    item.state = SessionState.PROFILE_READY
    db.commit()
    return {
        "status": "EXTRACTED",
        "page_count": page_count,
        "profile": profile,
        "provider": "Groq" if settings.groq_api_key else "local starter",
    }


@app.get("/api/v1/sessions/{session_id}")
def session_detail(session_id: str, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    questions = db.query(Question).filter(Question.session_id == session_id).order_by(Question.order_index).all()
    answers = db.query(Answer).join(Question).filter(Question.session_id == session_id).all()
    current = next((q for q in questions if q.id == item.current_question_id), None)
    return {
        "session_id": item.id,
        "name": item.name,
        "target_role": item.target_role,
        "state": item.state,
        "current_mode": item.current_mode,
        "progress": {"answered": len(answers), "total": len(questions)},
        "current_question": {"id": current.id, "text": current.text, "category": current.category} if current else None,
    }


@app.get("/api/v1/sessions/{session_id}/profile")
def get_profile(session_id: str, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    resume = db.query(Resume).filter(Resume.session_id == session_id).order_by(Resume.created_at.desc()).first()
    if not resume:
        error("PROFILE_NOT_READY", "Upload a resume first.", 409)
    return {"profile": resume.extracted_profile_json, "confirmed": resume.confirmed_at is not None}


@app.put("/api/v1/sessions/{session_id}/profile")
def confirm_profile(session_id: str, payload: ConfirmProfile, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    resume = db.query(Resume).filter(Resume.session_id == session_id).order_by(Resume.created_at.desc()).first()
    if not resume:
        error("PROFILE_NOT_READY", "Upload a resume first.", 409)
    profile = payload.model_dump()
    resume.extracted_profile_json = profile
    resume.confirmed_at = datetime.now(timezone.utc)
    item.state = SessionState.READY
    db.commit()
    return {"status": "CONFIRMED", "profile": profile}


@app.get("/api/v1/sessions/{session_id}/availability")
def availability(session_id: str, request: Request, db: Session = Depends(get_db)):
    get_session(db, session_id, owner_from_request(request))
    video = bool(settings.video_enabled and settings.bey_api_key and settings.livekit_url)
    return {"text": True, "video": video, "video_label": "Live avatar" if video else "Mock / unavailable"}


@app.post("/api/v1/sessions/{session_id}/start")
def start_interview(session_id: str, payload: StartInterview, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    if item.state not in (SessionState.READY, SessionState.INTERRUPTED):
        error("INVALID_STATE", "Confirm the resume profile before starting.", 409)
    if payload.mode not in ("text", "video"):
        error("INVALID_MODE", "Mode must be text or video.")

    resume = db.query(Resume).filter(Resume.session_id == session_id).first()
    profile = resume.extracted_profile_json if resume else {}
    existing = db.query(Question).filter(Question.session_id == session_id).count()
    if not existing:
        for index, plan in enumerate(starter_questions(item.target_role, profile), start=1):
            db.add(Question(
                id=plan["id"],
                session_id=session_id,
                order_index=index,
                category=plan["category"],
                difficulty=plan["difficulty"],
                text=plan["text"],
                criteria_json=plan["criteria_json"],
            ))
        db.flush()

    answered_ids = {a.question_id for a in db.query(Answer).join(Question).filter(Question.session_id == session_id).all()}
    questions = db.query(Question).filter(Question.session_id == session_id).order_by(Question.order_index).all()
    current = next((q for q in questions if q.id not in answered_ids), questions[0])
    item.current_mode = payload.mode
    item.current_question_id = current.id
    item.state = SessionState.IN_PROGRESS
    item.started_at = item.started_at or datetime.now(timezone.utc)
    db.commit()
    return {"question": {"id": current.id, "text": current.text, "category": current.category},
            "mode": payload.mode, "state": item.state}


@app.post("/api/v1/sessions/{session_id}/answers")
def submit_answer(session_id: str, payload: SubmitAnswer, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    if item.state != SessionState.IN_PROGRESS:
        error("INVALID_STATE", "Answer submission is not active.", 409)
    question = db.query(Question).filter(Question.id == payload.question_id, Question.session_id == session_id).first()
    if not question:
        error("QUESTION_NOT_FOUND", "Question not found.", 404)

    existing = db.query(Answer).filter(
        Answer.question_id == payload.question_id,
        Answer.client_turn_id == payload.client_turn_id,
    ).first()
    if existing:
        next_question = db.query(Question).filter(
            Question.session_id == session_id,
            Question.order_index > question.order_index,
        ).order_by(Question.order_index).first()
        return {"duplicate": True, "next_question": {"id": next_question.id, "text": next_question.text} if next_question else None,
                "state": item.state}

    db.add(Answer(
        id=f"answer_{uuid.uuid4().hex}",
        question_id=question.id,
        client_turn_id=payload.client_turn_id,
        answer_text=payload.answer.strip(),
        skipped=payload.skipped,
        source_mode=item.current_mode,
        transcript_confirmed=True,
    ))
    db.flush()
    next_question = db.query(Question).filter(
        Question.session_id == session_id,
        Question.order_index > question.order_index,
    ).order_by(Question.order_index).first()
    if next_question:
        item.current_question_id = next_question.id
    else:
        item.current_question_id = None
    db.commit()
    return {
        "duplicate": False,
        "next_question": {"id": next_question.id, "text": next_question.text, "category": next_question.category} if next_question else None,
        "state": "READY_TO_FINISH" if not next_question else item.state,
    }


@app.post("/api/v1/sessions/{session_id}/finish")
def finish(session_id: str, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    questions = db.query(Question).filter(Question.session_id == session_id).order_by(Question.order_index).all()
    answered = db.query(Answer).join(Question).filter(Question.session_id == session_id).all()
    if not answered:
        error("INSUFFICIENT_EVIDENCE", "Answer at least one question before finishing.", 409)
    item.state = SessionState.EVALUATING
    db.flush()

    question_items = []
    for question in questions:
        answer = next((a for a in answered if a.question_id == question.id), None)
        result = evaluate_answer(question.__dict__, answer.answer_text if answer else "", answer.skipped if answer else True)
        question_items.append({
            "question_id": question.id,
            "question": question.text,
            "answer": answer.answer_text if answer else "",
            "skipped": answer.skipped if answer else True,
            "score": result["score"],
            "ratings": result["ratings"],
            "evidence": result["evidence"],
            "feedback": result["feedback"],
            "stronger_answer": result["stronger_answer"],
        })

    encountered = [q for q in question_items if not q["skipped"] or q["answer"]]
    primary_scores = [q["score"] for q in encountered]
    answered_count = sum(1 for q in encountered if not q["skipped"])
    overall = None if answered_count < 3 else round(sum(primary_scores) / len(primary_scores), 1)
    completion = "COMPLETED" if len(answered) == len(questions) and answered_count == len(questions) else "INCOMPLETE"

    feedback = {
        "strengths": ["Clear effort to explain reasoning", "Relevant role practice", "Session evidence retained"],
        "gaps": ["Use more concrete examples", "State trade-offs", "Connect answers to project outcomes"],
        "study_topics": ["Core role fundamentals", "Systematic debugging", "Behavioral STAR answers"],
        "notice": "Local rule-based demonstration feedback. No hiring prediction is made.",
    }
    report = Report(
        id=f"report_{uuid.uuid4().hex}",
        session_id=session_id,
        overall_score=overall,
        breakdown_json={"questions": question_items, "answered_primary": answered_count,
                       "scheduled_primary": len(questions), "completion_status": completion},
        feedback_json=feedback,
        completion_status=completion,
        model_id=settings.groq_model if settings.groq_api_key else "local-evaluator-v1",
        rubric_version="rubric-v1",
        prompt_version="prompt-v1",
    )
    db.add(report)
    item.state = SessionState.COMPLETED
    item.finished_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "COMPLETED", "report_available": True}


@app.get("/api/v1/sessions/{session_id}/report")
def report(session_id: str, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    report_row = db.query(Report).filter(Report.session_id == session_id).first()
    if not report_row:
        return {"status": "PENDING", "report": None}
    return {
        "status": report_row.completion_status,
        "overall_score": report_row.overall_score,
        "breakdown": report_row.breakdown_json,
        "feedback": report_row.feedback_json,
        "metadata": {
            "candidate": item.name,
            "role": item.target_role,
            "mode": item.current_mode,
            "model": report_row.model_id,
            "rubric": report_row.rubric_version,
            "generated_at": report_row.generated_at.isoformat(),
        },
    }


@app.post("/api/v1/sessions/{session_id}/mode")
def switch_mode(session_id: str, payload: StartInterview, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    if payload.mode not in ("text", "video"):
        error("INVALID_MODE", "Mode must be text or video.")
    item.current_mode = payload.mode
    item.state = SessionState.INTERRUPTED if payload.mode == "text" else SessionState.IN_PROGRESS
    db.commit()
    return {"mode": payload.mode, "current_question_id": item.current_question_id}


@app.post("/api/v1/sessions/{session_id}/video/token")
def video_token(session_id: str, request: Request, db: Session = Depends(get_db)):
    item = get_session(db, session_id, owner_from_request(request))
    if not settings.video_enabled:
        error("VIDEO_UNAVAILABLE", "Live video is unavailable. Continue with text mode.", 503)
    return {"room": f"interview-{session_id}", "token": "livekit-token-placeholder",
            "url": settings.livekit_url, "expires_in": 300}


@app.delete("/api/v1/sessions/{session_id}", status_code=204)
def delete_session(session_id: str, request: Request, response: Response, db: Session = Depends(get_db)):
    owner_hash = owner_from_request(request)
    item = get_session(db, session_id, owner_hash)
    db.delete(item)
    db.commit()
    response.delete_cookie("isa_owner")
