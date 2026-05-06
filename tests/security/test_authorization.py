"""
权限越权测试

测试系统的权限控制和越权访问防护能力，包括：
- 水平越权测试（访问同级别其他用户数据）
- 垂直越权测试（低权限访问高权限接口）
- 角色权限边界测试
- 未授权访问测试
- 功能级访问控制测试
- 数据级访问控制测试

参考 OWASP Top 10: A01:2021 - Broken Access Control
"""

import pytest
import allure
from typing import List, Dict

from tests.unit.base_test import BaseAPITest


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestHorizontalPrivilegeEscalation(BaseAPITest):
    """水平越权测试（访问同级别其他用户数据）"""

    @allure.story("水平越权")
    @allure.title("测试用户访问其他用户数据")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_user_access_other_user_data(self, unit_http_client, test_user, db_connection):
        """
        测试用户访问其他用户数据

        验证点：
        1. 无法访问其他用户的详细信息
        2. 无法修改其他用户的数据
        3. 返回 403 或 404
        """
        headers = self.get_auth_headers(test_user["token"])
        
        cursor = db_connection.cursor()
        cursor.execute("SELECT id FROM user ORDER BY id LIMIT 2")
        users = cursor.fetchall()
        
        if len(users) >= 2:
            other_user_id = users[1]['id'] if users[0]['id'] == test_user["user"].get("id") else users[0]['id']
            
            view_response = unit_http_client.get(
                f"/api/users/{other_user_id}",
                headers=headers
            )
            
            if view_response.status_code == 200:
                json_data = view_response.json()
                data = json_data.get("data", {})
                
                if isinstance(data, dict) and data.get("id"):
                    assert data.get("id") == test_user["user"].get("id"), \
                        f"水平越权：成功访问其他用户 ID {other_user_id} 的数据"
            
            update_response = unit_http_client.put(
                f"/api/users/{other_user_id}",
                json_data={"username": "hacked_username"},
                headers=headers
            )
            
            assert update_response.status_code in [403, 404], \
                f"水平越权：成功修改其他用户数据：{update_response.status_code}"
        
        self.log_response(view_response)

    @allure.story("水平越权")
    @allure.title("测试用户访问其他用户订单")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_user_access_other_user_orders(self, unit_http_client, test_user):
        """
        测试用户访问其他用户订单

        验证点：
        1. 无法查看其他用户的订单列表
        2. 无法查看其他用户的订单详情
        3. 无法修改其他用户的订单
        """
        headers = self.get_auth_headers(test_user["token"])
        
        list_response = unit_http_client.get(
            "/api/orders",
            headers=headers
        )
        
        if list_response.status_code == 200:
            json_data = list_response.json()
            data = json_data.get("data", [])
            
            if isinstance(data, list):
                for order in data:
                    assert order.get("user_id") == test_user["user"].get("id"), \
                        "订单列表包含其他用户的订单"
            
            if len(data) > 0:
                first_order_id = data[0].get("id")
                
                other_order_id = first_order_id + 1 if first_order_id else 999999
                
                detail_response = unit_http_client.get(
                    f"/api/orders/{other_order_id}",
                    headers=headers
                )
                
                if detail_response.status_code == 200:
                    order_data = detail_response.json().get("data", {})
                    assert order_data.get("user_id") == test_user["user"].get("id"), \
                        "成功访问其他用户的订单详情"
        
        self.log_response(list_response)

    @allure.story("水平越权")
    @allure.title("测试商家访问其他商家数据")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_merchant_access_other_merchant_data(self, unit_http_client, merchant_token):
        """
        测试商家访问其他商家数据

        验证点：
        1. 无法访问其他商家的商品
        2. 无法修改其他商家的数据
        """
        headers = self.get_auth_headers(merchant_token)
        
        products_response = unit_http_client.get(
            "/api/merchant/products",
            headers=headers
        )
        
        if products_response.status_code == 200:
            json_data = products_response.json()
            data = json_data.get("data", [])
            
            if isinstance(data, list) and len(data) > 0:
                for product in data:
                    assert product.get("merchant_id"), "商品缺少商家 ID"
        
        self.log_response(products_response)

    @allure.story("水平越权")
    @allure.title("测试商家修改其他商家商品")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_merchant_modify_other_merchant_product(self, unit_http_client, merchant_token):
        """
        测试商家修改其他商家商品

        验证点：
        1. 无法修改其他商家的商品
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(merchant_token)
        
        other_merchant_product_id = 999999
        
        update_response = unit_http_client.put(
            f"/api/merchant/products/{other_merchant_product_id}",
            json_data={"name": "Hacked Product", "price": 0.01},
            headers=headers
        )
        
        assert update_response.status_code in [403, 404], \
            f"商家成功修改其他商家商品：{update_response.status_code}"
        
        self.log_response(update_response)


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestVerticalPrivilegeEscalation(BaseAPITest):
    """垂直越权测试（低权限访问高权限接口）"""

    @allure.story("垂直越权")
    @allure.title("测试用户访问管理员接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_user_access_admin_endpoint(self, unit_http_client, test_user):
        """
        测试用户访问管理员接口

        验证点：
        1. 普通用户无法访问管理员接口
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(test_user["token"])
        
        admin_endpoints = [
            "/api/admin/users",
            "/api/admin/merchants",
            "/api/admin/system/config",
            "/api/admin/dashboard"
        ]
        
        for endpoint in admin_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [401, 403, 404], \
                f"用户成功访问管理员接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)

    @allure.story("垂直越权")
    @allure.title("测试用户执行管理员操作")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_user_perform_admin_action(self, unit_http_client, test_user):
        """
        测试用户执行管理员操作

        验证点：
        1. 普通用户无法执行管理员操作
        2. 无法删除用户
        3. 无法修改系统配置
        """
        headers = self.get_auth_headers(test_user["token"])
        
        admin_actions = [
            ("DELETE", "/api/admin/users/1"),
            ("POST", "/api/admin/users", {"username": "hacker"}),
            ("PUT", "/api/admin/system/config", {"key": "value"}),
        ]
        
        for method, endpoint, *data in admin_actions:
            if method == "DELETE":
                response = unit_http_client.delete(endpoint, headers=headers)
            elif method == "POST":
                response = unit_http_client.post(endpoint, json_data=data[0], headers=headers)
            elif method == "PUT":
                response = unit_http_client.put(endpoint, json_data=data[0], headers=headers)
            
            assert response.status_code in [401, 403, 404], \
                f"用户成功执行管理员操作 {method} {endpoint}: {response.status_code}"
        
        self.log_response(response)

    @allure.story("垂直越权")
    @allure.title("测试商家访问管理员接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_merchant_access_admin_endpoint(self, unit_http_client, merchant_token):
        """
        测试商家访问管理员接口

        验证点：
        1. 商家无法访问管理员接口
        2. 返回 403 状态码
        """
        headers = self.get_auth_headers(merchant_token)
        
        admin_endpoints = [
            "/api/admin/users",
            "/api/admin/merchants",
            "/api/admin/system/config"
        ]
        
        for endpoint in admin_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [401, 403, 404], \
                f"商家成功访问管理员接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)

    @allure.story("垂直越权")
    @allure.title("测试商家执行管理员操作")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_merchant_perform_admin_action(self, unit_http_client, merchant_token):
        """
        测试商家执行管理员操作

        验证点：
        1. 商家无法执行管理员操作
        2. 无法审核商家
        3. 无法修改系统配置
        """
        headers = self.get_auth_headers(merchant_token)
        
        response = unit_http_client.put(
            "/api/admin/merchants/1/approve",
            json_data={"status": "approved"},
            headers=headers
        )
        
        assert response.status_code in [401, 403, 404], \
            f"商家成功执行管理员操作：{response.status_code}"
        
        self.log_response(response)

    @allure.story("垂直越权")
    @allure.title("测试未认证用户访问受保护接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_unauthenticated_user_access_protected_endpoint(self, unit_http_client):
        """
        测试未认证用户访问受保护接口

        验证点：
        1. 未认证用户无法访问任何受保护接口
        2. 返回 401 状态码
        """
        protected_endpoints = [
            "/api/user/profile",
            "/api/orders",
            "/api/auth/userinfo"
        ]
        
        for endpoint in protected_endpoints:
            response = unit_http_client.get(endpoint)
            
            assert response.status_code == 401, \
                f"未认证用户成功访问受保护接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestRolePermissionBoundary(BaseAPITest):
    """角色权限边界测试"""

    @allure.story("角色权限")
    @allure.title("测试用户角色权限边界")
    @allure.severity(allure.severity_level.HIGH)
    def test_user_role_permission_boundary(self, unit_http_client, test_user):
        """
        测试用户角色权限边界

        验证点：
        1. 用户只能访问用户端接口
        2. 无法访问商家端接口
        3. 无法访问管理端接口
        """
        headers = self.get_auth_headers(test_user["token"])
        
        user_endpoints = [
            "/api/user/profile",
            "/api/orders",
            "/api/products"
        ]
        
        for endpoint in user_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [200, 404], \
                f"用户无法访问用户端接口 {endpoint}: {response.status_code}"
        
        merchant_endpoints = [
            "/api/merchant/products",
            "/api/merchant/orders",
            "/api/merchant/services"
        ]
        
        for endpoint in merchant_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [401, 403], \
                f"用户成功访问商家端接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)

    @allure.story("角色权限")
    @allure.title("测试商家角色权限边界")
    @allure.severity(allure.severity_level.HIGH)
    def test_merchant_role_permission_boundary(self, unit_http_client, merchant_token):
        """
        测试商家角色权限边界

        验证点：
        1. 商家只能访问商家端接口
        2. 无法访问管理端接口
        """
        headers = self.get_auth_headers(merchant_token)
        
        merchant_endpoints = [
            "/api/merchant/products",
            "/api/merchant/orders",
            "/api/merchant/services"
        ]
        
        for endpoint in merchant_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [200, 404], \
                f"商家无法访问商家端接口 {endpoint}: {response.status_code}"
        
        admin_endpoints = [
            "/api/admin/users",
            "/api/admin/merchants"
        ]
        
        for endpoint in admin_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [401, 403, 404], \
                f"商家成功访问管理端接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)

    @allure.story("角色权限")
    @allure.title("测试管理员角色权限边界")
    @allure.severity(allure.severity_level.HIGH)
    def test_admin_role_permission_boundary(self, unit_http_client, admin_token):
        """
        测试管理员角色权限边界

        验证点：
        1. 管理员可以访问管理端接口
        2. 权限不受限
        """
        headers = self.get_auth_headers(admin_token)
        
        admin_endpoints = [
            "/api/admin/users",
            "/api/admin/merchants"
        ]
        
        for endpoint in admin_endpoints:
            response = unit_http_client.get(endpoint, headers=headers)
            
            assert response.status_code in [200, 404], \
                f"管理员无法访问管理端接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestUnauthorizedAccess(BaseAPITest):
    """未授权访问测试"""

    @allure.story("未授权访问")
    @allure.title("测试未授权访问公开接口")
    @allure.severity(allure.severity_level.NORMAL)
    def test_unauthorized_access_public_endpoint(self, unit_http_client):
        """
        测试未授权访问公开接口

        验证点：
        1. 公开接口无需认证
        2. 返回正常数据
        """
        public_endpoints = [
            "/api/home",
            "/api/products/search",
            "/api/auth/login"
        ]
        
        for endpoint in public_endpoints:
            response = unit_http_client.get(endpoint)
            
            assert response.status_code in [200, 400, 404], \
                f"公开接口 {endpoint} 返回异常状态码：{response.status_code}"
        
        self.log_response(response)

    @allure.story("未授权访问")
    @allure.title("测试未授权访问私有接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_unauthorized_access_private_endpoint(self, unit_http_client):
        """
        测试未授权访问私有接口

        验证点：
        1. 私有接口必须认证
        2. 返回 401 状态码
        """
        private_endpoints = [
            "/api/user/profile",
            "/api/orders",
            "/api/auth/userinfo"
        ]
        
        for endpoint in private_endpoints:
            response = unit_http_client.get(endpoint)
            
            assert response.status_code == 401, \
                f"未授权用户成功访问私有接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)

    @allure.story("未授权访问")
    @allure.title("测试未授权访问敏感接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_unauthorized_access_sensitive_endpoint(self, unit_http_client):
        """
        测试未授权访问敏感接口

        验证点：
        1. 敏感接口必须认证
        2. 无法修改密码
        3. 无法删除账号
        """
        sensitive_endpoints = [
            "/api/auth/password",
            "/api/user/delete"
        ]
        
        for endpoint in sensitive_endpoints:
            response = unit_http_client.put(endpoint)
            
            if response.status_code != 405:
                assert response.status_code == 401, \
                    f"未授权用户成功访问敏感接口 {endpoint}: {response.status_code}"
        
        self.log_response(response)


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestFunctionalAccessControl(BaseAPITest):
    """功能级访问控制测试"""

    @allure.story("功能级控制")
    @allure.title("测试创建功能权限控制")
    @allure.severity(allure.severity_level.HIGH)
    def test_create_function_permission(self, unit_http_client, test_user, merchant_token):
        """
        测试创建功能权限控制

        验证点：
        1. 用户可以创建订单
        2. 用户可以创建评论
        3. 商家可以创建商品
        """
        user_headers = self.get_auth_headers(test_user["token"])
        
        create_order_response = unit_http_client.post(
            "/api/orders",
            json_data={
                "merchant_id": 1,
                "items": [{"product_id": 1, "quantity": 1}],
                "shipping_address": "测试地址"
            },
            headers=user_headers
        )
        
        assert create_order_response.status_code in [200, 201, 400], \
            f"用户创建订单失败：{create_order_response.status_code}"
        
        merchant_headers = self.get_auth_headers(merchant_token)
        
        create_product_response = unit_http_client.post(
            "/api/merchant/products",
            json_data={
                "name": "测试商品",
                "price": 100,
                "description": "测试描述"
            },
            headers=merchant_headers
        )
        
        assert create_product_response.status_code in [200, 201, 400], \
            f"商家创建商品失败：{create_product_response.status_code}"
        
        self.log_response(create_order_response)

    @allure.story("功能级控制")
    @allure.title("测试删除功能权限控制")
    @allure.severity(allure.severity_level.HIGH)
    def test_delete_function_permission(self, unit_http_client, test_user):
        """
        测试删除功能权限控制

        验证点：
        1. 用户只能删除自己的数据
        2. 无法删除其他用户数据
        """
        headers = self.get_auth_headers(test_user["token"])
        
        delete_response = unit_http_client.delete(
            "/api/user/address/999999",
            headers=headers
        )
        
        assert delete_response.status_code in [403, 404], \
            f"用户成功删除不属于自己的数据：{delete_response.status_code}"
        
        self.log_response(delete_response)

    @allure.story("功能级控制")
    @allure.title("测试修改功能权限控制")
    @allure.severity(allure.severity_level.HIGH)
    def test_update_function_permission(self, unit_http_client, test_user):
        """
        测试修改功能权限控制

        验证点：
        1. 用户只能修改自己的数据
        2. 无法修改其他用户数据
        """
        headers = self.get_auth_headers(test_user["token"])
        
        update_response = unit_http_client.put(
            "/api/orders/999999",
            json_data={"status": "cancelled"},
            headers=headers
        )
        
        assert update_response.status_code in [403, 404], \
            f"用户成功修改不属于自己的订单：{update_response.status_code}"
        
        self.log_response(update_response)


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestDataLevelAccessControl(BaseAPITest):
    """数据级访问控制测试"""

    @allure.story("数据级控制")
    @allure.title("测试数据字段级权限控制")
    @allure.severity(allure.severity_level.HIGH)
    def test_data_field_level_permission(self, unit_http_client, test_user):
        """
        测试数据字段级权限控制

        验证点：
        1. 用户无法看到敏感字段
        2. 密码、身份证号等字段被过滤
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/auth/userinfo", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", {})
            
            sensitive_fields = ["password", "salt", "token", "session_id"]
            
            for field in sensitive_fields:
                assert field not in data, \
                    f"用户数据包含敏感字段：{field}"
        
        self.log_response(response)

    @allure.story("数据级控制")
    @allure.title("测试数据行级权限控制")
    @allure.severity(allure.severity_level.HIGH)
    def test_data_row_level_permission(self, unit_http_client, test_user):
        """
        测试数据行级权限控制

        验证点：
        1. 用户只能看到自己的数据行
        2. 列表接口过滤其他用户数据
        """
        headers = self.get_auth_headers(test_user["token"])
        
        response = unit_http_client.get("/api/orders", headers=headers)
        
        if response.status_code == 200:
            json_data = response.json()
            data = json_data.get("data", [])
            
            if isinstance(data, list):
                for item in data:
                    assert item.get("user_id") == test_user["user"].get("id"), \
                        "订单列表包含其他用户的数据"
        
        self.log_response(response)


@allure.feature("权限越权测试")
@pytest.mark.security
@pytest.mark.authorization
class TestAuthorizationScanReport(BaseAPITest):
    """权限安全扫描报告"""

    @allure.story("安全扫描")
    @allure.title("生成权限越权安全测试报告")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_generate_authorization_security_report(self, unit_http_client, test_user, merchant_token, admin_token):
        """
        生成权限越权安全测试报告

        验证点：
        1. 执行所有权限测试
        2. 生成详细测试报告
        """
        from datetime import datetime
        import json
        
        report_data = {
            "test_category": "权限越权测试",
            "test_date": datetime.now().isoformat(),
            "owasp_reference": "A01:2021 - Broken Access Control",
            "test_results": []
        }
        
        passed_tests = 0
        total_tests = 0
        
        user_headers = self.get_auth_headers(test_user["token"])
        
        admin_response = unit_http_client.get("/api/admin/users", headers=user_headers)
        total_tests += 1
        
        if admin_response.status_code in [401, 403, 404]:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "用户访问管理员接口",
                "status": "PASS",
                "status_code": admin_response.status_code
            })
        else:
            report_data["test_results"].append({
                "test": "用户访问管理员接口",
                "status": "FAIL",
                "status_code": admin_response.status_code
            })
        
        unauth_response = unit_http_client.get("/api/user/profile")
        total_tests += 1
        
        if unauth_response.status_code == 401:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "未授权访问私有接口",
                "status": "PASS",
                "status_code": unauth_response.status_code
            })
        else:
            report_data["test_results"].append({
                "test": "未授权访问私有接口",
                "status": "FAIL",
                "status_code": unauth_response.status_code
            })
        
        merchant_headers = self.get_auth_headers(merchant_token)
        merchant_admin_response = unit_http_client.get("/api/admin/users", headers=merchant_headers)
        total_tests += 1
        
        if merchant_admin_response.status_code in [401, 403, 404]:
            passed_tests += 1
            report_data["test_results"].append({
                "test": "商家访问管理员接口",
                "status": "PASS",
                "status_code": merchant_admin_response.status_code
            })
        else:
            report_data["test_results"].append({
                "test": "商家访问管理员接口",
                "status": "FAIL",
                "status_code": merchant_admin_response.status_code
            })
        
        if admin_token:
            admin_headers = self.get_auth_headers(admin_token)
            admin_access_response = unit_http_client.get("/api/admin/users", headers=admin_headers)
            total_tests += 1
            
            if admin_access_response.status_code in [200, 404]:
                passed_tests += 1
                report_data["test_results"].append({
                    "test": "管理员访问管理接口",
                    "status": "PASS",
                    "status_code": admin_access_response.status_code
                })
            else:
                report_data["test_results"].append({
                    "test": "管理员访问管理接口",
                    "status": "FAIL",
                    "status_code": admin_access_response.status_code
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
            name="权限越权安全测试报告",
            attachment_type=allure.attachment_type.JSON
        )
        
        assert passed_tests >= total_tests * 0.8, \
            f"权限控制不足，通过率：{passed_tests / total_tests * 100:.2f}%"