# Interview Studio AI

An AI-powered mock interview platform built with FastAPI, SQLite, Jinja2, HTML, CSS, and JavaScript.

## Features

- Name and target-role onboarding
- PDF resume validation and text extraction
- Reviewable structured resume profile
- Text-based personalized six-question interview
- Idempotent answer submission
- Deterministic rubric-based reporting
- Local fallback when Groq credentials are unavailable
- Secure HttpOnly session ownership
- Session deletion
- Video mode availability endpoint with text fallback

## Setup

```powershell
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000`.

Configure `GROQ_API_KEY` in `.env` to enable Groq resume extraction. Configure `GROQ_MODEL` as needed.

## Test

```powershell
python -m pytest -q
```

## API

Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

The live video integration is intentionally disabled until Beyond Presence, LiveKit, STT, and TTS credentials and quota are verified. Text mode remains fully usable.
