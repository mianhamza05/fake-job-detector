from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.dashboard_service import (
    get_global_stats, get_recent_predictions, get_weekly_trend,
    get_monthly_trend, get_industry_distribution, get_risk_distribution,
    get_user_dashboard
)
from app.utils.responses import success_response, error_response
from app.models.user import User

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/stats", methods=["GET"])
def global_stats():
    stats = get_global_stats()
    return success_response(stats)


@dashboard_bp.route("/recent", methods=["GET"])
def recent_predictions():
    data = get_recent_predictions(10)
    return success_response(data)


@dashboard_bp.route("/weekly-trend", methods=["GET"])
def weekly_trend():
    data = get_weekly_trend()
    return success_response(data)


@dashboard_bp.route("/monthly-trend", methods=["GET"])
def monthly_trend():
    data = get_monthly_trend()
    return success_response(data)


@dashboard_bp.route("/industry-distribution", methods=["GET"])
def industry_distribution():
    data = get_industry_distribution()
    return success_response(data)


@dashboard_bp.route("/risk-distribution", methods=["GET"])
def risk_distribution():
    data = get_risk_distribution()
    return success_response(data)


@dashboard_bp.route("/user", methods=["GET"])
@jwt_required()
def user_dashboard():
    identity = get_jwt_identity()
    user = User.objects(id=identity).first()
    if not user:
        return error_response("User not found", 404)
    data = get_user_dashboard(str(user.id))
    return success_response(data)
