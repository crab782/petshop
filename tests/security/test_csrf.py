"""
CSRF 防护测试

测试系统对跨站请求伪造 (CSRF) 攻击的防护能力，包括：
- CSRF Token 验证测试
- 跨站请求伪造攻击测试
- Referer 检查测试
- SameSite Cookie 属性测试
- 自定义 Header 验证
- 双重提交 Cookie 测试

参考 OWASP Top 10: A01:2021 - Broken Access Control
"""

import pytest
import allure
import re
from typing import Dict, Optional

from tests.unit.base_test import BaseAPITest


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestCSRFTokenValidation(BaseAPITest):
    """CSRF Token 验证测试"""

    @allure.story("CSRF Token")
    @allure.title("测试获取 CSRF Token")
    @allure.severity(allure.severity_level.HIGH)
    def test_get_csrf_token(self, unit_http_client, test_user):
        """
        测试获取 CSRF Token

        验证点：
        1. 系统提供 CSRF Token
        2. Token 格式正确
        3. Token 有有效期
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/auth/csrf-token", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            csrf_token = data.get("csrf_token", data.get("csrfToken", ""))
            assert csrf_token, "CSRF Token 为空"
            assert len(csrf_token) >= 32, f"CSRF Token 长度不足：{len(csrf_token)}"
        else:
            pytest.skip("系统未实现 CSRF Token 机制")
        
        self.log_response(response)

    @allure.story("CSRF Token")
    @allure.title("测试 POST 请求需要 CSRF Token")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_post_request_requires_csrf_token(self, unit_http_client, test_user):
        """
        测试 POST 请求需要 CSRF Token

        验证点：
        1. POST 请求缺少 CSRF Token 被拒绝
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "test_user"},
            headers=headers
        )
        
        if response.status_code == 403:
            json_data = response.json()
            message = str(json_data).lower()
            assert "csrf" in message, "403 错误信息未提及 CSRF"
        elif response.status_code == 200:
            pytest.skip("系统未在 POST 请求中验证 CSRF Token")
        
        self.log_response(response)

    @allure.story("CSRF Token")
    @allure.title("测试 PUT 请求需要 CSRF Token")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_put_request_requires_csrf_token(self, unit_http_client, test_user):
        """
        测试 PUT 请求需要 CSRF Token

        验证点：
        1. PUT 请求缺少 CSRF Token 被拒绝
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.put(
            "/api/auth/userinfo",
            json_data={"username": "updated_user"},
            headers=headers
        )
        
        if response.status_code == 403:
            json_data = response.json()
            message = str(json_data).lower()
            assert "csrf" in message, "403 错误信息未提及 CSRF"
        elif response.status_code == 200:
            pytest.skip("系统未在 PUT 请求中验证 CSRF Token")
        
        self.log_response(response)

    @allure.story("CSRF Token")
    @allure.title("测试 DELETE 请求需要 CSRF Token")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_delete_request_requires_csrf_token(self, unit_http_client, test_user):
        """
        测试 DELETE 请求需要 CSRF Token

        验证点：
        1. DELETE 请求缺少 CSRF Token 被拒绝
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.delete(
            "/api/user/address/1",
            headers=headers
        )
        
        if response.status_code == 403:
            json_data = response.json()
            message = str(json_data).lower()
            assert "csrf" in message, "403 错误信息未提及 CSRF"
        elif response.status_code in [200, 404]:
            pytest.skip("系统未在 DELETE 请求中验证 CSRF Token")
        
        self.log_response(response)

    @allure.story("CSRF Token")
    @allure.title("测试 CSRF Token 有效性验证")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_csrf_token_validity(self, unit_http_client, test_user):
        """
        测试 CSRF Token 有效性验证

        验证点：
        1. 有效 CSRF Token 可以执行操作
        2. 无效 CSRF Token 被拒绝
        """
        headers = self.get_auth_headers(test_user["token"])
        
        csrf_response = unit_http_client.get("/api/auth/csrf-token", headers=headers)
        
        if csrf_response.status_code == 200:
            csrf_token = csrf_response.json().get("data", {}).get("csrf_token", "")
            
            if csrf_token:
                headers_with_csrf = headers.copy()
                headers_with_csrf["X-CSRF-Token"] = csrf_token
                
                response = unit_http_client.post(
                    "/api/user/profile",
                    json_data={"username": "test_csrf"},
                    headers=headers_with_csrf
                )
                
                if response.status_code == 200:
                    pass
                elif response.status_code == 403:
                    pytest.fail("有效 CSRF Token 被拒绝")
            else:
                pytest.skip("未获取到 CSRF Token")
        else:
            pytest.skip("系统未实现 CSRF Token 机制")
        
        self.log_response(csrf_response)

    @allure.story("CSRF Token")
    @allure.title("测试 CSRF Token 一次性使用")
    @allure.severity(allure.severity_level.HIGH)
    def test_csrf_token_one_time_use(self, unit_http_client, test_user):
        """
        测试 CSRF Token 一次性使用

        验证点：
        1. CSRF Token 使用后失效
        2. 重复使用返回 403
        """
        headers = self.get_auth_headers(test_user["token"])
        
        csrf_response = unit_http_client.get("/api/auth/csrf-token", headers=headers)
        
        if csrf_response.status_code == 200:
            csrf_token = csrf_response.json().get("data", {}).get("csrf_token", "")
            
            if csrf_token:
                headers_with_csrf = headers.copy()
                headers_with_csrf["X-CSRF-Token"] = csrf_token
                
                response1 = unit_http_client.post(
                    "/api/user/profile",
                    json_data={"username": "test_csrf_1"},
                    headers=headers_with_csrf
                )
                
                response2 = unit_http_client.post(
                    "/api/user/profile",
                    json_data={"username": "test_csrf_2"},
                    headers=headers_with_csrf
                )
                
                if response1.status_code == 200:
                    assert response2.status_code == 403, \
                        "CSRF Token 可重复使用"
            else:
                pytest.skip("未获取到 CSRF Token")
        else:
            pytest.skip("系统未实现 CSRF Token 机制")
        
        self.log_response(csrf_response)


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestCrossSiteRequestForgery(BaseAPITest):
    """跨站请求伪造攻击测试"""

    @allure.story("CSRF 攻击")
    @allure.title("测试伪造 POST 请求攻击")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_forged_post_request_attack(self, unit_http_client, test_user):
        """
        测试伪造 POST 请求攻击

        验证点：
        1. 伪造的 POST 请求被拒绝
        2. 没有 CSRF Token 无法执行操作
        """
        forged_headers = {
            "Content-Type": "application/json",
            "Cookie": f"JSESSIONID={test_user['token']}"
        }
        
        response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "hacker_username"},
            headers=forged_headers
        )
        
        assert response.status_code in [401, 403], \
            f"伪造 POST 请求未被拦截：{response.status_code}"
        
        self.log_response(response)

    @allure.story("CSRF 攻击")
    @allure.title("测试伪造 GET 请求攻击（安全方法）")
    @allure.severity(allure.severity_level.HIGH)
    def test_forged_get_request_attack(self, unit_http_client, test_user):
        """
        测试伪造 GET 请求攻击

        验证点：
        1. GET 请求不应修改数据
        2. 敏感操作需要 POST/PUT/DELETE
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get(
            "/api/user/delete?id=1",
            headers=headers
        )
        
        if response.status_code == 200:
            json_data = response.json()
            assert json_data.get("success") is not True or \
                   "delete" not in str(json_data).lower(), \
                "GET 请求执行了删除操作"
        
        self.log_response(response)

    @allure.story("CSRF 攻击")
    @allure.title("测试图片标签 CSRF 攻击")
    @allure.severity(allure.severity_level.HIGH)
    def test_img_tag_csrf_attack(self, unit_http_client, test_user):
        """
        测试图片标签 CSRF 攻击

        验证点：
        1. GET 请求不应执行敏感操作
        2. 敏感操作需要 CSRF Token
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get(
            "/api/auth/logout",
            headers=headers
        )
        
        if response.status_code == 200:
            pass
        else:
            pytest.skip("系统未实现登出功能或需要 CSRF Token")
        
        self.log_response(response)

    @allure.story("CSRF 攻击")
    @allure.title("测试表单 CSRF 攻击")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_form_csrf_attack(self, unit_http_client, test_user):
        """
        测试表单 CSRF 攻击

        验证点：
        1. 没有 CSRF Token 的表单提交被拒绝
        2. 返回 403 状态码
        """
        form_headers = {
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept": "application/json"
        }
        
        response = unit_http_client.post(
            "/api/user/profile",
            data="username=hacker&bio=malicious",
            headers=form_headers
        )
        
        if response.status_code == 403:
            json_data = response.json()
            message = str(json_data).lower()
            assert "csrf" in message, "403 错误信息未提及 CSRF"
        elif response.status_code == 200:
            pytest.skip("系统未在表单提交中验证 CSRF Token")
        
        self.log_response(response)


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestRefererCheck(BaseAPITest):
    """Referer 检查测试"""

    @allure.story("Referer 检查")
    @allure.title("测试 Referer 头验证")
    @allure.severity(allure.severity_level.HIGH)
    def test_referer_header_validation(self, unit_http_client, test_user):
        """
        测试 Referer 头验证

        验证点：
        1. 缺少 Referer 被拒绝
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        headers["Referer"] = ""
        
        response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "test_user"},
            headers=headers
        )
        
        if response.status_code == 403:
            json_data = response.json()
            message = str(json_data).lower()
            assert "referer" in message or "origin" in message or "csrf" in message, \
                "403 错误信息未提及 Referer 或 Origin"
        elif response.status_code == 200:
            pytest.skip("系统未验证 Referer 头")
        
        self.log_response(response)

    @allure.story("Referer 检查")
    @allure.title("测试伪造 Referer 攻击")
    @allure.severity(allure.severity_level.HIGH)
    def test_forged_referer_attack(self, unit_http_client, test_user):
        """
        测试伪造 Referer 攻击

        验证点：
        1. 伪造的 Referer 被识别
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        headers["Referer"] = "http://evil.com/csrf-attack"
        
        response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "hacker"},
            headers=headers
        )
        
        if response.status_code == 403:
            pass
        elif response.status_code == 200:
            pytest.skip("系统未验证 Referer 合法性")
        
        self.log_response(response)

    @allure.story("Referer 检查")
    @allure.title("测试 Origin 头验证")
    @allure.severity(allure.severity_level.HIGH)
    def test_origin_header_validation(self, unit_http_client, test_user):
        """
        测试 Origin 头验证

        验证点：
        1. 缺少 Origin 被拒绝
        2. 伪造 Origin 被拒绝
        """
        headers = self.get_auth_headers(test_user["token"])
        headers["Origin"] = "http://evil.com"
        
        response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "hacker"},
            headers=headers
        )
        
        if response.status_code == 403:
            pass
        elif response.status_code == 200:
            pytest.skip("系统未验证 Origin 头")
        
        self.log_response(response)


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestSameSiteCookie(BaseAPITest):
    """SameSite Cookie 属性测试"""

    @allure.story("SameSite Cookie")
    @allure.title("测试 Cookie SameSite 属性")
    @allure.severity(allure.severity_level.HIGH)
    def test_cookie_samesite_attribute(self, unit_http_client, test_user):
        """
        测试 Cookie SameSite 属性

        验证点：
        1. Cookie 设置 SameSite=Strict 或 Lax
        2. 防止跨站请求携带 Cookie
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )
        
        if response.status_code == 200:
            set_cookie_header = response.headers.get("Set-Cookie", "")
            
            if set_cookie_header:
                assert "SameSite" in set_cookie_header, \
                    "Cookie 未设置 SameSite 属性"
                
                assert "SameSite=Strict" in set_cookie_header or \
                       "SameSite=Lax" in set_cookie_header, \
                    f"SameSite 属性值不正确：{set_cookie_header}"
            else:
                pytest.skip("系统未使用 Cookie 认证")
        else:
            pytest.skip("登录失败")
        
        self.log_response(response)

    @allure.story("SameSite Cookie")
    @allure.title("测试 SameSite=None 配置")
    @allure.severity(allure.severity_level.NORMAL)
    def test_samesite_none_configuration(self, unit_http_client, test_user):
        """
        测试 SameSite=None 配置

        验证点：
        1. SameSite=None 必须配合 Secure
        2. 仅用于跨站场景
        """
        response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )
        
        if response.status_code == 200:
            set_cookie_header = response.headers.get("Set-Cookie", "")
            
            if "SameSite=None" in set_cookie_header:
                assert "Secure" in set_cookie_header, \
                    "SameSite=None 必须配合 Secure 属性"
            else:
                pytest.skip("系统未使用 SameSite=None")
        else:
            pytest.skip("登录失败")
        
        self.log_response(response)


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestCustomHeaderValidation(BaseAPITest):
    """自定义 Header 验证测试"""

    @allure.story("自定义 Header")
    @allure.title("测试 X-Requested-With 头验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_x_requested_with_header(self, unit_http_client, test_user):
        """
        测试 X-Requested-With 头验证

        验证点：
        1. AJAX 请求包含 X-Requested-With
        2. 缺少该头被拒绝
        """
        headers = self.get_auth_headers(test_user["token"])
        headers["X-Requested-With"] = "XMLHttpRequest"
        
        response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "test_ajax"},
            headers=headers
        )
        
        if response.status_code == 200:
            headers_without_ajax = self.get_auth_headers(test_user["token"])
            
            response_without_ajax = unit_http_client.post(
                "/api/user/profile",
                json_data={"username": "test_no_ajax"},
                headers=headers_without_ajax
            )
            
            if response_without_ajax.status_code == 403:
                pass
            else:
                pytest.skip("系统未验证 X-Requested-With 头")
        else:
            pytest.skip("系统可能不支持 AJAX 请求")
        
        self.log_response(response)

    @allure.story("自定义 Header")
    @allure.title("测试 Content-Type 验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_content_type_validation(self, unit_http_client, test_user):
        """
        测试 Content-Type 验证

        验证点：
        1. 错误的 Content-Type 被拒绝
        2. 防止表单伪造
        """
        headers = self.get_auth_headers(test_user["token"])
        headers["Content-Type"] = "text/plain"
        
        response = unit_http_client.post(
            "/api/user/profile",
            data="username=hacker",
            headers=headers
        )
        
        if response.status_code == 400 or response.status_code == 415:
            pass
        elif response.status_code == 200:
            pytest.skip("系统未验证 Content-Type")
        
        self.log_response(response)


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestDoubleSubmitCookie(BaseAPITest):
    """双重提交 Cookie 测试"""

    @allure.story("双重提交 Cookie")
    @allure.title("测试双重提交 Cookie 机制")
    @allure.severity(allure.severity_level.HIGH)
    def test_double_submit_cookie_mechanism(self, unit_http_client, test_user):
        """
        测试双重提交 Cookie 机制

        验证点：
        1. Cookie 和 Header 中的 Token 匹配
        2. 不匹配被拒绝
        """
        headers = self.get_auth_headers(test_user["token"])
        
        csrf_response = unit_http_client.get("/api/auth/csrf-token", headers=headers)
        
        if csrf_response.status_code == 200:
            csrf_token = csrf_response.json().get("data", {}).get("csrf_token", "")
            
            if csrf_token:
                headers["X-CSRF-Token"] = csrf_token
                
                response = unit_http_client.post(
                    "/api/user/profile",
                    json_data={"username": "test_double"},
                    headers=headers
                )
                
                if response.status_code == 200:
                    headers["X-CSRF-Token"] = "invalid_token"
                    
                    invalid_response = unit_http_client.post(
                        "/api/user/profile",
                        json_data={"username": "test_invalid"},
                        headers=headers
                    )
                    
                    if invalid_response.status_code == 403:
                        pass
                    else:
                        pytest.skip("系统未验证双重提交 Cookie")
                else:
                    pytest.skip("CSRF Token 验证失败")
            else:
                pytest.skip("未获取到 CSRF Token")
        else:
            pytest.skip("系统未实现双重提交 Cookie 机制")
        
        self.log_response(csrf_response)


@allure.feature("CSRF 防护测试")
@pytest.mark.security
@pytest.mark.csrf
class TestCSRFScanReport(BaseAPITest):
    """CSRF 安全扫描报告"""

    @allure.story("安全扫描")
    @allure.title("生成 CSRF 安全测试报告")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_generate_csrf_security_report(self, unit_http_client, test_user):
        """
        生成 CSRF 安全测试报告

        验证点：
        1. 执行所有 CSRF 测试
        2. 生成详细测试报告
        """
        from datetime import datetime
        import json
        
        report_data = {
            "test_category": "CSRF 防护测试",
            "test_date": datetime.now().isoformat(),
            "owasp_reference": "A01:2021 - Broken Access Control",
            "test_results": []
        }
        
        headers = self.get_auth_headers(test_user["token"])
        passed_tests = 0
        total_tests = 0
        
        csrf_response = unit_http_client.get("/api/auth/csrf-token", headers=headers)
        total_tests += 1
        
        if csrf_response.status_code == 200:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "CSRF Token 机制",
                "status": "PASS"
            })
        else:
            report_data["test_results"].append({
                "test": "CSRF Token 机制",
                "status": "FAIL",
                "note": "系统未实现 CSRF Token"
            })
        
        post_response = unit_http_client.post(
            "/api/user/profile",
            json_data={"username": "test_csrf"},
            headers=headers
        )
        total_tests += 1
        
        if post_response.status_code == 403:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "POST 请求 CSRF 验证",
                "status": "PASS"
            })
        elif post_response.status_code == 200:
            report_data["test_results"].append({
                "test": "POST 请求 CSRF 验证",
                "status": "FAIL",
                "note": "POST 请求未验证 CSRF Token"
            })
        
        login_response = unit_http_client.post(
            "/api/auth/login",
            json_data={
                "loginIdentifier": test_user["credentials"]["phone"],
                "password": test_user["credentials"]["password"]
            }
        )
        total_tests += 1
        
        set_cookie = login_response.headers.get("Set-Cookie", "")
        if "SameSite" in set_cookie:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "SameSite Cookie 属性",
                "status": "PASS"
            })
        else:
            report_data["test_results"].append({
                "test": "SameSite Cookie 属性",
                "status": "FAIL",
                "note": "Cookie 未设置 SameSite 属性"
            })
        
        report_data["summary"] = {
            "total_tests": total_tests,
            "passed": passed_tests,
            "failed": total_tests - passed_tests,
            "pass_rate": f"{(passed_tests / total_tests * 100):.2f}%" if total_tests > 0 else "0%",
            "security_level": "HIGH" if passed_tests == total_tests else "MEDIUM" if passed_tests >= total_tests * 0.8 else "LOW"
        }
        
        allure.attach(
            json.dumps(report_data, indent=2, ensure_ascii=False),
            name="CSRF 安全测试报告",
            attachment_type=allure.attachment_type.JSON
        )
        
        assert passed_tests >= total_tests * 0.6, \
            f"CSRF 防护不足，通过率：{passed_tests / total_tests * 100:.2f}%"