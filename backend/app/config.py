import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()


class BaseConfig:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(seconds=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", 3600)))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(seconds=int(os.getenv("JWT_REFRESH_TOKEN_EXPIRES", 2592000)))
    JWT_TOKEN_LOCATION = ["headers"]
    JWT_HEADER_NAME = "Authorization"
    JWT_HEADER_TYPE = "Bearer"

    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/fake_job_detector")
    MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "fake_job_detector")

    MODEL_PATH = os.getenv("MODEL_PATH", "../ml/models/best_model.joblib")
    VECTORIZER_PATH = os.getenv("VECTORIZER_PATH", "../ml/models/tfidf_vectorizer.joblib")

    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "./uploads")
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH", 16 * 1024 * 1024))
    ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}

    CORS_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"]

    RATELIMIT_STORAGE_URI = "memory://"
    RATELIMIT_DEFAULT = "200 per day;50 per hour"


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    TESTING = False


class TestingConfig(BaseConfig):
    DEBUG = True
    TESTING = True
    MONGO_DB_NAME = "fake_job_detector_test"
    MONGO_URI = os.getenv("MONGO_URI_TEST", "mongodb://localhost:27017/fake_job_detector_test")


class ProductionConfig(BaseConfig):
    DEBUG = False
    TESTING = False
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "https://yourproductiondomain.com").split(",")
    JWT_COOKIE_SECURE = True
