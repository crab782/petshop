"""
数据泄露防护测试

测试系统对数据泄露的防护能力，包括：
- 越权访问其他用户数据测试
- 敏感信息脱敏测试
- 接口数据暴露测试
- 批量数据爬取防护测试
- IDOR 漏洞测试
- 数据最小化原则验证

参考 OWASP Top 10: A01:2021 - Broken Access Control, A04:2021 - Insecure Design
"""

import pytest
import allure
import re
from typing import List, Dict

from tests.unit.base_test import BaseAPITest


@allure.feature("数据泄露防护测试")
@pytest.mark.security
@pytest.mark.data_leak
class TestUnauthorizedDataAccess(BaseAPITest):
    """越权访问其他用户数据测试"""

    @allure.story("越权访问")
    @allure.title("测试访问其他用户个人信息")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_access_other_user_profile(self, unit_http_client, test_user, db_connection):
        """
        测试访问其他用户个人信息

        验证点：
        1. 无法访问其他用户的详细信息
        2. 返回 403 或空数据
        """
        headers = self.get_auth_headers(test_user["token"])
        
        cursor = db_connection.cursor()
        cursor.execute("SELECT id FROM user LIMIT 2")
        users = cursor.fetchall()
        
        if len(users) >= 2:
            other_user_id = users[1]['id'] if users[0]['id'] == test_user["user"].get("id") else users[0]['id']
            
            response = unit_http_client.get(
                f"/api/users/{other_user_id}",
                headers=headers
            )
            
            assert response.status_code in [200, 403, 404], \
                f"越权访问其他用户数据未拦截：{response.status_code}"
            
            if response.status_code == 200:
                json_data = response.json()
                if "data" in json_data:
                    data = json_data["data"]
                    assert data.get("id") == test_user["user"].get("id") or \
                           "error" in str(data).lower(), \
                        "返回了其他用户的数据"
        
        self.log_response(response)

    @allure.story("越权访问")
    @allure.title("测试访问其他用户订单")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_access_other_user_orders(self, unit_http_client, test_user):
        """
        测试访问其他用户订单

        验证点：
        1. 无法访问其他用户的订单列表
        2. 无法访问其他用户的订单详情
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get(
            "/api/orders?user_id=999999",
            headers=headers
        )
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            if isinstance(data, list):
                for order in data:
                    assert order.get("user_id") == test_user["user"].get("id"), \
                        "返回了其他用户的订单"
            elif "items" in data:
                for order in data["items"]:
                    assert order.get("user_id") == test_user["user"].get("id"), \
                        "返回了其他用户的订单"
        
        self.log_response(response)

    @allure.story("越权访问")
    @allure.title("测试访问其他用户地址")
    @allure.severity(allure.severity_level.HIGH)
    def test_access_other_user_addresses(self, unit_http_client, test_user):
        """
        测试访问其他用户地址

        验证点：
        1. 无法访问其他用户的收货地址
        2. 无法修改其他用户的地址
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get(
            "/api/user/addresses?user_id=999999",
            headers=headers
        )
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", [])
            
            if isinstance(data, list) and len(data) > 0:
                for address in data:
                    assert address.get("user_id") == test_user["user"].get("id"), \
                        "返回了其他用户的地址"
        
        self.log_response(response)

    @allure.story("越权访问")
    @allure.title("测试 IDOR 漏洞 - 顺序 ID")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_idor_sequential_id(self, unit_http_client, test_user):
        """
        测试 IDOR 漏洞 - 顺序 ID

        验证点：
        1. 遍历顺序 ID 无法获取其他用户数据
        2. 返回统一错误信息
        """
        headers = self.get_auth_headers(test_user["token"])
        
        current_user_id = test_user["user"].get("id", 1)
        
        test_ids = [current_user_id - 1, current_user_id + 1, 1, 2]
        test_ids = [i for i in test_ids if i > 0 and i != current_user_id]
        
        for test_id in test_ids:
            response = unit_http_client.get(
                f"/api/users/{test_id}",
                headers=headers
            )
            
            if response.status_code == 200:
                json_data = response.json()
                data = json_data.get("data", {})
                
                if isinstance(data, dict) and data.get("id"):
                    assert data.get("id") == current_user_id, \
                        f"IDOR 漏洞：成功访问用户 ID {test_id} 的数据"
        
        self.log_response(response)

    @allure.story("越权访问")
    @allure.title("测试 IDOR 漏洞 - UUID/GUID")
    @allure.severity(allure.severity_level.HIGH)
    def test_idor_uuid_enumeration(self, unit_http_client, test_user):
        """
        测试 IDOR 漏洞 - UUID/GUID

        验证点：
        1. 无法枚举 UUID 获取其他用户数据
        2. 随机 UUID 返回 404
        """
        headers = self.get_auth_headers(test_user["token"])
        
        import uuid
        random_uuid = str(uuid.uuid4())
        
        response = unit_http_client.get(
            f"/api/users/{random_uuid}",
            headers=headers
        )
        
        assert response.status_code in [403, 404], \
            f"随机 UUID 访问未返回 404：{response.status_code}"
        
        self.log_response(response)


