from flask import Blueprint, request
from flask_jwt_extended import (
    jwt_required, get_jwt_identity, create_access_token, get_jwt
)
from app.services.auth_service import (
    register_user, authenticate_user, create_tokens,
    generate_reset_token, reset_password
)
from app.utils.validators import validate_email, validate_password, validate_username
from app.utils.responses import success_response, error_response
from app.middleware.decorators import get_current_user
from app import limiter

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
@limiter.limit("10 per hour")
def register():
    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    username = str(data.get("username", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not username or not email or not password:
        return error_response("Username, email, and password are required")

    valid_un, msg = validate_username(username)
    if not valid_un:
        return error_response(msg)

    if not validate_email(email):
        return error_response("Invalid email address")

    valid_pw, msg = validate_password(password)
    if not valid_pw:
        return error_response(msg)

    try:
        user = register_user(username, email, password)
        tokens = create_tokens(user)
        return success_response(
            {"user": user.to_public_dict(), "tokens": tokens},
            "Account created successfully",
            201
        )
    except ValueError as e:
        return error_response(str(e), 409)
    except Exception as e:
        return error_response("Registration failed — please try again", 500)


@auth_bp.route("/login", methods=["POST"])
@limiter.limit("20 per hour")
def login():
    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email or not password:
        return error_response("Email and password are required")

    user = authenticate_user(email, password)
    if not user:
        return error_response("Invalid email or password", 401)

    tokens = create_tokens(user)
    return success_response(
        {"user": user.to_public_dict(), "tokens": tokens},
        "Login successful"
    )


@auth_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    access_token = create_access_token(identity=identity)
    return success_response({"access_token": access_token}, "Token refreshed")


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user = get_current_user()
    if not user:
        return error_response("User not found", 404)
    return success_response(user.to_public_dict())


@auth_bp.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    return success_response(message="Logged out successfully")


@auth_bp.route("/forgot-password", methods=["POST"])
@limiter.limit("5 per hour")
def forgot_password():
    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    email = str(data.get("email", "")).strip().lower()
    if not email:
        return error_response("Email is required")

    token = generate_reset_token(email)
    return success_response(
        {"message": "If an account with that email exists, a reset link has been sent"},
        "Reset link sent"
    )


@auth_bp.route("/reset-password", methods=["POST"])
@limiter.limit("5 per hour")
def reset_password_endpoint():
    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    token = str(data.get("token", "")).strip()
    new_password = str(data.get("new_password", ""))

    if not token or not new_password:
        return error_response("Token and new password are required")

    valid_pw, msg = validate_password(new_password)
    if not valid_pw:
        return error_response(msg)

    success = reset_password(token, new_password)
    if not success:
        return error_response("Invalid or expired reset token", 400)

    return success_response(message="Password reset successfully")
