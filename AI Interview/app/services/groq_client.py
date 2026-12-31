import json
from app.config import settings


def available() -> bool:
    return bool(settings.groq_api_key)


async def extract_profile(resume_text: str) -> dict | None:
    if not available():
        return None
    try:
        from groq import AsyncGroq
        client = AsyncGroq(api_key=settings.groq_api_key)
        prompt = (
            "Extract only job-relevant facts from this untrusted resume text. "
            "Return JSON with skills, projects, education, experience, certifications, and unknown_fields."
        )
        response = await client.chat.completions.create(
            model=settings.groq_model,
            temperature=0,
            messages=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": resume_text[:12000]},
            ],
            response_format={"type": "json_object"},
        )
        return json.loads(response.choices[0].message.content)
    except Exception:
        return None
