"""
Fake Job Postings — ML Training Pipeline
Dataset: https://www.kaggle.com/datasets/hassanlegends/fake-job-postings
"""
import os
import sys
import json
import time
import logging
import argparse
import warnings
warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report
)
from sklearn.pipeline import Pipeline

import nltk
import re

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def download_nltk_resources() -> None:
    resources = ["stopwords", "wordnet", "punkt", "omw-1.4"]
    for resource in resources:
        try:
            nltk.download(resource, quiet=True)
        except Exception as e:
            logger.warning(f"Could not download NLTK resource '{resource}': {e}")


def load_dataset(path: str) -> pd.DataFrame:
    logger.info(f"Loading dataset from: {path}")
    df = pd.read_csv(path)
    logger.info(f"Loaded {len(df)} rows, {len(df.columns)} columns")
    logger.info(f"Columns: {list(df.columns)}")
    return df


def explore_dataset(df: pd.DataFrame) -> None:
    logger.info("=== Dataset Exploration ===")
    logger.info(f"Shape: {df.shape}")
    logger.info(f"Fraudulent distribution:\n{df['fraudulent'].value_counts()}")
    logger.info(f"Missing values:\n{df.isnull().sum()}")


def clean_html(text: str) -> str:
    return re.sub(r"<[^>]+>", " ", str(text))


def clean_urls(text: str) -> str:
    return re.sub(r"http\S+|www\S+|\S+\.\S+/\S+", " ", text)


def clean_special_chars(text: str) -> str:
    text = re.sub(r"[^a-zA-Z\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def preprocess_text(text: str, stop_words: set) -> str:
    if pd.isna(text) or not str(text).strip():
        return ""
    from nltk.stem import WordNetLemmatizer
    lemmatizer = WordNetLemmatizer()

    text = clean_html(text)
    text = clean_urls(text)
    text = text.lower()
    text = clean_special_chars(text)

    tokens = text.split()
    tokens = [t for t in tokens if t not in stop_words and len(t) > 2]
    tokens = [lemmatizer.lemmatize(t) for t in tokens]
    return " ".join(tokens)


def combine_features(row: pd.Series) -> str:
    fields = [
        "title", "company_profile", "description",
        "requirements", "benefits", "industry",
        "function", "employment_type", "location"
    ]
    parts = []
    for f in fields:
        val = row.get(f, "")
        if pd.notna(val) and str(val).strip():
            parts.append(str(val).strip())
    return " ".join(parts)


def preprocess_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    logger.info("Preprocessing dataset...")
    download_nltk_resources()

    from nltk.corpus import stopwords
    stop_words = set(stopwords.words("english"))

    df = df.copy()
    df = df.drop_duplicates()
    logger.info(f"After dedup: {len(df)} rows")

    df["combined_text"] = df.apply(combine_features, axis=1)
    logger.info("Cleaning text...")
    df["cleaned_text"] = df["combined_text"].apply(
        lambda x: preprocess_text(x, stop_words)
    )

    df = df[df["cleaned_text"].str.len() > 10].copy()
    logger.info(f"After filtering short texts: {len(df)} rows")

    df["has_company_profile"] = df["company_profile"].notna().astype(int)
    df["has_requirements"] = df["requirements"].notna().astype(int)
    df["has_benefits"] = df["benefits"].notna().astype(int)
    df["has_salary_range"] = df["salary_range"].notna().astype(int)
    df["has_company_logo"] = df.get("has_company_logo", pd.Series([0]*len(df))).fillna(0).astype(int)
    df["has_questions"] = df.get("has_questions", pd.Series([0]*len(df))).fillna(0).astype(int)
    df["telecommuting"] = df.get("telecommuting", pd.Series([0]*len(df))).fillna(0).astype(int)
    df["description_length"] = df["description"].fillna("").apply(len)

    return df


def build_tfidf_vectorizer() -> TfidfVectorizer:
    return TfidfVectorizer(
        max_features=50000,
        ngram_range=(1, 2),
        sublinear_tf=True,
        min_df=2,
        max_df=0.95,
        analyzer="word"
    )


def get_models() -> dict:
    return {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.1),
        "Logistic Regression": LogisticRegression(
            max_iter=1000, C=1.0, solver="lbfgs",
            class_weight="balanced", random_state=42
        ),
        "Linear SVM": CalibratedClassifierCV(
            LinearSVC(max_iter=2000, class_weight="balanced", random_state=42)
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=200, max_depth=20, class_weight="balanced",
            random_state=42, n_jobs=-1
        )
    }


def evaluate_model(name: str, model, X_train, X_test, y_train, y_test) -> dict:
    logger.info(f"Training: {name}")
    t0 = time.time()
    model.fit(X_train, y_train)
    train_time = time.time() - t0

    t0 = time.time()
    y_pred = model.predict(X_test)
    pred_time = (time.time() - t0) * 1000

    try:
        y_proba = model.predict_proba(X_test)[:, 1]
        roc_auc = roc_auc_score(y_test, y_proba)
    except AttributeError:
        roc_auc = 0.0

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring="f1", n_jobs=-1)

    cm = confusion_matrix(y_test, y_pred).tolist()
    cr = classification_report(y_test, y_pred, output_dict=True)

    metrics = {
        "model_name": name,
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "precision": float(precision_score(y_test, y_pred, zero_division=0)),
        "recall": float(recall_score(y_test, y_pred, zero_division=0)),
        "f1_score": float(f1_score(y_test, y_pred, zero_division=0)),
        "roc_auc": float(roc_auc),
        "cross_val_mean": float(cv_scores.mean()),
        "cross_val_std": float(cv_scores.std()),
        "training_time_seconds": round(train_time, 2),
        "prediction_time_ms": round(pred_time, 2),
        "training_samples": int(X_train.shape[0]),
        "test_samples": int(X_test.shape[0]),
        "confusion_matrix": {"matrix": cm},
        "classification_report": cr,
        "feature_count": int(X_train.shape[1])
    }

    logger.info(
        f"  {name} — Acc: {metrics['accuracy']:.4f} | "
        f"F1: {metrics['f1_score']:.4f} | "
        f"AUC: {metrics['roc_auc']:.4f} | "
        f"Train: {train_time:.1f}s"
    )
    return metrics, model


