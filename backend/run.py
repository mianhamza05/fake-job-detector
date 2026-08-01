import logging
import os
from app import create_app

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

app = create_app()

if __name__ == "__main__":
    with app.app_context():
        from app.services.auth_service import ensure_admin_exists
        try:
            ensure_admin_exists()
        except Exception as e:
            logging.warning(f"Could not ensure admin exists: {e}")

    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
