import secrets
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional
from flask import current_app
from flask_jwt_extended import create_access_token, create_refresh_token
from app.models.user import User
from app import bcrypt

logger = logging.getLogger(__name__)


def hash_password(password: str) -> str:
    return bcrypt.generate_password_hash(password).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.check_password_hash(password_hash, password)


def create_tokens(user: User) -> dict:
    identity = str(user.id)
    additional_claims = {
        "role": user.role,
        "username": user.username,
        "email": user.email
    }
    access_token = create_access_token(
        identity=identity,
        additional_claims=additional_claims
    )
    refresh_token = create_refresh_token(identity=identity)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "Bearer"
    }


def register_user(username: str, email: str, password: str, role: str = "user") -> User:
    if User.objects(email=email).first():
        raise ValueError("Email already registered")
    if User.objects(username=username).first():
        raise ValueError("Username already taken")

    user = User(
        username=username.strip(),
        email=email.strip().lower(),
        password_hash=hash_password(password),
        role=role
    )
    user.save()
    return user


def authenticate_user(email: str, password: str) -> Optional[User]:
    user = User.objects(email=email.strip().lower()).first()
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    if not user.is_active:
        return None
    user.last_login = datetime.now(timezone.utc)
    user.save()
    return user


def generate_reset_token(email: str) -> Optional[str]:
    user = User.objects(email=email.strip().lower()).first()
    if not user:
        return None
    token = secrets.token_urlsafe(32)
    user.reset_token = token
    user.reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
    user.save()
    return token


def reset_password(token: str, new_password: str) -> bool:
    user = User.objects(reset_token=token).first()
    if not user:
        return False
    if not user.reset_token_expires:
        return False
    if datetime.now(timezone.utc) > user.reset_token_expires.replace(tzinfo=timezone.utc):
        return False
    user.password_hash = hash_password(new_password)
    user.reset_token = None
    user.reset_token_expires = None
    user.save()
    return True


def ensure_admin_exists() -> None:
    from flask import current_app
    admin_email = current_app.config.get("ADMIN_EMAIL", "admin@fakejobdetector.com")
    admin_password = current_app.config.get("ADMIN_PASSWORD", "Admin@123456")

    existing = User.objects(email=admin_email).first()
    if not existing:
        register_user(
            username="admin",
            email=admin_email,
            password=admin_password,
            role="admin"
        )
        logger.info("Default admin user created")
