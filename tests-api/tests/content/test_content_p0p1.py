import pytest

MODULE = "content"

ENDPOINTS = [('API-CNT-0001', 'POST', '/api/v1/knowledge/articles', 'P2', True, True), ('API-CNT-0002', 'GET', '/api/v1/knowledge/articles/search', 'P2', True, False), ('API-CNT-0003', 'GET', '/api/v1/knowledge/articles/recommend/1', 'P2', True, False), ('API-CNT-0004', 'GET', '/api/v1/knowledge/articles/1', 'P2', True, False), ('API-CNT-0005', 'PUT', '/api/v1/knowledge/articles/1', 'P2', True, True), ('API-CNT-0006', 'DELETE', '/api/v1/knowledge/articles/1', 'P2', True, False), ('API-CNT-0007', 'POST', '/api/v1/knowledge/articles/1/like', 'P2', True, False), ('API-CNT-0008', 'POST', '/api/v1/knowledge-base', 'P2', True, True), ('API-CNT-0009', 'PUT', '/api/v1/knowledge-base/1', 'P2', True, True), ('API-CNT-0010', 'GET', '/api/v1/knowledge-base/search', 'P2', True, False), ('API-CNT-0011', 'GET', '/api/v1/knowledge-base/1', 'P2', True, False), ('API-CNT-0012', 'POST', '/api/v1/knowledge-base/1/submit', 'P2', True, True), ('API-CNT-0013', 'POST', '/api/v1/knowledge-base/1/approve', 'P2', True, True), ('API-CNT-0014', 'POST', '/api/v1/knowledge-base/1/reject', 'P2', True, True), ('API-CNT-0015', 'DELETE', '/api/v1/knowledge-base/1', 'P2', True, False), ('API-CNT-0016', 'POST', '/api/v1/knowledge-base/1/like', 'P2', True, False), ('API-CNT-0017', 'POST', '/api/v1/kol/collaborations', 'P2', True, True), ('API-CNT-0018', 'GET', '/api/v1/kol/collaborations/1/effect', 'P2', True, False), ('API-CNT-0019', 'POST', '/api/v1/kol/collaborations/1/settle', 'P2', True, True), ('API-CNT-0020', 'GET', '/api/v1/kol/collaborations/kol/test', 'P2', True, False), ('API-CNT-0021', 'GET', '/api/v1/kol/collaborations/1', 'P2', True, False), ('API-CNT-0022', 'GET', '/api/v1/kol/collaborations/merchant/1', 'P2', True, False), ('API-CNT-0023', 'PUT', '/api/v1/kol/collaborations/1/status', 'P2', True, True), ('API-CNT-0024', 'POST', '/api/v1/ugc/contents', 'P2', True, True), ('API-CNT-0025', 'POST', '/api/v1/ugc/contents/1/interact', 'P2', True, True), ('API-CNT-0026', 'POST', '/api/v1/ugc/contents/1/audit', 'P2', True, True), ('API-CNT-0027', 'GET', '/api/v1/ugc/contents/user/1', 'P2', True, False), ('API-CNT-0028', 'GET', '/api/v1/ugc/contents', 'P2', True, False), ('API-CNT-0029', 'GET', '/api/v1/ugc/contents/1', 'P2', True, False), ('API-CNT-0030', 'DELETE', '/api/v1/ugc/contents/1', 'P2', True, False)]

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
