import pytest

MODULE = "integration"

ENDPOINTS = [('API-INT-0001', 'GET', '/api/map/geocoding', 'P2', True, False), ('API-INT-0002', 'GET', '/api/map/reverse-geocoding', 'P2', True, False), ('API-INT-0003', 'POST', '/api/map/route', 'P2', True, False), ('API-INT-0004', 'GET', '/api/map/places', 'P2', True, False), ('API-INT-0005', 'GET', '/api/map/navigation-url', 'P2', True, False), ('API-INT-0006', 'GET', '/api/map/provider-status', 'P2', True, False), ('API-INT-0007', 'DELETE', '/api/map/cache', 'P2', True, False), ('API-INT-0008', 'POST', '/api/v1/integration/logistics/order', 'P2', True, True), ('API-INT-0009', 'GET', '/api/v1/integration/logistics/tracking/O1', 'P2', True, False), ('API-INT-0010', 'POST', '/api/v1/integration/saas/sync/1', 'P2', True, False), ('API-INT-0011', 'POST', '/api/v1/integration/device/data', 'P2', True, True), ('API-INT-0012', 'GET', '/api/v1/integration/device/1/status', 'P2', True, False), ('API-INT-0013', 'POST', '/api/integration/tool/execute', 'P2', True, False), ('API-INT-0014', 'GET', '/api/integration/tool/available', 'P2', True, False), ('API-INT-0015', 'GET', '/api/integration/tool/status/1', 'P2', True, False), ('API-INT-0016', 'POST', '/api/integration/tool/batch', 'P2', True, True), ('API-INT-0017', 'GET', '/api/integration/tool/config/1', 'P2', True, False), ('API-INT-0018', 'GET', '/api/logistics/providers', 'P2', True, False), ('API-INT-0019', 'POST', '/api/logistics/1/order', 'P2', True, True), ('API-INT-0020', 'GET', '/api/logistics/1/order/1', 'P2', True, False), ('API-INT-0021', 'POST', '/api/logistics/1/tracking/subscribe', 'P2', True, True), ('API-INT-0022', 'POST', '/api/logistics/1/label', 'P2', True, True), ('API-INT-0023', 'DELETE', '/api/logistics/1/order/1', 'P2', True, False), ('API-INT-0024', 'GET', '/api/logistics/1/tracking/1', 'P2', True, False), ('API-INT-0025', 'GET', '/api/logistics/health', 'P2', True, False), ('API-INT-0026', 'POST', '/api/logistics/callback/1', 'P2', True, False), ('API-INT-0027', 'POST', '/api/payment/callback/wechat', 'P2', True, False), ('API-INT-0028', 'POST', '/api/payment/callback/alipay', 'P2', True, False), ('API-INT-0029', 'POST', '/api/payment/callback/unionpay', 'P2', True, False), ('API-INT-0030', 'POST', '/api/payment/callback/applepay', 'P2', True, False), ('API-INT-0031', 'POST', '/api/payment/callback/googlepay', 'P2', True, False), ('API-INT-0032', 'POST', '/api/payment/create', 'P2', True, True), ('API-INT-0033', 'GET', '/api/payment/query', 'P2', True, False), ('API-INT-0034', 'POST', '/api/payment/refund', 'P2', True, False), ('API-INT-0035', 'POST', '/api/payment/close', 'P2', True, True), ('API-INT-0036', 'GET', '/api/payment/methods', 'P2', True, False)]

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
