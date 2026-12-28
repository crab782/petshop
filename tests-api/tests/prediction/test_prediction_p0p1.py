import pytest

MODULE = "prediction"

ENDPOINTS = [('API-PRED-0001', 'POST', '/api/v1/predictions/inventory', 'P2', True, True), ('API-PRED-0002', 'POST', '/api/v1/predictions/medical-resource', 'P2', True, True), ('API-PRED-0003', 'POST', '/api/v1/predictions/supply-demand', 'P2', True, True), ('API-PRED-0004', 'GET', '/api/v1/predictions/replenishment-suggestions/1', 'P2', True, False), ('API-PRED-0005', 'GET', '/api/v1/predictions/inventory-predictions/1', 'P2', True, False), ('API-PRED-0006', 'POST', '/api/v1/predictions/refresh/1', 'P2', True, False), ('API-PRED-0007', 'GET', '/api/v1/predictions/prediction/1', 'P2', True, False), ('API-PRED-0008', 'PUT', '/api/v1/predictions/prediction/1/accuracy', 'P2', True, True)]

def _request(http_client, method, path, token=None, json_body=None):
    headers = {"Authorization": f"Bearer {token}"} if token else None
    if method == "GET":
        return http_client.get(path, headers=headers)
    if method == "POST":
        return http_client.post(path, json=json_body if json_body is not None else {}, headers=headers)
    if method == "PUT":
        return http_client.put(path, json=json_body if json_body is not None else {}, headers=headers)
    if method == "DELETE":
        return http_client.delete(path, headers=headers)
    if method == "PATCH":
        return http_client.patch(path, json=json_body if json_body is not None else {}, headers=headers)
    raise ValueError(f"Unsupported method: {method}")

def _admin_token():
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_admin("admin", "123456")
    c.close()
    if not token:
        pytest.skip("无法获取管理员 token")
    return token

@pytest.fixture(scope="module")
def auth_token():
    return _admin_token()

@pytest.mark.parametrize("api_id,method,path,priority,requires_login,has_required", ENDPOINTS)
@pytest.mark.module(MODULE)
def test_unauthenticated_access(api_id, method, path, priority, requires_login, has_required, http_client):
    if not requires_login:
        pytest.skip("Endpoint does not require login")
    resp = _request(http_client, method, path)
    assert resp.status_code in (401, 403, 404)

@pytest.mark.parametrize("api_id,method,path,priority,requires_login,has_required", ENDPOINTS)
@pytest.mark.module(MODULE)
def test_invalid_token(api_id, method, path, priority, requires_login, has_required, http_client):
    if not requires_login:
        pytest.skip("Endpoint does not require login")
    resp = _request(http_client, method, path, token="invalid.token.value")
    assert resp.status_code in (401, 403, 404)

@pytest.mark.parametrize("api_id,method,path,priority,requires_login,has_required", [e for e in ENDPOINTS if e[5]])
@pytest.mark.module(MODULE)
def test_missing_required_params(api_id, method, path, priority, requires_login, has_required, http_client, auth_token):
    resp = _request(http_client, method, path, token=auth_token, json_body={})
    assert resp.status_code >= 400
