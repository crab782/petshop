import pytest

MODULE = "platform"

ENDPOINTS = [('API-PLAT-0001', 'GET', '/api/admin/data-export/reviews', 'P2', True, False), ('API-PLAT-0002', 'GET', '/api/admin/data-export/services', 'P2', True, False), ('API-PLAT-0003', 'GET', '/api/admin/data-export/platform-surveys', 'P2', True, False), ('API-PLAT-0004', 'GET', '/api/admin/data-export/crm-surveys', 'P2', True, False), ('API-PLAT-0005', 'GET', '/api/admin/data-export/appointments', 'P2', True, False), ('API-PLAT-0006', 'GET', '/api/admin/data-export/merchant-details', 'P2', True, False), ('API-PLAT-0007', 'GET', '/api/admin/data-export/products', 'P2', True, False), ('API-PLAT-0008', 'GET', '/api/admin/data-export/users', 'P2', True, False), ('API-PLAT-0009', 'GET', '/api/admin/data-export/survey-responses', 'P2', True, False), ('API-PLAT-0010', 'GET', '/api/admin/data-export/statistics', 'P2', True, False), ('API-PLAT-0011', 'POST', '/api/v1/configs', 'P2', True, True), ('API-PLAT-0012', 'PUT', '/api/v1/configs/1', 'P2', True, True), ('API-PLAT-0013', 'GET', '/api/v1/configs/k', 'P2', True, False), ('API-PLAT-0014', 'GET', '/api/v1/configs/k/value', 'P2', True, False), ('API-PLAT-0015', 'GET', '/api/v1/configs/1/history', 'P2', True, False), ('API-PLAT-0016', 'DELETE', '/api/v1/configs/1', 'P2', True, False), ('API-PLAT-0017', 'GET', '/api/v1/configs/module/core', 'P2', True, False), ('API-PLAT-0018', 'POST', '/api/v1/configs/query', 'P2', True, False), ('API-PLAT-0019', 'GET', '/api/v1/configs/detail/1', 'P2', True, False), ('API-PLAT-0020', 'GET', '/api/admin/data/overview', 'P2', True, False), ('API-PLAT-0021', 'GET', '/api/admin/data/revenue', 'P2', True, False), ('API-PLAT-0022', 'GET', '/api/admin/data/orders', 'P2', True, False), ('API-PLAT-0023', 'GET', '/api/admin/data/users', 'P2', True, False), ('API-PLAT-0024', 'GET', '/api/admin/data/shops', 'P2', True, False), ('API-PLAT-0025', 'GET', '/api/admin/data/products', 'P2', True, False), ('API-PLAT-0026', 'POST', '/api/admin/data/export', 'P2', True, False), ('API-PLAT-0027', 'GET', '/api/admin/data/warnings', 'P2', True, False), ('API-PLAT-0028', 'PUT', '/api/admin/data/warnings/1/handle', 'P2', True, True), ('API-PLAT-0029', 'GET', '/api/admin/data/warnings/rules', 'P2', True, False), ('API-PLAT-0030', 'PUT', '/api/admin/data/warnings/rules', 'P2', True, False), ('API-PLAT-0031', 'POST', '/api/admin/data/check/revenue', 'P2', True, False), ('API-PLAT-0032', 'POST', '/api/admin/data/check/orders', 'P2', True, False), ('API-PLAT-0033', 'POST', '/api/admin/data/check/users', 'P2', True, False), ('API-PLAT-0034', 'POST', '/api/admin/data/check/shops', 'P2', True, False), ('API-PLAT-0035', 'POST', '/api/admin/data/check/products', 'P2', True, False), ('API-PLAT-0036', 'GET', '/api/admin/operation/users', 'P2', True, False), ('API-PLAT-0037', 'POST', '/api/admin/operation/users', 'P2', True, True), ('API-PLAT-0038', 'PUT', '/api/admin/operation/users/1', 'P2', True, True), ('API-PLAT-0039', 'DELETE', '/api/admin/operation/users/1', 'P2', True, False), ('API-PLAT-0040', 'PUT', '/api/admin/operation/users/1/status', 'P2', True, True), ('API-PLAT-0041', 'GET', '/api/admin/operation/roles', 'P2', True, False), ('API-PLAT-0042', 'POST', '/api/admin/operation/roles', 'P2', True, True), ('API-PLAT-0043', 'PUT', '/api/admin/operation/roles/1', 'P2', True, True), ('API-PLAT-0044', 'DELETE', '/api/admin/operation/roles/1', 'P2', True, False), ('API-PLAT-0045', 'PUT', '/api/admin/operation/roles/1/permissions', 'P2', True, True), ('API-PLAT-0046', 'GET', '/api/admin/operation/permissions', 'P2', True, False), ('API-PLAT-0047', 'GET', '/api/admin/operation/attendance', 'P2', True, False), ('API-PLAT-0048', 'POST', '/api/admin/operation/attendance/clock', 'P2', True, True), ('API-PLAT-0049', 'GET', '/api/admin/operation/attendance/stats', 'P2', True, False), ('API-PLAT-0050', 'GET', '/api/admin/operation/salary', 'P2', True, False), ('API-PLAT-0051', 'POST', '/api/admin/operation/salary/calculate', 'P2', True, True), ('API-PLAT-0052', 'PUT', '/api/admin/operation/salary/settings', 'P2', True, True), ('API-PLAT-0053', 'PUT', '/api/admin/operation/salary/1/pay', 'P2', True, True), ('API-PLAT-0054', 'GET', '/api/admin/operation/salary/stats', 'P2', True, False), ('API-PLAT-0055', 'GET', '/api/admin/operation/performance', 'P2', True, False), ('API-PLAT-0056', 'POST', '/api/admin/operation/performance/evaluate', 'P2', True, True), ('API-PLAT-0057', 'PUT', '/api/admin/operation/performance/1/approve', 'P2', True, True), ('API-PLAT-0058', 'GET', '/api/admin/operation/performance/kpi', 'P2', True, False), ('API-PLAT-0059', 'PUT', '/api/admin/operation/performance/kpi', 'P2', True, True), ('API-PLAT-0060', 'GET', '/api/admin/operation/performance/stats', 'P2', True, False), ('API-PLAT-0061', 'GET', '/api/admin/operation/users/1', 'P2', True, False), ('API-PLAT-0062', 'GET', '/api/admin/operation/users/me', 'P2', True, False), ('API-PLAT-0063', 'GET', '/api/admin/platform/info', 'P2', True, False), ('API-PLAT-0064', 'PUT', '/api/admin/platform/info', 'P2', True, True), ('API-PLAT-0065', 'POST', '/api/admin/platform/logo/upload', 'P2', True, True), ('API-PLAT-0066', 'PUT', '/api/admin/platform/status', 'P2', True, True), ('API-PLAT-0067', 'GET', '/api/admin/platform/announcements', 'P2', True, False), ('API-PLAT-0068', 'POST', '/api/admin/platform/announcements', 'P2', True, True), ('API-PLAT-0069', 'PUT', '/api/admin/platform/announcements/1', 'P2', True, True), ('API-PLAT-0070', 'DELETE', '/api/admin/platform/announcements/1', 'P2', True, False), ('API-PLAT-0071', 'PUT', '/api/admin/platform/announcements/1/pin', 'P2', True, True), ('API-PLAT-0072', 'PUT', '/api/admin/platform/announcements/1/publish', 'P2', True, True), ('API-PLAT-0073', 'GET', '/api/admin/platform/rules', 'P2', True, False), ('API-PLAT-0074', 'PUT', '/api/admin/platform/rules/1', 'P2', True, True), ('API-PLAT-0075', 'PUT', '/api/admin/platform/rules/1/publish', 'P2', True, True), ('API-PLAT-0076', 'GET', '/api/admin/platform/settings', 'P2', True, False), ('API-PLAT-0077', 'GET', '/api/admin/platform/settings/1', 'P2', True, False), ('API-PLAT-0078', 'POST', '/api/admin/platform/settings', 'P2', True, True), ('API-PLAT-0079', 'PUT', '/api/admin/platform/settings', 'P2', True, True), ('API-PLAT-0080', 'DELETE', '/api/admin/platform/settings/1', 'P2', True, False), ('API-PLAT-0081', 'GET', '/api/admin/platform/pricing-rules', 'P2', True, False), ('API-PLAT-0082', 'POST', '/api/admin/platform/pricing-rules', 'P2', True, True), ('API-PLAT-0083', 'PUT', '/api/admin/platform/pricing-rules/1', 'P2', True, True), ('API-PLAT-0084', 'DELETE', '/api/admin/platform/pricing-rules/1', 'P2', True, False), ('API-PLAT-0085', 'PUT', '/api/admin/platform/pricing-rules/batch/status', 'P2', True, True), ('API-PLAT-0086', 'GET', '/api/admin/platform/promotion-rules', 'P2', True, False), ('API-PLAT-0087', 'POST', '/api/admin/platform/promotion-rules', 'P2', True, True), ('API-PLAT-0088', 'PUT', '/api/admin/platform/promotion-rules/1', 'P2', True, True), ('API-PLAT-0089', 'DELETE', '/api/admin/platform/promotion-rules/1', 'P2', True, False), ('API-PLAT-0090', 'GET', '/api/admin/platform/appointment-rules', 'P2', True, False), ('API-PLAT-0091', 'PUT', '/api/admin/platform/appointment-rules', 'P2', True, True), ('API-PLAT-0092', 'GET', '/api/admin/platform/transaction-rules', 'P2', True, False), ('API-PLAT-0093', 'PUT', '/api/admin/platform/transaction-rules', 'P2', True, True)]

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
