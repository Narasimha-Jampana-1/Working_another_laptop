from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_home_page():
    response = client.get("/")
    assert response.status_code == 200
    assert "Interview Studio AI" in response.text


def test_create_session_validates_and_sets_cookie():
    invalid = client.post("/api/v1/sessions", json={"name": "", "target_role": "Developer"})
    assert invalid.status_code == 422

    response = client.post(
        "/api/v1/sessions",
        json={"name": "Narasimha", "target_role": "Python Full Stack Developer"},
    )
    assert response.status_code == 201
    assert response.json()["state"] == "DRAFT"
    assert "isa_owner" in response.cookies


def test_video_is_unavailable_when_not_configured():
    response = client.post(
        "/api/v1/sessions",
        json={"name": "Test", "target_role": "Backend Developer"},
    )
    session_id = response.json()["session_id"]
    result = client.post(f"/api/v1/sessions/{session_id}/video/token")
    assert result.status_code == 503
