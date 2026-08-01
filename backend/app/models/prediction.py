from mongoengine import (
    Document, StringField, FloatField, BooleanField,
    DateTimeField, ReferenceField, DictField, ListField,
    IntField, EmbeddedDocument, EmbeddedDocumentField
)
from datetime import datetime, timezone
from app.models.user import User


class RiskIndicator(EmbeddedDocument):
    category = StringField(required=True)
    message = StringField(required=True)
    severity = StringField(choices=["low", "medium", "high"], default="medium")


class Prediction(Document):
    meta = {
        "collection": "predictions",
        "indexes": ["user", "-created_at", "prediction_label"],
        "ordering": ["-created_at"]
    }

    user = ReferenceField(User, required=False)
    session_id = StringField(default="")

    job_title = StringField(default="")
    company_name = StringField(default="")
    company_profile = StringField(default="")
    job_description = StringField(default="")
    requirements = StringField(default="")
    benefits = StringField(default="")
    employment_type = StringField(default="")
    industry = StringField(default="")
    function = StringField(default="")
    salary_range = StringField(default="")
    location = StringField(default="")
    company_website = StringField(default="")
    company_email = StringField(default="")
    telecommuting = BooleanField(default=False)

    prediction_label = StringField(choices=["real", "fake"], required=True)
    confidence_score = FloatField(required=True)
    risk_level = StringField(choices=["low", "medium", "high"], required=True)
    risk_percentage = FloatField(required=True)

    suspicious_keywords = ListField(StringField())
    risk_indicators = ListField(EmbeddedDocumentField(RiskIndicator))
    model_used = StringField(default="")
    processing_time_ms = IntField(default=0)

    source = StringField(choices=["form", "pdf", "docx", "api"], default="form")
    file_name = StringField(default="")

    created_at = DateTimeField(default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": str(self.id),
            "user_id": str(self.user.id) if self.user else None,
            "job_title": self.job_title,
            "company_name": self.company_name,
            "job_description": self.job_description,
            "requirements": self.requirements,
            "benefits": self.benefits,
            "employment_type": self.employment_type,
            "industry": self.industry,
            "function": self.function,
            "salary_range": self.salary_range,
            "location": self.location,
            "company_website": self.company_website,
            "company_email": self.company_email,
            "telecommuting": self.telecommuting,
            "prediction_label": self.prediction_label,
            "confidence_score": round(self.confidence_score, 4),
            "risk_level": self.risk_level,
            "risk_percentage": round(self.risk_percentage, 2),
            "suspicious_keywords": self.suspicious_keywords,
            "risk_indicators": [
                {
                    "category": ri.category,
                    "message": ri.message,
                    "severity": ri.severity
                }
                for ri in self.risk_indicators
            ],
            "model_used": self.model_used,
            "processing_time_ms": self.processing_time_ms,
            "source": self.source,
            "file_name": self.file_name,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

    def to_summary_dict(self) -> dict:
        return {
            "id": str(self.id),
            "job_title": self.job_title,
            "company_name": self.company_name,
            "prediction_label": self.prediction_label,
            "confidence_score": round(self.confidence_score, 4),
            "risk_level": self.risk_level,
            "risk_percentage": round(self.risk_percentage, 2),
            "industry": self.industry,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
