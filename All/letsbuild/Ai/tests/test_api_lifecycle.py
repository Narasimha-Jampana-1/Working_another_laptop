"""End-to-end API lifecycle, idempotency, auth isolation, fallback, and deletion tests."""

from fastapi.testclient import TestClient

from app.api.deps import get_groq_client
from app.database import get_db
from app.main import create_app
from tests.conftest import FakeGroqClient, make_pdf_bytes


def test_health_and_frontend_page(client):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    home = client.get("/")
    assert home.status_code == 200
    assert "Interview Studio AI" in home.text


def test_full_text_interview_lifecycle_with_skip_and_duplicate_idempotency(client):
    # 1. Create session
    r = client.post("/api/v1/sessions", json={"name": "Narasimha", "target_role": "Python Full Stack Developer"})
    assert r.status_code == 201
    sid = r.json()["session_id"]

    # 2. Upload resume
    pdf_bytes = make_pdf_bytes(["Skills: Python, FastAPI, SQL.\nProjects: Inventory API with FastAPI."])
    r = client.post(
        f"/api/v1/sessions/{sid}/resume",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert r.status_code == 202
    profile = r.json()["profile"]

    # 3. Confirm profile
    r = client.put(f"/api/v1/sessions/{sid}/profile", json=profile)
    assert r.status_code == 200
    assert r.json()["confirmed"] is True

    # 4. Availability
    avail = client.get(f"/api/v1/sessions/{sid}/availability")
    assert avail.status_code == 200
    assert avail.json()["text_available"] is True
    assert avail.json()["video_available"] is False

    # 5. Start text interview
    start = client.post(f"/api/v1/sessions/{sid}/start", json={"mode": "text"})
    assert start.status_code == 200
    q = start.json()["current_question"]

    # 6. Duplicate submission with same client_turn_id
    ans_payload = {
        "question_id": q["question_id"],
        "client_turn_id": "turn_unique_1",
        "answer": "I enjoy building scalable Python backends with FastAPI.",
        "skipped": False,
    }
    first = client.post(f"/api/v1/sessions/{sid}/answers", json=ans_payload)
    assert first.status_code == 200
    assert first.json()["duplicate"] is False

    dup = client.post(f"/api/v1/sessions/{sid}/answers", json=ans_payload)
    assert dup.status_code == 200
    assert dup.json()["duplicate"] is True
    assert dup.json()["answered_primary_questions"] == 1

    # 7. Refresh recovery check
    detail = client.get(f"/api/v1/sessions/{sid}")
    assert detail.status_code == 200
    assert len(detail.json()["committed_turns"]) == 1
    assert detail.json()["current_question"]["question_id"] == first.json()["next_question"]["question_id"]

    # 8. Answer remaining 5 questions (skip 1 of them)
    q = first.json()["next_question"]
    for idx in range(2, 7):
        is_skip = idx == 5
        res = client.post(
            f"/api/v1/sessions/{sid}/answers",
            json={
                "question_id": q["question_id"],
                "client_turn_id": f"turn_{idx}",
                "answer": "" if is_skip else "I used SQLAlchemy and pytest to verify endpoint behavior.",
                "skipped": is_skip,
            },
        )
        assert res.status_code == 200
        q = res.json()["next_question"]

    assert q is None

    # 9. Finish and fetch report
    fin = client.post(f"/api/v1/sessions/{sid}/finish")
    assert fin.status_code == 202
    assert fin.json()["report_ready"] is True

    rep = client.get(f"/api/v1/sessions/{sid}/report")
    assert rep.status_code == 200
    data = rep.json()
    assert data["completion_status"] == "COMPLETED"
    assert len(data["question_evaluations"]) == 6
    assert data["question_evaluations"][4]["skipped"] is True
    assert data["question_evaluations"][4]["score"] == 0.0

    # 10. Delete session and verify access revoked
    d = client.delete(f"/api/v1/sessions/{sid}")
    assert d.status_code == 204
    after = client.get(f"/api/v1/sessions/{sid}")
    assert after.status_code in (401, 404)


def test_cross_owner_access_forbidden(db_session_factory, fake_groq):
    app = create_app()

    def override_db():
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_groq_client] = lambda: fake_groq

    with TestClient(app) as client_a, TestClient(app) as client_b:
        r = client_a.post("/api/v1/sessions", json={"name": "Owner A", "target_role": "Backend Engineer"})
        sid = r.json()["session_id"]

        # Owner B has no cookie -> 401
        assert client_b.get(f"/api/v1/sessions/{sid}").status_code == 401

        # Owner B creates their own session to get a valid cookie, then tries Owner A's session -> 403
        client_b.post("/api/v1/sessions", json={"name": "Owner B", "target_role": "Data Analyst"})
        assert client_b.get(f"/api/v1/sessions/{sid}").status_code == 403


