import pytest

MODULE = "merchant"

ENDPOINTS = [('API-MCH-0001', 'POST', '/api/merchant/application', 'P2', False, True), ('API-MCH-0002', 'GET', '/api/merchant/application/1', 'P2', False, False), ('API-MCH-0003', 'GET', '/api/merchant/application/no/1', 'P2', False, False), ('API-MCH-0004', 'PUT', '/api/merchant/application/1', 'P2', False, True), ('API-MCH-0005', 'DELETE', '/api/merchant/application/1', 'P2', False, False), ('API-MCH-0006', 'GET', '/api/merchant/application/list', 'P2', False, False), ('API-MCH-0007', 'GET', '/api/merchant/application/my', 'P2', False, False), ('API-MCH-0008', 'POST', '/api/merchant/application/1/review', 'P2', False, True), ('API-MCH-0009', 'POST', '/api/merchant/application/batch-review', 'P2', False, True), ('API-MCH-0010', 'GET', '/api/merchant/application/statistics', 'P2', False, False), ('API-MCH-0011', 'GET', '/api/merchant/credit/1', 'P2', False, False), ('API-MCH-0012', 'GET', '/api/merchant/credit/score', 'P2', False, False), ('API-MCH-0013', 'PUT', '/api/merchant/credit/1/adjust', 'P2', False, True), ('API-MCH-0014', 'GET', '/api/merchant/credit/list', 'P2', False, False), ('API-MCH-0015', 'GET', '/api/merchant/credit/statistics', 'P2', False, False), ('API-MCH-0016', 'GET', '/api/merchant/credit/1/logs', 'P2', False, False), ('API-MCH-0017', 'POST', '/api/merchant/kyc/idcard-ocr', 'P2', False, False), ('API-MCH-0018', 'POST', '/api/merchant/kyc/face-recognition', 'P2', False, False), ('API-MCH-0019', 'POST', '/api/merchant/kyc', 'P2', False, False), ('API-MCH-0020', 'GET', '/api/merchant/kyc/1', 'P2', False, False), ('API-MCH-0021', 'GET', '/api/merchant/kyc/merchant/1', 'P2', False, False), ('API-MCH-0022', 'PUT', '/api/merchant/kyc/1/review', 'P2', False, True), ('API-MCH-0023', 'GET', '/api/merchant/kyc/list', 'P2', False, False), ('API-MCH-0024', 'POST', '/api/merchant/qualification/upload', 'P2', False, True), ('API-MCH-0025', 'POST', '/api/merchant/qualification/ocr', 'P2', False, True), ('API-MCH-0026', 'POST', '/api/merchant/qualification', 'P2', False, True), ('API-MCH-0027', 'GET', '/api/merchant/qualification/1', 'P2', False, False), ('API-MCH-0028', 'PUT', '/api/merchant/qualification/1/review', 'P2', False, True), ('API-MCH-0029', 'GET', '/api/merchant/qualification/list', 'P2', False, False), ('API-MCH-0030', 'GET', '/api/merchant/qualification/expiring', 'P2', False, False), ('API-MCH-0031', 'GET', '/api/merchant/tier/1', 'P2', False, False), ('API-MCH-0032', 'GET', '/api/merchant/tier/benefits', 'P2', False, False), ('API-MCH-0033', 'PUT', '/api/merchant/tier/1/adjust', 'P2', False, True), ('API-MCH-0034', 'GET', '/api/merchant/tier/list', 'P2', False, False), ('API-MCH-0035', 'GET', '/api/merchant/tier/statistics', 'P2', False, False), ('API-MCH-0036', 'GET', '/api/merchant/tier/1/logs', 'P2', False, False)]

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
