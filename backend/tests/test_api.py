import pytest
import json
from app import create_app


@pytest.fixture
def app():
    app = create_app("testing")
    yield app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def auth_headers(client):
    client.post("/api/auth/register", json={
        "username": "testuser",
        "email": "test@example.com",
        "password": "Test@1234"
    })
    res = client.post("/api/auth/login", json={
        "email": "test@example.com",
        "password": "Test@1234"
    })
    data = json.loads(res.data)
    token = data["data"]["tokens"]["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_register(client):
    res = client.post("/api/auth/register", json={
        "username": "newuser",
        "email": "new@example.com",
        "password": "Test@1234"
    })
    assert res.status_code == 201
    data = json.loads(res.data)
    assert data["success"] is True
    assert "tokens" in data["data"]


def test_register_duplicate_email(client):
    client.post("/api/auth/register", json={
        "username": "user1", "email": "dup@example.com", "password": "Test@1234"
    })
    res = client.post("/api/auth/register", json={
        "username": "user2", "email": "dup@example.com", "password": "Test@1234"
    })
    assert res.status_code == 409


def test_login_success(client):
    client.post("/api/auth/register", json={
        "username": "loginuser", "email": "login@example.com", "password": "Test@1234"
    })
    res = client.post("/api/auth/login", json={
        "email": "login@example.com", "password": "Test@1234"
    })
    assert res.status_code == 200
    data = json.loads(res.data)
    assert "access_token" in data["data"]["tokens"]


def test_login_wrong_password(client):
    client.post("/api/auth/register", json={
        "username": "pwuser", "email": "pw@example.com", "password": "Test@1234"
    })
    res = client.post("/api/auth/login", json={
        "email": "pw@example.com", "password": "WrongPass1"
    })
    assert res.status_code == 401


def test_me_endpoint(client, auth_headers):
    res = client.get("/api/auth/me", headers=auth_headers)
    assert res.status_code == 200
    data = json.loads(res.data)
    assert data["data"]["email"] == "test@example.com"


def test_dashboard_stats(client):
    res = client.get("/api/dashboard/stats")
    assert res.status_code == 200
    data = json.loads(res.data)
    assert "total_predictions" in data["data"]


def test_analyze_missing_data(client):
    res = client.post("/api/predictions/analyze", json={})
    assert res.status_code == 400


def test_analyze_without_model(client):
    res = client.post("/api/predictions/analyze", json={
        "job_title": "Software Engineer",
        "job_description": "We are looking for a talented developer to join our team."
    })
    assert res.status_code in (200, 503)


def test_prediction_history_unauthorized(client):
    res = client.get("/api/predictions/history")
    assert res.status_code == 401


def test_password_validation():
    from app.utils.validators import validate_password
    assert validate_password("short")[0] is False
    assert validate_password("nouppercase1")[0] is False
    assert validate_password("NOLOWERCASE1")[0] is False
    assert validate_password("NoDigit!")[0] is False
    assert validate_password("Valid@1234")[0] is True


def test_email_validation():
    from app.utils.validators import validate_email
    assert validate_email("user@example.com") is True
    assert validate_email("not-an-email") is False
    assert validate_email("@nodomain.com") is False
