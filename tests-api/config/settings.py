import os
from pathlib import Path
try:
    from dotenv import load_dotenv
except Exception:
    def load_dotenv(*a, **k):
        return False

BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env", override=False)

def _get(name, default=None):
    return os.getenv(name, default)

BASE_URL = _get("BASE_URL", "http://localhost:8080")
TEST_TIMEOUT = int(_get("TEST_TIMEOUT", "30"))
LOG_LEVEL = _get("LOG_LEVEL", "INFO")
MASK_SENSITIVE = _get("MASK_SENSITIVE", "true").lower() in ("1", "true", "yes")

USER_CREDENTIALS = {
    "username": _get("TEST_USERNAME", "13412340001"),
    "password": _get("TEST_PASSWORD", "123456"),
}
ADMIN_CREDENTIALS = {
    "username": _get("TEST_ADMIN_USERNAME", "admin"),
    "password": _get("TEST_ADMIN_PASSWORD", "123456"),
}
MERCHANT_CREDENTIALS = {
    "username": _get("TEST_MERCHANT_USERNAME", "13912340001"),
    "password": _get("TEST_MERCHANT_PASSWORD", "123456"),
}
TEST_TENANT_ID = _get("TEST_TENANT_ID", "")
