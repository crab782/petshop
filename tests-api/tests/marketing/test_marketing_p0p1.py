import pytest

MODULE = "marketing"

ENDPOINTS = [('API-MKTG-0001', 'POST', '/api/v1/coupons', 'P2', True, False), ('API-MKTG-0002', 'POST', '/api/v1/coupons/1/claim', 'P2', True, True), ('API-MKTG-0003', 'POST', '/api/v1/coupons/1/use', 'P2', True, False), ('API-MKTG-0004', 'GET', '/api/v1/coupons/1/statistics', 'P2', True, False), ('API-MKTG-0005', 'GET', '/api/v1/coupons/available', 'P2', True, False), ('API-MKTG-0006', 'GET', '/api/v1/coupons/user/1', 'P2', True, False), ('API-MKTG-0007', 'GET', '/api/v1/coupons/1', 'P2', True, False), ('API-MKTG-0008', 'DELETE', '/api/v1/coupons/1', 'P2', True, False), ('API-MKTG-0009', 'PUT', '/api/v1/coupons/1/status', 'P2', True, True), ('API-MKTG-0010', 'POST', '/api/v1/membership/levels', 'P2', True, True), ('API-MKTG-0011', 'GET', '/api/v1/membership/level/1', 'P2', True, False), ('API-MKTG-0012', 'POST', '/api/v1/membership/points', 'P2', True, True), ('API-MKTG-0013', 'GET', '/api/v1/membership/benefits/1', 'P2', True, False), ('API-MKTG-0014', 'GET', '/api/v1/membership/levels', 'P2', True, False), ('API-MKTG-0015', 'GET', '/api/v1/membership/levels/active', 'P2', True, False), ('API-MKTG-0016', 'PUT', '/api/v1/membership/levels/1', 'P2', True, False), ('API-MKTG-0017', 'DELETE', '/api/v1/membership/levels/1', 'P2', True, False), ('API-MKTG-0018', 'GET', '/api/admin/marketing-channels', 'P2', True, False), ('API-MKTG-0019', 'GET', '/api/admin/marketing-channels/search', 'P2', True, False), ('API-MKTG-0020', 'GET', '/api/admin/marketing-channels/1', 'P2', True, False), ('API-MKTG-0021', 'POST', '/api/admin/marketing-channels', 'P2', True, False), ('API-MKTG-0022', 'PUT', '/api/admin/marketing-channels/1', 'P2', True, False), ('API-MKTG-0023', 'DELETE', '/api/admin/marketing-channels/1', 'P2', True, False), ('API-MKTG-0024', 'DELETE', '/api/admin/marketing-channels/batch', 'P2', True, False), ('API-MKTG-0025', 'PUT', '/api/admin/marketing-channels/1/activate', 'P2', True, False), ('API-MKTG-0026', 'PUT', '/api/admin/marketing-channels/1/deactivate', 'P2', True, False), ('API-MKTG-0027', 'GET', '/api/admin/marketing-channels/1/stats', 'P2', True, False), ('API-MKTG-0028', 'GET', '/api/admin/marketing-channels/overview', 'P2', True, False), ('API-MKTG-0029', 'GET', '/api/admin/marketing-channels/stats/date-range', 'P2', True, False), ('API-MKTG-0030', 'GET', '/api/admin/marketing-channels/1/analyze', 'P2', True, False)]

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
