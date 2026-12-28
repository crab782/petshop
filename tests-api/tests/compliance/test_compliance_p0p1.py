import pytest

MODULE = "compliance"

ENDPOINTS = [('API-COMP-0001', 'POST', '/api/v1/compliance/check', 'P2', True, False), ('API-COMP-0002', 'POST', '/api/v1/compliance/report', 'P2', True, False), ('API-COMP-0003', 'GET', '/api/v1/compliance/region/CN', 'P2', True, False), ('API-COMP-0004', 'PUT', '/api/v1/compliance/1', 'P2', True, True), ('API-COMP-0005', 'GET', '/api/admin/operations/compliance-policies', 'P2', True, False), ('API-COMP-0006', 'GET', '/api/admin/operations/compliance-policies/1', 'P2', True, False), ('API-COMP-0007', 'POST', '/api/admin/operations/compliance-policies', 'P2', True, False), ('API-COMP-0008', 'PUT', '/api/admin/operations/compliance-policies/1', 'P2', True, False), ('API-COMP-0009', 'DELETE', '/api/admin/operations/compliance-policies/1', 'P2', True, False), ('API-COMP-0010', 'GET', '/api/admin/operations/compliance-policies/type/p', 'P2', True, False), ('API-COMP-0011', 'POST', '/api/admin/operations/compliance-policies/1/publish', 'P2', True, False), ('API-COMP-0012', 'GET', '/api/admin/operations/compliance-policies/latest/p', 'P2', True, False), ('API-COMP-0013', 'DELETE', '/api/admin/operations/compliance-policies/batch', 'P2', True, False), ('API-COMP-0014', 'POST', '/api/admin/operations/compliance-policies/consents', 'P2', True, False), ('API-COMP-0015', 'GET', '/api/admin/operations/compliance-policies/consents/user/1', 'P2', True, False), ('API-COMP-0016', 'GET', '/api/admin/operations/compliance-policies/consents', 'P2', True, False), ('API-COMP-0017', 'POST', '/api/compliance/pet-chip', 'P2', True, False), ('API-COMP-0018', 'GET', '/api/compliance/pet-chip/1', 'P2', True, False), ('API-COMP-0019', 'GET', '/api/compliance/pet-chip/code/C1', 'P2', True, False), ('API-COMP-0020', 'PUT', '/api/compliance/pet-chip/1', 'P2', True, False), ('API-COMP-0021', 'DELETE', '/api/compliance/pet-chip/1', 'P2', True, False), ('API-COMP-0022', 'POST', '/api/compliance/pet-identity', 'P2', True, False), ('API-COMP-0023', 'GET', '/api/compliance/pet-identity/1', 'P2', True, False), ('API-COMP-0024', 'PUT', '/api/compliance/pet-identity/1', 'P2', True, False), ('API-COMP-0025', 'DELETE', '/api/compliance/pet-identity/1', 'P2', True, False), ('API-COMP-0026', 'GET', '/api/compliance/pet-identity/search', 'P2', True, False), ('API-COMP-0027', 'POST', '/api/compliance/pet-identity/1/chip', 'P2', True, True), ('API-COMP-0028', 'GET', '/api/compliance/pet-identity/1/archive', 'P2', True, False), ('API-COMP-0029', 'PUT', '/api/compliance/pet-identity/1/lost', 'P2', True, True), ('API-COMP-0030', 'POST', '/api/compliance/pet-immunity', 'P2', True, False), ('API-COMP-0031', 'GET', '/api/compliance/pet-immunity/pet/1', 'P2', True, False), ('API-COMP-0032', 'GET', '/api/compliance/pet-immunity/due', 'P2', True, False), ('API-COMP-0033', 'PUT', '/api/compliance/pet-immunity/1', 'P2', True, False), ('API-COMP-0034', 'DELETE', '/api/compliance/pet-immunity/1', 'P2', True, False), ('API-COMP-0035', 'GET', '/api/admin/operations/privacy-configs', 'P2', True, False), ('API-COMP-0036', 'GET', '/api/admin/operations/privacy-configs/1', 'P2', True, False), ('API-COMP-0037', 'POST', '/api/admin/operations/privacy-configs', 'P2', True, False), ('API-COMP-0038', 'PUT', '/api/admin/operations/privacy-configs/1', 'P2', True, False), ('API-COMP-0039', 'DELETE', '/api/admin/operations/privacy-configs/1', 'P2', True, False), ('API-COMP-0040', 'GET', '/api/admin/operations/privacy-configs/type/t', 'P2', True, False), ('API-COMP-0041', 'GET', '/api/admin/operations/privacy-configs/key/k', 'P2', True, False), ('API-COMP-0042', 'DELETE', '/api/admin/operations/privacy-configs/batch', 'P2', True, False), ('API-COMP-0043', 'POST', '/api/admin/operations/privacy-configs/consents', 'P2', True, False), ('API-COMP-0044', 'GET', '/api/admin/operations/privacy-configs/consents/user/1', 'P2', True, False), ('API-COMP-0045', 'GET', '/api/admin/operations/privacy-configs/consents', 'P2', True, False), ('API-COMP-0046', 'POST', '/api/admin/operations/privacy-configs/consents/1/withdraw', 'P2', True, True)]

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
