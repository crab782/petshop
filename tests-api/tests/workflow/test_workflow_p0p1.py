import pytest

MODULE = "workflow"

ENDPOINTS = [('API-WF-0001', 'POST', '/api/v1/approvals', 'P2', True, True), ('API-WF-0002', 'POST', '/api/v1/approvals/1/approve', 'P2', True, True), ('API-WF-0003', 'POST', '/api/v1/approvals/1/reject', 'P2', True, True), ('API-WF-0004', 'GET', '/api/v1/approvals/1', 'P2', True, False), ('API-WF-0005', 'GET', '/api/v1/approvals/pending/1', 'P2', True, False), ('API-WF-0006', 'GET', '/api/v1/approvals/1/history', 'P2', True, False), ('API-WF-0007', 'GET', '/api/v1/approvals/my-applications/1', 'P2', True, False), ('API-WF-0008', 'POST', '/api/v1/approvals/1/withdraw', 'P2', True, True), ('API-WF-0009', 'GET', '/api/v1/approvals/pending-count/1', 'P2', True, False), ('API-WF-0010', 'POST', '/api/workflow/definitions', 'P2', True, True), ('API-WF-0011', 'GET', '/api/workflow/definitions/1', 'P2', True, False), ('API-WF-0012', 'GET', '/api/workflow/definitions', 'P2', True, False), ('API-WF-0013', 'POST', '/api/workflow/definitions/1/suspend', 'P2', True, False), ('API-WF-0014', 'POST', '/api/workflow/definitions/1/activate', 'P2', True, False), ('API-WF-0015', 'DELETE', '/api/workflow/definitions/1', 'P2', True, False), ('API-WF-0016', 'GET', '/api/workflow/definitions/1/export', 'P2', True, False), ('API-WF-0017', 'GET', '/api/workflow/instances/1/diagram', 'P2', True, False), ('API-WF-0018', 'POST', '/api/workflow/instances', 'P2', True, True), ('API-WF-0019', 'GET', '/api/workflow/instances/1', 'P2', True, False), ('API-WF-0020', 'GET', '/api/workflow/instances', 'P2', True, False), ('API-WF-0021', 'POST', '/api/workflow/instances/1/suspend', 'P2', True, False), ('API-WF-0022', 'POST', '/api/workflow/instances/1/activate', 'P2', True, False), ('API-WF-0023', 'POST', '/api/workflow/instances/1/terminate', 'P2', True, True), ('API-WF-0024', 'GET', '/api/workflow/tasks/1', 'P2', True, False), ('API-WF-0025', 'GET', '/api/workflow/tasks/my', 'P2', True, False), ('API-WF-0026', 'POST', '/api/workflow/tasks/1/complete', 'P2', True, True), ('API-WF-0027', 'POST', '/api/workflow/tasks/1/claim', 'P2', True, False), ('API-WF-0028', 'POST', '/api/workflow/tasks/1/transfer', 'P2', True, True), ('API-WF-0029', 'POST', '/api/workflow/tasks/1/delegate', 'P2', True, True), ('API-WF-0030', 'GET', '/api/workflow/tasks/1/comments', 'P2', True, False), ('API-WF-0031', 'POST', '/api/workflow/tasks/1/comments', 'P2', True, True), ('API-WF-0032', 'GET', '/api/workflow/monitor/1', 'P2', True, False)]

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
