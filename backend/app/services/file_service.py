import os
import re
import logging
from typing import Optional
from werkzeug.datastructures import FileStorage

logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_pdf(filepath: str) -> str:
    try:
        import PyPDF2
        text_parts = []
        with open(filepath, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    text_parts.append(text)
        return " ".join(text_parts)
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        return ""


def extract_text_from_docx(filepath: str) -> str:
    try:
        import docx
        doc = docx.Document(filepath)
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        return " ".join(paragraphs)
    except Exception as e:
        logger.error(f"DOCX extraction failed: {e}")
        return ""


def extract_text_from_txt(filepath: str) -> str:
    try:
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    except Exception as e:
        logger.error(f"TXT extraction failed: {e}")
        return ""


def extract_text_from_file(filepath: str, extension: str) -> str:
    ext = extension.lower().strip(".")
    if ext == "pdf":
        return extract_text_from_pdf(filepath)
    elif ext == "docx":
        return extract_text_from_docx(filepath)
    elif ext == "txt":
        return extract_text_from_txt(filepath)
    return ""


def parse_job_fields_from_text(text: str) -> dict:
    sections = {
        "job_title": "",
        "company_name": "",
        "company_profile": "",
        "job_description": text,
        "requirements": "",
        "benefits": ""
    }

    title_match = re.search(
        r"(?:position|role|job title|title)[:\s]+([^\n]{3,80})", text, re.IGNORECASE
    )
    if title_match:
        sections["job_title"] = title_match.group(1).strip()

    company_match = re.search(
        r"(?:company|organization|employer)[:\s]+([^\n]{2,80})", text, re.IGNORECASE
    )
    if company_match:
        sections["company_name"] = company_match.group(1).strip()

    req_match = re.search(
        r"(?:requirements?|qualifications?|must have)[:\s]+([\s\S]{50,1000}?)(?=\n[A-Z]|\Z)",
        text, re.IGNORECASE
    )
    if req_match:
        sections["requirements"] = req_match.group(1).strip()

    benefits_match = re.search(
        r"(?:benefits?|we offer|perks?)[:\s]+([\s\S]{30,500}?)(?=\n[A-Z]|\Z)",
        text, re.IGNORECASE
    )
    if benefits_match:
        sections["benefits"] = benefits_match.group(1).strip()

    return sections


def save_uploaded_file(file: FileStorage, upload_folder: str) -> tuple[str, str]:
    import uuid
    filename = file.filename or "upload"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "txt"
    safe_name = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(upload_folder, safe_name)
    file.save(filepath)
    return filepath, ext


def cleanup_file(filepath: str) -> None:
    try:
        if os.path.exists(filepath):
            os.remove(filepath)
    except Exception as e:
        logger.warning(f"Could not clean up file {filepath}: {e}")
