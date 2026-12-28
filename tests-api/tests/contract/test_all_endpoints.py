import glob
import os
import yaml

import pytest

CONTRACT_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "contracts", "modules")

def _load_endpoints():
    items = []
    for path in sorted(glob.glob(os.path.join(CONTRACT_DIR, "*.yaml"))):
        module = os.path.splitext(os.path.basename(path))[0]
        data = yaml.safe_load(open(path, encoding="utf-8"))
        for e in data.get("endpoints", []) or []:
            auth = e.get("authentication", {}) or {}
            req = e.get("request", {}) or {}
            rl = "是" in str(auth.get("requires_login", ""))
            rr = req.get("required_raw")
            has_required = bool(rr and rr not in ("null", "—", None))
            items.append(
                (
                    e["api_id"],
                    module,
                    e.get("priority", ""),
                    e["http_method"],
                    e["path"],
                    rl,
                    has_required,
                )
            )
    return items

ALL_ENDPOINTS = _load_endpoints()


@pytest.mark.parametrize(
    "api_id,module,priority,method,path,requires_login,has_required",
    ALL_ENDPOINTS,
    ids=[e[0] for e in ALL_ENDPOINTS],
)
def test_all_unauthenticated(api_id, module, priority, method, path, requires_login, has_required, http_client):
    if not requires_login:
        pytest.skip("Endpoint does not require login")
    if method == "GET":
        resp = http_client.get(path)
    elif method == "POST":
        resp = http_client.post(path, json={})
    elif method == "PUT":
        resp = http_client.put(path, json={})
    elif method == "DELETE":
        resp = http_client.delete(path)
    elif method == "PATCH":
        resp = http_client.patch(path, json={})
    else:
        pytest.skip("Unsupported method")
    assert resp.status_code in (401, 403, 404)


@pytest.mark.parametrize(
    "api_id,module,priority,method,path,requires_login,has_required",
    ALL_ENDPOINTS,
    ids=[e[0] for e in ALL_ENDPOINTS],
)
def test_all_invalid_token(api_id, module, priority, method, path, requires_login, has_required, http_client):
    if not requires_login:
        pytest.skip("Endpoint does not require login")
    http_client.set_token("invalid.token.value")
    try:
        if method == "GET":
            resp = http_client.get(path)
        elif method == "POST":
            resp = http_client.post(path, json={})
        elif method == "PUT":
            resp = http_client.put(path, json={})
        elif method == "DELETE":
            resp = http_client.delete(path)
        elif method == "PATCH":
            resp = http_client.patch(path, json={})
        else:
            pytest.skip("Unsupported method")
    finally:
        http_client.set_token(None)
    assert resp.status_code in (401, 403, 404)


@pytest.mark.parametrize(
    "api_id,module,priority,method,path,requires_login,has_required",
    [e for e in ALL_ENDPOINTS if e[6]],
    ids=[e[0] for e in ALL_ENDPOINTS if e[6]],
)
def test_all_missing_required_params(api_id, module, priority, method, path, requires_login, has_required, http_client):
    if method == "GET":
        resp = http_client.get(path)
    elif method == "POST":
        resp = http_client.post(path, json={})
    elif method == "PUT":
        resp = http_client.put(path, json={})
    elif method == "DELETE":
        resp = http_client.delete(path)
    elif method == "PATCH":
        resp = http_client.patch(path, json={})
    else:
        pytest.skip("Unsupported method")
    assert resp.status_code >= 400
