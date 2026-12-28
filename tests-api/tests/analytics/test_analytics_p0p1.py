import pytest

MODULE = "analytics"

ENDPOINTS = [('API-AN-0001', 'POST', '/api/tracking/funnels', 'P1', True, False), ('API-AN-0002', 'POST', '/api/tracking/funnels/1/steps', 'P1', True, True), ('API-AN-0003', 'GET', '/api/tracking/funnels/1/statistics', 'P1', True, False), ('API-AN-0004', 'GET', '/api/tracking/funnels/1', 'P1', True, False), ('API-AN-0005', 'GET', '/api/tracking/funnels', 'P1', True, False), ('API-AN-0006', 'DELETE', '/api/tracking/funnels/1', 'P1', True, False), ('API-AN-0007', 'GET', '/api/tracking/funnels/1/users/1/progress', 'P1', True, False), ('API-AN-0008', 'POST', '/api/tracking/events/click', 'P1', True, True), ('API-AN-0009', 'POST', '/api/tracking/events/page-view', 'P1', True, True), ('API-AN-0010', 'POST', '/api/tracking/events/search', 'P1', True, True), ('API-AN-0011', 'GET', '/api/tracking/events/user/1', 'P1', True, False), ('API-AN-0012', 'GET', '/api/tracking/events/type/{eventType}', 'P1', True, False), ('API-AN-0013', 'GET', '/api/tracking/events/count/{eventType}', 'P1', True, False), ('API-AN-0014', 'POST', '/api/tracking/events', 'P1', True, True), ('API-AN-0015', 'POST', '/api/tracking/events/batch', 'P1', True, True), ('API-AN-0016', 'GET', '/api/tracking/events', 'P1', True, False), ('API-AN-0017', 'GET', '/api/tracking/events/stats', 'P1', True, False), ('API-AN-0018', 'GET', '/api/tracking/dashboard/stats', 'P1', True, False), ('API-AN-0019', 'GET', '/api/tracking/dashboard/trends', 'P1', True, False), ('API-AN-0020', 'GET', '/api/tracking/dashboard/events', 'P1', True, False), ('API-AN-0021', 'GET', '/api/tracking/dashboard/users', 'P1', True, False), ('API-AN-0022', 'GET', '/api/analytics/charts/c1', 'P1', True, False), ('API-AN-0023', 'POST', '/api/analytics/charts/batch', 'P1', True, True), ('API-AN-0024', 'GET', '/api/analytics/charts/dashboards', 'P1', True, False), ('API-AN-0025', 'GET', '/api/analytics/charts/dashboards/{dashboardCode}', 'P1', True, False), ('API-AN-0026', 'GET', '/api/analytics/charts/dashboards/1/detail', 'P1', True, False), ('API-AN-0027', 'POST', '/api/analytics/charts/dashboards', 'P1', True, False), ('API-AN-0028', 'PUT', '/api/analytics/charts/dashboards/1', 'P1', True, False), ('API-AN-0029', 'DELETE', '/api/analytics/charts/dashboards/1', 'P1', True, False), ('API-AN-0030', 'GET', '/api/analytics/charts/dashboards/{dashboardCode}/data', 'P1', True, False), ('API-AN-0031', 'POST', '/api/analytics/charts/cache/c1/refresh', 'P1', True, False), ('API-AN-0032', 'DELETE', '/api/analytics/charts/cache/c1', 'P1', True, False), ('API-AN-0033', 'GET', '/api/analytics/predictions/revenue', 'P1', True, False), ('API-AN-0034', 'GET', '/api/analytics/predictions/orders', 'P1', True, False), ('API-AN-0035', 'GET', '/api/analytics/predictions/users', 'P1', True, False), ('API-AN-0036', 'GET', '/api/analytics/predictions/inventory', 'P1', True, False), ('API-AN-0037', 'GET', '/api/analytics/predictions/algorithms', 'P1', True, False), ('API-AN-0038', 'GET', '/api/analytics/predictions/history', 'P1', True, False), ('API-AN-0039', 'POST', '/api/analytics/predictions/train', 'P1', True, True), ('API-AN-0040', 'GET', '/api/analytics/predictions/accuracy', 'P1', True, False), ('API-AN-0041', 'GET', '/api/analytics/reports', 'P1', True, False), ('API-AN-0042', 'GET', '/api/analytics/reports/1', 'P1', True, False), ('API-AN-0043', 'POST', '/api/analytics/reports', 'P1', True, False), ('API-AN-0044', 'PUT', '/api/analytics/reports/1', 'P1', True, False), ('API-AN-0045', 'DELETE', '/api/analytics/reports/1', 'P1', True, False), ('API-AN-0046', 'POST', '/api/analytics/reports/1/generate', 'P1', True, False), ('API-AN-0047', 'POST', '/api/analytics/reports/custom/generate', 'P1', True, False), ('API-AN-0048', 'GET', '/api/analytics/reports/1/export/excel', 'P1', True, False), ('API-AN-0049', 'GET', '/api/analytics/reports/1/export/pdf', 'P1', True, False), ('API-AN-0050', 'GET', '/api/analytics/reports/1/export/csv', 'P1', True, False), ('API-AN-0051', 'POST', '/api/analytics/reports/export/excel', 'P1', True, False), ('API-AN-0052', 'POST', '/api/analytics/reports/export/pdf', 'P1', True, False), ('API-AN-0053', 'POST', '/api/analytics/reports/export/csv', 'P1', True, False), ('API-AN-0054', 'POST', '/api/analytics/reports/1/schedule', 'P1', True, True), ('API-AN-0055', 'DELETE', '/api/analytics/reports/1/schedule', 'P1', True, False), ('API-AN-0056', 'GET', '/api/analytics/dashboard', 'P1', True, False), ('API-AN-0057', 'GET', '/api/analytics/realtime', 'P1', True, False), ('API-AN-0058', 'GET', '/api/analytics/business', 'P1', True, False), ('API-AN-0059', 'GET', '/api/analytics/user', 'P1', True, False), ('API-AN-0060', 'GET', '/api/analytics/service', 'P1', True, False), ('API-AN-0061', 'POST', '/api/analytics/refresh/daily', 'P1', True, True), ('API-AN-0062', 'POST', '/api/analytics/refresh/hourly', 'P1', True, False), ('API-AN-0063', 'POST', '/api/v1/segments', 'P1', True, False), ('API-AN-0064', 'GET', '/api/v1/segments', 'P1', True, False), ('API-AN-0065', 'GET', '/api/v1/segments/active', 'P1', True, False), ('API-AN-0066', 'GET', '/api/v1/segments/1', 'P1', True, False), ('API-AN-0067', 'GET', '/api/v1/segments/1/users', 'P1', True, False), ('API-AN-0068', 'POST', '/api/v1/segments/high-value', 'P1', True, False), ('API-AN-0069', 'POST', '/api/v1/segments/churn-risk', 'P1', True, False), ('API-AN-0070', 'PUT', '/api/v1/segments/1', 'P1', True, False), ('API-AN-0071', 'DELETE', '/api/v1/segments/1', 'P1', True, False), ('API-AN-0072', 'POST', '/api/v1/segments/1/refresh', 'P1', True, True), ('API-AN-0073', 'POST', '/api/v1/segments/1/users', 'P1', True, True), ('API-AN-0074', 'DELETE', '/api/v1/segments/1/users', 'P1', True, False), ('API-AN-0075', 'POST', '/api/v1/segments/identify', 'P1', True, False), ('API-AN-0076', 'GET', '/api/v1/segments/users/1/value-score', 'P1', True, False), ('API-AN-0077', 'GET', '/api/v1/segments/users/1/churn-risk-score', 'P1', True, False), ('API-AN-0078', 'POST', '/api/v1/segments/refresh-all', 'P1', True, False)]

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
