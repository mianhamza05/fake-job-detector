import os
import re
import time
import logging
from typing import Optional
import joblib
import numpy as np

logger = logging.getLogger(__name__)

SUSPICIOUS_KEYWORDS = [
    "urgent", "immediate", "asap", "limited time", "act now", "no experience needed",
    "work from home", "easy money", "guaranteed", "unlimited income", "be your own boss",
    "financial freedom", "investment required", "training fee", "wire transfer",
    "western union", "money order", "processing fee", "upfront payment", "advance fee",
    "earn from home", "make money fast", "passive income", "multi-level",
    "network marketing", "recruitment", "commission only", "no degree required",
    "no background check", "flexible hours unlimited", "hundreds per day",
    "thousands weekly", "six figures", "click here", "apply now immediately",
    "send resume to gmail", "send resume to yahoo", "personal information required",
    "bank account details", "social security", "home based", "envelope stuffing",
    "data entry unlimited", "paid surveys", "get rich"
]

SUSPICIOUS_EMAIL_DOMAINS = [
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
    "aol.com", "mail.com", "ymail.com", "live.com"
]

URGENCY_PATTERNS = [
    r"\burgent\b", r"\basap\b", r"\bimmediately\b", r"\bright away\b",
    r"\bact now\b", r"\blimited time\b", r"\btoday only\b", r"\bdon't wait\b",
    r"\bhurry\b", r"\bapply now\b"
]

_model_cache = {}


def load_model(model_path: str, vectorizer_path: str) -> tuple:
    global _model_cache
    cache_key = f"{model_path}:{vectorizer_path}"

    if cache_key in _model_cache:
        return _model_cache[cache_key]

    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model not found at {model_path}")
    if not os.path.exists(vectorizer_path):
        raise FileNotFoundError(f"Vectorizer not found at {vectorizer_path}")

    model = joblib.load(model_path)
    vectorizer = joblib.load(vectorizer_path)
    _model_cache[cache_key] = (model, vectorizer)
    logger.info(f"Model loaded from {model_path}")
    return model, vectorizer


def preprocess_text(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"http\S+|www\S+", " ", text)
    text = re.sub(r"[^a-zA-Z\s]", " ", text)
    text = text.lower()
    text = re.sub(r"\s+", " ", text).strip()
    return text


def combine_job_fields(data: dict) -> str:
    fields = [
        data.get("job_title", ""),
        data.get("company_name", ""),
        data.get("company_profile", ""),
        data.get("job_description", ""),
        data.get("requirements", ""),
        data.get("benefits", ""),
        data.get("employment_type", ""),
        data.get("industry", ""),
        data.get("function", ""),
        data.get("salary_range", ""),
        data.get("location", "")
    ]
    return " ".join(f for f in fields if f)


def find_suspicious_keywords(text: str) -> list[str]:
    text_lower = text.lower()
    found = []
    for kw in SUSPICIOUS_KEYWORDS:
        if kw in text_lower:
            found.append(kw)
    return list(set(found))


def analyze_risk_indicators(data: dict) -> list[dict]:
    indicators = []

    combined = combine_job_fields(data)

    company_name = data.get("company_name", "").strip()
    company_profile = data.get("company_profile", "").strip()
    company_website = data.get("company_website", "").strip()
    company_email = data.get("company_email", "").strip()
    salary_range = data.get("salary_range", "").strip()
    requirements = data.get("requirements", "").strip()
    job_description = data.get("job_description", "").strip()

    if not company_name:
        indicators.append({
            "category": "missing_company_info",
            "message": "No company name provided — legitimate employers always identify themselves",
            "severity": "high"
        })

    if not company_profile or len(company_profile) < 50:
        indicators.append({
            "category": "missing_company_info",
            "message": "Company profile is missing or very brief",
            "severity": "medium"
        })

    if not company_website:
        indicators.append({
            "category": "missing_company_website",
            "message": "No company website provided — most legitimate companies have an online presence",
            "severity": "medium"
        })

    if company_email:
        domain = company_email.split("@")[-1].lower() if "@" in company_email else ""
        if domain in SUSPICIOUS_EMAIL_DOMAINS:
            indicators.append({
                "category": "suspicious_email_domain",
                "message": f"Company uses a personal email domain ({domain}) rather than a corporate domain",
                "severity": "high"
            })

    if salary_range:
        salary_lower = salary_range.lower()
        unrealistic_patterns = [
            r"\$\s*[\d,]+\s*k?\s*[-–]\s*\$?\s*[\d,]+\s*k?\s*per\s*(day|week)",
            r"unlimited\s*(earning|income|salary)",
            r"\$\s*[5-9]\d{4,}",
        ]
        for pattern in unrealistic_patterns:
            if re.search(pattern, salary_lower):
                indicators.append({
                    "category": "unrealistic_salary",
                    "message": "Salary range appears unrealistically high or structured like a scam",
                    "severity": "high"
                })
                break

    if not requirements or len(requirements) < 30:
        indicators.append({
            "category": "lack_of_requirements",
            "message": "No clear requirements listed — legitimate jobs specify qualifications",
            "severity": "medium"
        })

    urgency_count = 0
    for pattern in URGENCY_PATTERNS:
        if re.search(pattern, combined.lower()):
            urgency_count += 1
    if urgency_count >= 2:
        indicators.append({
            "category": "excessive_urgency",
            "message": f"Posting contains {urgency_count} urgency phrases, a common tactic in fraudulent listings",
            "severity": "high"
        })

    if job_description and len(job_description) < 100:
        indicators.append({
            "category": "vague_description",
            "message": "Job description is unusually brief and lacks detail",
            "severity": "medium"
        })

    suspicious = find_suspicious_keywords(combined)
    high_risk_keywords = [
        "wire transfer", "western union", "advance fee", "training fee",
        "investment required", "processing fee", "upfront payment"
    ]
    found_high_risk = [kw for kw in suspicious if kw in high_risk_keywords]
    if found_high_risk:
        indicators.append({
            "category": "financial_red_flags",
            "message": f"Contains financial red-flag terms: {', '.join(found_high_risk)}",
            "severity": "high"
        })

    return indicators


