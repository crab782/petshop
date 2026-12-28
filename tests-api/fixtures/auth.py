import pytest

from config.settings import USER_CREDENTIALS, ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS
from clients.http_client import HttpClient
from clients.auth_client import AuthClient


@pytest.fixture(scope="session")
def http_client():
    client = HttpClient()
    yield client
    client.close()


@pytest.fixture(scope="session")
def auth_client(http_client):
    return AuthClient(http_client)


@pytest.fixture(scope="session")
def user_token(http_client, auth_client):
    _, token = auth_client.login_user(
        USER_CREDENTIALS["username"], USER_CREDENTIALS["password"]
    )
    if not token:
        pytest.skip("Unable to obtain user token")
    http_client.set_token(token)
    return token


@pytest.fixture(scope="session")
def admin_token(http_client, auth_client):
    _, token = auth_client.login_admin(
        ADMIN_CREDENTIALS["username"], ADMIN_CREDENTIALS["password"]
    )
    if not token:
        pytest.skip("Unable to obtain admin token")
    return token


@pytest.fixture(scope="session")
def merchant_token(http_client, auth_client):
    _, token = auth_client.login_merchant(
        MERCHANT_CREDENTIALS["username"], MERCHANT_CREDENTIALS["password"]
    )
    if not token:
        pytest.skip("Unable to obtain merchant token")
    return token
