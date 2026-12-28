import pytest

MODULE = "currency-i18n-region-operations"

ENDPOINTS = [('API-CIR-0001', 'POST', '/api/v1/currency/rate', 'P2', True, True), ('API-CIR-0002', 'POST', '/api/v1/currency/convert', 'P2', True, True), ('API-CIR-0003', 'GET', '/api/v1/currency/list', 'P2', True, False), ('API-CIR-0004', 'GET', '/api/v1/currency/rate/1/1', 'P2', True, False), ('API-CIR-0005', 'GET', '/api/v1/currency/base', 'P2', True, False), ('API-CIR-0006', 'GET', '/api/v1/currency/history/1/1', 'P2', True, False), ('API-CIR-0007', 'POST', '/api/v1/currency/auto-update', 'P2', True, False), ('API-CIR-0008', 'GET', '/api/v1/currency/config/1', 'P2', True, False), ('API-CIR-0009', 'GET', '/api/v1/currency/region/CN', 'P2', True, False), ('API-CIR-0010', 'POST', '/api/v1/i18n/language/switch', 'P2', True, True), ('API-CIR-0011', 'GET', '/api/v1/i18n/languages', 'P2', True, False), ('API-CIR-0012', 'POST', '/api/v1/i18n/translate', 'P2', True, True), ('API-CIR-0013', 'GET', '/api/v1/i18n/config/C1', 'P2', True, False), ('API-CIR-0014', 'GET', '/api/v1/i18n/language/default', 'P2', True, False), ('API-CIR-0015', 'GET', '/api/v1/i18n/language/check/C1', 'P2', True, False), ('API-CIR-0016', 'GET', '/api/v1/i18n/resources/C1', 'P2', True, False), ('API-CIR-0017', 'GET', '/api/admin/operations/merchant-stats/dashboard', 'P2', True, False), ('API-CIR-0018', 'GET', '/api/admin/operations/merchant-stats/revenue', 'P2', True, False), ('API-CIR-0019', 'GET', '/api/admin/operations/merchant-stats/appointments', 'P2', True, False), ('API-CIR-0020', 'GET', '/api/admin/operations/merchant-stats/revenue/export', 'P2', True, False), ('API-CIR-0021', 'GET', '/api/admin/operations/merchant-stats/appointments/export', 'P2', True, False), ('API-CIR-0022', 'GET', '/api/admin/operations/merchant-stats/reviews/recent', 'P2', True, False), ('API-CIR-0023', 'GET', '/api/admin/operations/merchant-stats/appointments/recent', 'P2', True, False), ('API-CIR-0024', 'GET', '/api/admin/operations/merchant-stats/orders/recent', 'P2', True, False), ('API-CIR-0025', 'GET', '/api/admin/operations/merchant-stats/products', 'P2', True, False), ('API-CIR-0026', 'GET', '/api/admin/operations/merchant-stats/services', 'P2', True, False), ('API-CIR-0027', 'GET', '/api/admin/operations/merchant-stats/reviews', 'P2', True, False), ('API-CIR-0028', 'GET', '/api/admin/operations/merchant-stats/products/export', 'P2', True, False), ('API-CIR-0029', 'GET', '/api/admin/operations/merchant-stats/monthly', 'P2', True, False), ('API-CIR-0030', 'GET', '/api/admin/operations/merchant-stats/yearly', 'P2', True, False), ('API-CIR-0031', 'GET', '/api/admin/operations/merchant-stats/products/ranking', 'P2', True, False), ('API-CIR-0032', 'GET', '/api/admin/operations/merchant-stats/services/ranking', 'P2', True, False), ('API-CIR-0033', 'GET', '/api/admin/operations/merchant-stats/customers', 'P2', True, False), ('API-CIR-0034', 'GET', '/api/admin/operations/merchant-stats/orders/trend', 'P2', True, False), ('API-CIR-0035', 'GET', '/api/admin/operations/merchant-stats/revenue/trend', 'P2', True, False), ('API-CIR-0036', 'GET', '/api/admin/operations/service-dispute/list', 'P2', True, False), ('API-CIR-0037', 'GET', '/api/admin/operations/service-dispute/1', 'P2', True, False), ('API-CIR-0038', 'POST', '/api/admin/operations/service-dispute/create', 'P2', True, False), ('API-CIR-0039', 'PUT', '/api/admin/operations/service-dispute/update', 'P2', True, False), ('API-CIR-0040', 'DELETE', '/api/admin/operations/service-dispute/1', 'P2', True, False), ('API-CIR-0041', 'PUT', '/api/admin/operations/service-dispute/1/accept', 'P2', True, True), ('API-CIR-0042', 'PUT', '/api/admin/operations/service-dispute/1/handle', 'P2', True, True), ('API-CIR-0043', 'PUT', '/api/admin/operations/service-dispute/1/cancel', 'P2', True, True), ('API-CIR-0044', 'POST', '/api/admin/operations/service-dispute/process', 'P2', True, False), ('API-CIR-0045', 'GET', '/api/admin/operations/service-dispute/1/process', 'P2', True, False), ('API-CIR-0046', 'GET', '/api/admin/operations/service-dispute/pending', 'P2', True, False), ('API-CIR-0047', 'GET', '/api/admin/operations/service-dispute/statistics', 'P2', True, False), ('API-CIR-0048', 'PUT', '/api/admin/operations/service-dispute/1/assign', 'P2', True, True), ('API-CIR-0049', 'PUT', '/api/admin/operations/service-dispute/1/audit', 'P2', True, True), ('API-CIR-0050', 'PUT', '/api/admin/operations/service-dispute/1/mediate', 'P2', True, True), ('API-CIR-0051', 'PUT', '/api/admin/operations/service-dispute/1/arbitrate', 'P2', True, True), ('API-CIR-0052', 'PUT', '/api/admin/operations/service-dispute/1/merchant-response', 'P2', True, True), ('API-CIR-0053', 'PUT', '/api/admin/operations/service-dispute/1/confirm', 'P2', True, True), ('API-CIR-0054', 'PUT', '/api/admin/operations/service-dispute/1/close', 'P2', True, True), ('API-CIR-0055', 'PUT', '/api/admin/operations/service-dispute/batch-assign', 'P2', True, True), ('API-CIR-0056', 'GET', '/api/admin/operations/service-dispute/merchant/1', 'P2', True, False), ('API-CIR-0057', 'GET', '/api/admin/operations/service-dispute/user/1', 'P2', True, False)]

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