def compute_risk_level(risk_percentage: float) -> str:
    if risk_percentage >= 70:
        return "high"
    elif risk_percentage >= 40:
        return "medium"
    return "low"


def predict_job(data: dict, model_path: str, vectorizer_path: str) -> dict:
    start_time = time.time()

    model, vectorizer = load_model(model_path, vectorizer_path)

    combined_text = combine_job_fields(data)
    cleaned_text = preprocess_text(combined_text)

    features = vectorizer.transform([cleaned_text])

    try:
        proba = model.predict_proba(features)[0]
        classes = model.classes_
        fake_idx = list(classes).index(1) if 1 in classes else 1
        fake_prob = float(proba[fake_idx])
        real_prob = float(proba[1 - fake_idx])
    except AttributeError:
        decision = model.decision_function(features)[0]
        fake_prob = float(1 / (1 + np.exp(-decision)))
        real_prob = 1 - fake_prob

    prediction_label = "fake" if fake_prob >= 0.5 else "real"
    confidence_score = fake_prob if prediction_label == "fake" else real_prob

    indicators = analyze_risk_indicators(data)
    suspicious_keywords = find_suspicious_keywords(combined_text)

    indicator_score = min(len(indicators) * 8, 40)
    keyword_score = min(len(suspicious_keywords) * 3, 20)
    model_score = fake_prob * 40

    risk_percentage = min(indicator_score + keyword_score + model_score, 100)
    risk_level = compute_risk_level(risk_percentage)

    processing_time_ms = int((time.time() - start_time) * 1000)

    model_name = type(model).__name__

    return {
        "prediction_label": prediction_label,
        "confidence_score": round(confidence_score, 4),
        "fake_probability": round(fake_prob, 4),
        "real_probability": round(real_prob, 4),
        "risk_level": risk_level,
        "risk_percentage": round(risk_percentage, 2),
        "suspicious_keywords": suspicious_keywords,
        "risk_indicators": indicators,
        "model_used": model_name,
        "processing_time_ms": processing_time_ms
    }


def get_safety_tips(prediction_label: str, risk_level: str) -> list[str]:
    base_tips = [
        "Research the company independently using LinkedIn, Glassdoor, and official websites",
        "Never pay upfront fees for training, equipment, or background checks",
        "Verify the job posting on the official company careers page",
        "Be cautious if asked to provide bank account or personal financial details",
        "Legitimate employers do not ask for payment via wire transfer or gift cards"
    ]

    if prediction_label == "fake" or risk_level == "high":
        return [
            "Do NOT apply to this job — our system has flagged it as highly suspicious",
            "Do NOT provide any personal or financial information",
            "Report this posting to the platform where you found it",
            "Check this company on Glassdoor and the BBB (Better Business Bureau)",
        ] + base_tips

    if risk_level == "medium":
        return [
            "Proceed with caution — some risk indicators were detected",
            "Verify the company's physical address and contact information independently",
        ] + base_tips

    return [
        "This posting appears legitimate, but always exercise caution when job hunting",
    ] + base_tips
