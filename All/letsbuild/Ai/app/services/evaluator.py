"""Deterministic rubric v1 scoring and Groq-backed evaluation service."""

import logging
import uuid
from datetime import datetime, timezone
from typing import Dict, List, Optional

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.entities import Answer, EvaluationJob, InterviewSession, Question, Report, SessionState
from app.prompts.templates import EVALUATION_SYSTEM_PROMPT, PROMPT_VERSION, RUBRIC_VERSION, build_evaluation_user_prompt
from app.schemas.report import (
    CriterionBreakdown,
    LLMEvaluationBatch,
    LLMQuestionEvaluation,
    QuestionEvaluationOut,
    ReportResponse,
)
from app.services.groq_client import GroqClient, ProviderError

logger = logging.getLogger(__name__)

RUBRIC_WEIGHTS: Dict[str, int] = {
    "correctness_and_reasoning": 35,
    "relevance_and_completeness": 25,
    "applied_examples": 20,
    "communication_clarity": 20,
}

RUBRIC_LABELS: Dict[str, str] = {
    "correctness_and_reasoning": "Correctness & Reasoning",
    "relevance_and_completeness": "Relevance & Completeness",
    "applied_examples": "Applied Examples & Problem-Solving",
    "communication_clarity": "Communication Clarity",
}


def question_score(ratings: Dict[str, Optional[int]], weights: Dict[str, int] = RUBRIC_WEIGHTS) -> Optional[float]:
    """Compute weighted 0..100 score for a single primary question per PRD Section 11.1."""
    applicable = {k: v for k, v in ratings.items() if v is not None and k in weights}
    if not applicable:
        return None
    denominator = sum(weights[k] for k in applicable)
    if denominator == 0:
        return None
    for k, v in applicable.items():
        if not (0 <= v <= 4):
            raise ValueError(f"Rating for {k} must be between 0 and 4, got {v}")
    score = 100.0 * sum(weights[k] * applicable[k] / 4.0 for k in applicable) / denominator
    return round(score, 2)


def _normalize_ws(text: str) -> str:
    return " ".join(text.lower().split())


def _verify_evidence_excerpt(excerpt: str, combined_answer: str, skipped: bool) -> bool:
    """Ensure cited evidence actually appears in stored candidate answers."""
    if skipped:
        return True
    norm_excerpt = _normalize_ws(excerpt)
    if not norm_excerpt or norm_excerpt in ("no evidence", "question skipped", "n/a"):
        return True
    norm_answer = _normalize_ws(combined_answer)
    if norm_excerpt in norm_answer:
        return True
    # Allow minor punctuation differences by checking longest 4+ word window
    words = norm_excerpt.split()
    if len(words) >= 4:
        for i in range(len(words) - 3):
            phrase = " ".join(words[i : i + 4])
            if phrase in norm_answer:
                return True
    return False


def _determine_completion_status(
    primary_questions: List[Question],
) -> tuple[str, List[Question]]:
    """Determine completion_status and which primary questions are included in scoring."""
    settings = get_settings()
    encountered = [q for q in primary_questions if q.answer is not None]
    answered_non_skipped = [q for q in encountered if not q.answer.skipped and q.answer.answer_text.strip()]

    if len(encountered) == len(primary_questions) and len(primary_questions) > 0:
        return "COMPLETED", primary_questions

    if len(answered_non_skipped) >= settings.MIN_PROVISIONAL_SCORE_ANSWERS:
        return "INCOMPLETE", encountered

    return "INSUFFICIENT_EVIDENCE", encountered


