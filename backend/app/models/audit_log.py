from mongoengine import Document, StringField, DateTimeField, ReferenceField, DictField
from datetime import datetime, timezone


class AuditLog(Document):
    meta = {
        "collection": "audit_logs",
        "ordering": ["-created_at"],
        "indexes": ["user", "-created_at", "action"]
    }

    user = ReferenceField("app.models.user.User", required=False)
    action = StringField(required=True)
    resource = StringField(default="")
    resource_id = StringField(default="")
    ip_address = StringField(default="")
    user_agent = StringField(default="")
    status = StringField(choices=["success", "failure", "error"], default="success")
    details = DictField()
    created_at = DateTimeField(default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": str(self.id),
            "user_id": str(self.user.id) if self.user else None,
            "action": self.action,
            "resource": self.resource,
            "resource_id": self.resource_id,
            "ip_address": self.ip_address,
            "status": self.status,
            "details": self.details,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
