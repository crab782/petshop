import pytest

MODULE = "promotion"

ENDPOINTS = [('API-PROM-0001', 'GET', '/api/admin/flash-sales', 'P2', True, False), ('API-PROM-0002', 'GET', '/api/admin/flash-sales/search', 'P2', True, False), ('API-PROM-0003', 'GET', '/api/admin/flash-sales/1', 'P2', True, False), ('API-PROM-0004', 'POST', '/api/admin/flash-sales', 'P2', True, False), ('API-PROM-0005', 'PUT', '/api/admin/flash-sales/1', 'P2', True, False), ('API-PROM-0006', 'DELETE', '/api/admin/flash-sales/1', 'P2', True, False), ('API-PROM-0007', 'DELETE', '/api/admin/flash-sales/batch', 'P2', True, False), ('API-PROM-0008', 'PUT', '/api/admin/flash-sales/1/start', 'P2', True, False), ('API-PROM-0009', 'PUT', '/api/admin/flash-sales/1/end', 'P2', True, False), ('API-PROM-0010', 'GET', '/api/admin/flash-sales/active', 'P2', True, False), ('API-PROM-0011', 'POST', '/api/admin/flash-sales/1/order', 'P2', True, True), ('API-PROM-0012', 'GET', '/api/admin/flash-sales/1/orders', 'P2', True, False), ('API-PROM-0013', 'GET', '/api/admin/flash-sales/1/stats', 'P2', True, False), ('API-PROM-0014', 'GET', '/api/admin/flash-sales/user/1/history', 'P2', True, False), ('API-PROM-0015', 'GET', '/api/admin/group-buying', 'P2', True, False), ('API-PROM-0016', 'GET', '/api/admin/group-buying/search', 'P2', True, False), ('API-PROM-0017', 'GET', '/api/admin/group-buying/1', 'P2', True, False), ('API-PROM-0018', 'POST', '/api/admin/group-buying', 'P2', True, False), ('API-PROM-0019', 'PUT', '/api/admin/group-buying/1', 'P2', True, False), ('API-PROM-0020', 'DELETE', '/api/admin/group-buying/1', 'P2', True, False), ('API-PROM-0021', 'DELETE', '/api/admin/group-buying/batch', 'P2', True, False), ('API-PROM-0022', 'PUT', '/api/admin/group-buying/1/start', 'P2', True, False), ('API-PROM-0023', 'PUT', '/api/admin/group-buying/1/end', 'P2', True, False), ('API-PROM-0024', 'POST', '/api/admin/group-buying/1/join', 'P2', True, True), ('API-PROM-0025', 'GET', '/api/admin/group-buying/1/orders', 'P2', True, False), ('API-PROM-0026', 'GET', '/api/admin/group-buying/1/stats', 'P2', True, False), ('API-PROM-0027', 'GET', '/api/admin/group-buying/user/1/history', 'P2', True, False), ('API-PROM-0028', 'GET', '/api/promotion/full-reduction', 'P2', True, False), ('API-PROM-0029', 'GET', '/api/promotion/full-reduction/1', 'P2', True, False), ('API-PROM-0030', 'POST', '/api/promotion/full-reduction', 'P2', True, False), ('API-PROM-0031', 'PUT', '/api/promotion/full-reduction/1', 'P2', True, False), ('API-PROM-0032', 'DELETE', '/api/promotion/full-reduction/1', 'P2', True, False), ('API-PROM-0033', 'POST', '/api/promotion/full-reduction/1/start', 'P2', True, False), ('API-PROM-0034', 'POST', '/api/promotion/full-reduction/1/end', 'P2', True, False), ('API-PROM-0035', 'POST', '/api/promotion/full-reduction/check', 'P2', True, True), ('API-PROM-0036', 'POST', '/api/promotion/full-reduction/calculate', 'P2', True, True)]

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
