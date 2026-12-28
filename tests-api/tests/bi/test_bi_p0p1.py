import pytest

MODULE = "bi"

ENDPOINTS = [('API-BI-0001', 'GET', '/api/admin/bi/alert-actions', 'P1', True, False), ('API-BI-0002', 'GET', '/api/admin/bi/alert-actions/1', 'P1', True, False), ('API-BI-0003', 'POST', '/api/admin/bi/alert-actions/1/confirm', 'P1', True, False), ('API-BI-0004', 'POST', '/api/admin/bi/alert-actions/1/undo', 'P1', True, True), ('API-BI-0005', 'POST', '/api/admin/bi/alert-actions', 'P1', True, True), ('API-BI-0006', 'POST', '/api/admin/bi/alert-actions/demote', 'P1', True, True), ('API-BI-0007', 'POST', '/api/admin/bi/alert-actions/freeze', 'P1', True, True), ('API-BI-0008', 'POST', '/api/admin/bi/alert-actions/remove-product', 'P1', True, True), ('API-BI-0009', 'GET', '/api/admin/bi/alert-actions/stats', 'P1', True, False), ('API-BI-0010', 'GET', '/api/admin/bi/alerts/rules', 'P1', True, False), ('API-BI-0011', 'POST', '/api/admin/bi/alerts/rules', 'P1', True, False), ('API-BI-0012', 'PUT', '/api/admin/bi/alerts/rules/1', 'P1', True, False), ('API-BI-0013', 'DELETE', '/api/admin/bi/alerts/rules/1', 'P1', True, False), ('API-BI-0014', 'POST', '/api/admin/bi/alerts/test/1', 'P1', True, False), ('API-BI-0015', 'GET', '/api/admin/bi/alerts/logs', 'P1', True, False), ('API-BI-0016', 'GET', '/api/admin/bi/alerts/logs/page', 'P1', True, False), ('API-BI-0017', 'POST', '/api/admin/bi/alerts/logs/1/handle', 'P1', True, True), ('API-BI-0018', 'POST', '/api/admin/bi/alerts/trigger/1', 'P1', True, True), ('API-BI-0019', 'GET', '/api/admin/bi/alerts/stats', 'P1', True, False), ('API-BI-0020', 'GET', '/api/admin/bi/predictions/sales', 'P1', True, False), ('API-BI-0021', 'GET', '/api/admin/bi/predictions/demand', 'P1', True, False), ('API-BI-0022', 'GET', '/api/admin/bi/predictions/trend', 'P1', True, False), ('API-BI-0023', 'GET', '/api/admin/bi/predictions/seasonal', 'P1', True, False), ('API-BI-0024', 'POST', '/api/admin/bi/predictions/train', 'P1', True, False), ('API-BI-0025', 'GET', '/api/admin/bi/predictions/model/status', 'P1', True, False), ('API-BI-0026', 'GET', '/api/admin/bi/realtime/metrics', 'P1', True, False), ('API-BI-0027', 'GET', '/api/admin/bi/realtime/gmv', 'P1', True, False), ('API-BI-0028', 'GET', '/api/admin/bi/realtime/orders', 'P1', True, False), ('API-BI-0029', 'GET', '/api/admin/bi/realtime/merchants', 'P1', True, False), ('API-BI-0030', 'GET', '/api/admin/bi/realtime/users', 'P1', True, False), ('API-BI-0031', 'POST', '/api/admin/bi/realtime/cache/refresh', 'P1', True, False), ('API-BI-0032', 'GET', '/api/admin/bi/recommendations/operational', 'P1', True, False), ('API-BI-0033', 'GET', '/api/admin/bi/recommendations/marketing', 'P1', True, False), ('API-BI-0034', 'GET', '/api/admin/bi/recommendations/product-optimization', 'P1', True, False), ('API-BI-0035', 'GET', '/api/admin/bi/recommendations/shop-management', 'P1', True, False), ('API-BI-0036', 'GET', '/api/admin/bi/recommendations', 'P1', True, False), ('API-BI-0037', 'GET', '/api/admin/bi/recommendations/1', 'P1', True, False), ('API-BI-0038', 'POST', '/api/admin/bi/recommendations/feedback', 'P1', True, True), ('API-BI-0039', 'POST', '/api/admin/bi/recommendations/1/adopt', 'P1', True, True), ('API-BI-0040', 'POST', '/api/admin/bi/recommendations/generate', 'P1', True, False), ('API-BI-0041', 'GET', '/api/admin/bi/regions/stats', 'P1', True, False), ('API-BI-0042', 'GET', '/api/admin/bi/regions/anomalies', 'P1', True, False), ('API-BI-0043', 'POST', '/api/admin/bi/regions/drill-down', 'P1', True, False), ('API-BI-0044', 'GET', '/api/admin/bi/regions/heatmap', 'P1', True, False), ('API-BI-0045', 'POST', '/api/admin/bi/regions/detect-anomalies', 'P1', True, True), ('API-BI-0046', 'POST', '/api/admin/bi/regions/cache/refresh', 'P1', True, False), ('API-BI-0047', 'GET', '/api/admin/bi/merchants/1/weight', 'P1', True, False), ('API-BI-0048', 'PUT', '/api/admin/bi/merchants/1/weight', 'P1', True, True), ('API-BI-0049', 'GET', '/api/admin/bi/merchants/weights', 'P1', True, False), ('API-BI-0050', 'POST', '/api/admin/bi/merchants/1/demote', 'P1', True, True), ('API-BI-0051', 'POST', '/api/admin/bi/merchants/1/restore', 'P1', True, False), ('API-BI-0052', 'GET', '/api/admin/bi/merchants/stats', 'P1', True, False), ('API-BI-0053', 'POST', '/api/admin/bi/merchants/weights/batch-update', 'P1', True, True), ('API-BI-0054', 'GET', '/api/admin/bi/analysis/users', 'P1', True, False), ('API-BI-0055', 'GET', '/api/admin/bi/analysis/users/path/1', 'P1', True, False), ('API-BI-0056', 'GET', '/api/admin/bi/analysis/users/retention', 'P1', True, False), ('API-BI-0057', 'GET', '/api/admin/bi/analysis/users/conversion-funnel', 'P1', True, False), ('API-BI-0058', 'GET', '/api/admin/bi/analysis/users/profile/1', 'P1', True, False), ('API-BI-0059', 'GET', '/api/admin/bi/analysis/shops/activity', 'P1', True, False), ('API-BI-0060', 'GET', '/api/admin/bi/analysis/shops/ranking', 'P1', True, False), ('API-BI-0061', 'GET', '/api/admin/bi/analysis/shops/quality/1', 'P1', True, False), ('API-BI-0062', 'GET', '/api/admin/bi/analysis/shops/health/1', 'P1', True, False), ('API-BI-0063', 'GET', '/api/admin/bi/analysis/shops/compare', 'P1', True, False), ('API-BI-0064', 'GET', '/api/admin/bi/analysis/products/sales-trend/1', 'P1', True, False), ('API-BI-0065', 'GET', '/api/admin/bi/analysis/products/inventory-turnover', 'P1', True, False), ('API-BI-0066', 'GET', '/api/admin/bi/analysis/products/profit/1', 'P1', True, False), ('API-BI-0067', 'GET', '/api/admin/bi/analysis/products/abc-classification', 'P1', True, False), ('API-BI-0068', 'GET', '/api/admin/bi/analysis/products/hot-selling', 'P1', True, False), ('API-BI-0069', 'GET', '/api/admin/bi/analysis/products/slow-moving', 'P1', True, False), ('API-BI-0070', 'GET', '/api/admin/bi/analysis/marketing/campaign/1', 'P1', True, False), ('API-BI-0071', 'GET', '/api/admin/bi/analysis/marketing/conversion/1', 'P1', True, False), ('API-BI-0072', 'GET', '/api/admin/bi/analysis/marketing/roi/1', 'P1', True, False), ('API-BI-0073', 'GET', '/api/admin/bi/analysis/marketing/campaigns/compare', 'P1', True, False), ('API-BI-0074', 'GET', '/api/admin/bi/analysis/marketing/channel/wechat', 'P1', True, False), ('API-BI-0075', 'GET', '/api/admin/bi/analysis/multi-dimension/time', 'P1', True, False), ('API-BI-0076', 'GET', '/api/admin/bi/analysis/multi-dimension/region', 'P1', True, False), ('API-BI-0077', 'GET', '/api/admin/bi/analysis/multi-dimension/category', 'P1', True, False), ('API-BI-0078', 'GET', '/api/admin/bi/analysis/multi-dimension/user', 'P1', True, False), ('API-BI-0079', 'GET', '/api/admin/bi/analysis/multi-dimension/custom', 'P1', True, False), ('API-BI-0080', 'POST', '/api/admin/bi/analysis/multi-dimension/drill-down', 'P1', True, True), ('API-BI-0081', 'POST', '/api/admin/bi/collection/manual', 'P1', True, True), ('API-BI-0082', 'GET', '/api/admin/bi/collection/logs', 'P1', True, False), ('API-BI-0083', 'GET', '/api/admin/bi/collection/tasks', 'P1', True, False), ('API-BI-0084', 'POST', '/api/admin/bi/collection/tasks', 'P1', True, False), ('API-BI-0085', 'PUT', '/api/admin/bi/collection/tasks/1', 'P1', True, False), ('API-BI-0086', 'DELETE', '/api/admin/bi/collection/tasks/1', 'P1', True, False), ('API-BI-0087', 'POST', '/api/admin/bi/collection/tasks/1/execute', 'P1', True, False), ('API-BI-0088', 'GET', '/api/admin/bi/dashboard/overview', 'P1', True, False), ('API-BI-0089', 'GET', '/api/admin/bi/dashboard/trends', 'P1', True, False), ('API-BI-0090', 'GET', '/api/admin/bi/dashboard/rankings', 'P1', True, False), ('API-BI-0091', 'GET', '/api/admin/bi/dashboard/alerts', 'P1', True, False), ('API-BI-0092', 'GET', '/api/admin/bi/dashboard/realtime', 'P1', True, False), ('API-BI-0093', 'GET', '/api/admin/bi/reports', 'P1', True, False), ('API-BI-0094', 'GET', '/api/admin/bi/reports/1', 'P1', True, False), ('API-BI-0095', 'POST', '/api/admin/bi/reports', 'P1', True, False), ('API-BI-0096', 'PUT', '/api/admin/bi/reports/1', 'P1', True, False), ('API-BI-0097', 'DELETE', '/api/admin/bi/reports/1', 'P1', True, False), ('API-BI-0098', 'GET', '/api/admin/bi/reports/templates', 'P1', True, False), ('API-BI-0099', 'GET', '/api/admin/bi/reports/1/export/excel', 'P1', True, False), ('API-BI-0100', 'GET', '/api/admin/bi/reports/1/export/pdf', 'P1', True, False), ('API-BI-0101', 'GET', '/api/admin/bi/reports/1/export/csv', 'P1', True, False), ('API-BI-0102', 'POST', '/api/admin/bi/reports/1/share', 'P1', True, False), ('API-BI-0103', 'GET', '/api/admin/bi/reports/scheduled', 'P1', True, False), ('API-BI-0104', 'POST', '/api/admin/bi/reports/1/schedule', 'P1', True, True)]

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
