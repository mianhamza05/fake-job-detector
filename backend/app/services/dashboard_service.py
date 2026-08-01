from datetime import datetime, timezone, timedelta
from mongoengine import Q
from app.models.prediction import Prediction
from app.models.user import User
from app.models.model_performance import ModelPerformance


def get_global_stats() -> dict:
    total = Prediction.objects.count()
    fake_count = Prediction.objects(prediction_label="fake").count()
    real_count = Prediction.objects(prediction_label="real").count()
    total_users = User.objects(role="user").count()

    active_model = ModelPerformance.objects(is_active=True).first()
    model_accuracy = round(active_model.accuracy * 100, 1) if active_model else 0.0

    return {
        "total_predictions": total,
        "fake_jobs": fake_count,
        "real_jobs": real_count,
        "total_users": total_users,
        "fake_percentage": round((fake_count / total * 100) if total else 0, 1),
        "real_percentage": round((real_count / total * 100) if total else 0, 1),
        "model_accuracy": model_accuracy
    }


def get_recent_predictions(limit: int = 10) -> list:
    predictions = Prediction.objects.order_by("-created_at").limit(limit)
    return [p.to_summary_dict() for p in predictions]


def get_weekly_trend() -> list:
    result = []
    now = datetime.now(timezone.utc)
    for i in range(6, -1, -1):
        day_start = now - timedelta(days=i + 1)
        day_end = now - timedelta(days=i)
        day_start = day_start.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_end.replace(hour=23, minute=59, second=59, microsecond=999999)
        total = Prediction.objects(created_at__gte=day_start, created_at__lte=day_end).count()
        fake = Prediction.objects(
            created_at__gte=day_start, created_at__lte=day_end, prediction_label="fake"
        ).count()
        result.append({
            "date": day_start.strftime("%b %d"),
            "total": total,
            "fake": fake,
            "real": total - fake
        })
    return result


def get_monthly_trend() -> list:
    result = []
    now = datetime.now(timezone.utc)
    for i in range(5, -1, -1):
        month_start = (now - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        if i > 0:
            next_month_start = (now - timedelta(days=30 * (i - 1))).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        else:
            next_month_start = now
        total = Prediction.objects(
            created_at__gte=month_start, created_at__lt=next_month_start
        ).count()
        fake = Prediction.objects(
            created_at__gte=month_start, created_at__lt=next_month_start,
            prediction_label="fake"
        ).count()
        result.append({
            "month": month_start.strftime("%b %Y"),
            "total": total,
            "fake": fake,
            "real": total - fake
        })
    return result


def get_industry_distribution() -> list:
    pipeline = [
        {"$match": {"industry": {"$ne": "", "$exists": True}}},
        {"$group": {"_id": "$industry", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]
    results = list(Prediction.objects.aggregate(pipeline))
    return [{"industry": r["_id"], "count": r["count"]} for r in results if r["_id"]]


def get_risk_distribution() -> dict:
    low = Prediction.objects(risk_level="low").count()
    medium = Prediction.objects(risk_level="medium").count()
    high = Prediction.objects(risk_level="high").count()
    return {"low": low, "medium": medium, "high": high}


def get_user_dashboard(user_id: str) -> dict:
    from mongoengine import ObjectId
    user_predictions = Prediction.objects(user=user_id)
    total = user_predictions.count()
    fake = user_predictions.filter(prediction_label="fake").count()
    real = total - fake
    recent = [p.to_summary_dict() for p in user_predictions.order_by("-created_at").limit(5)]

    return {
        "total_predictions": total,
        "fake_jobs": fake,
        "real_jobs": real,
        "recent_predictions": recent
    }
