import pytest
from app import create_app
from mongoengine import disconnect


@pytest.fixture(scope="session")
def app():
    app = create_app("testing")
    yield app
    disconnect()


@pytest.fixture(scope="session")
def client(app):
    return app.test_client()
