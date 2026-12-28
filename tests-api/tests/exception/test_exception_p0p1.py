import pytest

MODULE = "exception"

ENDPOINTS = [('API-EXC-0001', 'GET', '/api/exception/audit-log/list', 'P2', True, False), ('API-EXC-0002', 'GET', '/api/exception/audit-log/1', 'P2', True, False), ('API-EXC-0003', 'GET', '/api/exception/audit-log/sensitive', 'P2', True, False), ('API-EXC-0004', 'GET', '/api/exception/audit-log/high-risk', 'P2', True, False), ('API-EXC-0005', 'GET', '/api/exception/audit-log/statistics', 'P2', True, False), ('API-EXC-0006', 'POST', '/api/exception/audit-log/export', 'P2', True, True), ('API-EXC-0007', 'GET', '/api/exception/list', 'P2', True, False), ('API-EXC-0008', 'GET', '/api/exception/1', 'P2', True, False), ('API-EXC-0009', 'POST', '/api/exception/1/assign', 'P2', True, True), ('API-EXC-0010', 'POST', '/api/exception/1/resolve', 'P2', True, True), ('API-EXC-0011', 'POST', '/api/exception/1/close', 'P2', True, True), ('API-EXC-0012', 'POST', '/api/exception/1/escalate', 'P2', True, True), ('API-EXC-0013', 'GET', '/api/exception/pending', 'P2', True, False), ('API-EXC-0014', 'GET', '/api/exception/overdue', 'P2', True, False), ('API-EXC-0015', 'GET', '/api/exception/statistics', 'P2', True, False), ('API-EXC-0016', 'GET', '/api/exception/1/progress', 'P2', True, False), ('API-EXC-0017', 'POST', '/api/exception/export', 'P2', True, True), ('API-EXC-0018', 'POST', '/api/exception/rule', 'P2', True, False), ('API-EXC-0019', 'PUT', '/api/exception/rule', 'P2', True, False), ('API-EXC-0020', 'DELETE', '/api/exception/rule/1', 'P2', True, False), ('API-EXC-0021', 'GET', '/api/exception/rule/1', 'P2', True, False), ('API-EXC-0022', 'GET', '/api/exception/rule/list', 'P2', True, False), ('API-EXC-0023', 'GET', '/api/exception/rule/active', 'P2', True, False), ('API-EXC-0024', 'GET', '/api/exception/rule/1/versions', 'P2', True, False), ('API-EXC-0025', 'POST', '/api/exception/rule/1/upgrade', 'P2', True, False), ('API-EXC-0026', 'GET', '/api/exception/rule/1/statistics', 'P2', True, False), ('API-EXC-0027', 'GET', '/api/exception/rule/ranking', 'P2', True, False), ('API-EXC-0028', 'POST', '/api/exception/order/report', 'P2', True, True), ('API-EXC-0029', 'POST', '/api/exception/order/1/handle', 'P2', True, True), ('API-EXC-0030', 'POST', '/api/exception/order/1/compensate', 'P2', True, True), ('API-EXC-0031', 'GET', '/api/exception/order/statistics', 'P2', True, False), ('API-EXC-0032', 'GET', '/api/exception/order/my-exceptions', 'P2', True, False)]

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
