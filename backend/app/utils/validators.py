import re
from typing import Optional


def validate_email(email: str) -> bool:
    pattern = r"^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, email))


def validate_password(password: str) -> tuple[bool, str]:
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter"
    if not re.search(r"[a-z]", password):
        return False, "Password must contain at least one lowercase letter"
    if not re.search(r"\d", password):
        return False, "Password must contain at least one digit"
    return True, ""


def validate_username(username: str) -> tuple[bool, str]:
    if len(username) < 3:
        return False, "Username must be at least 3 characters"
    if len(username) > 50:
        return False, "Username must not exceed 50 characters"
    if not re.match(r"^[a-zA-Z0-9_.-]+$", username):
        return False, "Username may only contain letters, numbers, underscores, dots, and hyphens"
    return True, ""


def validate_job_data(data: dict) -> tuple[bool, str]:
    job_desc = data.get("job_description", "").strip()
    job_title = data.get("job_title", "").strip()

    if not job_title and not job_desc:
        return False, "At least a job title or job description is required"
    if job_desc and len(job_desc) < 10:
        return False, "Job description is too short to analyze"
    return True, ""


def sanitize_string(value: str, max_length: int = 5000) -> str:
    if not value:
        return ""
    value = str(value).strip()
    return value[:max_length]
