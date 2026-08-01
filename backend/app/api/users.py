from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.services.auth_service import hash_password, verify_password
from app.utils.validators import validate_password, validate_email
from app.utils.responses import success_response, error_response

users_bp = Blueprint("users", __name__)


@users_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    identity = get_jwt_identity()
    user = User.objects(id=identity).first()
    if not user:
        return error_response("User not found", 404)
    return success_response(user.to_dict())


@users_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    identity = get_jwt_identity()
    user = User.objects(id=identity).first()
    if not user:
        return error_response("User not found", 404)

    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    if "first_name" in data:
        user.first_name = str(data["first_name"])[:50].strip()
    if "last_name" in data:
        user.last_name = str(data["last_name"])[:50].strip()
    if "avatar_url" in data:
        user.avatar_url = str(data["avatar_url"])[:500].strip()

    if "email" in data:
        new_email = str(data["email"]).strip().lower()
        if not validate_email(new_email):
            return error_response("Invalid email address")
        existing = User.objects(email=new_email).first()
        if existing and str(existing.id) != str(user.id):
            return error_response("Email already in use", 409)
        user.email = new_email

    user.save()
    return success_response(user.to_public_dict(), "Profile updated")


@users_bp.route("/change-password", methods=["POST"])
@jwt_required()
def change_password():
    identity = get_jwt_identity()
    user = User.objects(id=identity).first()
    if not user:
        return error_response("User not found", 404)

    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    current_password = str(data.get("current_password", ""))
    new_password = str(data.get("new_password", ""))

    if not verify_password(current_password, user.password_hash):
        return error_response("Current password is incorrect", 400)

    valid, msg = validate_password(new_password)
    if not valid:
        return error_response(msg)

    user.password_hash = hash_password(new_password)
    user.save()
    return success_response(message="Password changed successfully")