def test_evaluation_failure_preserves_answers_and_allows_retry(db_session_factory):
    failing_groq = FakeGroqClient(fail_evaluation=True)
    app = create_app()

    def override_db():
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_groq_client] = lambda: failing_groq

    with TestClient(app) as tc:
        r = tc.post("/api/v1/sessions", json={"name": "Retry User", "target_role": "Python Developer"})
        sid = r.json()["session_id"]
        pdf = make_pdf_bytes(["Skills: Python, SQL. Projects: Demo API."])
        prof = tc.post(f"/api/v1/sessions/{sid}/resume", files={"file": ("r.pdf", pdf, "application/pdf")}).json()["profile"]
        tc.put(f"/api/v1/sessions/{sid}/profile", json=prof)
        q = tc.post(f"/api/v1/sessions/{sid}/start", json={"mode": "text"}).json()["current_question"]

        for idx in range(6):
            res = tc.post(
                f"/api/v1/sessions/{sid}/answers",
                json={
                    "question_id": q["question_id"],
                    "client_turn_id": f"rt_{idx}",
                    "answer": "Detailed Python answer with examples.",
                    "skipped": False,
                },
            )
            q = res.json()["next_question"]

        # Finish fails with 429 due to simulated provider rate limit
        fin = tc.post(f"/api/v1/sessions/{sid}/finish")
        assert fin.status_code == 429
        assert tc.get(f"/api/v1/sessions/{sid}/report").status_code == 503

        # Provider recovers -> retry evaluation succeeds without losing answers
        failing_groq.fail_evaluation = False
        retry = tc.post(f"/api/v1/sessions/{sid}/evaluation/retry")
        assert retry.status_code == 202
        rep = tc.get(f"/api/v1/sessions/{sid}/report")
        assert rep.status_code == 200
        assert rep.json()["overall_score"] == 76.2


def test_adaptive_followup_cap_and_mode_switch(db_session_factory):
    fu_groq = FakeGroqClient(trigger_followup=True)
    app = create_app()

    def override_db():
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_groq_client] = lambda: fu_groq

    with TestClient(app) as tc:
        sid = tc.post("/api/v1/sessions", json={"name": "FU User", "target_role": "Python Developer"}).json()["session_id"]
        pdf = make_pdf_bytes(["Skills: Python, FastAPI. Projects: Inventory API."])
        prof = tc.post(f"/api/v1/sessions/{sid}/resume", files={"file": ("r.pdf", pdf, "application/pdf")}).json()["profile"]
        tc.put(f"/api/v1/sessions/{sid}/profile", json=prof)
        q = tc.post(f"/api/v1/sessions/{sid}/start", json={"mode": "text"}).json()["current_question"]

        # Answer Q1 -> triggers follow-up #1
        res1 = tc.post(
            f"/api/v1/sessions/{sid}/answers",
            json={
                "question_id": q["question_id"],
                "client_turn_id": "fu_1",
                "answer": "I have built several Python APIs using FastAPI.",
                "skipped": False,
            },
        )
        assert res1.status_code == 200
        assert res1.json()["next_question"]["is_followup"] is True
        assert res1.json()["followups_used"] == 1

        # Switch mode preserves turns and current follow-up question
        sw = tc.post(f"/api/v1/sessions/{sid}/mode", json={"target_mode": "text"})
        assert sw.status_code == 200
        assert sw.json()["current_question"]["question_id"] == res1.json()["next_question"]["question_id"]
