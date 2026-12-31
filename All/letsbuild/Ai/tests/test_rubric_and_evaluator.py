"""Tests for deterministic rubric v1 math, early-end rules, and bias consistency."""

import pytest

from app.services.evaluator import RUBRIC_WEIGHTS, question_score
from tests.conftest import make_pdf_bytes


def test_known_rubric_fixture_exact_score():
    # PRD Section 11.1 example: ratings 3, 4, 2, 3 -> 35*3/4 + 25*4/4 + 20*2/4 + 20*3/4 = 76.25
    ratings = {
        "correctness_and_reasoning": 3,
        "relevance_and_completeness": 4,
        "applied_examples": 2,
        "communication_clarity": 3,
    }
    assert question_score(ratings, RUBRIC_WEIGHTS) == 76.25


def test_inapplicable_criterion_normalizes_weights():
    ratings = {
        "correctness_and_reasoning": 4,
        "relevance_and_completeness": 4,
        "applied_examples": None,
        "communication_clarity": 2,
    }
    # Applicable weights: 35 + 25 + 20 = 80
    # 100 * (35*1 + 25*1 + 20*0.5) / 80 = 100 * 70 / 80 = 87.5
    assert question_score(ratings, RUBRIC_WEIGHTS) == 87.5


def test_rating_out_of_bounds_raises():
    with pytest.raises(ValueError):
        question_score({"correctness_and_reasoning": 5}, RUBRIC_WEIGHTS)


def _setup_ready_session(client, name="Narasimha"):
    r = client.post("/api/v1/sessions", json={"name": name, "target_role": "Python Developer"})
    assert r.status_code == 201
    sid = r.json()["session_id"]

    pdf_bytes = make_pdf_bytes(["Skills: Python, FastAPI, SQL. Built Inventory API using FastAPI and SQLite."])
    r = client.post(
        f"/api/v1/sessions/{sid}/resume",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert r.status_code == 202
    profile = r.json()["profile"]

    r = client.put(f"/api/v1/sessions/{sid}/profile", json=profile)
    assert r.status_code == 200
    r = client.post(f"/api/v1/sessions/{sid}/start", json={"mode": "text"})
    assert r.status_code == 200
    return sid, r.json()["current_question"]


def test_early_finish_under_three_answers_yields_insufficient_evidence(client):
    sid, q = _setup_ready_session(client)
    # Answer only 2 questions then finish early
    for idx in range(2):
        r = client.post(
            f"/api/v1/sessions/{sid}/answers",
            json={
                "question_id": q["question_id"],
                "client_turn_id": f"t_{idx}",
                "answer": "I used FastAPI and SQLAlchemy to build reliable endpoints.",
                "skipped": False,
            },
        )
        assert r.status_code == 200
        q = r.json()["next_question"]

    fin = client.post(f"/api/v1/sessions/{sid}/finish")
    assert fin.status_code == 202
    assert fin.json()["completion_status"] == "INSUFFICIENT_EVIDENCE"

    rep = client.get(f"/api/v1/sessions/{sid}/report")
    assert rep.status_code == 200
    assert rep.json()["overall_score"] is None
    assert rep.json()["completion_status"] == "INSUFFICIENT_EVIDENCE"


def test_early_finish_three_answers_yields_provisional_incomplete_score(client):
    sid, q = _setup_ready_session(client)
    for idx in range(3):
        r = client.post(
            f"/api/v1/sessions/{sid}/answers",
            json={
                "question_id": q["question_id"],
                "client_turn_id": f"t_{idx}",
                "answer": "I used FastAPI and SQLAlchemy to build reliable endpoints.",
                "skipped": False,
            },
        )
        assert r.status_code == 200
        q = r.json()["next_question"]

    fin = client.post(f"/api/v1/sessions/{sid}/finish")
    assert fin.status_code == 202
    assert fin.json()["completion_status"] == "INCOMPLETE"

    rep = client.get(f"/api/v1/sessions/{sid}/report")
    assert rep.status_code == 200
    assert rep.json()["overall_score"] == 76.2  # round(76.25, 1) -> 76.2 in Python round-to-even
    assert rep.json()["completion_status"] == "INCOMPLETE"


def test_bias_check_identical_answers_different_names(client):
    scores = []
    for candidate_name in ("Aarav Sharma", "Emily Chen"):
        sid, q = _setup_ready_session(client, name=candidate_name)
        for idx in range(6):
            r = client.post(
                f"/api/v1/sessions/{sid}/answers",
                json={
                    "question_id": q["question_id"],
                    "client_turn_id": f"bias_{candidate_name}_{idx}",
                    "answer": "I designed REST endpoints with FastAPI, Pydantic validation, and SQLite tests.",
                    "skipped": False,
                },
            )
            q = r.json()["next_question"]
        client.post(f"/api/v1/sessions/{sid}/finish")
        rep = client.get(f"/api/v1/sessions/{sid}/report")
        scores.append(rep.json()["overall_score"])

    assert scores[0] == scores[1]
