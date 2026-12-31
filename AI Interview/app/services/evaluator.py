import re
from app.services.interview_engine import WEIGHTS


def evaluate_answer(question: dict, answer: str, skipped: bool) -> dict:
    if skipped or not answer.strip():
        ratings = {key: 0 for key in WEIGHTS}
        evidence = ""
    else:
        words = len(re.findall(r"\b[\w'-]+\b", answer))
        technical_markers = sum(bool(re.search(token, answer, re.I)) for token in
                                ["why", "because", "example", "implemented", "trade-off", "test",
                                 "data", "api", "database", "debug", "result", "learn"])
        clarity = 3 if 20 <= words <= 300 else (2 if words < 20 else 3)
        correctness = 3 if technical_markers >= 2 else 2
        relevance = 3 if words >= 25 else 2
        examples = 3 if technical_markers >= 3 else 2
        ratings = {
            "correctness": correctness,
            "relevance": relevance,
            "examples": examples,
            "clarity": clarity,
        }
        evidence = answer[:180]

    denominator = sum(WEIGHTS.values())
    score = round(100 * sum(WEIGHTS[k] * ratings[k] / 4 for k in WEIGHTS) / denominator, 1)
    return {
        "ratings": ratings,
        "score": score,
        "evidence": evidence,
        "feedback": (
            "Add a concrete result and explain your reasoning."
            if score < 70 else
            "A relevant answer with a clear explanation."
        ),
        "stronger_answer": "Structure your answer with the situation, your specific action, and the measurable or learned result.",
    }