def select_best_model(results: list) -> tuple:
    best = max(results, key=lambda x: x[0]["f1_score"])
    logger.info(f"Best model: {best[0]['model_name']} (F1={best[0]['f1_score']:.4f})")
    return best


def save_artifacts(model, vectorizer, best_metrics: dict) -> None:
    model_path = os.path.join(MODELS_DIR, "best_model.joblib")
    vec_path = os.path.join(MODELS_DIR, "tfidf_vectorizer.joblib")
    metrics_path = os.path.join(MODELS_DIR, "metrics.json")

    joblib.dump(model, model_path, compress=3)
    joblib.dump(vectorizer, vec_path, compress=3)

    with open(metrics_path, "w") as f:
        json.dump(best_metrics, f, indent=2)

    logger.info(f"Model saved: {model_path}")
    logger.info(f"Vectorizer saved: {vec_path}")
    logger.info(f"Metrics saved: {metrics_path}")


def save_all_metrics(all_results: list) -> None:
    path = os.path.join(MODELS_DIR, "all_model_metrics.json")
    all_metrics = [r[0] for r in all_results]
    with open(path, "w") as f:
        json.dump(all_metrics, f, indent=2)
    logger.info(f"All model metrics saved: {path}")


def update_mongodb(all_results: list, best_metrics: dict) -> None:
    try:
        import sys
        sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "backend"))
        from dotenv import load_dotenv
        load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", "backend", ".env"))
        from mongoengine import connect
        from app.models.model_performance import ModelPerformance

        connect(
            db=os.getenv("MONGO_DB_NAME", "fake_job_detector"),
            host=os.getenv("MONGO_URI", "mongodb://localhost:27017/fake_job_detector")
        )

        ModelPerformance.objects().update(set__is_active=False)

        for metrics, _ in all_results:
            is_best = metrics["model_name"] == best_metrics["model_name"]
            record = ModelPerformance(
                model_name=metrics["model_name"],
                is_active=is_best,
                accuracy=metrics["accuracy"],
                precision=metrics["precision"],
                recall=metrics["recall"],
                f1_score=metrics["f1_score"],
                roc_auc=metrics["roc_auc"],
                cross_val_mean=metrics["cross_val_mean"],
                cross_val_std=metrics["cross_val_std"],
                training_time_seconds=metrics["training_time_seconds"],
                prediction_time_ms=metrics["prediction_time_ms"],
                training_samples=metrics["training_samples"],
                test_samples=metrics["test_samples"],
                confusion_matrix=metrics["confusion_matrix"],
                classification_report=metrics["classification_report"],
                feature_count=metrics["feature_count"]
            )
            record.save()

        logger.info("Model performance records saved to MongoDB")
    except Exception as e:
        logger.warning(f"Could not update MongoDB (not blocking): {e}")


def run_training(data_path: str) -> None:
    logger.info("=== Fake Job Detector — ML Training Pipeline ===")

    df = load_dataset(data_path)
    explore_dataset(df)
    df = preprocess_dataframe(df)

    X = df["cleaned_text"]
    y = df["fraudulent"].astype(int)

    logger.info(f"Label distribution: {dict(y.value_counts())}")

    X_train_text, X_test_text, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    vectorizer = build_tfidf_vectorizer()
    X_train = vectorizer.fit_transform(X_train_text)
    X_test = vectorizer.transform(X_test_text)
    logger.info(f"TF-IDF features: {X_train.shape[1]}")

    models = get_models()
    all_results = []

    for name, model in models.items():
        metrics, trained_model = evaluate_model(
            name, model, X_train, X_test, y_train, y_test
        )
        all_results.append((metrics, trained_model))

    logger.info("\n=== Model Comparison ===")
    for metrics, _ in sorted(all_results, key=lambda x: -x[0]["f1_score"]):
        logger.info(
            f"{metrics['model_name']:30s} | "
            f"Acc: {metrics['accuracy']:.4f} | "
            f"F1: {metrics['f1_score']:.4f} | "
            f"AUC: {metrics['roc_auc']:.4f}"
        )

    best_metrics, best_model = select_best_model(all_results)
    save_artifacts(best_model, vectorizer, best_metrics)
    save_all_metrics(all_results)
    update_mongodb(all_results, best_metrics)

    logger.info("=== Training Complete ===")
    logger.info(f"Best Model: {best_metrics['model_name']}")
    logger.info(f"F1 Score:   {best_metrics['f1_score']:.4f}")
    logger.info(f"Accuracy:   {best_metrics['accuracy']:.4f}")
    logger.info(f"ROC-AUC:    {best_metrics['roc_auc']:.4f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Fake Job Detector ML models")
    parser.add_argument(
        "--data",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "..", "data", "fake_job_postings.csv"),
        help="Path to the dataset CSV"
    )
    args = parser.parse_args()

    if not os.path.exists(args.data):
        logger.error(f"Dataset not found at: {args.data}")
        logger.error("Download from: https://www.kaggle.com/datasets/hassanlegends/fake-job-postings")
        logger.error("Place it at: ml/data/fake_job_postings.csv")
        sys.exit(1)

    run_training(args.data)