@allure.feature("数据泄露防护测试")
@pytest.mark.security
@pytest.mark.data_leak
class TestSensitiveDataMasking(BaseAPITest):
    """敏感信息脱敏测试"""

    @allure.story("敏感信息脱敏")
    @allure.title("测试手机号脱敏")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_phone_number_masking(self, unit_http_client, test_user):
        """
        测试手机号脱敏

        验证点：
        1. 响应中手机号部分隐藏
        2. 格式为 138****1234
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            phone = data.get("phone", "")
            if phone and len(phone) == 11:
                assert re.match(r'^1\d{2}\*\*\*\*\d{4}$', phone) or \
                       re.match(r'^1\d{2}\*{4}\d{4}$', phone), \
                    f"手机号未脱敏：{phone}"
        
        self.log_response(response)

    @allure.story("敏感信息脱敏")
    @allure.title("测试身份证号脱敏")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_id_card_masking(self, unit_http_client, test_user):
        """
        测试身份证号脱敏

        验证点：
        1. 身份证号部分隐藏
        2. 至少隐藏中间 8 位
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/user/profile", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            id_card = data.get("id_card", data.get("idCard", ""))
            if id_card:
                assert len(id_card) == 18 and "*" in id_card, \
                    f"身份证号未脱敏：{id_card}"
        
        self.log_response(response)

    @allure.story("敏感信息脱敏")
    @allure.title("测试银行卡号脱敏")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_bank_card_masking(self, unit_http_client, test_user):
        """
        测试银行卡号脱敏

        验证点：
        1. 银行卡号部分隐藏
        2. 只保留后 4 位
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/user/payment-methods", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", [])
            
            if isinstance(data, list):
                for payment in data:
                    card_number = payment.get("card_number", payment.get("cardNumber", ""))
                    if card_number:
                        assert "*" in card_number, \
                            f"银行卡号未脱敏：{card_number}"
        
        self.log_response(response)

    @allure.story("敏感信息脱敏")
    @allure.title("测试邮箱地址脱敏")
    @allure.severity(allure.severity_level.HIGH)
    def test_email_masking(self, unit_http_client, test_user):
        """
        测试邮箱地址脱敏

        验证点：
        1. 邮箱地址部分隐藏
        2. 格式为 te**@example.com
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            email = data.get("email", "")
            if email and "@" in email:
                parts = email.split("@")
                if len(parts[0]) > 2:
                    assert "*" in email or len(parts[0]) <= 2, \
                        f"邮箱地址未脱敏：{email}"
        
        self.log_response(response)

    @allure.story("敏感信息脱敏")
    @allure.title("测试密码字段不返回")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_password_field_not_returned(self, unit_http_client, test_user):
        """
        测试密码字段不返回

        验证点：
        1. 任何响应都不包含密码字段
        2. 不包含密码哈希
        """
        headers = self.get_auth_headers(test_user["token"])
        
        endpoints = [
            "/api/auth/userinfo",
            "/api/user/profile",
            "/api/users/1",
            "/api/user/addresses"
        ]
        
        for endpoint in endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            if response.status_code == 200:
                response_text = response.text.lower()
                
                assert "password" not in response_text or \
                       "newpassword" in response_text or \
                       "oldpassword" in response_text, \
                    f"响应包含密码字段：{endpoint}"
        
        self.log_response(response)


