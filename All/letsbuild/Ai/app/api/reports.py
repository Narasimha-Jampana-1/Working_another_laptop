"""Report retrieval and evaluation retry endpoints."""

from fastapi import APIRouter, Depends, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.api.deps import APIError, get_authorized_session, get_groq_client
from app.database import get_db
from app.models.entities import InterviewSession, Report, SessionState
from app.schemas.interview import FinishSessionResponse
from app.schemas.report import ReportResponse
from app.services.evaluator import build_report_response, evaluate_session
from app.services.groq_client import GroqClient, ProviderError

router = APIRouter(prefix="/api/v1/sessions/{session_id}", tags=["reports"])


@router.get("/report", response_model=ReportResponse)
def get_report(
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
) -> ReportResponse | Response:
    if session.state == SessionState.EVALUATING.value:
        return JSONResponse(
            status_code=status.HTTP_202_ACCEPTED,
            content={"session_id": session.id, "state": session.state, "status": "EVALUATION_PENDING"},
        )

    if session.state == SessionState.EVALUATION_FAILED.value:
        raise APIError(
            "EVALUATION_FAILED",
            "Evaluation failed due to an AI provider issue. Your answers are preserved; please retry.",
            status_code=503,
            retryable=True,
        )

    report = db.query(Report).filter(Report.session_id == session.id).first()
    if report is None:
        raise APIError("REPORT_NOT_READY", "Report has not been generated yet.", status_code=404)

    return build_report_response(db, session, report)


@router.post("/evaluation/retry", response_model=FinishSessionResponse, status_code=status.HTTP_202_ACCEPTED)
async def retry_evaluation(
    session: InterviewSession = Depends(get_authorized_session),
    db: Session = Depends(get_db),
    groq_client: GroqClient = Depends(get_groq_client),
) -> FinishSessionResponse:
    if session.state not in (SessionState.EVALUATION_FAILED.value, SessionState.EVALUATING.value):
        raise APIError(
            "INVALID_STATE",
            f"Evaluation retry is not valid when session is in state {session.state}.",
            status_code=409,
        )

    try:
        report = await evaluate_session(db, session, groq_client)
    except ProviderError as exc:
        raise APIError(exc.code, exc.message, status_code=exc.status_code, retryable=exc.retryable) from exc

    return FinishSessionResponse(
        session_id=session.id,
        state=session.state,
        completion_status=report.completion_status,
        report_ready=True,
    )