async def evaluate_session(
    db: Session,
    session: InterviewSession,
    groq_client: GroqClient,
) -> Report:
    """Evaluate frozen session transcript and persist deterministic Report."""
    settings = get_settings()
    job = EvaluationJob(
        id=f"job_{uuid.uuid4().hex[:16]}",
        session_id=session.id,
        state="RUNNING",
        attempts=1,
    )
    db.add(job)
    session.state = SessionState.EVALUATING.value
    if session.finished_at is None:
        session.finished_at = datetime.now(timezone.utc)
    db.commit()

    questions = (
        db.query(Question)
        .filter(Question.session_id == session.id)
        .order_by(Question.order_index.asc())
        .all()
    )
    primary_questions = [q for q in questions if q.primary_question_id is None]
    followups_by_primary: Dict[str, List[Question]] = {}
    for q in questions:
        if q.primary_question_id:
            followups_by_primary.setdefault(q.primary_question_id, []).append(q)

    completion_status, scored_primaries = _determine_completion_status(primary_questions)

    # Build evaluation payload for encountered primary questions (or all if completed)
    eval_items = []
    combined_answers_by_qid: Dict[str, str] = {}
    skipped_by_qid: Dict[str, bool] = {}

    for pq in scored_primaries:
        ans = pq.answer
        is_skipped = ans is None or ans.skipped
        skipped_by_qid[pq.id] = is_skipped
        ans_text = "" if is_skipped else ans.answer_text

        fu_list = []
        fu_texts = []
        for fu in followups_by_primary.get(pq.id, []):
            if fu.answer is not None:
                fu_list.append(
                    {
                        "followup_question": fu.text,
                        "followup_answer": "[SKIPPED]" if fu.answer.skipped else fu.answer.answer_text,
                    }
                )
                if not fu.answer.skipped:
                    fu_texts.append(fu.answer.answer_text)

        combined_answers_by_qid[pq.id] = f"{ans_text} {' '.join(fu_texts)}".strip()
        eval_items.append(
            {
                "question_id": pq.id,
                "category": pq.category,
                "question_text": pq.text,
                "evaluation_criteria": (pq.criteria_json or {}).get("evaluation_criteria", []),
                "skipped": is_skipped,
                "candidate_answer": "[SKIPPED]" if is_skipped else ans_text,
                "followups": fu_list,
            }
        )

    # If no questions were answered at all, produce deterministic insufficient-evidence report without LLM
    if not eval_items:
        report = _save_report(
            db=db,
            session=session,
            job=job,
            overall_score=None,
            completion_status="INSUFFICIENT_EVIDENCE",
            breakdown=[],
            question_evals=[],
            top_strengths=["Completed session setup and onboarding."],
            top_gaps=["No interview questions were answered before ending the session."],
            recommended_topics=["Retry a full 6-question practice session to receive detailed rubric feedback."],
            model_id="deterministic-no-answers",
        )
        return report

    try:
        user_prompt = build_evaluation_user_prompt(session.target_role, eval_items)
        batch, _usage = await groq_client.complete_structured(
            EVALUATION_SYSTEM_PROMPT,
            user_prompt,
            LLMEvaluationBatch,
        )
    except ProviderError as exc:
        logger.error("evaluation_failed session=%s code=%s", session.id, exc.code)
        job.state = "FAILED"
        job.last_error_code = exc.code
        session.state = SessionState.EVALUATION_FAILED.value
        db.commit()
        raise

    eval_map: Dict[str, LLMQuestionEvaluation] = {e.question_id: e for e in batch.evaluations}

    question_evals: List[QuestionEvaluationOut] = []
    q_scores: List[float] = []
    criterion_ratings_acc: Dict[str, List[int]] = {k: [] for k in RUBRIC_WEIGHTS}

    for pq in scored_primaries:
        is_skipped = skipped_by_qid[pq.id]
        combined_ans = combined_answers_by_qid[pq.id]
        llm_eval = eval_map.get(pq.id)

        if is_skipped:
            ratings = {k: 0 for k in RUBRIC_WEIGHTS}
            q_sc = 0.0
            evidence = "Question skipped"
            feedback = "This question was skipped and received 0 across applicable criteria."
            sample = llm_eval.sample_stronger_answer if llm_eval else "Provide a structured response addressing the core question."
        else:
            if llm_eval is None:
                job.state = "FAILED"
                job.last_error_code = "MISSING_QUESTION_EVALUATION"
                session.state = SessionState.EVALUATION_FAILED.value
                db.commit()
                raise ProviderError("MISSING_QUESTION_EVALUATION", "Evaluation output missed a question.", 502, True)

            ratings = {}
            for k in RUBRIC_WEIGHTS:
                val = llm_eval.ratings.get(k)
                if val is not None:
                    ratings[k] = max(0, min(4, int(val)))
                else:
                    ratings[k] = None

            evidence = llm_eval.evidence_excerpt
            if not _verify_evidence_excerpt(evidence, combined_ans, skipped=False):
                evidence = combined_ans[:180] + ("..." if len(combined_ans) > 180 else "")

            q_sc = question_score(ratings, RUBRIC_WEIGHTS)
            feedback = llm_eval.concise_feedback
            sample = llm_eval.sample_stronger_answer

        if q_sc is not None:
            q_scores.append(q_sc)
        for k, v in ratings.items():
            if v is not None and k in criterion_ratings_acc:
                criterion_ratings_acc[k].append(v)

        question_evals.append(
            QuestionEvaluationOut(
                question_id=pq.id,
                order_index=pq.order_index,
                category=pq.category,
                question_text=pq.text,
                answer_text="[Skipped]" if is_skipped else combined_ans,
                skipped=is_skipped,
                score=q_sc,
                ratings=ratings,
                evidence_excerpt=evidence,
                concise_feedback=feedback,
                sample_stronger_answer=sample,
            )
        )

    if completion_status == "INSUFFICIENT_EVIDENCE":
        overall_score = None
    elif q_scores:
        overall_score = round(sum(q_scores) / len(q_scores), 1)
    else:
        overall_score = None

    breakdown: List[CriterionBreakdown] = []
    for k, weight in RUBRIC_WEIGHTS.items():
        vals = criterion_ratings_acc[k]
        avg_r = round(sum(vals) / len(vals), 2) if vals else None
        pct = round((avg_r / 4.0) * 100.0, 1) if avg_r is not None else None
        breakdown.append(
            CriterionBreakdown(
                criterion=k,
                label=RUBRIC_LABELS[k],
                weight_percent=weight,
                average_rating=avg_r,
                score_percent=pct,
            )
        )

    return _save_report(
        db=db,
        session=session,
        job=job,
        overall_score=overall_score,
        completion_status=completion_status,
        breakdown=breakdown,
        question_evals=question_evals,
        top_strengths=batch.top_strengths[:3],
        top_gaps=batch.top_gaps[:3],
        recommended_topics=batch.recommended_topics[:3],
        model_id=groq_client.model,
    )


