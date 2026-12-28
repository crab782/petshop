import pytest

MODULE = "open-api"

ENDPOINTS = [('API-OAPI-0001', 'GET', '/api/v1/admin/api-applications', 'P2', True, False), ('API-OAPI-0002', 'GET', '/api/v1/admin/api-applications/1', 'P2', True, False), ('API-OAPI-0003', 'PUT', '/api/v1/admin/api-applications/1/audit', 'P2', True, True), ('API-OAPI-0004', 'PUT', '/api/v1/admin/api-applications/1/status', 'P2', True, True), ('API-OAPI-0005', 'GET', '/api/v1/admin/api-applications/pending', 'P2', True, False), ('API-OAPI-0006', 'GET', '/api/v1/admin/api-permissions/app/1', 'P2', True, False), ('API-OAPI-0007', 'POST', '/api/v1/admin/api-permissions', 'P2', True, True), ('API-OAPI-0008', 'DELETE', '/api/v1/admin/api-permissions/1', 'P2', True, False), ('API-OAPI-0009', 'GET', '/api/v1/admin/api-permissions/check', 'P2', True, False), ('API-OAPI-0010', 'POST', '/api/v1/admin/sdk-versions', 'P2', True, True), ('API-OAPI-0011', 'GET', '/api/v1/admin/sdk-versions/1', 'P2', True, False), ('API-OAPI-0012', 'GET', '/api/v1/admin/sdk-versions/latest', 'P2', True, False), ('API-OAPI-0013', 'GET', '/api/v1/admin/sdk-versions/language/1', 'P2', True, False), ('API-OAPI-0014', 'PUT', '/api/v1/admin/sdk-versions/1/latest', 'P2', True, True), ('API-OAPI-0015', 'DELETE', '/api/v1/admin/sdk-versions/1', 'P2', True, False), ('API-OAPI-0016', 'GET', '/api/v1/admin/webhook-events', 'P2', True, False), ('API-OAPI-0017', 'GET', '/api/v1/admin/webhook-events/1', 'P2', True, False), ('API-OAPI-0018', 'GET', '/api/v1/admin/webhook-events/failed', 'P2', True, False), ('API-OAPI-0019', 'POST', '/api/v1/admin/webhook-events/1/retry', 'P2', True, False), ('API-OAPI-0020', 'POST', '/api/v1/api-applications', 'P2', True, True), ('API-OAPI-0021', 'PUT', '/api/v1/api-applications/1/audit', 'P2', True, True), ('API-OAPI-0022', 'GET', '/api/v1/api-applications/1', 'P2', True, False), ('API-OAPI-0023', 'GET', '/api/v1/api-applications/user/1', 'P2', True, False), ('API-OAPI-0024', 'GET', '/api/v1/api-applications/pending', 'P2', True, False), ('API-OAPI-0025', 'GET', '/api/v1/api-applications/status/1', 'P2', True, False), ('API-OAPI-0026', 'PUT', '/api/v1/api-applications/1/status', 'P2', True, True), ('API-OAPI-0027', 'GET', '/api/v1/api-applications', 'P2', True, False), ('API-OAPI-0028', 'POST', '/api/v1/api-keys', 'P2', True, False), ('API-OAPI-0029', 'GET', '/api/v1/api-keys/1', 'P2', True, False), ('API-OAPI-0030', 'GET', '/api/v1/api-keys/application/1', 'P2', True, False), ('API-OAPI-0031', 'PUT', '/api/v1/api-keys/1/permissions', 'P2', True, False), ('API-OAPI-0032', 'POST', '/api/v1/api-keys/1/rotate', 'P2', True, False), ('API-OAPI-0033', 'DELETE', '/api/v1/api-keys/1', 'P2', True, False), ('API-OAPI-0034', 'POST', '/api/v1/api-keys/validate', 'P2', True, True), ('API-OAPI-0035', 'POST', '/api/v1/developer/api-keys', 'P2', True, True), ('API-OAPI-0036', 'GET', '/api/v1/developer/api-keys/1', 'P2', True, False), ('API-OAPI-0037', 'GET', '/api/v1/developer/api-keys/app/1', 'P2', True, False), ('API-OAPI-0038', 'PUT', '/api/v1/developer/api-keys/1/permissions', 'P2', True, False), ('API-OAPI-0039', 'POST', '/api/v1/developer/api-keys/1/rotate', 'P2', True, False), ('API-OAPI-0040', 'DELETE', '/api/v1/developer/api-keys/1', 'P2', True, False), ('API-OAPI-0041', 'GET', '/api/v1/developer/api-stats/app/1', 'P2', True, False), ('API-OAPI-0042', 'GET', '/api/v1/developer/api-stats/app/1/daily', 'P2', True, False), ('API-OAPI-0043', 'POST', '/api/v1/developer/applications', 'P2', True, True), ('API-OAPI-0044', 'GET', '/api/v1/developer/applications/1', 'P2', True, False), ('API-OAPI-0045', 'GET', '/api/v1/developer/applications', 'P2', True, False), ('API-OAPI-0046', 'PUT', '/api/v1/developer/applications/1', 'P2', True, True), ('API-OAPI-0047', 'DELETE', '/api/v1/developer/applications/1', 'P2', True, False), ('API-OAPI-0048', 'GET', '/api/v1/developer/sdk/latest', 'P2', True, False), ('API-OAPI-0049', 'GET', '/api/v1/developer/sdk/versions', 'P2', True, False), ('API-OAPI-0050', 'GET', '/api/v1/developer/sdk/1', 'P2', True, False), ('API-OAPI-0051', 'POST', '/api/v1/developer/sdk/1/download', 'P2', True, False), ('API-OAPI-0052', 'POST', '/api/v1/developer/webhook-subscriptions', 'P2', True, True), ('API-OAPI-0053', 'GET', '/api/v1/developer/webhook-subscriptions/1', 'P2', True, False), ('API-OAPI-0054', 'GET', '/api/v1/developer/webhook-subscriptions/app/1', 'P2', True, False), ('API-OAPI-0055', 'PUT', '/api/v1/developer/webhook-subscriptions/1/enable', 'P2', True, False), ('API-OAPI-0056', 'PUT', '/api/v1/developer/webhook-subscriptions/1/disable', 'P2', True, False), ('API-OAPI-0057', 'DELETE', '/api/v1/developer/webhook-subscriptions/1', 'P2', True, False), ('API-OAPI-0058', 'GET', '/api/public/services', 'P2', False, False), ('API-OAPI-0059', 'GET', '/api/public/services/1', 'P2', False, False), ('API-OAPI-0060', 'GET', '/api/public/merchants', 'P2', False, False), ('API-OAPI-0061', 'GET', '/api/public/merchants/1', 'P2', False, False), ('API-OAPI-0062', 'GET', '/api/public/merchants/1/services', 'P2', False, False), ('API-OAPI-0063', 'GET', '/api/public/merchants/1/products', 'P2', False, False), ('API-OAPI-0064', 'GET', '/api/public/products/1', 'P2', False, False), ('API-OAPI-0065', 'GET', '/api/public/products', 'P2', False, False), ('API-OAPI-0066', 'GET', '/api/public/categories', 'P2', False, False), ('API-OAPI-0067', 'GET', '/api/public/pet-types', 'P2', False, False), ('API-OAPI-0068', 'GET', '/api/public/trade-modes', 'P2', False, False), ('API-OAPI-0069', 'GET', '/api/public/delivery-methods', 'P2', False, False), ('API-OAPI-0070', 'POST', '/api/v1/sdk/versions', 'P2', True, True), ('API-OAPI-0071', 'GET', '/api/v1/sdk/versions/1', 'P2', True, False), ('API-OAPI-0072', 'GET', '/api/v1/sdk/versions/latest', 'P2', True, False), ('API-OAPI-0073', 'GET', '/api/v1/sdk/versions/language/1', 'P2', True, False), ('API-OAPI-0074', 'POST', '/api/v1/sdk/versions/1/download', 'P2', True, True), ('API-OAPI-0075', 'PUT', '/api/v1/sdk/versions/1/latest', 'P2', True, True), ('API-OAPI-0076', 'POST', '/api/v1/webhooks/subscriptions', 'P2', True, False), ('API-OAPI-0077', 'GET', '/api/v1/webhooks/subscriptions', 'P2', True, False), ('API-OAPI-0078', 'GET', '/api/v1/webhooks/subscriptions/1', 'P2', True, False), ('API-OAPI-0079', 'DELETE', '/api/v1/webhooks/subscriptions/1', 'P2', True, False), ('API-OAPI-0080', 'GET', '/api/v1/webhooks/events', 'P2', True, False), ('API-OAPI-0081', 'GET', '/api/v1/webhooks/events/1', 'P2', True, False), ('API-OAPI-0082', 'POST', '/api/v1/webhooks/events/1/retry', 'P2', True, True), ('API-OAPI-0083', 'POST', '/api/v1/webhooks/retry-failed', 'P2', True, False), ('API-OAPI-0084', 'POST', '/api/v1/webhooks/trigger', 'P2', True, True)]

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
