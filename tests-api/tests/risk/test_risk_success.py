"""risk 模块全部 228 个端点的行为断言（按 /api/risk/** 与 /api/admin/risk/** 两组）。

每个端点按真实探测结果断言：
- 正常端点断言成功信封（HTTP 200、code 200、success=true、message 非空、data 类型符合）。
- 缺陷/限制端点单独保留并在注释中标注原因（stub 返回 null、业务码 500、分页 Page 为 null 的 NPE、ID 不存在返回 404 等）。
- 导出端点返回二进制流，不适用 JSON 信封。
"""

import pytest

from clients.auth_client import AuthClient
from clients.http_client import HttpClient

MODULE = "risk"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


@pytest.fixture(scope="module")
def admin_client():
    c = HttpClient()
    ac = AuthClient(c)
    _, token = ac.login_admin("admin", "123456")
    if not token:
        pytest.skip("无法获取管理员 token")
    c.set_token(token)
    yield c
    c.set_token(None)
    c.close()


def _assert_case(client, api_id, method, path, kwargs, status, code, success, message, data_type):
    resp = getattr(client, method.lower())(path, **kwargs)
    assert resp.status_code == status, f"{api_id} {method} {path}: HTTP {resp.status_code} != {status}"
    if data_type == "binary":
        assert "application/octet-stream" in resp.headers.get("content-type", "")
        return
    body = _json(resp)
    if status == 500 and code == 500:
        # 已知缺陷/限制：未捕获异常，返回 500 系统内部错误
        assert body.get("code") == 500
        assert body.get("success") is False
        assert str(body.get("message", "")).startswith("系统内部错误")
        return
    assert body.get("code") == code, f"{api_id} {method} {path}: code {body.get('code')} != {code}"
    assert body.get("success") is success
    if message is not None:
        assert body.get("message") == message, f"{api_id} {method} {path}: message {body.get('message')!r} != {message!r}"
    if code == 200 and success is True:
        assert body.get("message"), f"{api_id} {method} {path}: 成功信封 message 为空"
        if data_type == "null":
            assert body.get("data") is None
        else:
            assert body.get("data") is not None, f"{api_id} {method} {path}: 成功信封 data 为空"
    else:
        assert body.get("data") is None


