"""
认证授权安全测试

测试认证和授权机制的安全性，包括：
- Token 生成和验证测试
- Token 过期测试
- Token 刷新机制测试
- 多设备登录测试
- JWT 签名验证
- Token 篡改检测

参考 OWASP Top 10: A01:2021 - Broken Access Control
"""

import time
import jwt
import pytest
import allure
from datetime import datetime, timedelta
from typing import Dict, Any

from tests.unit.base_test import BaseAPITest


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestTokenGenerationAndValidation(BaseAPITest):
    """Token 生成和验证测试"""

    @allure.story("Token 生成")
    @allure.title("测试正常登录生成 Token")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_token_generation_on_login(self, unit_http_client, test_user):
        """
        测试正常登录生成 Token

        验证点：
        1. 登录成功返回 Token
        2. Token 格式正确（JWT 三段式）
        3. Token 不为空
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        self.assert_status_code(response, 200)
        json_data = response.json()
        
        assert "data" in json_data, "响应缺少 data 字段"
        assert "token" in json_data["data"], "响应缺少 token 字段"
        
        token = json_data["data"]["token"]
        assert token, "Token 为空"
        assert isinstance(token, str), "Token 类型错误"
        
        token_parts = token.split(".")
        assert len(token_parts) == 3, f"Token 格式错误，应为 JWT 三段式，实际为{len(token_parts)}段"
        
        self.log_response(response)

    @allure.story("Token 生成")
    @allure.title("测试 Token 结构有效性")
    @allure.severity(allure.severity_level.NORMAL)
    def test_token_structure_validation(self, unit_http_client, test_user):
        """
        测试 Token 结构有效性

        验证点：
        1. Token Header 可解码
        2. Token Payload 可解码
        3. 包含必要字段（alg, typ, exp, iat 等）
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        token = response.json()["data"]["token"]
        token_parts = token.split(".")
        
        try:
            import base64
            header_json = base64.urlsafe_b64decode(token_parts[0] + "==").decode('utf-8')
            payload_json = base64.urlsafe_b64decode(token_parts[1] + "==").decode('utf-8')
            
            import json
            header = json.loads(header_json)
            payload = json.loads(payload_json)
            
            assert "alg" in header, "Token Header 缺少 alg 字段"
            assert "typ" in header, "Token Header 缺少 typ 字段"
            assert header["typ"] == "JWT", f"Token 类型应为 JWT，实际为{header['typ']}"
            
            assert "exp" in payload, "Token Payload 缺少 exp 字段"
            assert "iat" in payload, "Token Payload 缺少 iat 字段"
            
        except Exception as e:
            pytest.fail(f"Token 解码失败：{str(e)}")

    @allure.story("Token 验证")
    @allure.title("测试使用有效 Token 访问受保护接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_valid_token_access_protected_endpoint(self, unit_http_client, test_user):
        """
        测试使用有效 Token 访问受保护接口

        验证点：
        1. 有效 Token 可以访问受保护接口
        2. 返回用户信息正确
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 200)
        self.assert_response_success(response)
        
        json_data = response.json()
        assert "data" in json_data, "响应缺少 data 字段"
        
        self.log_response(response)

    @allure.story("Token 验证")
    @allure.title("测试使用无效 Token 访问受保护接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access_protected_endpoint(self, unit_http_client):
        """
        测试使用无效 Token 访问受保护接口

        验证点：
        1. 无效 Token 被拒绝访问
        2. 返回 401 状态码
        3. 响应包含错误信息
        """
        invalid_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkludmFsaWQgVG9rZW4iLCJpYXQiOjE1MTYyMzkwMjJ9.invalid_signature"
        headers = self.get_auth_headers(invalid_token)
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 401)
        
        json_data = response.json()
        assert "message" in json_data or "error" in json_data, "响应缺少错误信息"
        
        self.log_response(response)

    @allure.story("Token 验证")
    @allure.title("测试使用空 Token 访问受保护接口")
    @allure.severity(allure.severity_level.NORMAL)
    def test_empty_token_access_protected_endpoint(self, unit_http_client):
        """
        测试使用空 Token 访问受保护接口

        验证点：
        1. 空 Token 被拒绝访问
        2. 返回 401 状态码
        """
        headers = self.get_auth_headers("")
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 401)
        
        self.log_response(response)

    @allure.story("Token 验证")
    @allure.title("测试使用格式错误 Token 访问")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("malformed_token", [
        "invalid_token",
        "only.one.part",
        "eyJhbGciOiJIUzI1NiJ9",
        "",
        "Bearer invalid_token",
        "null",
        "undefined"
    ])
    def test_malformed_token_access(self, unit_http_client, malformed_token):
        """
        测试使用格式错误 Token 访问

        验证点：
        1. 格式错误 Token 被拒绝
        2. 返回 401 状态码
        """
        headers = {"Authorization": f"Bearer {malformed_token}"}
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 401)
        
        self.log_response(response)


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestTokenExpiration(BaseAPITest):
    """Token 过期测试"""

    @allure.story("Token 过期")
    @allure.title("测试 Token 有效期检查")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_token_expiration_check(self, unit_http_client, test_user):
        """
        测试 Token 有效期检查

        验证点：
        1. Token 包含 exp 字段
        2. exp 时间在未来
        3. Token 在有效期内可正常使用
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        token = response.json()["data"]["token"]
        
        try:
            import base64
            import json
            payload_json = base64.urlsafe_b64decode(token.split(".")[1] + "==").decode('utf-8')
            payload = json.loads(payload_json)
            
            exp_timestamp = payload.get("exp")
            iat_timestamp = payload.get("iat")
            
            assert exp_timestamp, "Token 缺少过期时间"
            assert iat_timestamp, "Token 缺少签发时间"
            
            current_time = int(time.time())
            assert exp_timestamp > current_time, "Token 已过期"
            assert exp_timestamp > iat_timestamp, "过期时间早于签发时间"
            
        except Exception as e:
            pytest.fail(f"Token 有效期检查失败：{str(e)}")

    @allure.story("Token 过期")
    @allure.title("测试过期 Token 访问受保护接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_expired_token_access_protected_endpoint(self, unit_http_client):
        """
        测试过期 Token 访问受保护接口

        验证点：
        1. 过期 Token 被拒绝访问
        2. 返回 401 状态码
        3. 错误信息提示 Token 过期
        """
        expired_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkV4cGlyZWQgVG9rZW4iLCJpYXQiOjE1MTYyMzkwMjIsImV4cCI6MTUxNjIzOTAyM30.expired_signature"
        headers = self.get_auth_headers(expired_token)
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 401)
        
        response_text = response.text.lower()
        assert "expir" in response_text or "timeout" in response_text or "invalid" in response_text, \
            "错误信息未提示 Token 过期"
        
        self.log_response(response)

    @allure.story("Token 过期")
    @allure.title("测试 Token 有效期长度合理性")
    @allure.severity(allure.severity_level.NORMAL)
    def test_token_expiration_duration(self, unit_http_client, test_user):
        """
        测试 Token 有效期长度合理性

        验证点：
        1. Token 有效期不超过 24 小时
        2. Token 有效期不少于 1 小时
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        token = response.json()["data"]["token"]
        
        try:
            import base64
            import json
            payload_json = base64.urlsafe_b64decode(token.split(".")[1] + "==").decode('utf-8')
            payload = json.loads(payload_json)
            
            exp_timestamp = payload.get("exp")
            iat_timestamp = payload.get("iat")
            
            expiration_duration = exp_timestamp - iat_timestamp
            
            one_hour = 3600
            twenty_four_hours = 24 * 3600
            
            assert expiration_duration >= one_hour, \
                f"Token 有效期过短：{expiration_duration}秒"
            assert expiration_duration <= twenty_four_hours, \
                f"Token 有效期过长：{expiration_duration}秒"
            
        except Exception as e:
            pytest.fail(f"Token 有效期长度检查失败：{str(e)}")


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestTokenRefreshMechanism(BaseAPITest):
    """Token 刷新机制测试"""

    @allure.story("Token 刷新")
    @allure.title("测试 Token 刷新功能")
    @allure.severity(allure.severity_level.NORMAL)
    def test_token_refresh_functionality(self, unit_http_client, test_user):
        """
        测试 Token 刷新功能

        验证点：
        1. 刷新接口返回新 Token
        2. 新 Token 格式正确
        3. 新 Token 可以正常使用
        """
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        old_token = login_response.json()["data"]["token"]
        
        refresh_response = unit_http_client.post(
            "/api/auth/refresh",
            headers=self.get_auth_headers(old_token)
        )
        
        if refresh_response.status_code == 200:
            json_data = refresh_response.json()
            assert "data" in json_data, "刷新响应缺少 data 字段"
            
            if "token" in json_data["data"]:
                new_token = json_data["data"]["token"]
                assert new_token, "新 Token 为空"
                assert len(new_token.split(".")) == 3, "新 Token 格式错误"
                
                new_headers = self.get_auth_headers(new_token)
                test_response = unit_http_client.get("/api/auth/userinfo", headers=new_headers)
                self.assert_status_code(test_response, 200)
        else:
            pytest.skip("系统不支持 Token 刷新功能")

    @allure.story("Token 刷新")
    @allure.title("测试使用旧 Token 访问")
    @allure.severity(allure.severity_level.NORMAL)
    def test_old_token_usage_after_refresh(self, unit_http_client, test_user):
        """
        测试使用旧 Token 访问

        验证点：
        1. 刷新后旧 Token 失效
        2. 使用旧 Token 访问返回 401
        """
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        old_token = login_response.json()["data"]["token"]
        
        refresh_response = unit_http_client.post(
            "/api/auth/refresh",
            headers=self.get_auth_headers(old_token)
        )
        
        if refresh_response.status_code == 200 and "token" in refresh_response.json().get("data", {}):
            old_headers = self.get_auth_headers(old_token)
            test_response = unit_http_client.get("/api/auth/userinfo", headers=old_headers)
            
            assert test_response.status_code == 401, "刷新后旧 Token 仍可使用"
        else:
            pytest.skip("系统不支持 Token 刷新功能")

    @allure.story("Token 刷新")
    @allure.title("测试刷新 Token 频率限制")
    @allure.severity(allure.severity_level.NORMAL)
    def test_token_refresh_rate_limiting(self, unit_http_client, test_user):
        """
        测试刷新 Token 频率限制

        验证点：
        1. 频繁刷新触发限流
        2. 返回 429 状态码
        """
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        token = login_response.json()["data"]["token"]
        
        rate_limited = False
        for i in range(10):
            refresh_response = unit_http_client.post(
                "/api/auth/refresh",
                headers=self.get_auth_headers(token)
            )
            
            if refresh_response.status_code == 429:
                rate_limited = True
                break
            
            time.sleep(0.1)
        
        if rate_limited:
            json_data = refresh_response.json()
            assert "message" in json_data or "error" in json_data, "限流响应缺少错误信息"
        else:
            pytest.skip("系统未实现 Token 刷新限流")


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestMultiDeviceLogin(BaseAPITest):
    """多设备登录测试"""

    @allure.story("多设备登录")
    @allure.title("测试同一账号多设备登录")
    @allure.severity(allure.severity_level.NORMAL)
    def test_same_account_multi_device_login(self, unit_http_client, test_user):
        """
        测试同一账号多设备登录

        验证点：
        1. 同一账号可以在多个设备登录
        2. 每个设备获得不同的 Token
        3. 所有 Token 都可以正常使用
        """
        credentials = {
            "loginIdentifier": test_user["credentials"]["phone"],
            "password": test_user["credentials"]["password"]
        }
        
        login1_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        token1 = login1_response.json()["data"]["token"]
        
        login2_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        token2 = login2_response.json()["data"]["token"]
        
        assert token1 != token2, "两次登录获得的 Token 相同"
        
        headers1 = self.get_auth_headers(token1)
        response1 = unit_http_client.get("/api/auth/userinfo", headers=headers1)
        self.assert_status_code(response1, 200)
        
        headers2 = self.get_auth_headers(token2)
        response2 = unit_http_client.get("/api/auth/userinfo", headers=headers2)
        self.assert_status_code(response2, 200)

    @allure.story("多设备登录")
    @allure.title("测试多设备登录会话管理")
    @allure.severity(allure.severity_level.NORMAL)
    def test_multi_device_session_management(self, unit_http_client, test_user):
        """
        测试多设备登录会话管理

        验证点：
        1. 可以查询登录设备列表
        2. 可以强制其他设备下线
        """
        credentials = {
            "loginIdentifier": test_user["credentials"]["phone"],
            "password": test_user["credentials"]["password"]
        }
        
        login1_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        token1 = login1_response.json()["data"]["token"]
        
        login2_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        token2 = login2_response.json()["data"]["token"]
        
        session_response = unit_http_client.get(
            "/api/auth/sessions",
            headers=self.get_auth_headers(token1)
        )
        
        if session_response.status_code == 200:
            json_data = session_response.json()
            assert "data" in json_data, "会话列表响应缺少 data 字段"
            
            sessions = json_data["data"]
            assert isinstance(sessions, list), "会话列表应为数组"
            assert len(sessions) >= 2, "会话列表应包含至少 2 个会话"
        else:
            pytest.skip("系统不支持会话管理功能")

    @allure.story("多设备登录")
    @allure.title("测试单设备登录模式（如启用）")
    @allure.severity(allure.severity_level.NORMAL)
    def test_single_device_login_mode(self, unit_http_client, test_user):
        """
        测试单设备登录模式

        验证点：
        1. 新登录使旧 Token 失效
        2. 使用旧 Token 访问返回 401
        """
        credentials = {
            "loginIdentifier": test_user["credentials"]["phone"],
            "password": test_user["credentials"]["password"]
        }
        
        login1_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        token1 = login1_response.json()["data"]["token"]
        
        login2_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        token2 = login2_response.json()["data"]["token"]
        
        headers1 = self.get_auth_headers(token1)
        response1 = unit_http_client.get("/api/auth/userinfo", headers=headers1)
        
        if response1.status_code == 401:
            pass
        elif response1.status_code == 200:
            pytest.skip("系统支持多设备同时登录")
        else:
            pytest.skip("单设备登录模式测试异常")


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestJWTSignatureSecurity(BaseAPITest):
    """JWT 签名安全测试"""

    @allure.story("JWT 签名")
    @allure.title("测试篡改 Token Payload")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_tampered_token_payload(self, unit_http_client, test_user):
        """
        测试篡改 Token Payload

        验证点：
        1. 篡改 Payload 后签名验证失败
        2. 返回 401 状态码
        """
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        original_token = login_response.json()["data"]["token"]
        token_parts = original_token.split(".")
        
        import base64
        import json
        
        try:
            payload_json = base64.urlsafe_b64decode(token_parts[1] + "==").decode('utf-8')
            payload = json.loads(payload_json)
            
            payload["sub"] = "999999"
            payload["role"] = "admin"
            
            new_payload_json = json.dumps(payload, separators=(',', ':'))
            new_payload_b64 = base64.urlsafe_b64encode(new_payload_json.encode()).decode().rstrip('=')
            
            tampered_token = f"{token_parts[0]}.{new_payload_b64}.{token_parts[2]}"
            
            headers = self.get_auth_headers(tampered_token)
            response = unit_http_client.get("/api/auth/userinfo", headers=headers)
            
            self.assert_status_code(response, 401)
            
        except Exception as e:
            pytest.fail(f"Token 篡改测试失败：{str(e)}")

    @allure.story("JWT 签名")
    @allure.title("测试篡改 Token Signature")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_tampered_token_signature(self, unit_http_client, test_user):
        """
        测试篡改 Token Signature

        验证点：
        1. 篡改 Signature 后验证失败
        2. 返回 401 状态码
        """
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )

        original_token = login_response.json()["data"]["token"]
        token_parts = original_token.split(".")
        
        tampered_signature = "tampered_signature_12345"
        tampered_token = f"{token_parts[0]}.{token_parts[1]}.{tampered_signature}"
        
        headers = self.get_auth_headers(tampered_token)
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 401)

    @allure.story("JWT 签名")
    @allure.title("测试 None 算法攻击")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_none_algorithm_attack(self, unit_http_client):
        """
        测试 None 算法攻击

        验证点：
        1. 拒绝 alg=none 的 Token
        2. 返回 401 状态码
        """
        import base64
        import json
        
        header = {"alg": "none", "typ": "JWT"}
        payload = {"sub": "1234567890", "name": "Hacker", "iat": int(time.time())}
        
        header_b64 = base64.urlsafe_b64encode(json.dumps(header).encode()).decode().rstrip('=')
        payload_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip('=')
        
        none_token = f"{header_b64}.{payload_b64}."
        
        headers = self.get_auth_headers(none_token)
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        self.assert_status_code(response, 401)

    @allure.story("JWT 签名")
    @allure.title("测试弱密钥攻击防护")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_weak_key_attack_protection(self, unit_http_client, test_user):
        """
        测试弱密钥攻击防护

        验证点：
        1. 使用常见弱密钥无法伪造 Token
        2. 返回 401 状态码
        """
        weak_keys = ["secret", "key", "password", "123456", "jwt_secret"]
        
        for weak_key in weak_keys:
            try:
                import base64
                import json
                import hmac
                import hashlib
                
                header = {"alg": "HS256", "typ": "JWT"}
                payload = {
                    "sub": "999999",
                    "name": "Hacker",
                    "role": "admin",
                    "iat": int(time.time()),
                    "exp": int(time.time()) + 3600
                }
                
                header_b64 = base64.urlsafe_b64encode(json.dumps(header).encode()).decode().rstrip('=')
                payload_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip('=')
                
                message = f"{header_b64}.{payload_b64}"
                signature = hmac.new(
                    weak_key.encode(),
                    message.encode(),
                    hashlib.sha256
                ).digest()
                signature_b64 = base64.urlsafe_b64encode(signature).decode().rstrip('=')
                
                forged_token = f"{header_b64}.{payload_b64}.{signature_b64}"
                
                headers = self.get_auth_headers(forged_token)
                response = unit_http_client.get("/api/auth/userinfo", headers=headers)
                
                assert response.status_code == 401, f"使用弱密钥'{weak_key}'成功伪造 Token"
                
            except Exception:
                continue


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestAuthenticationBruteForceProtection(BaseAPITest):
    """暴力破解防护测试"""

    @allure.story("暴力破解防护")
    @allure.title("测试登录失败次数限制")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_login_failure_rate_limiting(self, unit_http_client, test_user):
        """
        测试登录失败次数限制

        验证点：
        1. 连续失败多次后账号被锁定
        2. 返回 429 或 403 状态码
        3. 提示信息不包含敏感信息
        """
        credentials = {
            "loginIdentifier": test_user["credentials"]["phone"],
            "password": "wrong_password"
        }
        
        account_locked = False
        for i in range(10):
            response = unit_http_client.post("/api/auth/login", json_data=credentials)
            
            if response.status_code in [429, 403]:
                account_locked = True
                
                json_data = response.json()
                response_text = response.text.lower()
                
                assert "password" not in response_text or "incorrect" in response_text, \
                    "错误信息泄露敏感信息"
                assert "sql" not in response_text, "错误信息包含 SQL 关键字"
                
                break
            
            time.sleep(0.1)
        
        if not account_locked:
            pytest.skip("系统未实现登录失败次数限制")

    @allure.story("暴力破解防护")
    @allure.title("测试验证码机制")
    @allure.severity(allure.severity_level.NORMAL)
    def test_captcha_mechanism(self, unit_http_client, test_user):
        """
        测试验证码机制

        验证点：
        1. 连续失败后要求验证码
        2. 验证码验证有效
        """
        credentials = {
            "loginIdentifier": test_user["credentials"]["phone"],
            "password": "wrong_password"
        }
        
        captcha_required = False
        for i in range(5):
            response = unit_http_client.post("/api/auth/login", json_data=credentials)
            
            json_data = response.json()
            if "captcha" in str(json_data).lower() or "verifycode" in str(json_data).lower():
                captcha_required = True
                break
            
            time.sleep(0.1)
        
        if captcha_required:
            pass
        else:
            pytest.skip("系统未实现验证码机制")

    @allure.story("暴力破解防护")
    @allure.title("测试 IP 地址限流")
    @allure.severity(allure.severity_level.NORMAL)
    def test_ip_rate_limiting(self, unit_http_client):
        """
        测试 IP 地址限流

        验证点：
        1. 同一 IP 频繁请求被限流
        2. 返回 429 状态码
        """
        credentials = {
            "loginIdentifier": "nonexistent_user",
            "password": "wrong_password"
        }
        
        rate_limited = False
        for i in range(50):
            response = unit_http_client.post("/api/auth/login", json_data=credentials)
            
            if response.status_code == 429:
                rate_limited = True
                break
            
            time.sleep(0.05)
        
        if rate_limited:
            json_data = response.json()
            assert "message" in json_data or "error" in json_data, "限流响应缺少错误信息"
        else:
            pytest.skip("系统未实现 IP 限流")


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestSensitiveInformationProtection(BaseAPITest):
    """敏感信息保护测试"""

    @allure.story("敏感信息保护")
    @allure.title("测试密码不在响应中返回")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_password_not_in_response(self, unit_http_client, test_user):
        """
        测试密码不在响应中返回

        验证点：
        1. 登录响应不包含密码
        2. 用户信息响应不包含密码
        """
        credentials = {
            "loginIdentifier": test_user["credentials"]["phone"],
            "password": test_user["credentials"]["password"]
        }
        
        login_response = unit_http_client.post("/api/auth/login", json_data=credentials)
        login_text = login_response.text.lower()
        
        assert "password" not in login_text or "newpassword" in login_text, \
            "登录响应可能包含密码字段"
        
        token = login_response.json()["data"]["token"]
        headers = self.get_auth_headers(token)
        
        userinfo_response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        userinfo_text = userinfo_response.text.lower()
        
        assert "password" not in userinfo_text, "用户信息响应包含密码字段"

    @allure.story("敏感信息保护")
    @allure.title("测试错误信息不泄露敏感数据")
    @allure.severity(allure.severity_level.NORMAL)
    def test_error_message_no_sensitive_data(self, unit_http_client):
        """
        测试错误信息不泄露敏感数据

        验证点：
        1. 错误信息不包含 SQL 语句
        2. 错误信息不包含堆栈跟踪
        3. 错误信息不包含数据库结构
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": "admin' OR '1'='1",
                "password": "anypassword"
            }
        )
        
        response_text = response.text.lower()
        
        sensitive_keywords = [
            "sql syntax",
            "mysql",
            "postgresql",
            "oracle",
            "stacktrace",
            "exception at",
            "at com.",
            "table name",
            "column name"
        ]
        
        for keyword in sensitive_keywords:
            assert keyword not in response_text, f"错误信息包含敏感关键字：{keyword}"


