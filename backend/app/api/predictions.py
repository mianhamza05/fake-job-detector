import os
import logging
from flask import Blueprint, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from app.models.prediction import Prediction, RiskIndicator
from app.models.user import User
from app.services.ml_service import predict_job, get_safety_tips
from app.services.file_service import (
    allowed_file, save_uploaded_file, extract_text_from_file,
    parse_job_fields_from_text, cleanup_file
)
from app.utils.validators import validate_job_data, sanitize_string
from app.utils.responses import success_response, error_response, paginated_response
from app import limiter

logger = logging.getLogger(__name__)
predictions_bp = Blueprint("predictions", __name__)


def get_optional_user():
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        if identity:
            return User.objects(id=identity).first()
    except Exception:
        pass
    return None


def build_job_data_from_request(data: dict) -> dict:
    fields = [
        "job_title", "company_name", "company_profile", "job_description",
        "requirements", "benefits", "employment_type", "industry", "function",
        "salary_range", "location", "company_website", "company_email"
    ]
    return {f: sanitize_string(str(data.get(f, ""))) for f in fields}


@predictions_bp.route("/analyze", methods=["POST"])
@limiter.limit("30 per hour")
def analyze():
    user = get_optional_user()

    data = request.get_json(silent=True)
    if not data:
        return error_response("Request body must be JSON")

    job_data = build_job_data_from_request(data)
    job_data["telecommuting"] = bool(data.get("telecommuting", False))

    valid, msg = validate_job_data(job_data)
    if not valid:
        return error_response(msg)

    model_path = current_app.config["MODEL_PATH"]
    vectorizer_path = current_app.config["VECTORIZER_PATH"]

    if not os.path.exists(model_path):
        return error_response(
            "ML model not yet trained. Please train the model first via the admin panel.",
            503
        )

    try:
        result = predict_job(job_data, model_path, vectorizer_path)
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        return error_response("Prediction failed — please try again", 500)

    safety_tips = get_safety_tips(result["prediction_label"], result["risk_level"])

    prediction = Prediction(
        job_title=job_data.get("job_title", ""),
        company_name=job_data.get("company_name", ""),
        company_profile=job_data.get("company_profile", ""),
        job_description=job_data.get("job_description", ""),
        requirements=job_data.get("requirements", ""),
        benefits=job_data.get("benefits", ""),
        employment_type=job_data.get("employment_type", ""),
        industry=job_data.get("industry", ""),
        function=job_data.get("function", ""),
        salary_range=job_data.get("salary_range", ""),
        location=job_data.get("location", ""),
        company_website=job_data.get("company_website", ""),
        company_email=job_data.get("company_email", ""),
        telecommuting=job_data.get("telecommuting", False),
        prediction_label=result["prediction_label"],
        confidence_score=result["confidence_score"],
        risk_level=result["risk_level"],
        risk_percentage=result["risk_percentage"],
        suspicious_keywords=result["suspicious_keywords"],
        risk_indicators=[
            RiskIndicator(
                category=ri["category"],
                message=ri["message"],
                severity=ri["severity"]
            ) for ri in result["risk_indicators"]
        ],
        model_used=result["model_used"],
        processing_time_ms=result["processing_time_ms"],
        source="form"
    )

    if user:
        prediction.user = user
        user.prediction_count += 1
        user.save()

    prediction.save()

    response_data = prediction.to_dict()
    response_data["safety_tips"] = safety_tips
    response_data["fake_probability"] = result["fake_probability"]
    response_data["real_probability"] = result["real_probability"]

    return success_response(response_data, "Analysis complete")


@predictions_bp.route("/analyze/file", methods=["POST"])
@limiter.limit("10 per hour")
def analyze_file():
    user = get_optional_user()

    if "file" not in request.files:
        return error_response("No file provided")

    file = request.files["file"]
    if not file.filename:
        return error_response("No file selected")

    if not allowed_file(file.filename):
        return error_response("Unsupported file format. Allowed: PDF, DOCX, TXT")

    upload_folder = current_app.config["UPLOAD_FOLDER"]
    filepath, ext = save_uploaded_file(file, upload_folder)
    original_name = file.filename

    try:
        text = extract_text_from_file(filepath, ext)
        if not text or len(text.strip()) < 50:
            return error_response("Could not extract sufficient text from the file")

        job_data = parse_job_fields_from_text(text)
        extra_fields = ["employment_type", "industry", "function", "salary_range", "location"]
        for f in extra_fields:
            job_data[f] = sanitize_string(str(request.form.get(f, "")))
        job_data["telecommuting"] = request.form.get("telecommuting", "false").lower() == "true"

        model_path = current_app.config["MODEL_PATH"]
        vectorizer_path = current_app.config["VECTORIZER_PATH"]

        if not os.path.exists(model_path):
            return error_response("ML model not yet trained", 503)

        result = predict_job(job_data, model_path, vectorizer_path)
        safety_tips = get_safety_tips(result["prediction_label"], result["risk_level"])

        prediction = Prediction(
            job_title=job_data.get("job_title", ""),
            company_name=job_data.get("company_name", ""),
            job_description=job_data.get("job_description", ""),
            requirements=job_data.get("requirements", ""),
            prediction_label=result["prediction_label"],
            confidence_score=result["confidence_score"],
            risk_level=result["risk_level"],
            risk_percentage=result["risk_percentage"],
            suspicious_keywords=result["suspicious_keywords"],
            risk_indicators=[
                RiskIndicator(**ri) for ri in result["risk_indicators"]
            ],
            model_used=result["model_used"],
            processing_time_ms=result["processing_time_ms"],
            source=ext,
            file_name=original_name
        )

        if user:
            prediction.user = user
            user.prediction_count += 1
            user.save()

        prediction.save()

        response_data = prediction.to_dict()
        response_data["safety_tips"] = safety_tips

        return success_response(response_data, "File analysis complete")

    except Exception as e:
        logger.error(f"File analysis error: {e}")
        return error_response("File analysis failed", 500)
    finally:
        cleanup_file(filepath)


@predictions_bp.route("/history", methods=["GET"])
@jwt_required()
def prediction_history():
    identity = get_jwt_identity()
    user = User.objects(id=identity).first()
    if not user:
        return error_response("User not found", 404)

    page = max(1, int(request.args.get("page", 1)))
    per_page = min(50, int(request.args.get("per_page", 10)))
    label_filter = request.args.get("label")
    risk_filter = request.args.get("risk")

    query = Prediction.objects(user=user)
    if label_filter in ("real", "fake"):
        query = query.filter(prediction_label=label_filter)
    if risk_filter in ("low", "medium", "high"):
        query = query.filter(risk_level=risk_filter)

    total = query.count()
    items = query.order_by("-created_at").skip((page - 1) * per_page).limit(per_page)

    return paginated_response(
        [p.to_summary_dict() for p in items],
        total, page, per_page,
        "Prediction history retrieved"
    )


@predictions_bp.route("/<prediction_id>", methods=["GET"])
@jwt_required()
def get_prediction(prediction_id: str):
    identity = get_jwt_identity()
    from app.middleware.decorators import get_current_user
    user = User.objects(id=identity).first()

    try:
        prediction = Prediction.objects(id=prediction_id).first()
    except Exception:
        return error_response("Invalid prediction ID", 400)

    if not prediction:
        return error_response("Prediction not found", 404)

    if prediction.user and str(prediction.user.id) != str(user.id) and user.role != "admin":
        return error_response("Access denied", 403)

    data = prediction.to_dict()
    data["safety_tips"] = get_safety_tips(prediction.prediction_label, prediction.risk_level)
    return success_response(data)
