# Interview Studio AI

AI-Powered Mock Interview Platform built with Python, FastAPI, SQLAlchemy, PyMuPDF, Groq, LiveKit, and Beyond Presence.

## Features

- **Personalized Onboarding**: Candidate name, target role (suggestions + custom), and text-based PDF resume upload (up to 5 MB, 10 pages).
- **Local PDF Parsing & PII Redaction**: Extracts text per page with PyMuPDF (`fitz`) and redacts email, phone, and street address before AI analysis.
- **Structured Profile Review**: Groq extracts skills, projects, education, experience, and certifications with page citations; candidates review and edit before starting.
- **Text & Video Interview Modes**:
  - **Text Chatbot**: Multi-turn, one question at a time, skip support, up to 2 adaptive follow-ups, idempotent turn submission, and browser-refresh recovery.
  - **Interactive Video Avatar**: LiveKit WebRTC + Beyond Presence `AvatarSession` + Groq STT/TTS via a separate Python worker (`agent/worker.py`), with live captions, editable transcripts, and seamless fallback to text mode.
- **Deterministic Rubric Scoring (v1)**: Anchored 0–4 ratings across 4 weighted criteria (35% Correctness & Reasoning, 25% Relevance & Completeness, 20% Applied Examples, 20% Communication Clarity), with exact Python aggregation and evidence verification.
- **Privacy & Control**: HttpOnly owner-bound session cookies, no raw resume file storage, immediate session deletion (`DELETE /api/v1/sessions/{id}`).

## Architecture

```
Browser UI  --HTTPS REST-->  FastAPI (/api/v1)  -->  Interview Engine  -->  Groq LLM
                                    |                       |
                                    v                       v
                              SQLite / PostgreSQL     Report Evaluator
                                    ^
LiveKit Room <--WebRTC-->  agent/worker.py (Bey Avatar + Groq STT/TTS)
```

## Setup

1. Create and activate virtual environment:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. Configure environment:
   ```powershell
   Copy-Item .env.example .env
   ```
   Fill in `GROQ_API_KEY`, `SESSION_SECRET`, and (if enabling video) `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `BEY_API_KEY`, `BEY_AVATAR_ID`, and set `VIDEO_ENABLED=true`.

3. Run the FastAPI server:
   ```powershell
   uvicorn app.main:app --reload --port 8000
   ```
   Open http://127.0.0.1:8000 in your browser. Interactive OpenAPI docs are at http://127.0.0.1:8000/docs.

4. (Optional) Run the LiveKit / Beyond Presence voice worker in a separate terminal:
   ```powershell
   python -m agent.worker start
   ```

## Running Tests

```powershell
pytest -v
```