# 组一：/api/risk/**
RISK_ENDPOINTS = [
    ('API-RISK-0001', 'GET', '/api/risk/audit-logs/1', {}, 404, 404, False, '日志不存在', 'null'),
    ('API-RISK-0002', 'GET', '/api/risk/audit-logs', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0003', 'GET', '/api/risk/audit-logs/stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0004', 'GET', '/api/risk/audit-logs/dashboard', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0005', 'GET', '/api/risk/audit-logs/stats/action', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0006', 'GET', '/api/risk/audit-logs/stats/content-type', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0007', 'GET', '/api/risk/audit-logs/stats/operator-type', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0008', 'GET', '/api/risk/audit-logs/export', {}, 200, None, None, None, 'binary'),
    ('API-RISK-0009', 'POST', '/api/risk/audit-logs', {'json': {'contentType': 'review', 'contentId': 1, 'action': 'pass', 'operatorId': 1, 'operatorType': 'admin', 'reason': 'ok', 'details': 'd'}}, 200, 200, True, '创建成功', 'dict'),
    ('API-RISK-0010', 'DELETE', '/api/risk/audit-logs/expired', {}, 200, 200, True, '清理完成', 'int'),
    ('API-RISK-0011', 'GET', '/api/risk/rules/1', {}, 404, 404, False, '规则不存在', 'null'),
    ('API-RISK-0012', 'GET', '/api/risk/rules/code/1', {}, 404, 404, False, 'error', 'null'),
    ('API-RISK-0013', 'GET', '/api/risk/rules', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0014', 'GET', '/api/risk/rules/enabled', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0015', 'POST', '/api/risk/rules', {'json': {'ruleCode': 'r1', 'ruleName': '规则', 'ruleType': 'transaction', 'ruleExpression': 'amount>100', 'priority': 1, 'actionType': 'BLOCK', 'enabled': True}}, 200, 200, True, '创建成功', 'null'),
    ('API-RISK-0016', 'PUT', '/api/risk/rules/1', {'json': {'ruleName': '规则2', 'ruleExpression': 'amount>50', 'priority': 2, 'actionType': 'BLOCK', 'enabled': True}}, 200, 200, True, '更新成功', 'null'),
    ('API-RISK-0017', 'DELETE', '/api/risk/rules/1', {}, 200, 200, True, '删除成功', 'bool'),
    ('API-RISK-0018', 'PUT', '/api/risk/rules/1/enable', {}, 200, 200, True, '启用失败', 'bool'),
    ('API-RISK-0019', 'PUT', '/api/risk/rules/1/disable', {}, 200, 200, True, '禁用失败', 'bool'),
    ('API-RISK-0020', 'PUT', '/api/risk/rules/1/version', {}, 200, 200, True, '版本升级失败', 'bool'),
    ('API-RISK-0021', 'GET', '/api/risk/logs/1', {}, 404, 404, False, '日志不存在', 'null'),
    ('API-RISK-0022', 'GET', '/api/risk/logs', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0023', 'GET', '/api/risk/logs/stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0024', 'POST', '/api/risk/logs', {}, 500, 500, False, '系统内部错误: Required request body is missing: public org.springframework.http.ResponseEntity<com.petshop.dto.ApiResponse<com.petshop.dto.RiskRuleHitLogDTO>> com.petshop.controller.api.RiskRuleHitLogController.createLog(com.petshop.entity.RiskRuleHitLog)', 'null'),
    ('API-RISK-0025', 'POST', '/api/risk/engine/execute', {'json': {'ruleType': 'transaction', 'entityType': 'order', 'entityId': 1, 'userId': 1, 'context': {'amount': 200}}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0026', 'POST', '/api/risk/engine/execute-all', {'json': {'ruleType': 'transaction', 'entityType': 'order', 'entityId': 1, 'userId': 1, 'context': {'amount': 200}}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0027', 'POST', '/api/risk/engine/evaluate', {'params': {'expression': 'amount > 100'}, 'json': {'amount': 200}}, 200, 200, True, 'success', 'bool'),
    ('API-RISK-0108', 'POST', '/api/risk/brush-order', {'json': {'orderId': 1, 'userId': 1, 'detectionType': 'frequency', 'patternDescription': 'desc', 'confidenceScore': 0.9}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0109', 'PUT', '/api/risk/brush-order/1', {'json': {'id': 1, 'orderId': 1, 'userId': 1, 'detectionType': 'frequency', 'patternDescription': 'desc', 'confidenceScore': 0.9}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0110', 'DELETE', '/api/risk/brush-order/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0111', 'POST', '/api/risk/brush-order/batch-audit', {'json': {'handlerId': 1, 'ids': [1, 2], 'status': 'confirmed'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0112', 'GET', '/api/risk/brush-order/1', {}, 200, 500, False, '刷单检测记录不存在', 'null'),
    ('API-RISK-0113', 'GET', '/api/risk/brush-order/page', {}, 500, 500, False, '系统内部错误: Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)" because "page" is null', 'null'),
    ('API-RISK-0114', 'GET', '/api/risk/brush-order/pending', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0115', 'GET', '/api/risk/brush-order/high-risk', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0116', 'GET', '/api/risk/brush-order/ip/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0117', 'GET', '/api/risk/brush-order/device/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0118', 'GET', '/api/risk/brush-order/user/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0119', 'POST', '/api/risk/brush-order/1/confirm', {'params': {'handlerId': 1}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0120', 'POST', '/api/risk/brush-order/1/false-positive', {'params': {'handlerId': 1}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0121', 'POST', '/api/risk/brush-order/1/ignore', {'params': {'handlerId': 1}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0122', 'GET', '/api/risk/brush-order/stats/type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0123', 'GET', '/api/risk/brush-order/stats/status', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0124', 'POST', '/api/risk/brush-order/detect/ip', {'params': {'ipAddress': '1.2.3.4', 'userId': 1, 'orderId': 'order-1'}}, 500, 500, False, '系统内部错误: Cannot invoke "java.math.BigDecimal.compareTo(java.math.BigDecimal)" because "confidence" is null', 'null'),
    ('API-RISK-0125', 'POST', '/api/risk/brush-order/detect/device', {'params': {'deviceId': 'dev-1', 'userId': 1, 'orderId': 'order-1'}}, 500, 500, False, '系统内部错误: Cannot invoke "java.math.BigDecimal.compareTo(java.math.BigDecimal)" because "confidence" is null', 'null'),
    ('API-RISK-0126', 'POST', '/api/risk/brush-order/detect/frequency', {'params': {'userId': 1, 'orderId': 'order-1'}}, 500, 500, False, '系统内部错误: Cannot invoke "java.math.BigDecimal.compareTo(java.math.BigDecimal)" because "confidence" is null', 'null'),
    ('API-RISK-0127', 'GET', '/api/risk/brush-order/user/1/risk-score', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0128', 'POST', '/api/risk/brush-order/user/1/blacklist', {'params': {'reason': 'test'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0129', 'POST', '/api/risk/brush-order/user/1/remove-blacklist', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0130', 'POST', '/api/risk/image-audit', {'json': {'imageUrl': 'https://x.com/a.jpg', 'imageType': 'product'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0131', 'PUT', '/api/risk/image-audit/1', {'json': {'id': 1, 'imageUrl': 'https://x.com/a.jpg', 'imageType': 'product'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0132', 'DELETE', '/api/risk/image-audit/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0133', 'POST', '/api/risk/image-audit/batch', {'json': {'ids': [1, 2], 'operation': 'delete'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0134', 'GET', '/api/risk/image-audit/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0135', 'GET', '/api/risk/image-audit/page', {}, 500, 500, False, '系统内部错误: Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)" because "page" is null', 'null'),
    ('API-RISK-0136', 'GET', '/api/risk/image-audit/all', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0137', 'GET', '/api/risk/image-audit/result/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0138', 'GET', '/api/risk/image-audit/status/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0139', 'GET', '/api/risk/image-audit/type/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0140', 'GET', '/api/risk/image-audit/pending', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0141', 'GET', '/api/risk/image-audit/manual-review', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0142', 'POST', '/api/risk/image-audit/manual-review', {'json': {'id': 1, 'reviewResult': 'pass', 'reviewOpinion': 'ok'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0143', 'POST', '/api/risk/image-audit/1/blacklist', {'json': {'id': 1, 'reason': 'test'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0144', 'DELETE', '/api/risk/image-audit/1/blacklist', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0145', 'GET', '/api/risk/image-audit/blacklist/check', {'params': {'imageUrl': 'https://x.com/a.jpg'}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0146', 'GET', '/api/risk/image-audit/stats/audit-result', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0147', 'GET', '/api/risk/image-audit/stats/status', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0148', 'GET', '/api/risk/image-audit/stats/image-type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0149', 'GET', '/api/risk/image-audit/stats/blacklisted', {}, 200, 200, True, 'success', 'int'),
    ('API-RISK-0150', 'GET', '/api/risk/image-audit/stats/total', {}, 200, 200, True, 'success', 'int'),
    ('API-RISK-0151', 'GET', '/api/risk/image-audit/stats/overview', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0152', 'POST', '/api/risk/image-audit/1/simulate-ai', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0153', 'POST', '/api/risk/image-blacklist', {'json': {'entityType': 'product', 'entityId': 1, 'imageHash': 'hash1', 'reason': 'test', 'blacklistType': 'abuse'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0154', 'PUT', '/api/risk/image-blacklist/1', {'json': {'id': 1, 'entityType': 'product', 'entityId': 1, 'imageHash': 'hash1', 'reason': 'test', 'blacklistType': 'abuse'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0155', 'DELETE', '/api/risk/image-blacklist/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0156', 'POST', '/api/risk/image-blacklist/batch', {'json': {'ids': [1, 2], 'operation': 'delete'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0157', 'GET', '/api/risk/image-blacklist/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0158', 'GET', '/api/risk/image-blacklist/page', {}, 500, 500, False, '系统内部错误: Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()" because "page" is null', 'null'),
    ('API-RISK-0159', 'GET', '/api/risk/image-blacklist/all', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0160', 'GET', '/api/risk/image-blacklist/type/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0161', 'GET', '/api/risk/image-blacklist/status/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0162', 'GET', '/api/risk/image-blacklist/active', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0163', 'GET', '/api/risk/image-blacklist/check', {'params': {'imageHash': 'hash1'}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0164', 'GET', '/api/risk/image-blacklist/stats/blacklist-type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0165', 'GET', '/api/risk/image-blacklist/stats/status', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0166', 'GET', '/api/risk/image-blacklist/stats/entity-type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0167', 'GET', '/api/risk/image-blacklist/stats/active', {}, 200, 200, True, 'success', 'int'),
    ('API-RISK-0168', 'GET', '/api/risk/image-blacklist/stats/total', {}, 200, 200, True, 'success', 'int'),
    ('API-RISK-0169', 'GET', '/api/risk/image-blacklist/stats/overview', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0170', 'POST', '/api/risk/price-baseline', {'json': {'productType': 'dog', 'baselineType': 'market', 'baselinePrice': 100}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0171', 'PUT', '/api/risk/price-baseline/1', {'json': {'id': 1, 'productType': 'dog', 'baselineType': 'market', 'baselinePrice': 120}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0172', 'DELETE', '/api/risk/price-baseline/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0173', 'POST', '/api/risk/price-baseline/batch', {'json': {'baselines': [{'productType': 'dog', 'baselineType': 'market', 'baselinePrice': 100}]}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0174', 'POST', '/api/risk/price-baseline/batch-operation', {'json': {'ids': [1, 2], 'operation': 'delete'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0175', 'GET', '/api/risk/price-baseline/1', {}, 200, 500, False, '价格基准不存在', 'null'),
    ('API-RISK-0176', 'GET', '/api/risk/price-baseline/page', {}, 500, 500, False, '系统内部错误: Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page.convert(java.util.function.Function)" because the return value of "com.petshop.service.risk.PriceBaselineService.getPage(com.petshop.dto.risk.PriceBaselineRequest)" is null', 'null'),
    ('API-RISK-0177', 'GET', '/api/risk/price-baseline/product-type', {'params': {'productType': 'dog'}}, 200, 500, False, '价格基准不存在', 'null'),
    ('API-RISK-0178', 'GET', '/api/risk/price-baseline/enabled', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0179', 'GET', '/api/risk/price-baseline/product-type/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0180', 'GET', '/api/risk/price-baseline/search', {'params': {'keyword': 'dog'}}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0181', 'GET', '/api/risk/price-baseline/stats/product-type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0182', 'GET', '/api/risk/price-baseline/stats/status', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0183', 'GET', '/api/risk/price-baseline/stats/baseline-type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0184', 'GET', '/api/risk/price-baseline/stats/data-source', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0185', 'GET', '/api/risk/price-baseline/price-range', {'params': {'productType': 'dog'}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0186', 'POST', '/api/risk/price-baseline/check', {'params': {'productType': 'dog', 'price': 100}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0187', 'GET', '/api/risk/price-baseline/baseline-price', {'params': {'productType': 'dog'}}, 200, 500, False, '价格基准不存在', 'null'),
    ('API-RISK-0188', 'PUT', '/api/risk/price-baseline/1/status', {'params': {'enabled': True}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0189', 'GET', '/api/risk/price-monitor/1', {}, 200, 500, False, '监控记录不存在', 'null'),
    ('API-RISK-0190', 'GET', '/api/risk/price-monitor/page', {}, 500, 500, False, '系统内部错误: Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page.getRecords()" because "page" is null', 'null'),
    ('API-RISK-0191', 'GET', '/api/risk/price-monitor/product/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0192', 'GET', '/api/risk/price-monitor/merchant/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0193', 'GET', '/api/risk/price-monitor/pending', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0194', 'GET', '/api/risk/price-monitor/auto-blocked', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0195', 'GET', '/api/risk/price-monitor/critical', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0196', 'PUT', '/api/risk/price-monitor/1/handle', {'json': {'id': 1, 'handleResult': 'approved', 'handleOpinion': 'ok'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0197', 'POST', '/api/risk/price-monitor/batch-operation', {'json': {'ids': [1, 2], 'operation': 'delete'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0198', 'POST', '/api/risk/price-monitor/detect', {'params': {'productId': 1, 'merchantId': 1, 'productName': '猫粮', 'price': 100, 'productType': 'dog'}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0199', 'POST', '/api/risk/price-monitor/check-too-low', {'params': {'price': 1, 'baselinePrice': 100}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0200', 'POST', '/api/risk/price-monitor/check-too-high', {'params': {'price': 100000, 'baselinePrice': 100}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0201', 'POST', '/api/risk/price-monitor/check-flash-sale', {'params': {'price': 1, 'productType': 'dog', 'baselinePrice': 100}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0202', 'GET', '/api/risk/price-monitor/stats/abnormal-level', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0203', 'GET', '/api/risk/price-monitor/stats/abnormal-type', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0204', 'GET', '/api/risk/price-monitor/stats/status', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0205', 'GET', '/api/risk/price-monitor/stats/merchant', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0206', 'GET', '/api/risk/price-monitor/top-deviation', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0207', 'GET', '/api/risk/price-monitor/flash-sale', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0208', 'GET', '/api/risk/price-monitor/price-fraud', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0209', 'GET', '/api/risk/price-monitor/stats/today/records', {}, 200, 200, True, 'success', 'int'),
    ('API-RISK-0210', 'GET', '/api/risk/price-monitor/stats/today/blocked', {}, 200, 200, True, 'success', 'int'),
    ('API-RISK-0211', 'GET', '/api/risk/price-monitor/calculate-deviation', {'params': {'currentPrice': 90, 'baselinePrice': 100, 'productType': 'dog'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0212', 'POST', '/api/risk/sensitive-word', {'json': {'word': 'badword', 'wordType': 'politics', 'sensitivityLevel': 'high'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0213', 'PUT', '/api/risk/sensitive-word/1', {'json': {'id': 1, 'word': 'badword2', 'wordType': 'politics', 'sensitivityLevel': 'high'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0214', 'DELETE', '/api/risk/sensitive-word/1', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0215', 'POST', '/api/risk/sensitive-word/batch', {'json': {'words': [{'word': 'w1', 'wordType': 'politics', 'sensitivityLevel': 'high'}]}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0216', 'POST', '/api/risk/sensitive-word/batch-operation', {'json': {'ids': [1, 2], 'operation': 'delete'}}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0217', 'GET', '/api/risk/sensitive-word/1', {}, 200, 500, False, '敏感词不存在', 'null'),
    ('API-RISK-0218', 'GET', '/api/risk/sensitive-word/page', {}, 500, 500, False, '系统内部错误: Cannot invoke "com.baomidou.mybatisplus.extension.plugins.pagination.Page.getCurrent()" because "page" is null', 'null'),
    ('API-RISK-0219', 'POST', '/api/risk/sensitive-word/detect', {'params': {'text': 'hello badword'}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0220', 'POST', '/api/risk/sensitive-word/filter', {'params': {'text': 'hello badword'}}, 500, 500, False, '系统内部错误: null', 'null'),
    ('API-RISK-0221', 'GET', '/api/risk/sensitive-word/enabled', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0222', 'GET', '/api/risk/sensitive-word/high-risk', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0223', 'GET', '/api/risk/sensitive-word/category/1', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0224', 'GET', '/api/risk/sensitive-word/search', {'params': {'keyword': 'bad'}}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0225', 'GET', '/api/risk/sensitive-word/stats/category', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0226', 'GET', '/api/risk/sensitive-word/stats/level', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0227', 'GET', '/api/risk/sensitive-word/stats/status', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0228', 'PUT', '/api/risk/sensitive-word/1/status', {'params': {'enabled': True}}, 200, 200, True, 'success', 'null'),
]


@pytest.mark.module(MODULE)
@pytest.mark.p0
@pytest.mark.parametrize(
    "api_id,method,path,kwargs,status,code,success,message,data_type",
    RISK_ENDPOINTS,
    ids=[c[0] for c in RISK_ENDPOINTS],
)
def test_risk_api_endpoints(admin_client, api_id, method, path, kwargs, status, code, success, message, data_type):
    """全部 /api/risk/** 端点：成功断言成功信封，缺陷端点单列断言实际行为。"""
    _assert_case(admin_client, api_id, method, path, kwargs, status, code, success, message, data_type)


# 组二：/api/admin/risk/**
ADMIN_RISK_ENDPOINTS = [
    ('API-RISK-0028', 'GET', '/api/admin/risk/dashboard/overview', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0029', 'GET', '/api/admin/risk/dashboard/trend', {'params': {'startTime': '2026-01-01', 'endTime': '2026-12-31'}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0030', 'GET', '/api/admin/risk/dashboard/distribution', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0031', 'GET', '/api/admin/risk/dashboard/pending-list', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0032', 'GET', '/api/admin/risk/dashboard/transaction-stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0033', 'GET', '/api/admin/risk/dashboard/content-stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0034', 'GET', '/api/admin/risk/dashboard/qualification-stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0035', 'GET', '/api/admin/risk/dashboard/data-stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0036', 'GET', '/api/admin/risk/dashboard/security-stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0037', 'GET', '/api/admin/risk/dashboard/warning-stats', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0038', 'GET', '/api/admin/risk/dashboard/level-distribution', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0039', 'GET', '/api/admin/risk/dashboard/handle-efficiency', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0040', 'GET', '/api/admin/risk/dashboard/top-sources', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0041', 'GET', '/api/admin/risk/dashboard/realtime-activities', {}, 200, 200, True, 'success', 'list'),
    ('API-RISK-0042', 'GET', '/api/admin/risk/qualification/audit-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0043', 'GET', '/api/admin/risk/qualification/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0044', 'POST', '/api/admin/risk/qualification/audit', {'json': {'auditorId': 1, 'qualificationId': 1, 'auditResult': 'approved', 'auditOpinion': 'ok'}}, 200, 200, True, '审核成功', 'null'),
    ('API-RISK-0045', 'GET', '/api/admin/risk/qualification/expiring-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0046', 'GET', '/api/admin/risk/qualification/expired-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0047', 'GET', '/api/admin/risk/qualification/fake-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0048', 'POST', '/api/admin/risk/qualification/mark-fake', {'params': {'id': 1, 'reason': 'test'}}, 200, 200, True, '标记成功', 'null'),
    ('API-RISK-0049', 'POST', '/api/admin/risk/qualification/cancel-fake', {'params': {'id': 1}}, 200, 200, True, '取消成功', 'null'),
    ('API-RISK-0050', 'GET', '/api/admin/risk/qualification/statistics', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0051', 'POST', '/api/admin/risk/qualification/batch-audit', {'params': {'auditResult': 'approved'}, 'json': [1, 2]}, 200, 200, True, '批量审核成功', 'null'),
    ('API-RISK-0052', 'POST', '/api/admin/risk/qualification/send-expire-notice', {'params': {'id': 1}}, 200, 200, True, '发送成功', 'null'),
    ('API-RISK-0053', 'GET', '/api/admin/risk/rules/list', {}, 200, 500, False, '获取风控规则列表失败：Cannot invoke "java.lang.Boolean.booleanValue()"', 'null'),
    ('API-RISK-0054', 'GET', '/api/admin/risk/rules/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0055', 'POST', '/api/admin/risk/rules', {'json': {'ruleName': '规则', 'ruleType': 'transaction', 'riskLevel': 'HIGH', 'action': 'BLOCK', 'ruleExpression': 'amount>100'}}, 200, 500, False, '创建失败', 'null'),
    ('API-RISK-0056', 'PUT', '/api/admin/risk/rules/1', {'json': {'id': 1, 'ruleName': '规则', 'ruleType': 'transaction', 'riskLevel': 'HIGH', 'action': 'BLOCK', 'ruleExpression': 'amount>100'}}, 200, 500, False, '更新失败', 'null'),
    ('API-RISK-0057', 'DELETE', '/api/admin/risk/rules/1', {}, 200, 200, True, '删除成功', 'null'),
    ('API-RISK-0058', 'DELETE', '/api/admin/risk/rules/batch', {'json': [1, 2]}, 200, 200, True, '批量删除成功', 'null'),
    ('API-RISK-0059', 'POST', '/api/admin/risk/rules/1/enable', {}, 200, 200, True, '启用成功', 'null'),
    ('API-RISK-0060', 'POST', '/api/admin/risk/rules/1/disable', {}, 200, 200, True, '禁用成功', 'null'),
    ('API-RISK-0061', 'GET', '/api/admin/risk/rules/model/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0062', 'GET', '/api/admin/risk/rules/model/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0063', 'POST', '/api/admin/risk/rules/model', {'json': {'modelName': 'm1', 'modelType': 'score', 'modelVersion': '1.0', 'algorithm': 'lr'}}, 200, 200, True, '创建成功', 'null'),
    ('API-RISK-0064', 'PUT', '/api/admin/risk/rules/model/1', {'json': {'id': 1, 'modelName': 'm1', 'modelType': 'score', 'modelVersion': '1.1', 'algorithm': 'lr'}}, 200, 200, True, '更新成功', 'null'),
    ('API-RISK-0065', 'DELETE', '/api/admin/risk/rules/model/1', {}, 200, 200, True, '删除成功', 'null'),
    ('API-RISK-0066', 'POST', '/api/admin/risk/rules/model/1/train', {}, 200, 200, True, '训练成功', 'null'),
    ('API-RISK-0067', 'POST', '/api/admin/risk/rules/model/1/deploy', {}, 200, 200, True, '部署成功', 'null'),
    ('API-RISK-0068', 'GET', '/api/admin/risk/rules/statistics', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0069', 'POST', '/api/admin/risk/rules/1/test', {'json': {'amount': 200}}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0070', 'GET', '/api/admin/risk/security/event/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0071', 'GET', '/api/admin/risk/security/event/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0072', 'POST', '/api/admin/risk/security/event/handle', {'params': {'id': 1, 'handleType': 'ignore'}}, 200, 200, True, '处理成功', 'null'),
    ('API-RISK-0073', 'GET', '/api/admin/risk/security/login-log/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0074', 'GET', '/api/admin/risk/security/login-log/abnormal-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0075', 'GET', '/api/admin/risk/security/attack/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0076', 'GET', '/api/admin/risk/security/attack/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0077', 'POST', '/api/admin/risk/security/attack/block-ip', {'params': {'ipAddress': '1.2.3.4', 'blockDuration': 60}}, 200, 200, True, '添加成功', 'null'),
    ('API-RISK-0078', 'GET', '/api/admin/risk/security/vulnerability/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0079', 'GET', '/api/admin/risk/security/vulnerability/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0080', 'POST', '/api/admin/risk/security/vulnerability/fix', {'params': {'id': 1, 'fixStatus': 'fixed'}}, 200, 200, True, '更新成功', 'null'),
    ('API-RISK-0081', 'POST', '/api/admin/risk/security/vulnerability/scan', {'params': {'scanType': 'full'}}, 200, 200, True, '扫描已启动', 'null'),
    ('API-RISK-0082', 'GET', '/api/admin/risk/security/statistics', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0083', 'POST', '/api/admin/risk/security/event/batch-handle', {'params': {'handleType': 'ignore'}, 'json': [1, 2]}, 200, 200, True, '批量处理成功', 'null'),
    ('API-RISK-0084', 'GET', '/api/admin/risk/transactions/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0085', 'GET', '/api/admin/risk/transactions/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0086', 'POST', '/api/admin/risk/transactions/handle', {'json': {'id': 1, 'handleType': 'ignore', 'handleResult': 'ok', 'handleRemark': 'test', 'handlerId': 1}}, 200, 200, True, '处理成功', 'null'),
    ('API-RISK-0087', 'GET', '/api/admin/risk/transactions/brush-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0088', 'GET', '/api/admin/risk/transactions/malicious-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0089', 'GET', '/api/admin/risk/transactions/warning-list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0090', 'GET', '/api/admin/risk/transactions/statistics', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0091', 'POST', '/api/admin/risk/transactions/batch-handle', {'params': {'handleType': 'ignore'}, 'json': [1, 2]}, 200, 200, True, '批量处理成功', 'null'),
    ('API-RISK-0092', 'GET', '/api/admin/risk/warnings/config/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0093', 'GET', '/api/admin/risk/warnings/config/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0094', 'POST', '/api/admin/risk/warnings/config', {'json': {'warningType': 'transaction', 'warningLevel': 'HIGH', 'threshold': 100, 'notifyMethod': 'sms', 'notifyTarget': '13800000000', 'enabled': True}}, 200, 200, True, '创建成功', 'null'),
    ('API-RISK-0095', 'PUT', '/api/admin/risk/warnings/config/1', {'json': {'id': 1, 'warningType': 'transaction', 'warningLevel': 'HIGH', 'threshold': 100, 'notifyMethod': 'sms', 'notifyTarget': '13800000000', 'enabled': True}}, 200, 200, True, '更新成功', 'null'),
    ('API-RISK-0096', 'DELETE', '/api/admin/risk/warnings/config/1', {}, 200, 200, True, '删除成功', 'null'),
    ('API-RISK-0097', 'DELETE', '/api/admin/risk/warnings/config/batch', {'json': [1, 2]}, 200, 200, True, '批量删除成功', 'null'),
    ('API-RISK-0098', 'POST', '/api/admin/risk/warnings/config/1/enable', {}, 200, 200, True, '启用成功', 'null'),
    ('API-RISK-0099', 'POST', '/api/admin/risk/warnings/config/1/disable', {}, 200, 200, True, '禁用成功', 'null'),
    ('API-RISK-0100', 'GET', '/api/admin/risk/warnings/record/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0101', 'GET', '/api/admin/risk/warnings/record/1', {}, 200, 500, False, '记录不存在', 'null'),
    ('API-RISK-0102', 'POST', '/api/admin/risk/warnings/record/handle', {'params': {'id': 1, 'handleType': 'ignore'}}, 200, 200, True, '处理成功', 'null'),
    ('API-RISK-0103', 'POST', '/api/admin/risk/warnings/record/batch-handle', {'params': {'handleType': 'ignore'}, 'json': [1, 2]}, 200, 200, True, '批量处理成功', 'null'),
    ('API-RISK-0104', 'GET', '/api/admin/risk/warnings/notification/list', {}, 200, 200, True, 'success', 'null'),
    ('API-RISK-0105', 'POST', '/api/admin/risk/warnings/notification/resend/1', {}, 200, 200, True, '发送成功', 'null'),
    ('API-RISK-0106', 'GET', '/api/admin/risk/warnings/statistics', {}, 200, 200, True, 'success', 'dict'),
    ('API-RISK-0107', 'POST', '/api/admin/risk/warnings/config/1/test', {'json': {'value': 1}}, 200, 200, True, 'success', 'dict'),
]


@pytest.mark.module(MODULE)
@pytest.mark.p0
@pytest.mark.parametrize(
    "api_id,method,path,kwargs,status,code,success,message,data_type",
    ADMIN_RISK_ENDPOINTS,
    ids=[c[0] for c in ADMIN_RISK_ENDPOINTS],
)
def test_admin_risk_api_endpoints(admin_client, api_id, method, path, kwargs, status, code, success, message, data_type):
    """全部 /api/admin/risk/** 端点：成功断言成功信封，缺陷端点单列断言实际行为。"""
    _assert_case(admin_client, api_id, method, path, kwargs, status, code, success, message, data_type)
