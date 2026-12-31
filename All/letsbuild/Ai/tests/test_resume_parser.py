"""Tests for PDF validation, local text extraction, and PII redaction."""

import fitz
import pytest

from app.services.resume_parser import ResumeValidationError, redact_pii, validate_and_extract_pdf
from tests.conftest import make_pdf_bytes


def test_valid_pdf_extraction_and_pii_redaction():
    raw = make_pdf_bytes(
        [
            "Narasimha Jampana\nEmail: narasimha@example.com\nPhone: +91 98765 43210\n"
            "Address: 42 MG Road, Hyderabad\nSkills: Python, FastAPI, SQL\nProjects: Inventory API"
        ]
    )
    extracted = validate_and_extract_pdf(raw, "../weird/resume final!.pdf", "application/pdf")
    assert extracted.page_count == 1
    assert extracted.sanitized_filename == "resume_final_.pdf"
    assert "[Page 1]" in extracted.redacted_text
    assert "narasimha@example.com" not in extracted.redacted_text
    assert "[REDACTED_EMAIL]" in extracted.redacted_text
    assert "98765 43210" not in extracted.redacted_text
    assert "[REDACTED_PHONE]" in extracted.redacted_text
    assert "[REDACTED_ADDRESS]" in extracted.redacted_text
    assert "Python, FastAPI, SQL" in extracted.redacted_text


def test_reject_corrupt_and_non_pdf():
    with pytest.raises(ResumeValidationError) as exc1:
        validate_and_extract_pdf(b"not a pdf at all", "bad.txt", "text/plain")
    assert exc1.value.status_code == 415

    with pytest.raises(ResumeValidationError) as exc2:
        validate_and_extract_pdf(b"%PDF-1.4\ncorrupt-garbage-bytes", "corrupt.pdf", "application/pdf")
    assert exc2.value.status_code == 422


def test_reject_oversized_and_too_many_pages():
    big_bytes = b"%PDF-1.4\n" + (b"0" * (5 * 1024 * 1024 + 10))
    with pytest.raises(ResumeValidationError) as exc1:
        validate_and_extract_pdf(big_bytes, "huge.pdf", "application/pdf")
    assert exc1.value.status_code == 413

    many_pages = make_pdf_bytes([f"Page {i} text content with enough characters" for i in range(11)])
    with pytest.raises(ResumeValidationError) as exc2:
        validate_and_extract_pdf(many_pages, "long.pdf", "application/pdf")
    assert exc2.value.code == "TOO_MANY_PAGES"


def test_reject_scanned_empty_pdf():
    empty_text_pdf = make_pdf_bytes([""])
    with pytest.raises(ResumeValidationError) as exc:
        validate_and_extract_pdf(empty_text_pdf, "scanned.pdf", "application/pdf")
    assert exc.value.code == "SCANNED_OR_EMPTY_PDF"


def test_reject_encrypted_pdf(tmp_path):
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((72, 72), "Secret resume content that is encrypted.")
    enc_path = tmp_path / "encrypted.pdf"
    doc.save(
        str(enc_path),
        encryption=fitz.PDF_ENCRYPT_AES_256,
        user_pw="secret",
        owner_pw="owner",
    )
    doc.close()

    with pytest.raises(ResumeValidationError) as exc:
        validate_and_extract_pdf(enc_path.read_bytes(), "encrypted.pdf", "application/pdf")
    assert exc.value.code == "ENCRYPTED_PDF"


def test_redact_pii_helper():
    cleaned = redact_pii("Contact me at test.user@domain.org or (555) 123-4567.")
    assert "[REDACTED_EMAIL]" in cleaned
    assert "[REDACTED_PHONE]" in cleaned