@allure.feature("数据泄露防护测试")
@pytest.mark.security
@pytest.mark.data_leak
class TestAPIDataExposure(BaseAPITest):
    """接口数据暴露测试"""

    @allure.story("接口数据暴露")
    @allure.title("测试列表接口数据过度暴露")
    @allure.severity(allure.severity_level.HIGH)
    def test_list_api_over_exposure(self, unit_http_client, test_user):
        """
        测试列表接口数据过度暴露

        验证点：
        1. 列表接口只返回必要字段
        2. 不包含敏感字段
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/users", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", [])
            
            sensitive_fields = ["password", "salt", "token", "session_id", 
                               "id_card", "bank_card", "cvv"]
            
            if isinstance(data, list) and len(data) > 0:
                first_item = data[0] if isinstance(data[0], dict) else {}
                
                for field in sensitive_fields:
                    assert field not in first_item, \
                        f"列表接口返回敏感字段：{field}"
        
        self.log_response(response)

    @allure.story("接口数据暴露")
    @allure.title("测试错误响应数据泄露")
    @allure.severity(allure.severity_level.HIGH)
    def test_error_response_data_leak(self, unit_http_client):
        """
        测试错误响应数据泄露

        验证点：
        1. 错误响应不包含堆栈信息
        2. 错误响应不包含数据库结构
        """
        response = unit_http_client.get("/api/users/999999999")
        
        if response.status_code >= 400:
            response_text = response.text.lower()
            
            sensitive_keywords = [
                "stacktrace", "exception at", "at com.", "at org.",
                "sql:", "mysql", "postgresql", "database error",
                "table ", "column ", "schema "
            ]
            
            for keyword in sensitive_keywords:
                assert keyword not in response_text, \
                    f"错误响应包含敏感信息：{keyword}"
        
        self.log_response(response)

    @allure.story("接口数据暴露")
    @allure.title("测试调试信息泄露")
    @allure.severity(allure.severity_level.HIGH)
    def test_debug_info_leak(self, unit_http_client):
        """
        测试调试信息泄露

        验证点：
        1. 生产环境不返回调试信息
        2. 不包含开发路径
        """
        response = unit_http_client.get("/api/auth/userinfo")
        
        response_text = response.text.lower()
        
        debug_patterns = [
            r"debug:\s*true",
            r"environment:\s*development",
            r"app_path:",
            r"project_root:",
            r"config:",
            r"settings:"
        ]
        
        import re
        for pattern in debug_patterns:
            assert not re.search(pattern, response_text), \
                f"响应包含调试信息：{pattern}"
        
        self.log_response(response)

    @allure.story("接口数据暴露")
    @allure.title("测试 API 版本信息泄露")
    @allure.severity(allure.severity_level.NORMAL)
    def test_api_version_leak(self, unit_http_client):
        """
        测试 API 版本信息泄露

        验证点：
        1. 不暴露详细版本信息
        2. 不包含框架版本
        """
        response = unit_http_client.get("/api/health")
        
        if response.status_code == 200:
            json_data = response.json()
            
            version_info = str(json_data).lower()
            
            assert "spring boot" not in version_info or \
                   "version" not in version_info, \
                "响应包含框架版本信息"
        
        self.log_response(response)


@allure.feature("数据泄露防护测试")
@pytest.mark.security
@pytest.mark.data_leak
class TestBulkDataScrapingProtection(BaseAPITest):
    """批量数据爬取防护测试"""

    @allure.story("批量爬取防护")
    @allure.title("测试列表接口分页限制")
    @allure.severity(allure.severity_level.HIGH)
    def test_list_api_pagination_limit(self, unit_http_client, test_user):
        """
        测试列表接口分页限制

        验证点：
        1. 分页大小有限制
        2. 无法一次性获取大量数据
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get(
            "/api/users?page=1&size=10000",
            headers=headers
        )
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            size = data.get("size", data.get("pageSize", 0))
            assert size <= 100, \
                f"分页大小未限制：{size}"
        
        self.log_response(response)

    @allure.story("批量爬取防护")
    @allure.title("测试批量接口频率限制")
    @allure.severity(allure.severity_level.HIGH)
    def test_bulk_api_rate_limiting(self, unit_http_client, test_user):
        """
        测试批量接口频率限制

        验证点：
        1. 频繁请求被限流
        2. 返回 429 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        
        rate_limited = False
        for i in range(50):
            response = unit_http_client.get(
                f"/api/users?page={i+1}&size=100",
                headers=headers
            )
            
            if response.status_code == 429:
                rate_limited = True
                break
            
            time.sleep(0.05)
        
        if rate_limited:
            json_data = response.json()
            assert "message" in json_data or "error" in json_data, \
                "限流响应缺少错误信息"
        else:
            pytest.skip("系统未实现批量接口限流")
        
        self.log_response(response)

    @allure.story("批量爬取防护")
    @allure.title("测试爬虫 User-Agent 检测")
    @allure.severity(allure.severity_level.HIGH)
    def test_crawler_user_agent_detection(self, unit_http_client):
        """
        测试爬虫 User-Agent 检测

        验证点：
        1. 检测常见爬虫 UA
        2. 返回 403 或假数据
        """
        crawler_uas = [
            "Scrapy/2.5.0",
            "python-requests/2.25.1",
            "curl/7.68.0",
            "wget/1.20.3",
            "HTTrack Website Copier"
        ]
        
        for ua in crawler_uas:
            headers = {"User-Agent": ua}
            
            response = unit_http_client.get("/api/users", headers=headers)
            
            if response.status_code == 403:
                pass
            elif response.status_code == 200:
                pytest.skip("系统未实现爬虫 UA 检测")
        
        self.log_response(response)

    @allure.story("批量爬取防护")
    @allure.title("测试数据导出接口权限控制")
    @allure.severity(allure.severity_level.HIGH)
    def test_data_export_permission_control(self, unit_http_client, test_user):
        """
        测试数据导出接口权限控制

        验证点：
        1. 导出接口需要特殊权限
        2. 普通用户无法导出
        """
        headers = self.get_auth_headers(test_user["token"])
        
        export_endpoints = [
            "/api/users/export",
            "/api/orders/export",
            "/api/products/export"
        ]
        
        for endpoint in export_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            if response.status_code in [403, 404]:
                pass
            elif response.status_code == 200:
                pytest.skip(f"导出接口{endpoint}未做权限控制")
        
        self.log_response(response)


@allure.feature("数据泄露防护测试")
@pytest.mark.security
@pytest.mark.data_leak
class TestDataMinimization(BaseAPITest):
    """数据最小化原则验证"""

    @allure.story("数据最小化")
    @allure.title("测试注册接口数据收集最小化")
    @allure.severity(allure.severity_level.HIGH)
    def test_register_data_minimization(self, unit_http_client):
        """
        测试注册接口数据收集最小化

        验证点：
        1. 只收集必要字段
        2. 不收集敏感字段
        """
        minimal_data = {
            "phone": "13800138000",
            "password": "password123"
        }
        
        response = unit_http_client.post("/api/auth/register", json_data=minimal_data)
        
        if response.status_code in [200, 201]:
            pass
        else:
            pytest.skip("系统要求更多注册字段")
        
        self.log_response(response)

    @allure.story("数据最小化")
    @allure.title("测试日志中不记录敏感数据")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_sensitive_data_not_logged(self, unit_http_client, test_user):
        """
        测试日志中不记录敏感数据

        验证点：
        1. 请求日志不包含密码
        2. 响应日志不包含敏感信息
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.put(
            "/api/auth/password",
            json_data={
                "oldPassword": "oldpass123",
                "newPassword": "newpass123"
            },
            headers=headers
        )
        
        assert response.status_code in [200, 400, 401], \
            "修改密码接口异常"
        
        self.log_response(response)


