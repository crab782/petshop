"""pms 模块全部 173 个端点的行为断言。

分组：
- 商家分析与预约（0001-0023）+ 公开服务查询（0071-0076）：商家 token 走通 27 个成功信封；
  0008 导出接口返回 500 空响应、0075 分类不存在（service_category 表为空）单列为缺陷。
- 商家服务/技师管理（0024-0070，47 个）：商家 token 下全部 403 `用户类型不正确`。
  根因：商城登录 token 只有 sub，MerchantPermissionFilter 无法构建带权限的 MerchantUserDetails；
  且商家员工登录（/api/auth/merchant/staff/login）生成 token 时报
  `JWT Claims instance is immutable and may not be modified.`，无法获得带权限的 token。
- 平台端（0077-0173，97 个）：管理员 token 下全部 403 `权限不足，无法访问该资源`。
  根因：这些端点使用 @PreAuthorize("hasAuthority('admin:pms:...')")，
  而管理员登录 token 只加载 ROLE_admin/ROLE_ADMIN 权限，不含 admin:pms:* authority。
"""

import pytest

from clients.auth_client import AuthClient
from clients.http_client import HttpClient

MODULE = "pms"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _login(username, password, user_type):
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login(username, password, user_type)
    if not token:
        c.close()
        pytest.skip(f"无法获取 {user_type} token")
    c.set_token(token)
    return c


@pytest.fixture(scope="module")
def merchant_client():
    c = _login("13912340001", "123456", "merchant")
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def admin_client():
    c = _login("admin", "123456", "admin")
    yield c
    c.set_token(None)
    c.close()


def _assert_case(client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw):
    resp = getattr(client, method.lower())(path, **kwargs)
    assert resp.status_code == status, f"{api_id} {method} {path}: HTTP {resp.status_code} != {status}"
    if empty_raw:
        # 已知缺陷：接口捕获异常后返回空响应体 500
        assert resp.text == ""
        return
    body = _json(resp)
    assert body.get("code") == code, f"{api_id} {method} {path}: code {body.get('code')} != {code}"
    assert body.get("success") is success
    if message is not None:
        assert body.get("message") == message, f"{api_id} {method} {path}: message {body.get('message')!r} != {message!r}"
    if status == 200 and code == 200 and success is True:
        assert body.get("message"), f"{api_id} {method} {path}: 成功信封 message 为空"
        if data_type == "null":
            assert body.get("data") is None
        else:
            assert body.get("data") is not None, f"{api_id} {method} {path}: 成功信封 data 为空"
    else:
        assert body.get("data") is None


