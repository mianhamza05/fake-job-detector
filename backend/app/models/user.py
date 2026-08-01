from mongoengine import (
    Document, StringField, BooleanField, DateTimeField,
    EmailField, ListField, IntField
)
from datetime import datetime, timezone


class User(Document):
    meta = {
        "collection": "users",
        "indexes": ["email", "username"],
        "ordering": ["-created_at"]
    }

    username = StringField(required=True, unique=True, min_length=3, max_length=50)
    email = EmailField(required=True, unique=True)
    password_hash = StringField(required=True)
    role = StringField(default="user", choices=["user", "admin"])
    is_active = BooleanField(default=True)
    is_verified = BooleanField(default=False)
    first_name = StringField(max_length=50, default="")
    last_name = StringField(max_length=50, default="")
    avatar_url = StringField(default="")
    prediction_count = IntField(default=0)
    reset_token = StringField(default=None)
    reset_token_expires = DateTimeField(default=None)
    last_login = DateTimeField(default=None)
    created_at = DateTimeField(default=lambda: datetime.now(timezone.utc))
    updated_at = DateTimeField(default=lambda: datetime.now(timezone.utc))

    def save(self, *args, **kwargs):
        self.updated_at = datetime.now(timezone.utc)
        return super().save(*args, **kwargs)

    def to_dict(self) -> dict:
        return {
            "id": str(self.id),
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "is_verified": self.is_verified,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "avatar_url": self.avatar_url,
            "prediction_count": self.prediction_count,
            "last_login": self.last_login.isoformat() if self.last_login else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

    def to_public_dict(self) -> dict:
        return {
            "id": str(self.id),
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "avatar_url": self.avatar_url,
            "prediction_count": self.prediction_count,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
