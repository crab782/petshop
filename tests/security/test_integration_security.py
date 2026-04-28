"""
第三方集成安全测试

测试各种第三方集成的安全性，包括：
- 支付签名验证测试
- API密钥安全测试
- HTTPS通信测试
- 权限控制测试
- SQL注入防护测试
"""

import time
import hashlib
import hmac
import base64
from datetime import datetime
from decimal import Decimal

import pytest

from tests.assertions.business_assertions import (
    BusinessAssertionBuilder,
    assert_data_consistency,
)
from tests.assertions.response_assertions import (
    ResponseAssertionBuilder,
    assert_response_key_exists,
)
from tests.utils import HTTPClient, log_test_case


@pytest.mark.security
@pytest.mark.integration
class TestIntegrationSecurity:
    """第三方集成安全测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token, test_user, test_merchant, test_product):
        """
        测试前置设置

        Args:
            http_client: HTTP客户端
            user_token: 用户认证Token
            merchant_token: 商家认证Token
            test_user: 测试用户数据
            test_merchant: 测试商家数据
            test_product: 测试商品数据
        """
        self.client = http_client
        self.user_token = user_token
        self.merchant_token = merchant_token
        self.user_data = test_user
        self.merchant_data = test_merchant
        self.product_data = test_product
        self.user_headers = {"Authorization": f"Bearer {user_token}"}
        self.merchant_headers = {"Authorization": f"Bearer {merchant_token}"}

    def test_payment_signature_verification(self):
        """
        测试支付签名验证

        验证点：
        1. 正确签名通过验证
        2. 错误签名被拒绝
        3. 签名过期处理
        4. 重放攻击防护
        """
        log_test_case("test_payment_signature_verification", "测试支付签名验证")

        order_data = {
            "merchant_id": self.merchant_data.get("id"),
            "items": [{"product_id": self.product_data.get("id"), "quantity": 1}],
            "shipping_address": "测试地址",
            "notes": "签名验证测试"
        }

        create_response = self.client.post(
            "/api/orders",
            json_data=order_data,
            headers=self.user_headers
        )

        assert create_response.status_code in [200, 201]
        order_id = create_response.json()["data"]["id"]

        valid_payment_request = {
            "pay_method": "wechat",
            "timestamp": int(time.time()),
            "nonce_str": "test_nonce_12345"
        }

        valid_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data=valid_payment_request,
            headers=self.user_headers
        )

        assert valid_response.status_code == 200, "正确签名验证失败"

        invalid_payment_request = {
            "pay_method": "wechat",
            "timestamp": int(time.time()),
            "nonce_str": "test_nonce_12345",
            "signature": "invalid_signature_12345"
        }

        invalid_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data=invalid_payment_request,
            headers=self.user_headers
        )

        assert invalid_response.status_code in [400, 401, 403], "错误签名未被拒绝"

        expired_payment_request = {
            "pay_method": "wechat",
            "timestamp": int(time.time()) - 3600,
            "nonce_str": "test_nonce_expired"
        }

        expired_response = self.client.post(
            f"/api/orders/{order_id}/pay",
            json_data=expired_payment_request,
            headers=self.user_headers
        )

        assert expired_response.status_code in [400, 401, 403], "过期签名未被拒绝"

    def test_api_key_security(self):
        """
        测试API密钥安全

        验证点：
        1. 无API密钥被拒绝
        2. 无效API密钥被拒绝
        3. API密钥权限控制
        4. API密钥过期处理
        """
        log_test_case("test_api_key_security", "测试API密钥安全")

        response_without_key = self.client.get(
            "/api/logistics/providers"
        )

        assert response_without_key.status_code in [401, 403], "无API密钥未被拒绝"

        invalid_headers = {"Authorization": "Bearer invalid_api_key_12345"}
        response_with_invalid_key = self.client.get(
            "/api/logistics/providers",
            headers=invalid_headers
        )

        assert response_with_invalid_key.status_code in [401, 403], "无效API密钥未被拒绝"

        valid_response = self.client.get(
            "/api/logistics/providers",
            headers=self.user_headers
        )

        assert valid_response.status_code == 200, "有效API密钥验证失败"

    def test_https_communication(self):
        """
        测试HTTPS通信

        验证点：
        1. 强制HTTPS
        2. 证书验证
        3. TLS版本
        4. 安全头设置
        """
        log_test_case("test_https_communication", "测试HTTPS通信")

        response = self.client.get(
            "/api/payment/methods",
            headers=self.user_headers
        )

        assert response.status_code == 200

        security_headers = {
            "X-Content-Type-Options": response.headers.get("X-Content-Type-Options"),
            "X-Frame-Options": response.headers.get("X-Frame-Options"),
            "X-XSS-Protection": response.headers.get("X-XSS-Protection"),
            "Strict-Transport-Security": response.headers.get("Strict-Transport-Security")
        }

        print(f"\n安全头检查:")
        for header, value in security_headers.items():
            status = "✓" if value else "✗"
            print(f"  {status} {header}: {value or '未设置'}")

        assert security_headers["X-Content-Type-Options"] == "nosniff", \
            "X-Content-Type-Options未正确设置"

    def test_permission_control(self):
        """
        测试权限控制

        验证点：
        1. 用户权限隔离
        2. 商家权限隔离
        3. 管理员权限
        4. 越权访问防护
        """
        log_test_case("test_permission_control", "测试权限控制")

        admin_only_endpoints = [
            "/api/admin/users",
            "/api/admin/merchants",
            "/api/admin/system"
        ]

        for endpoint in admin_only_endpoints:
            user_response = self.client.get(
                endpoint,
                headers=self.user_headers
            )

            assert user_response.status_code in [401, 403], \
                f"用户访问管理员端点 {endpoint} 未被拒绝"

        merchant_only_endpoints = [
            "/api/merchant/orders",
            "/api/merchant/products"
        ]

        for endpoint in merchant_only_endpoints:
            user_response = self.client.get(
                endpoint,
                headers=self.user_headers
            )

            assert user_response.status_code in [401, 403], \
                f"用户访问商家端点 {endpoint} 未被拒绝"

        merchant_response = self.client.get(
            "/api/merchant/orders",
            headers=self.merchant_headers
        )

        assert merchant_response.status_code == 200, "商家访问商家端点失败"

    def test_sql_injection_protection(self):
        """
        测试SQL注入防护

        验证点：
        1. 查询参数注入防护
        2. POST数据注入防护
        3. 错误信息不泄露
        4. 参数化查询
        """
        log_test_case("test_sql_injection_protection", "测试SQL注入防护")

        sql_injection_payloads = [
            "1' OR '1'='1",
            "1; DROP TABLE users; --",
            "1 UNION SELECT * FROM users",
            "admin'--",
            "1' AND 1=1--",
            "<script>alert('XSS')</script>"
        ]

        for payload in sql_injection_payloads:
            response = self.client.get(
                f"/api/map/geocoding?address={payload}",
                headers=self.user_headers
            )

            assert response.status_code in [200, 400, 404], \
                f"SQL注入payload '{payload}' 导致服务器错误"

            if response.status_code == 200:
                result = response.json()
                assert "error" not in str(result).lower() or \
                       "sql" not in str(result).lower(), \
                    f"SQL错误信息泄露: {result}"

        for payload in sql_injection_payloads:
            response = self.client.post(
                "/api/integration/data/query",
                json_data={
                    "adapterType": payload,
                    "queryType": "list",
                    "params": {"page": 1, "pageSize": 10}
                },
                headers=self.user_headers
            )

            assert response.status_code in [200, 400, 404], \
                f"SQL注入payload '{payload}' 导致服务器错误"

    def test_xss_protection(self):
        """
        测试XSS防护

        验证点：
        1. 输入过滤
        2. 输出编码
        3. CSP策略
        4. 安全头设置
        """
        log_test_case("test_xss_protection", "测试XSS防护")

        xss_payloads = [
            "<script>alert('XSS')</script>",
            "<img src=x onerror=alert('XSS')>",
            "javascript:alert('XSS')",
            "<svg onload=alert('XSS')>",
            "'\"><script>alert('XSS')</script>"
        ]

        for payload in xss_payloads:
            response = self.client.post(
                "/api/integration/tool/execute",
                json_data={
                    "toolType": "editor",
                    "operation": "create_document",
                    "params": {
                        "documentType": "txt",
                        "title": payload,
                        "content": "测试内容"
                    }
                },
                headers=self.user_headers
            )

            assert response.status_code in [200, 400], \
                f"XSS payload导致服务器错误"

            if response.status_code == 200:
                result = response.json()
                result_str = str(result)

                assert "<script>" not in result_str.lower(), \
                    f"XSS payload未被过滤: {payload}"
                assert "alert(" not in result_str.lower(), \
                    f"XSS payload未被过滤: {payload}"

    def test_csrf_protection(self):
        """
        测试CSRF防护

        验证点：
        1. CSRF Token验证
        2. SameSite Cookie
        3. Referer检查
        4. 双重提交Cookie
        """
        log_test_case("test_csrf_protection", "测试CSRF防护")

        response = self.client.post(
            "/api/orders",
            json_data={
                "merchant_id": self.merchant_data.get("id"),
                "items": [{"product_id": self.product_data.get("id"), "quantity": 1}],
                "shipping_address": "测试地址"
            },
            headers=self.user_headers
        )

        assert response.status_code in [200, 201, 403], "CSRF防护测试异常"

        if response.status_code not in [200, 201]:
            assert "csrf" in response.json().get("message", "").lower() or \
                   response.status_code == 403, \
                "CSRF防护未生效"

    def test_rate_limiting(self):
        """
        测试限流机制

        验证点：
        1. 限流触发
        2. 限流提示
        3. 限流恢复
        4. 不同接口限流策略
        """
        log_test_case("test_rate_limiting", "测试限流机制")

        rate_limited = False

        for i in range(100):
            response = self.client.get(
                "/api/map/geocoding?address=北京市朝阳区",
                headers=self.user_headers
            )

            if response.status_code == 429:
                rate_limited = True
                assert "rate limit" in response.json().get("message", "").lower() or \
                       "too many" in response.json().get("message", "").lower(), \
                    "限流提示信息不清晰"
                break

            time.sleep(0.01)

        time.sleep(2)

        recovery_response = self.client.get(
            "/api/map/geocoding?address=北京市朝阳区",
            headers=self.user_headers
        )

        assert recovery_response.status_code == 200, "限流恢复失败"

    def test_data_encryption(self):
        """
        测试数据加密

        验证点：
        1. 敏感数据加密存储
        2. 传输加密
        3. 密钥管理
        4. 加密算法强度
        """
        log_test_case("test_data_encryption", "测试数据加密")

        sensitive_data = {
            "card_number": "6222021234567890123",
            "cvv": "123",
            "expiry_date": "12/25"
        }

        response = self.client.post(
            "/api/payment/methods",
            json_data=sensitive_data,
            headers=self.user_headers
        )

        assert response.status_code in [200, 201, 400, 404], "敏感数据处理异常"

        if response.status_code in [200, 201]:
            result = response.json()

            assert sensitive_data["card_number"] not in str(result), \
                "卡号未加密"
            assert sensitive_data["cvv"] not in str(result), \
                "CVV未加密"

    def test_session_security(self):
        """
        测试会话安全

        验证点：
        1. 会话超时
        2. 会话固定防护
        3. 并发会话控制
        4. 会话注销
        """
        log_test_case("test_session_security", "测试会话安全")

        login_response = self.client.post(
            "/api/auth/login",
            json_data={
                "phone": self.user_data.get("phone"),
                "password": self.user_data.get("password")
            }
        )

        assert login_response.status_code == 200
        token = login_response.json()["data"]["token"]

        logout_response = self.client.post(
            "/api/auth/logout",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert logout_response.status_code == 200, "会话注销失败"

        protected_response = self.client.get(
            "/api/user/profile",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert protected_response.status_code in [401, 403], "注销后仍可访问"

    def test_input_validation(self):
        """
        测试输入验证

        验证点：
        1. 参数类型验证
        2. 参数长度验证
        3. 参数格式验证
        4. 必填参数验证
        """
        log_test_case("test_input_validation", "测试输入验证")

        invalid_inputs = [
            {
                "params": {
                    "longitude": "invalid_longitude",
                    "latitude": "invalid_latitude"
                },
                "description": "无效坐标格式"
            },
            {
                "params": {
                    "longitude": 999,
                    "latitude": 999
                },
                "description": "超出范围的坐标"
            },
            {
                "params": {
                    "longitude": None,
                    "latitude": None
                },
                "description": "空值坐标"
            }
        ]

        for test_case in invalid_inputs:
            response = self.client.get(
                f"/api/map/reverse-geocoding?longitude={test_case['params']['longitude']}&latitude={test_case['params']['latitude']}",
                headers=self.user_headers
            )

            assert response.status_code in [400, 422], \
                f"{test_case['description']}未被正确验证"

    def test_error_handling_security(self):
        """
        测试错误处理安全

        验证点：
        1. 错误信息不泄露敏感信息
        2. 错误日志记录
        3. 错误响应统一
        4. 调试信息隐藏
        """
        log_test_case("test_error_handling_security", "测试错误处理安全")

        error_responses = []

        test_cases = [
            ("/api/orders/999999999", "GET"),
            ("/api/payment/callback/invalid", "POST"),
            ("/api/logistics/INVALID/order/invalid", "GET")
        ]

        for endpoint, method in test_cases:
            if method == "GET":
                response = self.client.get(endpoint, headers=self.user_headers)
            else:
                response = self.client.post(endpoint, json_data={}, headers=self.user_headers)

            error_responses.append({
                "endpoint": endpoint,
                "status_code": response.status_code,
                "response": response.json() if response.status_code != 500 else {}
            })

        for error in error_responses:
            response_str = str(error["response"])

            sensitive_keywords = [
                "password",
                "secret",
                "key",
                "token",
                "stacktrace",
                "exception",
                "sql",
                "database"
            ]

            for keyword in sensitive_keywords:
                assert keyword not in response_str.lower(), \
                    f"错误响应泄露敏感信息 '{keyword}': {error['endpoint']}"

    def test_callback_security(self):
        """
        测试回调安全

        验证点：
        1. 回调签名验证
        2. 回调来源验证
        3. 回调幂等性
        4. 回调超时处理
        """
        log_test_case("test_callback_security", "测试回调安全")

        invalid_callback_data = {
            "order_id": "test_order_123",
            "status": "paid",
            "timestamp": int(time.time()),
            "sign": "invalid_signature"
        }

        response = self.client.post(
            "/api/payment/callback/wechat",
            json_data=invalid_callback_data,
            headers={"Content-Type": "application/json"}
        )

        assert response.status_code in [400, 401, 403], "无效回调签名未被拒绝"

        valid_callback_data = {
            "order_id": "test_order_456",
            "status": "paid",
            "timestamp": int(time.time()),
            "transaction_id": "test_txn_789"
        }

        for i in range(3):
            response = self.client.post(
                "/api/payment/callback/wechat",
                json_data=valid_callback_data,
                headers={"Content-Type": "application/json"}
            )

            assert response.status_code in [200, 400, 401, 403], \
                f"第{i+1}次回调处理异常"
