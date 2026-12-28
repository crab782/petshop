import pytest

@pytest.fixture
def sample_user_payload():
    return {
        "username": "test_user_auto",
        "password": "Test123456",
        "phone": "13800000000",
    }