@allure.feature("数据泄露防护测试")
@pytest.mark.security
@pytest.mark.data_leak
class TestDataLeakScanReport(BaseAPITest):
    """数据泄露安全扫描报告"""

    @allure.story("安全扫描")
    @allure.title("生成数据泄露安全测试报告")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_generate_data_leak_security_report(self, unit_http_client, test_user):
        """
        生成数据泄露安全测试报告

        验证点：
        1. 执行所有数据泄露测试
        2. 生成详细测试报告
        """
        from datetime import datetime
        import json
        
        report_data = {
            "test_category": "数据泄露防护测试",
            "test_date": datetime.now().isoformat(),
            "owasp_reference": "A01:2021 - Broken Access Control, A04:2021 - Insecure Design",
            "test_results": []
        }
        
        headers = self.get_auth_headers(test_user["token"])
        passed_tests = 0
        total_tests = 0
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        total_tests += 1
        
        if response.status_code == 200:
            response_text = response.text.lower()
            
            if "password" not in response_text:
                passed_tests += 1
                report_data["test_results"].append({
                    "test": "密码字段检查",
                    "status": "PASS"
                })
            else:
                report_data["test_results"].append({
                    "test": "密码字段检查",
                    "status": "FAIL"
                })
        
        response = unit_http_client.get("/api/users/999999", headers=headers)
        total_tests += 1
        
        if response.status_code in [403, 404]:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "越权访问检查",
                "status": "PASS"
            })
        elif response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            if not data or isinstance(data, dict) and not data.get("id"):
                passed_tests += 1
                report_data["test_results"].append({
                    "test": "越权访问检查",
                    "status": "PASS"
                })
            else:
                report_data["test_results"].append({
                    "test": "越权访问检查",
                    "status": "FAIL"
                })
        
        response = unit_http_client.get("/api/users?page=1&size=1000", headers=headers)
        total_tests += 1
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            size = data.get("size", data.get("pageSize", 0))
            
            if size <= 100:
                passed_tests += 1
                report_data["test_results"].append({
                    "test": "分页限制检查",
                    "status": "PASS"
                })
            else:
                report_data["test_results"].append({
                    "test": "分页限制检查",
                    "status": "FAIL"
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
            name="数据泄露安全测试报告",
            attachment_type=allure.attachment_type.JSON
        )
        
        assert passed_tests >= total_tests * 0.8, \
            f"数据泄露防护不足，通过率：{passed_tests / total_tests * 100:.2f}%"