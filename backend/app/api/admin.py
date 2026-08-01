import os
import subprocess
import logging
from flask import Blueprint, request, current_app
from flask_jwt_extended import jwt_required
from app.middleware.decorators import admin_required
from app.models.user import User
from app.models.prediction import Prediction
from app.models.model_performance import ModelPerformance
from app.models.audit_log import AuditLog
from app.utils.responses import success_response, error_response, paginated_response

logger = logging.getLogger(__name__)
admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/users", methods=["GET"])
@admin_required
def list_users():
    page = max(1, int(request.args.get("page", 1)))
    per_page = min(100, int(request.args.get("per_page", 20)))
    search = request.args.get("search", "").strip()

    if search:
        from mongoengine import Q
        query = User.objects(Q(email__icontains=search) | Q(username__icontains=search))
    else:
        query = User.objects()

    total = query.count()
    users = query.order_by("-created_at").skip((page - 1) * per_page).limit(per_page)
    return paginated_response([u.to_dict() for u in users], total, page, per_page)


@admin_bp.route("/users/<user_id>", methods=["DELETE"])
@admin_required
def delete_user(user_id: str):
    user = User.objects(id=user_id).first()
    if not user:
        return error_response("User not found", 404)
    if user.role == "admin":
        return error_response("Cannot delete admin users", 403)
    user.delete()
    return success_response(message="User deleted successfully")


@admin_bp.route("/users/<user_id>/toggle-active", methods=["PUT"])
@admin_required
def toggle_user_active(user_id: str):
    user = User.objects(id=user_id).first()
    if not user:
        return error_response("User not found", 404)
    user.is_active = not user.is_active
    user.save()
    status = "activated" if user.is_active else "deactivated"
    return success_response({"is_active": user.is_active}, f"User {status}")


@admin_bp.route("/predictions", methods=["GET"])
@admin_required
def list_all_predictions():
    page = max(1, int(request.args.get("page", 1)))
    per_page = min(100, int(request.args.get("per_page", 20)))
    label = request.args.get("label")
    risk = request.args.get("risk")

    query = Prediction.objects()
    if label in ("real", "fake"):
        query = query.filter(prediction_label=label)
    if risk in ("low", "medium", "high"):
        query = query.filter(risk_level=risk)

    total = query.count()
    items = query.order_by("-created_at").skip((page - 1) * per_page).limit(per_page)
    return paginated_response([p.to_summary_dict() for p in items], total, page, per_page)


@admin_bp.route("/models", methods=["GET"])
@admin_required
def list_models():
    models = ModelPerformance.objects().order_by("-created_at")
    return success_response([m.to_dict() for m in models])


@admin_bp.route("/models/<model_id>/activate", methods=["PUT"])
@admin_required
def activate_model(model_id: str):
    model = ModelPerformance.objects(id=model_id).first()
    if not model:
        return error_response("Model record not found", 404)

    ModelPerformance.objects().update(set__is_active=False)
    model.is_active = True
    model.save()
    return success_response(model.to_dict(), "Model activated")


@admin_bp.route("/retrain", methods=["POST"])
@admin_required
def retrain_model():
    data = request.get_json(silent=True) or {}
    dataset_path = data.get("dataset_path", "")

    script_path = os.path.join(
        os.path.dirname(current_app.root_path), "..", "ml", "scripts", "train.py"
    )
    script_path = os.path.abspath(script_path)

    if not os.path.exists(script_path):
        return error_response("Training script not found", 404)

    try:
        env = os.environ.copy()
        args = ["python", script_path]
        if dataset_path:
            args += ["--data", dataset_path]

        result = subprocess.run(
            args,
            capture_output=True,
            text=True,
            timeout=3600,
            env=env
        )

        if result.returncode != 0:
            logger.error(f"Training failed: {result.stderr}")
            return error_response(f"Training failed: {result.stderr[:500]}", 500)

        return success_response(
            {"output": result.stdout[-2000:]},
            "Model retrained successfully"
        )
    except subprocess.TimeoutExpired:
        return error_response("Training timed out (1 hour limit)", 504)
    except Exception as e:
        logger.error(f"Retrain error: {e}")
        return error_response("Retraining failed", 500)


@admin_bp.route("/audit-logs", methods=["GET"])
@admin_required
def audit_logs():
    page = max(1, int(request.args.get("page", 1)))
    per_page = min(100, int(request.args.get("per_page", 20)))
    total = AuditLog.objects.count()
    logs = AuditLog.objects.order_by("-created_at").skip((page - 1) * per_page).limit(per_page)
    return paginated_response([log.to_dict() for log in logs], total, page, per_page)


@admin_bp.route("/analytics", methods=["GET"])
@admin_required
def system_analytics():
    from app.services.dashboard_service import (
        get_global_stats, get_weekly_trend, get_monthly_trend,
        get_industry_distribution, get_risk_distribution
    )
    return success_response({
        "stats": get_global_stats(),
        "weekly_trend": get_weekly_trend(),
        "monthly_trend": get_monthly_trend(),
        "industry_distribution": get_industry_distribution(),
        "risk_distribution": get_risk_distribution(),
        "active_model": ModelPerformance.objects(is_active=True).first().to_dict()
            if ModelPerformance.objects(is_active=True).first() else None
    })