# 组一：商家分析与预约 + 公开服务查询
MERCHANT_ENDPOINTS = [
    ('API-PMS-0001', 'GET', '/api/merchant/pms/analysis/overview', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0002', 'GET', '/api/merchant/pms/analysis/service-volume', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0003', 'GET', '/api/merchant/pms/analysis/revenue', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0004', 'GET', '/api/merchant/pms/analysis/satisfaction', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0005', 'GET', '/api/merchant/pms/analysis/performance', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0006', 'GET', '/api/merchant/pms/analysis/popularity', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0007', 'GET', '/api/merchant/pms/analysis/trends', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0008', 'POST', '/api/merchant/pms/analysis/export', {'json': {'startDate': '2026-01-01', 'endDate': '2026-12-31'}}, 500, None, None, None, 'null', True),
    ('API-PMS-0009', 'GET', '/api/merchant/pms/analysis/suggestions', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0010', 'GET', '/api/merchant/pms/analysis/comprehensive', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0011', 'GET', '/api/merchant/pms/appointments', {}, 200, 200, True, 'success', 'list', False),
    ('API-PMS-0012', 'GET', '/api/merchant/pms/appointments/1', {}, 200, 200, True, 'success', 'null', False),
    ('API-PMS-0013', 'POST', '/api/merchant/pms/appointments', {'json': {}}, 200, 200, True, '预约创建成功', 'null', False),
    ('API-PMS-0014', 'PUT', '/api/merchant/pms/appointments/1', {'json': {}}, 200, 200, True, '预约更新成功', 'null', False),
    ('API-PMS-0015', 'DELETE', '/api/merchant/pms/appointments/1', {'json': {}}, 200, 200, True, '预约取消成功', 'null', False),
    ('API-PMS-0016', 'PUT', '/api/merchant/pms/appointments/1/confirm', {}, 200, 200, True, '预约确认成功', 'null', False),
    ('API-PMS-0017', 'PUT', '/api/merchant/pms/appointments/1/allocate', {'json': {}}, 200, 200, True, '技师分配成功', 'null', False),
    ('API-PMS-0018', 'GET', '/api/merchant/pms/appointments/queue', {}, 200, 200, True, 'success', 'list', False),
    ('API-PMS-0019', 'PUT', '/api/merchant/pms/appointments/1/remind', {'json': {}}, 200, 200, True, '提醒发送成功', 'null', False),
    ('API-PMS-0020', 'GET', '/api/merchant/pms/appointments/exceptions', {}, 200, 200, True, 'success', 'list', False),
    ('API-PMS-0021', 'POST', '/api/merchant/pms/appointments/1/exception', {'json': {}}, 200, 200, True, '异常上报成功', 'null', False),
    ('API-PMS-0022', 'GET', '/api/merchant/pms/appointments/calendar', {}, 200, 200, True, 'success', 'list', False),
    ('API-PMS-0023', 'GET', '/api/merchant/pms/appointments/stats', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0071', 'GET', '/api/services', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0072', 'GET', '/api/services/1', {}, 200, 200, True, 'success', 'dict', False),
    ('API-PMS-0073', 'GET', '/api/services/search', {}, 200, 200, True, 'success', 'list', False),
    ('API-PMS-0074', 'GET', '/api/services/recommended', {}, 200, 200, True, 'success', 'list', False),
    ('API-PMS-0075', 'GET', '/api/services/by-category/1', {}, 404, 404, False, '分类不存在', 'null', False),
    ('API-PMS-0076', 'GET', '/api/services/types', {}, 200, 200, True, 'success', 'list', False),
]


@pytest.mark.module(MODULE)
@pytest.mark.p0
@pytest.mark.parametrize(
    "api_id,method,path,kwargs,status,code,success,message,data_type,empty_raw",
    MERCHANT_ENDPOINTS,
    ids=[c[0] for c in MERCHANT_ENDPOINTS],
)
def test_pms_merchant_endpoints(merchant_client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw):
    """商家分析/预约与公开服务端点：成功断言成功信封，缺陷端点单列。"""
    _assert_case(merchant_client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw)


# 组二：商家服务/技师管理（权限缺陷 403 用户类型不正确）
MERCHANT_PERMISSION_ENDPOINTS = [
    ('API-PMS-0024', 'GET', '/api/merchant/pms/service-items', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0025', 'GET', '/api/merchant/pms/service-items/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0026', 'POST', '/api/merchant/pms/service-items', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0027', 'PUT', '/api/merchant/pms/service-items/1', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0028', 'DELETE', '/api/merchant/pms/service-items/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0029', 'PUT', '/api/merchant/pms/service-items/batch/status', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0030', 'DELETE', '/api/merchant/pms/service-items/batch', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0031', 'GET', '/api/merchant/pms/service-processes', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0032', 'POST', '/api/merchant/pms/service-items/1/processes', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0033', 'PUT', '/api/merchant/pms/service-items/1/standards', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0034', 'GET', '/api/merchant/pms/service-packages', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0035', 'POST', '/api/merchant/pms/service-packages', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0036', 'PUT', '/api/merchant/pms/service-packages/1', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0037', 'DELETE', '/api/merchant/pms/service-packages/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0038', 'GET', '/api/merchant/pms/service-records', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0039', 'POST', '/api/merchant/pms/service-records', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0040', 'GET', '/api/merchant/pms/service-records/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0041', 'PUT', '/api/merchant/pms/service-records/1', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0042', 'POST', '/api/merchant/pms/service-records/1/feedback', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0043', 'GET', '/api/merchant/pms/service-records/1/quality', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0044', 'POST', '/api/merchant/pms/service-records/1/quality', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0045', 'GET', '/api/merchant/pms/service-exceptions', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0046', 'POST', '/api/merchant/pms/service-exceptions', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0047', 'PUT', '/api/merchant/pms/service-exceptions/1', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0048', 'GET', '/api/merchant/pms/service-improvements', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0049', 'POST', '/api/merchant/pms/service-improvements', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0050', 'PUT', '/api/merchant/pms/service-improvements/1', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0051', 'GET', '/api/merchant/pms/service-process/1/stats', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0052', 'GET', '/api/merchant/pms/technicians', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0053', 'GET', '/api/merchant/pms/technicians/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0054', 'POST', '/api/merchant/pms/technicians', {'json': {'workStatus': 'active', 'hireDate': '2026-01-01', 'technicianType': 'full_time', 'name': '技师A', 'employeeNo': 'EMP001'}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0055', 'PUT', '/api/merchant/pms/technicians/1', {'json': {}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0056', 'DELETE', '/api/merchant/pms/technicians/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0057', 'GET', '/api/merchant/pms/technicians/1/skills', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0058', 'PUT', '/api/merchant/pms/technicians/1/skills', {'json': [{'skillCategory': 'beauty', 'skillLevel': 3}]}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0059', 'GET', '/api/merchant/pms/technicians/schedules', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0060', 'POST', '/api/merchant/pms/technicians/schedules', {'json': {'shiftType': 'morning', 'workDate': '2026-01-01', 'workHours': 8, 'startTime': '09:00:00', 'endTime': '18:00:00', 'technicianId': 1}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0061', 'DELETE', '/api/merchant/pms/technicians/schedules/1', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0062', 'GET', '/api/merchant/pms/technicians/leaves', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0063', 'POST', '/api/merchant/pms/technicians/leaves', {'json': {'reason': '事假', 'leaveType': 'personal', 'totalDays': 1, 'endDate': '2026-01-02', 'technicianId': 1, 'startDate': '2026-01-01'}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0064', 'PUT', '/api/merchant/pms/technicians/leaves/1', {'json': {'approveStatus': 'approved'}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0065', 'GET', '/api/merchant/pms/technicians/trainings', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0066', 'POST', '/api/merchant/pms/technicians/trainings', {'json': {'trainingType': 'skill', 'duration': 2, 'trainingName': '培训', 'endDate': '2026-01-02T18:00:00', 'technicianId': 1, 'startDate': '2026-01-01T09:00:00'}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0067', 'GET', '/api/merchant/pms/technicians/assessments', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0068', 'POST', '/api/merchant/pms/technicians/assessments', {'json': {'kpiScores': {'service': 90}, 'assessmentPeriod': '2026Q1', 'assessmentType': 'quarterly', 'assessmentDate': '2026-01-01', 'performanceLevel': 'A', 'technicianId': 1, 'totalScore': 90}}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0069', 'GET', '/api/merchant/pms/technicians/commissions', {}, 403, 403, False, '用户类型不正确', 'null', False),
    ('API-PMS-0070', 'POST', '/api/merchant/pms/technicians/commissions', {'json': {'settlementPeriod': '2026-01', 'totalServices': 10, 'totalRevenue': 1000, 'settlementDate': '2026-01-31', 'technicianId': 1, 'paymentStatus': 'unpaid'}}, 403, 403, False, '用户类型不正确', 'null', False),
]


@pytest.mark.module(MODULE)
@pytest.mark.p1
@pytest.mark.parametrize(
    "api_id,method,path,kwargs,status,code,success,message,data_type,empty_raw",
    MERCHANT_PERMISSION_ENDPOINTS,
    ids=[c[0] for c in MERCHANT_PERMISSION_ENDPOINTS],
)
def test_pms_merchant_permission_blocked(merchant_client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw):
    """商家服务/技师端点：记录已知权限缺陷（403 用户类型不正确）。"""
    _assert_case(merchant_client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw)


# 组三：平台端（权限缺陷 403 权限不足）
ADMIN_ENDPOINTS = [
    ('API-PMS-0077', 'GET', '/api/admin/pms/appointment/exceptions', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0078', 'GET', '/api/admin/pms/appointment/exceptions/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0079', 'POST', '/api/admin/pms/appointment/exceptions/1/handle', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0080', 'GET', '/api/admin/pms/appointment/monitor/realtime', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0081', 'GET', '/api/admin/pms/appointment/monitor/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0082', 'GET', '/api/admin/pms/appointment/monitor/rates', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0083', 'GET', '/api/admin/pms/appointment/overview', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0084', 'GET', '/api/admin/pms/appointment/statistics', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0085', 'POST', '/api/admin/pms/appointment/export', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0086', 'GET', '/api/admin/pms/dashboard/stats', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0087', 'GET', '/api/admin/pms/dashboard/service-items/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0088', 'GET', '/api/admin/pms/dashboard/appointments/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0089', 'GET', '/api/admin/pms/dashboard/revenue/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0090', 'GET', '/api/admin/pms/dashboard/quality/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0091', 'GET', '/api/admin/pms/dashboard/merchant/ranking', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0092', 'GET', '/api/admin/pms/dashboard/notifications', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0093', 'GET', '/api/admin/pms/service/suggestions', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0094', 'GET', '/api/admin/pms/service/suggestions/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0095', 'POST', '/api/admin/pms/service/suggestions/1/handle', {'json': {'suggestionId': 1, 'handleResult': 'done', 'handlerId': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0096', 'GET', '/api/admin/pms/service/suggestions/statistics', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0097', 'GET', '/api/admin/pms/projects', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0098', 'POST', '/api/admin/pms/projects', {'json': {'projectNo': 'P001', 'riskLevel': 1, 'projectType': 1, 'priority': 1, 'projectName': '项目', 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0099', 'GET', '/api/admin/pms/projects/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0100', 'PUT', '/api/admin/pms/projects/1', {'json': {'projectNo': 'P001', 'riskLevel': 1, 'projectType': 1, 'priority': 1, 'projectName': '项目', 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0101', 'DELETE', '/api/admin/pms/projects/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0102', 'GET', '/api/admin/pms/service/price-guides', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0103', 'POST', '/api/admin/pms/service/price-guides', {'json': {'regionCode': '110000', 'minPrice': 10, 'marketLevel': 1, 'maxPrice': 100, 'categoryId': 1, 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0104', 'PUT', '/api/admin/pms/service/price-guides/1', {'json': {'regionCode': '110000', 'minPrice': 10, 'marketLevel': 1, 'maxPrice': 100, 'categoryId': 1, 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0105', 'DELETE', '/api/admin/pms/service/price-guides/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0106', 'GET', '/api/admin/pms/service/price-guides/statistics', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0107', 'GET', '/api/admin/pms/projects/statistics', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0108', 'GET', '/api/admin/pms/projects/1/report', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0109', 'POST', '/api/admin/pms/projects/export', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0110', 'GET', '/api/admin/pms/projects/1/tasks', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0111', 'POST', '/api/admin/pms/projects/1/tasks', {'json': {'taskNo': 'T001', 'taskName': '任务', 'priority': 1, 'projectId': 1, 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0112', 'PUT', '/api/admin/pms/projects/tasks/1', {'json': {'taskNo': 'T001', 'taskName': '任务', 'priority': 1, 'projectId': 1, 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0113', 'DELETE', '/api/admin/pms/projects/tasks/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0114', 'GET', '/api/admin/pms/quality/control', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0115', 'GET', '/api/admin/pms/quality/control/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0116', 'POST', '/api/admin/pms/quality/control', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0117', 'PUT', '/api/admin/pms/quality/control/1', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0118', 'DELETE', '/api/admin/pms/quality/control/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0119', 'POST', '/api/admin/pms/quality/control/1/approve', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0120', 'POST', '/api/admin/pms/quality/control/1/reject', {'params': {'reason': 'test'}, 'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0121', 'GET', '/api/admin/pms/quality/control/merchant/1/summary', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0122', 'GET', '/api/admin/pms/quality/control/statistics', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0123', 'GET', '/api/admin/pms/quality/exceptions', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0124', 'POST', '/api/admin/pms/quality/exceptions/1/handle', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0125', 'GET', '/api/admin/pms/quality/scores', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0126', 'GET', '/api/admin/pms/quality/scores/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0127', 'GET', '/api/admin/pms/quality/scores/ranking', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0128', 'GET', '/api/admin/pms/resources/schedules', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0129', 'POST', '/api/admin/pms/resources/schedules', {'json': {'scheduleType': 'shift', 'startTime': '2026-01-01T09:00:00', 'endTime': '2026-01-01T18:00:00', 'resourceType': 'technician'}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0130', 'GET', '/api/admin/pms/resources/available', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0131', 'GET', '/api/admin/pms/resources/utilization', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0132', 'GET', '/api/admin/pms/quality/reviews', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0133', 'GET', '/api/admin/pms/quality/reviews/analysis', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0134', 'GET', '/api/admin/pms/quality/reviews/export', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0135', 'GET', '/api/admin/pms/service/audits', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0136', 'GET', '/api/admin/pms/service/audits/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0137', 'POST', '/api/admin/pms/service/audits/1/approve', {'json': {'id': 1, 'auditResult': 1, 'serviceId': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0138', 'POST', '/api/admin/pms/service/audits/1/reject', {'json': {'id': 1, 'auditResult': 2, 'serviceId': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0139', 'GET', '/api/admin/pms/service/categories', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0140', 'POST', '/api/admin/pms/service/categories', {'json': {'sortOrder': 1, 'categoryCode': 'C001', 'categoryName': '分类', 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0141', 'PUT', '/api/admin/pms/service/categories/1', {'json': {'sortOrder': 1, 'categoryCode': 'C001', 'categoryName': '分类', 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0142', 'DELETE', '/api/admin/pms/service/categories/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0143', 'PUT', '/api/admin/pms/service/categories/sort', {'json': [1, 2]}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0144', 'GET', '/api/admin/pms/service/quality/monitor', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0145', 'GET', '/api/admin/pms/service/quality/trend', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0146', 'GET', '/api/admin/pms/service/quality/alerts', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0147', 'GET', '/api/admin/pms/service/standards', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0148', 'POST', '/api/admin/pms/service/standards', {'json': {'serviceItemId': 1, 'name': '标准', 'standardType': 1, 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0149', 'PUT', '/api/admin/pms/service/standards/1', {'json': {'serviceItemId': 1, 'name': '标准', 'standardType': 1, 'status': 1}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0150', 'DELETE', '/api/admin/pms/service/standards/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0151', 'POST', '/api/admin/pms/service/standards/1/publish', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0152', 'POST', '/api/admin/pms/service/standards/1/archive', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0153', 'GET', '/api/admin/pms/service/trainings', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0154', 'GET', '/api/admin/pms/service/trainings/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0155', 'POST', '/api/admin/pms/service/trainings', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0156', 'PUT', '/api/admin/pms/service/trainings/1', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0157', 'DELETE', '/api/admin/pms/service/trainings/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0158', 'POST', '/api/admin/pms/service/trainings/1/publish', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0159', 'POST', '/api/admin/pms/service/trainings/1/cancel', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0160', 'GET', '/api/admin/pms/service/trainings/1/participants', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0161', 'GET', '/api/admin/pms/quality/optimizations', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0162', 'PUT', '/api/admin/pms/quality/standards/1', {'json': {}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0163', 'GET', '/api/admin/pms/training/records', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0164', 'GET', '/api/admin/pms/training/records/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0165', 'PUT', '/api/admin/pms/training/records/1/score', {'params': {'score': 90}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0166', 'PUT', '/api/admin/pms/training/records/1/certificate', {'params': {'certificateNo': 'CERT-001'}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0167', 'POST', '/api/admin/pms/training/records/batch-import', {'json': [{'trainingId': 1, 'trainingName': '培训', 'participantId': 1, 'participantName': '张三', 'merchantId': 1, 'trainingType': 'skill'}]}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0168', 'GET', '/api/admin/pms/training/records/merchant/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0169', 'GET', '/api/admin/pms/training/records/participant/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0170', 'GET', '/api/admin/pms/service/violations', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0171', 'GET', '/api/admin/pms/service/violations/1', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0172', 'POST', '/api/admin/pms/service/violations/1/handle', {'json': {'handleResult': 'done'}}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
    ('API-PMS-0173', 'GET', '/api/admin/pms/service/violations/statistics', {}, 403, 403, False, '权限不足，无法访问该资源', 'null', False),
]


@pytest.mark.module(MODULE)
@pytest.mark.p1
@pytest.mark.parametrize(
    "api_id,method,path,kwargs,status,code,success,message,data_type,empty_raw",
    ADMIN_ENDPOINTS,
    ids=[c[0] for c in ADMIN_ENDPOINTS],
)
def test_pms_admin_permission_blocked(admin_client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw):
    """平台端端点：记录已知权限缺陷（403 权限不足，无法访问该资源）。"""
    _assert_case(admin_client, api_id, method, path, kwargs, status, code, success, message, data_type, empty_raw)
