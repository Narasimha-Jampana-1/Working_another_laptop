"""Pytest fixtures: isolated SQLite DB, TestClient, PDF builders, and mocked GroqClient."""

import io
import os
from typing import Any, Type

import fitz
import pytest
from fastapi.testclient import TestClient
from pydantic import BaseModel
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_interviews.db")
os.environ.setdefault("SESSION_SECRET", "test-session-secret-for-pytest")
os.environ.setdefault("INTERNAL_AGENT_SECRET", "test-agent-secret-for-pytest")
os.environ.setdefault("VIDEO_ENABLED", "false")

from app.api.deps import get_groq_client
from app.database import Base, get_db
from app.main import create_app
from app.schemas.interview import QuestionPlanItem, QuestionPlanResponse
from app.schemas.report import LLMEvaluationBatch, LLMQuestionEvaluation
from app.schemas.resume import EducationItem, ProjectItem, ResumeProfile, SkillItem
from app.services.groq_client import GroqClient, ProviderRateLimitError
from app.services.interview_engine import FollowupDecision


class FakeGroqClient(GroqClient):
    """Deterministic in-memory GroqClient mock for unit and integration tests."""

    def __init__(self, fail_evaluation: bool = False, trigger_followup: bool = False):
        super().__init__(api_key="test-key", model="test-groq-model")
        self.fail_evaluation = fail_evaluation
        self.trigger_followup = trigger_followup
        self.calls: list[str] = []

    async def complete_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        schema: Type[BaseModel],
    ) -> tuple[Any, dict]:
        self.calls.append(schema.__name__)

        if schema is ResumeProfile:
            return (
                ResumeProfile(
                    skills=[
                        SkillItem(name="Python", source_page=1, evidence="Skills: Python, FastAPI, SQL"),
                        SkillItem(name="FastAPI", source_page=1, evidence="Built FastAPI REST APIs"),
                    ],
                    projects=[
                        ProjectItem(
                            name="Inventory API",
                            technologies=["FastAPI", "SQLite"],
                            summary="Built product inventory endpoints with tests.",
                            source_page=1,
                        )
                    ],
                    education=[
                        EducationItem(
                            qualification="B.Tech",
                            field="Computer Science",
                            institution="State Engineering College",
                            source_page=1,
                        )
                    ],
                    experience=[],
                    certifications=[],
                    unknown_fields=["experience", "certifications"],
                ),
                {"total_tokens": 120},
            )

        if schema is QuestionPlanResponse:
            return (
                QuestionPlanResponse(
                    questions=[
                        QuestionPlanItem(
                            category="introduction",
                            difficulty="easy",
                            grounded_topic="Role motivation",
                            rationale="Opening question",
                            text="Introduce yourself and explain why you are targeting this Python role.",
                            evaluation_criteria=["Clarity", "Motivation"],
                        ),
                        QuestionPlanItem(
                            category="foundational_knowledge",
                            difficulty="medium",
                            grounded_topic="HTTP & REST",
                            rationale="Core backend knowledge",
                            text="Explain the difference between PUT and PATCH in REST APIs.",
                            evaluation_criteria=["Accuracy", "Examples"],
                        ),
                        QuestionPlanItem(
                            category="resume_skill_deep_dive",
                            difficulty="medium",
                            grounded_topic="Python & FastAPI",
                            rationale="Verify confirmed skill",
                            text="How does FastAPI use Pydantic for request validation?",
                            evaluation_criteria=["Depth", "Clarity"],
                        ),
                        QuestionPlanItem(
                            category="project_contribution",
                            difficulty="medium",
                            grounded_topic="Inventory API",
                            rationale="Assess project ownership",
                            text="In your Inventory API project, how did you structure database models and tests?",
                            evaluation_criteria=["Ownership", "Design"],
                        ),
                        QuestionPlanItem(
                            category="practical_scenario",
                            difficulty="hard",
                            grounded_topic="Performance debugging",
                            rationale="Troubleshooting",
                            text="If an API endpoint suddenly slows down in production, how do you diagnose it?",
                            evaluation_criteria=["Methodology", "Trade-offs"],
                        ),
                        QuestionPlanItem(
                            category="behavioral",
                            difficulty="medium",
                            grounded_topic="Teamwork",
                            rationale="Behavioral",
                            text="Describe a time you resolved a disagreement in a team project.",
                            evaluation_criteria=["Collaboration", "Outcome"],
                        ),
                    ]
                ),
                {"total_tokens": 250},
            )

        if schema is FollowupDecision:
            if self.trigger_followup:
                return (
                    FollowupDecision(
                        should_followup=True,
                        followup_text="Can you give a concrete example of that in your Inventory API?",
                        rationale="Probe for specific example.",
                    ),
                    {"total_tokens": 40},
                )
            return FollowupDecision(should_followup=False, followup_text="", rationale="Sufficient"), {"total_tokens": 30}

        if schema is LLMEvaluationBatch:
            if self.fail_evaluation:
                raise ProviderRateLimitError("Simulated 429 during evaluation")

            import json

            marker = "Questions and Candidate Transcripts:\n"
            raw_json = user_prompt.split(marker, 1)[1]
            items = json.loads(raw_json)
            evals = []
            for item in items:
                ans = item["candidate_answer"]
                excerpt = "Question skipped" if item["skipped"] else ans[:60]
                evals.append(
                    LLMQuestionEvaluation(
                        question_id=item["question_id"],
                        ratings={
                            "correctness_and_reasoning": 0 if item["skipped"] else 3,
                            "relevance_and_completeness": 0 if item["skipped"] else 4,
                            "applied_examples": 0 if item["skipped"] else 2,
                            "communication_clarity": 0 if item["skipped"] else 3,
                        },
                        evidence_excerpt=excerpt,
                        concise_feedback="Solid explanation; add more metrics next time.",
                        sample_stronger_answer="A stronger answer would quantify latency improvements and edge cases.",
                    )
                )
            return (
                LLMEvaluationBatch(
                    evaluations=evals,
                    top_strengths=["Clear communication", "Good FastAPI fundamentals", "Structured answers"],
                    top_gaps=["More quantitative metrics", "Deeper trade-off analysis", "Testing edge cases"],
                    recommended_topics=["SQL indexing", "Async Python profiling", "API rate limiting"],
                ),
                {"total_tokens": 300},
            )

        raise AssertionError(f"Unexpected schema {schema}")


def make_pdf_bytes(pages: list[str]) -> bytes:
    """Create a valid in-memory PDF with the given page texts."""
    doc = fitz.open()
    for text in pages:
        page = doc.new_page()
        if text:
            page.insert_text((72, 72), text)
    buf = io.BytesIO()
    doc.save(buf)
    doc.close()
    return buf.getvalue()


@pytest.fixture()
def db_session_factory(tmp_path):
    db_file = tmp_path / "test.db"
    eng = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False}, future=True)

    @event.listens_for(eng, "connect")
    def _pragma(dbapi_conn, _):
        cur = dbapi_conn.cursor()
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()

    Base.metadata.create_all(bind=eng)
    TestingSessionLocal = sessionmaker(bind=eng, autoflush=False, autocommit=False, expire_on_commit=False)
    yield TestingSessionLocal
    eng.dispose()


@pytest.fixture()
def fake_groq():
    return FakeGroqClient()


@pytest.fixture()
def client(db_session_factory, fake_groq):
    app = create_app()

    def override_get_db():
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_groq_client] = lambda: fake_groq

    with TestClient(app) as tc:
        yield tc
