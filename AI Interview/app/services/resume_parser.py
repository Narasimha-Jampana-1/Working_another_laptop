import fitz
import re


def parse_pdf(content: bytes, filename: str) -> tuple[int, str]:
    if content[:5] != b"%PDF-":
        raise ValueError("The file signature is not a PDF.")
    if len(content) > 5 * 1024 * 1024:
        raise ValueError("PDF exceeds the 5 MB limit.")

    try:
        doc = fitz.open(stream=content, filetype="pdf")
        if doc.is_encrypted:
            doc.close()
            raise ValueError("Encrypted PDFs are not supported.")
        if doc.page_count > 10:
            doc.close()
            raise ValueError("PDF exceeds the 10-page limit.")

        parts = []
        for index, page in enumerate(doc):
            text = page.get_text("text").strip()
            if text:
                parts.append(f"[PAGE {index + 1}] {text}")
        doc.close()
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError("The PDF could not be parsed.") from exc

    if not parts:
        raise ValueError("This PDF contains no selectable text. Upload a text-based PDF.")
    normalized = re.sub(r"\s+", " ", "\n".join(parts)).strip()
    return len(parts), normalized


def build_local_profile(text: str) -> dict:
    text_lower = text.lower()
    skills = []
    for skill in ["Python", "Java", "JavaScript", "TypeScript", "SQL", "React", "FastAPI",
                  "Django", "Flask", "Spring", "Docker", "AWS", "Azure", "Git", "Machine Learning"]:
        if skill.lower() in text_lower:
            skills.append({"name": skill, "source_page": 1, "evidence": f"Mentioned in resume: {skill}"})

    unknown = []
    if not any(word in text_lower for word in ["experience", "intern", "worked"]):
        unknown.append("experience")
    if not any(word in text_lower for word in ["education", "b.tech", "b.e.", "degree"]):
        unknown.append("education")

    return {
        "skills": skills,
        "projects": [],
        "education": [],
        "experience": [],
        "certifications": [],
        "unknown_fields": unknown,
    }
