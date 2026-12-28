import pytest

MODULE = "security"

ENDPOINTS = [('API-SEC-0001', 'POST', '/register/user', 'P2', False, True), ('API-SEC-0002', 'POST', '/register/merchant', 'P2', False, True), ('API-SEC-0003', 'POST', '/login', 'P2', False, True), ('API-SEC-0004', 'GET', '/logout', 'P2', False, False), ('API-SEC-0005', 'POST', '/api/auth/login', 'P2', False, True), ('API-SEC-0006', 'POST', '/api/auth/register', 'P2', False, True), ('API-SEC-0007', 'POST', '/api/auth/logout', 'P2', False, False), ('API-SEC-0008', 'GET', '/api/auth/userinfo', 'P2', True, False), ('API-SEC-0009', 'PUT', '/api/auth/userinfo', 'P2', True, True), ('API-SEC-0010', 'PUT', '/api/auth/password', 'P2', True, True), ('API-SEC-0011', 'POST', '/api/auth/sendVerifyCode', 'P2', False, True), ('API-SEC-0012', 'POST', '/api/auth/resetPassword', 'P2', False, True), ('API-SEC-0013', 'POST', '/api/auth/merchant/login', 'P2', False, True), ('API-SEC-0014', 'POST', '/api/auth/admin/login', 'P2', False, True), ('API-SEC-0015', 'POST', '/api/auth/merchant/register', 'P2', False, True), ('API-SEC-0016', 'POST', '/api/auth/admin/register', 'P2', False, True), ('API-SEC-0017', 'POST', '/api/auth/merchant/staff/login', 'P2', True, True), ('API-SEC-0018', 'POST', '/api/auth/merchant/staff/register', 'P2', True, True), ('API-SEC-0019', 'GET', '/api/auth/merchant/userinfo', 'P2', True, False), ('API-SEC-0020', 'POST', '/api/auth/merchant/logout', 'P2', True, False), ('API-SEC-0021', 'POST', '/api/mobile/auth/login', 'P2', True, True), ('API-SEC-0022', 'POST', '/api/mobile/auth/wechat', 'P2', True, True), ('API-SEC-0023', 'POST', '/api/mobile/auth/send-code', 'P2', True, True), ('API-SEC-0024', 'POST', '/api/mobile/auth/bind-phone', 'P2', True, True), ('API-SEC-0025', 'POST', '/api/mobile/auth/refresh', 'P2', True, True), ('API-SEC-0026', 'POST', '/api/mobile/auth/logout', 'P2', True, False), ('API-SEC-0027', 'GET', '/api/mobile/auth/user-info', 'P2', True, False), ('API-SEC-0028', 'PUT', '/api/mobile/auth/user-info', 'P2', True, True)]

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
