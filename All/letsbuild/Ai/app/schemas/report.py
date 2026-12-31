"""Evaluation and report schemas."""

from datetime import datetime
from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, Field


class LLMQuestionEvaluation(BaseModel):
    question_id: str
    ratings: Dict[str, Optional[int]] = Field(
        ...,
        description="Keys: correctness_and_reasoning, relevance_and_completeness, applied_examples, communication_clarity. Values 0..4 or null if inapplicable.",
    )
    evidence_excerpt: str = Field(default="", max_length=400)
    concise_feedback: str = Field(..., min_length=1, max_length=600)
    sample_stronger_answer: str = Field(..., min_length=1, max_length=1000)


class LLMEvaluationBatch(BaseModel):
    evaluations: List[LLMQuestionEvaluation]
    top_strengths: List[str] = Field(..., min_length=1, max_length=3)
    top_gaps: List[str] = Field(..., min_length=1, max_length=3)
    recommended_topics: List[str] = Field(..., min_length=1, max_length=3)


class CriterionBreakdown(BaseModel):
    criterion: str
    label: str
    weight_percent: int
    average_rating: Optional[float] = None
    score_percent: Optional[float] = None


class QuestionEvaluationOut(BaseModel):
    question_id: str
    order_index: int
    category: str
    question_text: str
    answer_text: str
    skipped: bool
    score: Optional[float] = None
    ratings: Dict[str, Optional[int]] = Field(default_factory=dict)
    evidence_excerpt: str = ""
    concise_feedback: str = ""
    sample_stronger_answer: str = ""


class ReportResponse(BaseModel):
    session_id: str
    candidate_name: str
    target_role: str
    modes_used: List[str]
    completion_status: Literal["COMPLETED", "INCOMPLETE", "INSUFFICIENT_EVIDENCE"]
    overall_score: Optional[float] = None
    answered_primary_questions: int
    total_primary_questions: int
    duration_seconds: Optional[int] = None
    criterion_breakdown: List[CriterionBreakdown]
    question_evaluations: List[QuestionEvaluationOut]
    top_strengths: List[str]
    top_gaps: List[str]
    recommended_topics: List[str]
    model_id: str
    rubric_version: str
    prompt_version: str
    generated_at: datetime
    disclaimer: str = (
        "AI-generated practice feedback for learning purposes only. "
        "This score reflects performance in this single mock session and is not a hiring decision or employability prediction."
    )
