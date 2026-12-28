import pytest

MODULE = "audit"

ENDPOINTS = [('API-AU-0001', 'GET', '/api/admin/audit/api-log/page', 'P1', True, False), ('API-AU-0002', 'GET', '/api/admin/audit/api-log/stats', 'P1', True, False), ('API-AU-0003', 'GET', '/api/admin/audit/api-log/export', 'P1', True, False), ('API-AU-0004', 'GET', '/api/admin/audit/dashboard/overview', 'P1', True, False), ('API-AU-0005', 'GET', '/api/admin/audit/dashboard/stats', 'P1', True, False), ('API-AU-0006', 'GET', '/api/admin/audit/ip-blacklist/page', 'P1', True, False), ('API-AU-0007', 'GET', '/api/admin/audit/ip-blacklist/1', 'P1', True, False), ('API-AU-0008', 'POST', '/api/admin/audit/ip-blacklist', 'P1', True, False), ('API-AU-0009', 'PUT', '/api/admin/audit/ip-blacklist/1', 'P1', True, False), ('API-AU-0010', 'DELETE', '/api/admin/audit/ip-blacklist/1', 'P1', True, False), ('API-AU-0011', 'PUT', '/api/admin/audit/ip-blacklist/1/toggle', 'P1', True, True), ('API-AU-0012', 'GET', '/api/admin/audit/ip-blacklist/check/127.0.0.1', 'P1', True, False), ('API-AU-0013', 'GET', '/api/admin/audit/login-log/page', 'P1', True, False), ('API-AU-0014', 'GET', '/api/admin/audit/login-log/stats', 'P1', True, False), ('API-AU-0015', 'GET', '/api/admin/audit/login-log/export', 'P1', True, False), ('API-AU-0016', 'GET', '/api/admin/audit/operation-log/page', 'P1', True, False), ('API-AU-0017', 'GET', '/api/admin/audit/operation-log/stats', 'P1', True, False), ('API-AU-0018', 'GET', '/api/admin/audit/operation-log/export', 'P1', True, False), ('API-AU-0019', 'GET', '/api/admin/audit/rate-limit-config/page', 'P1', True, False), ('API-AU-0020', 'GET', '/api/admin/audit/rate-limit-config/1', 'P1', True, False), ('API-AU-0021', 'POST', '/api/admin/audit/rate-limit-config', 'P1', True, False), ('API-AU-0022', 'PUT', '/api/admin/audit/rate-limit-config/1', 'P1', True, False), ('API-AU-0023', 'DELETE', '/api/admin/audit/rate-limit-config/1', 'P1', True, False), ('API-AU-0024', 'PUT', '/api/admin/audit/rate-limit-config/1/toggle', 'P1', True, True), ('API-AU-0025', 'GET', '/api/admin/audit/rate-limit-config/enabled', 'P1', True, False), ('API-AU-0026', 'GET', '/api/admin/audit/security-alert/page', 'P1', True, False), ('API-AU-0027', 'GET', '/api/admin/audit/security-alert/stats', 'P1', True, False), ('API-AU-0028', 'GET', '/api/admin/audit/security-alert/1', 'P1', True, False), ('API-AU-0029', 'POST', '/api/admin/audit/security-alert/handle/1', 'P1', True, True), ('API-AU-0030', 'POST', '/api/admin/audit/security-alert/ignore/1', 'P1', True, False), ('API-AU-0031', 'POST', '/api/admin/audit/security-alert', 'P1', True, False)]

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
