"""Local PDF validation, text extraction, and PII redaction service."""

import os
import re
from dataclasses import dataclass
from typing import List

import fitz  # PyMuPDF

from app.config import get_settings


class ResumeValidationError(Exception):
    """Raised when a resume fails validation or extraction."""

    def __init__(self, code: str, message: str, status_code: int = 400):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


@dataclass
class ExtractedResume:
    sanitized_filename: str
    page_count: int
    redacted_text: str
    pages: List[str]


_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_PHONE_RE = re.compile(
    r"(?<!\w)(?:\+?\d{1,3}[\s.-])?(?:\(?\d{3,5}\)?[\s.-])?\d{3,5}[\s.-]\d{4,5}(?!\w)"
)
_ADDRESS_RE = re.compile(
    r"\b\d{1,5}\s+[A-Za-z0-9\s.,'-]{3,40}\b(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Nagar|Colony|Sector)\b[^\n]*",
    re.IGNORECASE,
)


def sanitize_filename(filename: str) -> str:
    """Keep only safe basename characters."""
    base = os.path.basename(filename or "resume.pdf")
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base).strip("._")
    if not cleaned:
        cleaned = "resume.pdf"
    if not cleaned.lower().endswith(".pdf"):
        cleaned = f"{cleaned}.pdf"
    return cleaned[:200]


def redact_pii(text: str) -> str:
    """Redact unnecessary contact PII before sending resume text to external LLM."""
    text = _EMAIL_RE.sub("[REDACTED_EMAIL]", text)
    text = _PHONE_RE.sub("[REDACTED_PHONE]", text)
    text = _ADDRESS_RE.sub("[REDACTED_ADDRESS]", text)
    return text


def validate_and_extract_pdf(
    raw_bytes: bytes,
    filename: str,
    content_type: str | None = None,
) -> ExtractedResume:
    """Validate PDF signature, size, encryption, page limit, and extract text."""
    settings = get_settings()
    safe_name = sanitize_filename(filename)

    if not raw_bytes:
        raise ResumeValidationError("EMPTY_FILE", "Uploaded file is empty.", status_code=400)

    if len(raw_bytes) > settings.MAX_RESUME_BYTES:
        raise ResumeValidationError(
            "FILE_TOO_LARGE",
            f"Resume exceeds maximum size of {settings.MAX_RESUME_BYTES // (1024 * 1024)} MB.",
            status_code=413,
        )

    allowed_mimes = {"application/pdf", "application/x-pdf", "application/octet-stream", None, ""}
    if content_type and content_type.lower().split(";")[0].strip() not in allowed_mimes:
        raise ResumeValidationError(
            "UNSUPPORTED_MEDIA_TYPE",
            "Only PDF files are supported.",
            status_code=415,
        )

    if not raw_bytes.lstrip()[:5].startswith(b"%PDF-"):
        raise ResumeValidationError(
            "INVALID_PDF_SIGNATURE",
            "File does not have a valid PDF signature.",
            status_code=415,
        )

    try:
        doc = fitz.open(stream=raw_bytes, filetype="pdf")
    except Exception as exc:
        raise ResumeValidationError(
            "MALFORMED_PDF",
            "The uploaded PDF is malformed or unreadable.",
            status_code=422,
        ) from exc

    try:
        if doc.is_encrypted:
            raise ResumeValidationError(
                "ENCRYPTED_PDF",
                "Password-protected or encrypted PDFs are not supported. Please upload an unencrypted PDF.",
                status_code=422,
            )

        page_count = len(doc)
        if page_count == 0:
            raise ResumeValidationError(
                "EMPTY_PDF",
                "The uploaded PDF has no pages.",
                status_code=422,
            )

        if page_count > settings.MAX_RESUME_PAGES:
            raise ResumeValidationError(
                "TOO_MANY_PAGES",
                f"Resume has {page_count} pages; maximum allowed is {settings.MAX_RESUME_PAGES} pages.",
                status_code=422,
            )

        pages: List[str] = []
        total_chars = 0
        for idx, page in enumerate(doc, start=1):
            raw_page_text = page.get_text("text") or ""
            # Normalize excessive whitespace while preserving line breaks
            lines = [" ".join(line.split()) for line in raw_page_text.splitlines()]
            normalized = "\n".join(line for line in lines if line)
            total_chars += len(normalized)
            pages.append(f"[Page {idx}]\n{normalized}" if normalized else f"[Page {idx}]\n")

        if total_chars < 40:
            raise ResumeValidationError(
                "SCANNED_OR_EMPTY_PDF",
                "No extractable text was found in this PDF (it may be a scanned image). Please upload a text-based PDF.",
                status_code=422,
            )

        combined = "\n\n".join(pages)
        redacted = redact_pii(combined)
        return ExtractedResume(
            sanitized_filename=safe_name,
            page_count=page_count,
            redacted_text=redacted,
            pages=pages,
        )
    finally:
        doc.close()
