import pytest

MODULE = "category"

ENDPOINTS = [('API-CAT-0001', 'GET', '/api/admin/categories', 'P2', True, False), ('API-CAT-0002', 'GET', '/api/admin/categories/tree', 'P2', True, False), ('API-CAT-0003', 'POST', '/api/admin/categories', 'P2', True, True), ('API-CAT-0004', 'PUT', '/api/admin/categories/1', 'P2', True, True), ('API-CAT-0005', 'DELETE', '/api/admin/categories/1', 'P2', True, False), ('API-CAT-0006', 'PUT', '/api/admin/categories/batch/sort', 'P2', True, True), ('API-CAT-0007', 'PUT', '/api/admin/categories/1/toggle', 'P2', True, True), ('API-CAT-0008', 'PUT', '/api/admin/categories/1/rules', 'P2', True, True), ('API-CAT-0009', 'GET', '/api/admin/category-access-rules', 'P2', True, False), ('API-CAT-0010', 'GET', '/api/admin/category-access-rules/category/1', 'P2', True, False), ('API-CAT-0011', 'GET', '/api/admin/category-access-rules/by-type/service', 'P2', True, False), ('API-CAT-0012', 'POST', '/api/admin/category-access-rules', 'P2', True, True), ('API-CAT-0013', 'PUT', '/api/admin/category-access-rules/1', 'P2', True, True), ('API-CAT-0014', 'DELETE', '/api/admin/category-access-rules/1', 'P2', True, False), ('API-CAT-0015', 'PUT', '/api/admin/category-access-rules/1/toggle', 'P2', True, True), ('API-CAT-0016', 'DELETE', '/api/admin/category-access-rules/batch', 'P2', True, False), ('API-CAT-0017', 'PUT', '/api/admin/category-access-rules/batch/enable', 'P2', True, True), ('API-CAT-0018', 'PUT', '/api/admin/category-access-rules/batch/disable', 'P2', True, True), ('API-CAT-0019', 'POST', '/api/admin/category-access-rules/validate', 'P2', True, True), ('API-CAT-0020', 'GET', '/api/admin/category-access-rules/statistics', 'P2', True, False), ('API-CAT-0021', 'GET', '/api/admin/category-access-rules/1', 'P2', True, False), ('API-CAT-0022', 'GET', '/api/admin/category-logs', 'P2', True, False), ('API-CAT-0023', 'GET', '/api/admin/category-logs/1', 'P2', True, False), ('API-CAT-0024', 'GET', '/api/admin/category-logs/export', 'P2', True, False), ('API-CAT-0025', 'GET', '/api/admin/category-logs/target/product/1', 'P2', True, False), ('API-CAT-0026', 'GET', '/api/admin/category-logs/operator/admin/1', 'P2', True, False), ('API-CAT-0027', 'GET', '/api/admin/service-categories/1/children', 'P2', True, False), ('API-CAT-0028', 'PUT', '/api/admin/service-categories/1/sort', 'P2', True, True), ('API-CAT-0029', 'PUT', '/api/admin/service-categories/1/move', 'P2', True, True), ('API-CAT-0030', 'GET', '/api/admin/service-categories/1/services', 'P2', True, False), ('API-CAT-0031', 'POST', '/api/admin/service-categories/import', 'P2', True, True), ('API-CAT-0032', 'GET', '/api/admin/service-categories/export', 'P2', True, False), ('API-CAT-0033', 'GET', '/api/admin/service-templates', 'P2', True, False), ('API-CAT-0034', 'GET', '/api/admin/service-templates/1', 'P2', True, False), ('API-CAT-0035', 'POST', '/api/admin/service-templates', 'P2', True, True), ('API-CAT-0036', 'PUT', '/api/admin/service-templates/1', 'P2', True, True), ('API-CAT-0037', 'DELETE', '/api/admin/service-templates/1', 'P2', True, False), ('API-CAT-0038', 'POST', '/api/admin/service-templates/1/copy', 'P2', True, True), ('API-CAT-0039', 'PUT', '/api/admin/service-templates/1/toggle', 'P2', True, True), ('API-CAT-0040', 'GET', '/api/admin/service-templates/1/usage-stats', 'P2', True, False), ('API-CAT-0041', 'GET', '/api/merchant/service-templates/available', 'P2', False, False), ('API-CAT-0042', 'POST', '/api/merchant/service-templates/1/apply', 'P2', False, True), ('API-CAT-0043', 'GET', '/api/merchant/category-access-rules/my-qualifications', 'P2', False, False), ('API-CAT-0044', 'GET', '/api/merchant/category-access-rules/qualifications/1', 'P2', False, False), ('API-CAT-0045', 'POST', '/api/merchant/category-access-rules/validate', 'P2', False, True), ('API-CAT-0046', 'GET', '/api/merchant/category-access-rules/requirements/1', 'P2', False, False)]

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
