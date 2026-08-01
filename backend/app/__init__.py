from flask import Flask
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from mongoengine import connect
import os
from dotenv import load_dotenv

load_dotenv()

jwt = JWTManager()
bcrypt = Bcrypt()
limiter = Limiter(key_func=get_remote_address)


def create_app(config_name: str = None) -> Flask:
    app = Flask(__name__)

    env = config_name or os.getenv("FLASK_ENV", "development")
    if env == "production":
        from app.config import ProductionConfig
        app.config.from_object(ProductionConfig)
    elif env == "testing":
        from app.config import TestingConfig
        app.config.from_object(TestingConfig)
    else:
        from app.config import DevelopmentConfig
        app.config.from_object(DevelopmentConfig)

    jwt.init_app(app)
    bcrypt.init_app(app)
    limiter.init_app(app)

    CORS(app, resources={
        r"/api/*": {
            "origins": app.config.get("CORS_ORIGINS", ["http://localhost:3000"]),
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })

    connect(
        db=app.config["MONGO_DB_NAME"],
        host=app.config["MONGO_URI"]
    )

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    from app.api.auth import auth_bp
    from app.api.predictions import predictions_bp
    from app.api.dashboard import dashboard_bp
    from app.api.admin import admin_bp
    from app.api.users import users_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(predictions_bp, url_prefix="/api/predictions")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(users_bp, url_prefix="/api/users")

    from app.middleware.error_handlers import register_error_handlers
    register_error_handlers(app)

    from app.middleware.jwt_callbacks import register_jwt_callbacks
    register_jwt_callbacks(jwt)

    return app
