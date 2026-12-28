import pytest

@pytest.fixture
def sample_order_payload():
    return {
        "items": [],
        "remark": "auto test order",
    }
