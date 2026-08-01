from functools import wraps
from flask import request
from flask_jwt_extended import get_jwt, get_jwt_identity, verify_jwt_in_request
from app.utils.responses import error_response


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        claims = get_jwt()
        if claims.get("role") != "admin":
            return error_response("Admin access required", 403)
        return fn(*args, **kwargs)
    return wrapper


def get_current_user():
    from app.models.user import User
    identity = get_jwt_identity()
    if not identity:
        return None
    return User.objects(id=identity).first()


def log_request(action: str, resource: str = ""):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            from app.models.audit_log import AuditLog
            try:
                identity = get_jwt_identity()
            except Exception:
                identity = None

            try:
                result = fn(*args, **kwargs)
                status = "success"
            except Exception as e:
                status = "error"
                raise
            finally:
                try:
                    log = AuditLog(
                        action=action,
                        resource=resource,
                        ip_address=request.remote_addr or "",
                        user_agent=request.headers.get("User-Agent", "")[:200],
                        status=status
                    )
                    if identity:
                        from app.models.user import User
                        user = User.objects(id=identity).first()
                        if user:
                            log.user = user
                    log.save()
                except Exception:
                    pass
            return result
        return wrapper
    return decorator
