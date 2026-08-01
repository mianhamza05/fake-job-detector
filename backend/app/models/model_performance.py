from mongoengine import Document, StringField, FloatField, IntField, DateTimeField, DictField, BooleanField
from datetime import datetime, timezone


class ModelPerformance(Document):
    meta = {
        "collection": "model_performance",
        "ordering": ["-created_at"]
    }

    model_name = StringField(required=True)
    version = StringField(default="1.0.0")
    is_active = BooleanField(default=False)

    accuracy = FloatField()
    precision = FloatField()
    recall = FloatField()
    f1_score = FloatField()
    roc_auc = FloatField()
    cross_val_mean = FloatField()
    cross_val_std = FloatField()

    training_time_seconds = FloatField()
    prediction_time_ms = FloatField()
    training_samples = IntField()
    test_samples = IntField()

    confusion_matrix = DictField()
    classification_report = DictField()
    feature_count = IntField()

    dataset_version = StringField(default="kaggle_v1")
    notes = StringField(default="")
    created_at = DateTimeField(default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": str(self.id),
            "model_name": self.model_name,
            "version": self.version,
            "is_active": self.is_active,
            "accuracy": self.accuracy,
            "precision": self.precision,
            "recall": self.recall,
            "f1_score": self.f1_score,
            "roc_auc": self.roc_auc,
            "cross_val_mean": self.cross_val_mean,
            "cross_val_std": self.cross_val_std,
            "training_time_seconds": self.training_time_seconds,
            "prediction_time_ms": self.prediction_time_ms,
            "training_samples": self.training_samples,
            "test_samples": self.test_samples,
            "confusion_matrix": self.confusion_matrix,
            "feature_count": self.feature_count,
            "dataset_version": self.dataset_version,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