def _save_report(
    db: Session,
    session: InterviewSession,
    job: EvaluationJob,
    overall_score: Optional[float],
    completion_status: str,
    breakdown: List[CriterionBreakdown],
    question_evals: List[QuestionEvaluationOut],
    top_strengths: List[str],
    top_gaps: List[str],
    recommended_topics: List[str],
    model_id: str,
) -> Report:
    existing = db.query(Report).filter(Report.session_id == session.id).first()
    if existing:
        db.delete(existing)
        db.flush()

    report = Report(
        id=f"rep_{uuid.uuid4().hex[:16]}",
        session_id=session.id,
        overall_score=overall_score,
        breakdown_json={"criteria": [b.model_dump() for b in breakdown]},
        feedback_json={
            "question_evaluations": [q.model_dump() for q in question_evals],
            "top_strengths": top_strengths,
            "top_gaps": top_gaps,
            "recommended_topics": recommended_topics,
        },
        completion_status=completion_status,
        model_id=model_id,
        rubric_version=RUBRIC_VERSION,
        prompt_version=PROMPT_VERSION,
    )
    db.add(report)
    job.state = "COMPLETED"
    job.last_error_code = None
    session.state = SessionState.COMPLETED.value
    db.commit()
    db.refresh(report)
    return report


def build_report_response(db: Session, session: InterviewSession, report: Report) -> ReportResponse:
    questions = db.query(Question).filter(Question.session_id == session.id).all()
    primary_questions = [q for q in questions if q.primary_question_id is None]
    answered_primary = sum(
        1 for q in primary_questions if q.answer is not None and not q.answer.skipped and q.answer.answer_text.strip()
    )
    modes_used = sorted({q.answer.source_mode for q in questions if q.answer is not None})
    if not modes_used and session.current_mode:
        modes_used = [session.current_mode]

    duration_seconds = None
    if session.started_at and session.finished_at:
        s_at = session.started_at.replace(tzinfo=timezone.utc) if session.started_at.tzinfo is None else session.started_at
        f_at = session.finished_at.replace(tzinfo=timezone.utc) if session.finished_at.tzinfo is None else session.finished_at
        duration_seconds = max(0, int((f_at - s_at).total_seconds()))

    return ReportResponse(
        session_id=session.id,
        candidate_name=session.name,
        target_role=session.target_role,
        modes_used=modes_used,
        completion_status=report.completion_status,
        overall_score=report.overall_score,
        answered_primary_questions=answered_primary,
        total_primary_questions=len(primary_questions),
        duration_seconds=duration_seconds,
        criterion_breakdown=[CriterionBreakdown(**c) for c in report.breakdown_json.get("criteria", [])],
        question_evaluations=[
            QuestionEvaluationOut(**qe) for qe in report.feedback_json.get("question_evaluations", [])
        ],
        top_strengths=report.feedback_json.get("top_strengths", []),
        top_gaps=report.feedback_json.get("top_gaps", []),
        recommended_topics=report.feedback_json.get("recommended_topics", []),
        model_id=report.model_id,
        rubric_version=report.rubric_version,
        prompt_version=report.prompt_version,
        generated_at=report.generated_at,
    )