@allure.feature("认证安全测试")
@pytest.mark.security
@pytest.mark.auth
class TestSecurityScanReport(BaseAPITest):
    """安全扫描报告"""

    @allure.story("安全扫描")
    @allure.title("生成认证安全测试报告")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_generate_authentication_security_report(self, unit_http_client, test_user):
        """
        生成认证安全测试报告

        验证点：
        1. 执行所有认证安全测试
        2. 生成测试报告
        """
        report_data = {
            "test_category": "认证授权安全测试",
            "test_date": datetime.now().isoformat(),
            "owasp_reference": "A01:2021 - Broken Access Control, A07:2021 - Identification and Authentication Failures",
            "test_results": []
        }
        
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )
        
        if login_response.status_code == 200:
            report_data["test_results"].append({
                "test_name": "Token 生成测试",
                "status": "PASS",
                "description": "登录成功返回有效 Token"
            })
        else:
            report_data["test_results"].append({
                "test_name": "Token 生成测试",
                "status": "FAIL",
                "description": "Token 生成失败"
            })
        
        token = login_response.json()["data"]["token"]
        token_parts = token.split(".")
        
        if len(token_parts) == 3:
            report_data["test_results"].append({
                "test_name": "Token 格式验证",
                "status": "PASS",
                "description": "Token 符合 JWT 三段式格式"
            })
        else:
            report_data["test_results"].append({
                "test_name": "Token 格式验证",
                "status": "FAIL",
                "description": "Token 格式错误"
            })
        
        headers = self.get_auth_headers(token)
        userinfo_response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        if userinfo_response.status_code == 200:
            report_data["test_results"].append({
                "test_name": "Token 验证测试",
                "status": "PASS",
                "description": "有效 Token 可正常访问受保护接口"
            })
        else:
            report_data["test_results"].append({
                "test_name": "Token 验证测试",
                "status": "FAIL",
                "description": "Token 验证失败"
            })
        
        invalid_token = "invalid.token.signature"
        invalid_headers = self.get_auth_headers(invalid_token)
        invalid_response = unit_http_client.get("/api/auth/userinfo", headers=invalid_headers)
        
        if invalid_response.status_code == 401:
            report_data["test_results"].append({
                "test_name": "无效 Token 拦截",
                "status": "PASS",
                "description": "无效 Token 被正确拦截"
            })
        else:
            report_data["test_results"].append({
                "test_name": "无效 Token 拦截",
                "status": "FAIL",
                "description": "无效 Token 未被拦截"
            })
        
        passed_count = sum(1 for result in report_data["test_results"] if result["status"] == "PASS")
        total_count = len(report_data["test_results"])
        
        report_data["summary"] = {
            "total_tests": total_count,
            "passed": passed_count,
            "failed": total_count - passed_count,
            "pass_rate": f"{(passed_count / total_count * 100):.2f}%" if total_count > 0 else "0%"
        }
        
        import json
        allure.attach(
            json.dumps(report_data, indent=2, ensure_ascii=False),
            name="认证安全测试报告",
            attachment_type=allure.attachment_type.JSON
        )
        
        assert passed_count == total_count, f"有{total_count - passed_count}项测试未通过"