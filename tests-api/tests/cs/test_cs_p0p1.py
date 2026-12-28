import pytest

MODULE = "cs"

ENDPOINTS = [('API-CS-0001', 'POST', '/api/v1/complaints/check/1', 'P2', True, False), ('API-CS-0002', 'POST', '/api/v1/complaints/escalate', 'P2', True, True), ('API-CS-0003', 'GET', '/api/v1/complaints/status/1', 'P2', True, False), ('API-CS-0004', 'GET', '/api/v1/complaints/1/escalations', 'P2', True, False), ('API-CS-0005', 'GET', '/api/v1/complaints/escalations/1', 'P2', True, False), ('API-CS-0006', 'POST', '/api/v1/complaints/escalations/1/approve', 'P2', True, True), ('API-CS-0007', 'POST', '/api/v1/complaints/escalations/1/notify', 'P2', True, False), ('API-CS-0008', 'POST', '/api/v1/complaints/escalations/check-timeout', 'P2', True, False), ('API-CS-0009', 'GET', '/api/v1/complaints/1/escalation-count', 'P2', True, False), ('API-CS-0010', 'POST', '/api/v1/workbench/login', 'P2', True, True), ('API-CS-0011', 'GET', '/api/v1/workbench/pending-sessions/1', 'P2', True, False), ('API-CS-0012', 'POST', '/api/v1/workbench/assign', 'P2', True, True), ('API-CS-0013', 'POST', '/api/v1/workbench/take-over/1', 'P2', True, True), ('API-CS-0014', 'POST', '/api/v1/workbench/record-call', 'P2', True, True), ('API-CS-0015', 'POST', '/api/v1/workbench/quality-check', 'P2', True, True), ('API-CS-0016', 'GET', '/api/v1/workbench/sessions/1', 'P2', True, False), ('API-CS-0017', 'GET', '/api/v1/workbench/sessions/agent/1', 'P2', True, False), ('API-CS-0018', 'GET', '/api/v1/workbench/sessions/user/1', 'P2', True, False), ('API-CS-0019', 'GET', '/api/v1/workbench/sessions/merchant/1', 'P2', True, False), ('API-CS-0020', 'GET', '/api/v1/workbench/waiting-sessions', 'P2', True, False), ('API-CS-0021', 'GET', '/api/v1/workbench/active-count/1', 'P2', True, False), ('API-CS-0022', 'GET', '/api/v1/workbench/statistics/1', 'P2', True, False), ('API-CS-0023', 'POST', '/api/v1/workbench/close/1', 'P2', True, True), ('API-CS-0024', 'POST', '/api/v1/workbench/transfer/1', 'P2', True, True), ('API-CS-0025', 'POST', '/api/v1/chatbot/chat', 'P2', True, True), ('API-CS-0026', 'POST', '/api/v1/chatbot/escalate', 'P2', True, False), ('API-CS-0027', 'GET', '/api/v1/chatbot/history', 'P2', True, False), ('API-CS-0028', 'POST', '/api/v1/chatbot/feedback', 'P2', True, True), ('API-CS-0029', 'GET', '/api/v1/chatbot/suggestions', 'P2', True, False), ('API-CS-0030', 'POST', '/api/v1/chatbot/detect-intent', 'P2', True, False), ('API-CS-0031', 'GET', '/api/v1/chatbot/stats', 'P2', True, False), ('API-CS-0032', 'POST', '/api/v1/tickets', 'P2', True, True), ('API-CS-0033', 'PUT', '/api/v1/tickets/1/assign', 'P2', True, True), ('API-CS-0034', 'PUT', '/api/v1/tickets/1/status', 'P2', True, False), ('API-CS-0035', 'GET', '/api/v1/tickets/1', 'P2', True, False), ('API-CS-0036', 'GET', '/api/v1/tickets/assignee/1', 'P2', True, False), ('API-CS-0037', 'GET', '/api/v1/tickets/status/1', 'P2', True, False), ('API-CS-0038', 'GET', '/api/v1/tickets/merchant', 'P2', True, False), ('API-CS-0039', 'GET', '/api/v1/tickets/my', 'P2', True, False), ('API-CS-0040', 'PUT', '/api/v1/tickets/1', 'P2', True, False), ('API-CS-0041', 'DELETE', '/api/v1/tickets/1', 'P2', True, False), ('API-CS-0042', 'GET', '/api/v1/tickets/stats', 'P2', True, False)]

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
