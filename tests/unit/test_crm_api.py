"""
CRM 系统 API 单元测试

测试 CRM 系统的所有 API 接口，包括：
- 客户管理接口测试
- 会员管理接口测试
- 工单管理接口测试
- 客服管理接口测试
- 话术管理接口测试
- 满意度调查接口测试

重点测试：
- 正常场景和异常场景
- 边界条件测试
- 权限验证（未认证、越权访问）
- 数据验证和状态转换
"""

from datetime import datetime, timedelta

import allure
import pytest

from tests.unit import BaseAPITest


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmCustomerAPI(BaseAPITest):
    """客户管理接口测试"""

    @allure.story("客户管理")
    @allure.title("获取客户列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_customers_success(self, unit_http_client, test_merchant):
        """测试获取客户列表成功"""
        response = unit_http_client.get(
            "/api/crm/customers",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("客户管理")
    @allure.title("未认证访问客户列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_customers_unauthorized(self, unit_http_client):
        """测试未认证访问客户列表"""
        response = unit_http_client.get("/api/crm/customers")

        self.assert_response_error(response, 401)

    @allure.story("客户管理")
    @allure.title("用户 Token 访问客户列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_customers_forbidden(self, unit_http_client, test_user):
        """测试用户 Token 访问客户列表"""
        response = unit_http_client.get(
            "/api/crm/customers",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("客户管理")
    @allure.title("获取客户详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_customer_detail_success(self, unit_http_client, test_merchant):
        """测试获取客户详情成功"""
        customer_id = 1

        response = unit_http_client.get(
            f"/api/crm/customers/{customer_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "phone"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("获取不存在的客户详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_customer_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的客户详情"""
        response = unit_http_client.get(
            "/api/crm/customers/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("更新客户标签成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_customer_tags_success(self, unit_http_client, test_merchant):
        """测试更新客户标签成功"""
        customer_id = 1
        tag_data = {"tags": ["VIP", "高价值"]}

        response = unit_http_client.put(
            f"/api/crm/customers/{customer_id}/tags",
            json_data=tag_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("更新客户标签空标签列表")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_customer_tags_empty(self, unit_http_client, test_merchant):
        """测试更新客户标签空标签列表"""
        customer_id = 1
        tag_data = {"tags": []}

        response = unit_http_client.put(
            f"/api/crm/customers/{customer_id}/tags",
            json_data=tag_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("获取客户列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_get_customers_pagination(self, unit_http_client, test_merchant, page, size):
        """测试获取客户列表带分页"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("客户管理")
    @allure.title("获取客户列表带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_customers_with_filter(self, unit_http_client, test_merchant):
        """测试获取客户列表带筛选"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={"keyword": "测试", "level": "vip", "status": "active"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("客户管理")
    @allure.title("商家 Token 访问其他商家客户")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_merchant_access_other_merchant_customers(self, unit_http_client, test_merchant):
        """测试商家 Token 访问其他商家客户"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={"merchant_id": 999},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            data = response.json().get("data", {})
            items = data.get("items", []) or data.get("list", [])
            assert len(items) == 0, "商家不应访问其他商家的客户"


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmMemberAPI(BaseAPITest):
    """会员管理接口测试"""

    @allure.story("会员管理")
    @allure.title("获取会员列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_members_success(self, unit_http_client, test_merchant):
        """测试获取会员列表成功"""
        response = unit_http_client.get(
            "/api/crm/members",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("会员管理")
    @allure.title("未认证访问会员列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_members_unauthorized(self, unit_http_client):
        """测试未认证访问会员列表"""
        response = unit_http_client.get("/api/crm/members")

        self.assert_response_error(response, 401)

    @allure.story("会员管理")
    @allure.title("用户 Token 访问会员列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_members_forbidden(self, unit_http_client, test_user):
        """测试用户 Token 访问会员列表"""
        response = unit_http_client.get(
            "/api/crm/members",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("会员管理")
    @allure.title("获取会员详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_detail_success(self, unit_http_client, test_merchant):
        """测试获取会员详情成功"""
        member_id = 1

        response = unit_http_client.get(
            f"/api/crm/members/{member_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "level"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("获取不存在的会员详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的会员详情"""
        response = unit_http_client.get(
            "/api/crm/members/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("获取会员等级列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_levels_success(self, unit_http_client, test_merchant):
        """测试获取会员等级列表成功"""
        response = unit_http_client.get(
            "/api/crm/members/level",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_list_not_empty(response)

    @allure.story("会员管理")
    @allure.title("获取会员积分成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_points_success(self, unit_http_client, test_merchant):
        """测试获取会员积分成功"""
        member_id = 1

        response = unit_http_client.get(
            f"/api/crm/members/points",
            params={"member_id": member_id},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["member_id", "total_points"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("获取会员列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_get_members_pagination(self, unit_http_client, test_merchant, page, size):
        """测试获取会员列表带分页"""
        response = unit_http_client.get(
            "/api/crm/members",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("会员管理")
    @allure.title("获取会员列表带等级筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_members_with_level_filter(self, unit_http_client, test_merchant):
        """测试获取会员列表带等级筛选"""
        response = unit_http_client.get(
            "/api/crm/members",
            params={"level": "vip", "status": "active"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("会员管理")
    @allure.title("获取会员等级带筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_levels_with_filter(self, unit_http_client, test_merchant):
        """测试获取会员等级带筛选"""
        response = unit_http_client.get(
            "/api/crm/members/level",
            params={"status": "active"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmServiceTicketAPI(BaseAPITest):
    """工单管理接口测试"""

    @allure.story("工单管理")
    @allure.title("获取工单列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_service_tickets_success(self, unit_http_client, test_merchant):
        """测试获取工单列表成功"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("工单管理")
    @allure.title("未认证访问工单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_tickets_unauthorized(self, unit_http_client):
        """测试未认证访问工单列表"""
        response = unit_http_client.get("/api/crm/service-ticket")

        self.assert_response_error(response, 401)

    @allure.story("工单管理")
    @allure.title("用户 Token 访问工单列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_tickets_forbidden(self, unit_http_client, test_user):
        """测试用户 Token 访问工单列表"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("工单管理")
    @allure.title("获取工单详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_ticket_detail_success(self, unit_http_client, test_merchant):
        """测试获取工单详情成功"""
        ticket_id = 1

        response = unit_http_client.get(
            f"/api/crm/service-ticket/{ticket_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "title", "status"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("工单管理")
    @allure.title("获取不存在的工单详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_ticket_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的工单详情"""
        response = unit_http_client.get(
            "/api/crm/service-ticket/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("工单管理")
    @allure.title("创建工单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_service_ticket_success(self, unit_http_client, test_merchant):
        """测试创建工单成功"""
        ticket_data = {
            "title": "测试工单",
            "description": "这是一个测试工单",
            "priority": "medium",
            "type": "complaint"
        }

        response = unit_http_client.post(
            "/api/crm/service-ticket",
            json_data=ticket_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code in [200, 201]:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "title", "status"])
        else:
            self.assert_response_error(response, 400)

    @allure.story("工单管理")
    @allure.title("创建工单缺少标题")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_service_ticket_missing_title(self, unit_http_client, test_merchant):
        """测试创建工单缺少标题"""
        ticket_data = {
            "description": "测试工单",
            "priority": "medium"
        }

        response = unit_http_client.post(
            "/api/crm/service-ticket",
            json_data=ticket_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("工单管理")
    @allure.title("分配工单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_assign_service_ticket_success(self, unit_http_client, test_merchant):
        """测试分配工单成功"""
        ticket_id = 1
        assign_data = {
            "agent_id": "agent001",
            "remark": "分配给客服处理"
        }

        response = unit_http_client.put(
            f"/api/crm/service-ticket/{ticket_id}/assign",
            json_data=assign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("工单管理")
    @allure.title("分配工单空客服 ID")
    @allure.severity(allure.severity_level.NORMAL)
    def test_assign_service_ticket_empty_agent(self, unit_http_client, test_merchant):
        """测试分配工单空客服 ID"""
        ticket_id = 1
        assign_data = {
            "agent_id": "",
            "remark": "测试"
        }

        response = unit_http_client.put(
            f"/api/crm/service-ticket/{ticket_id}/assign",
            json_data=assign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("工单管理")
    @allure.title("解决工单成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_resolve_service_ticket_success(self, unit_http_client, test_merchant):
        """测试解决工单成功"""
        ticket_id = 1
        resolve_data = {
            "solution": "问题已解决",
            "remark": "客户满意"
        }

        response = unit_http_client.put(
            f"/api/crm/service-ticket/{ticket_id}/resolve",
            json_data=resolve_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("工单管理")
    @allure.title("解决工单空解决方案")
    @allure.severity(allure.severity_level.NORMAL)
    def test_resolve_service_ticket_empty_solution(self, unit_http_client, test_merchant):
        """测试解决工单空解决方案"""
        ticket_id = 1
        resolve_data = {
            "solution": "",
            "remark": "测试"
        }

        response = unit_http_client.put(
            f"/api/crm/service-ticket/{ticket_id}/resolve",
            json_data=resolve_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("工单管理")
    @allure.title("获取工单列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_get_service_tickets_pagination(self, unit_http_client, test_merchant, page, size):
        """测试获取工单列表带分页"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("工单管理")
    @allure.title("获取工单列表带状态筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_tickets_with_status_filter(self, unit_http_client, test_merchant):
        """测试获取工单列表带状态筛选"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            params={"status": "pending", "priority": "high"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("工单管理")
    @allure.title("获取工单列表带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_tickets_with_date_range(self, unit_http_client, test_merchant):
        """测试获取工单列表带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/crm/service-ticket",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmServiceAgentAPI(BaseAPITest):
    """客服管理接口测试"""

    @allure.story("客服管理")
    @allure.title("获取客服列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_service_agents_success(self, unit_http_client, test_merchant):
        """测试获取客服列表成功"""
        response = unit_http_client.get(
            "/api/crm/service-agent",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("客服管理")
    @allure.title("未认证访问客服列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_agents_unauthorized(self, unit_http_client):
        """测试未认证访问客服列表"""
        response = unit_http_client.get("/api/crm/service-agent")

        self.assert_response_error(response, 401)

    @allure.story("客服管理")
    @allure.title("用户 Token 访问客服列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_agents_forbidden(self, unit_http_client, test_user):
        """测试用户 Token 访问客服列表"""
        response = unit_http_client.get(
            "/api/crm/service-agent",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("客服管理")
    @allure.title("获取客服详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_agent_detail_success(self, unit_http_client, test_merchant):
        """测试获取客服详情成功"""
        agent_id = 1

        response = unit_http_client.get(
            f"/api/crm/service-agent/{agent_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "status"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("客服管理")
    @allure.title("获取不存在的客服详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_agent_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的客服详情"""
        response = unit_http_client.get(
            "/api/crm/service-agent/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("客服管理")
    @allure.title("获取客服列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_get_service_agents_pagination(self, unit_http_client, test_merchant, page, size):
        """测试获取客服列表带分页"""
        response = unit_http_client.get(
            "/api/crm/service-agent",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("客服管理")
    @allure.title("获取客服列表带状态筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_agents_with_status_filter(self, unit_http_client, test_merchant):
        """测试获取客服列表带状态筛选"""
        response = unit_http_client.get(
            "/api/crm/service-agent",
            params={"status": "active", "skill": "consulting"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("客服管理")
    @allure.title("获取客服工作量统计")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_agent_statistics(self, unit_http_client, test_merchant):
        """测试获取客服工作量统计"""
        response = unit_http_client.get(
            "/api/crm/service-agent",
            params={"include_stats": True},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmServiceScriptAPI(BaseAPITest):
    """话术管理接口测试"""

    @allure.story("话术管理")
    @allure.title("获取话术列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_service_scripts_success(self, unit_http_client, test_merchant):
        """测试获取话术列表成功"""
        response = unit_http_client.get(
            "/api/crm/service-script",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("话术管理")
    @allure.title("未认证访问话术列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_scripts_unauthorized(self, unit_http_client):
        """测试未认证访问话术列表"""
        response = unit_http_client.get("/api/crm/service-script")

        self.assert_response_error(response, 401)

    @allure.story("话术管理")
    @allure.title("用户 Token 访问话术列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_scripts_forbidden(self, unit_http_client, test_user):
        """测试用户 Token 访问话术列表"""
        response = unit_http_client.get(
            "/api/crm/service-script",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("话术管理")
    @allure.title("获取话术列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_get_service_scripts_pagination(self, unit_http_client, test_merchant, page, size):
        """测试获取话术列表带分页"""
        response = unit_http_client.get(
            "/api/crm/service-script",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("话术管理")
    @allure.title("获取话术列表带类型筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_scripts_with_type_filter(self, unit_http_client, test_merchant):
        """测试获取话术列表带类型筛选"""
        response = unit_http_client.get(
            "/api/crm/service-script",
            params={"type": "sales", "status": "active"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("话术管理")
    @allure.title("获取话术列表带关键词搜索")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_scripts_with_keyword(self, unit_http_client, test_merchant):
        """测试获取话术列表带关键词搜索"""
        response = unit_http_client.get(
            "/api/crm/service-script",
            params={"keyword": "欢迎"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmSatisfactionAPI(BaseAPITest):
    """满意度调查接口测试"""

    @allure.story("满意度调查")
    @allure.title("获取满意度调查列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_satisfaction_surveys_success(self, unit_http_client, test_merchant):
        """测试获取满意度调查列表成功"""
        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("满意度调查")
    @allure.title("未认证访问满意度调查列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_satisfaction_surveys_unauthorized(self, unit_http_client):
        """测试未认证访问满意度调查列表"""
        response = unit_http_client.get("/api/crm/service-satisfaction")

        self.assert_response_error(response, 401)

    @allure.story("满意度调查")
    @allure.title("用户 Token 访问满意度调查列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_satisfaction_surveys_forbidden(self, unit_http_client, test_user):
        """测试用户 Token 访问满意度调查列表"""
        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            headers=self.get_auth_headers(test_user["token"])
        )

        self.assert_response_error(response, 403)

    @allure.story("满意度调查")
    @allure.title("获取满意度调查列表带分页")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_get_satisfaction_surveys_pagination(self, unit_http_client, test_merchant, page, size):
        """测试获取满意度调查列表带分页"""
        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("满意度调查")
    @allure.title("获取满意度调查带状态筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_satisfaction_surveys_with_status_filter(self, unit_http_client, test_merchant):
        """测试获取满意度调查带状态筛选"""
        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            params={"status": "active", "type": "service"},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("满意度调查")
    @allure.title("获取满意度调查带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_satisfaction_surveys_with_date_range(self, unit_http_client, test_merchant):
        """测试获取满意度调查带日期范围"""
        start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
        end_date = datetime.now().strftime("%Y-%m-%d")

        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            params={"start_date": start_date, "end_date": end_date},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("满意度调查")
    @allure.title("获取满意度统计")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_satisfaction_statistics(self, unit_http_client, test_merchant):
        """测试获取满意度统计"""
        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            params={"include_stats": True},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
@pytest.mark.security
class TestCrmAPISecurity(BaseAPITest):
    """CRM 系统 API 安全测试"""

    @allure.story("安全测试")
    @allure.title("未认证访问所有 CRM 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/crm/customers", "GET"),
            ("/api/crm/members", "GET"),
            ("/api/crm/service-ticket", "GET"),
            ("/api/crm/service-agent", "GET"),
            ("/api/crm/service-script", "GET"),
            ("/api/crm/service-satisfaction", "GET"),
        ],
    )
    def test_unauthorized_access(self, unit_http_client, endpoint, method):
        """测试未认证访问 CRM 接口"""
        if method == "GET":
            response = unit_http_client.get(endpoint)
        elif method == "POST":
            response = unit_http_client.post(endpoint, json_data={})
        elif method == "PUT":
            response = unit_http_client.put(endpoint, json_data={})

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("用户 Token 访问所有 CRM 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.parametrize(
        "endpoint,method",
        [
            ("/api/crm/customers", "GET"),
            ("/api/crm/members", "GET"),
            ("/api/crm/service-ticket", "GET"),
            ("/api/crm/service-agent", "GET"),
            ("/api/crm/service-script", "GET"),
            ("/api/crm/service-satisfaction", "GET"),
        ],
    )
    def test_user_token_access(self, unit_http_client, test_user, endpoint, method):
        """测试用户 Token 访问所有 CRM 接口"""
        headers = self.get_auth_headers(test_user["token"])

        if method == "GET":
            response = unit_http_client.get(endpoint, headers=headers)

        self.assert_response_error(response, 403)

    @allure.story("安全测试")
    @allure.title("无效 Token 访问 CRM 接口")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_invalid_token_access(self, unit_http_client):
        """测试无效 Token 访问 CRM 接口"""
        headers = self.get_auth_headers("invalid_token_12345")

        response = unit_http_client.get("/api/crm/customers", headers=headers)

        self.assert_response_error(response, 401)

    @allure.story("安全测试")
    @allure.title("越权访问客户资源")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_cross_merchant_access_customers(self, unit_http_client, test_merchant):
        """测试越权访问客户资源"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={"merchant_id": 99999},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            data = response.json().get("data", {})
            items = data.get("items", []) or data.get("list", [])
            assert len(items) == 0, "商家不应访问其他商家的客户资源"

    @allure.story("安全测试")
    @allure.title("越权访问会员资源")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_cross_merchant_access_members(self, unit_http_client, test_merchant):
        """测试越权访问会员资源"""
        response = unit_http_client.get(
            "/api/crm/members",
            params={"merchant_id": 99999},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            data = response.json().get("data", {})
            items = data.get("items", []) or data.get("list", [])
            assert len(items) == 0, "商家不应访问其他商家的会员资源"

    @allure.story("安全测试")
    @allure.title("越权访问工单资源")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_cross_merchant_access_tickets(self, unit_http_client, test_merchant):
        """测试越权访问工单资源"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            params={"merchant_id": 99999},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            data = response.json().get("data", {})
            items = data.get("items", []) or data.get("list", [])
            assert len(items) == 0, "商家不应访问其他商家的工单资源"


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmDataValidation(BaseAPITest):
    """CRM 系统数据验证测试"""

    @allure.story("数据验证")
    @allure.title("客户标签空值验证")
    @allure.severity(allure.severity_level.NORMAL)
    def test_customer_tags_empty_validation(self, unit_http_client, test_merchant):
        """测试客户标签空值验证"""
        customer_id = 1
        tag_data = {"tags": None}

        response = unit_http_client.put(
            f"/api/crm/customers/{customer_id}/tags",
            json_data=tag_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("数据验证")
    @allure.title("工单优先级边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("priority", ["low", "medium", "high", "urgent", ""])
    def test_ticket_priority_validation(self, unit_http_client, test_merchant, priority):
        """测试工单优先级边界值测试"""
        ticket_data = {
            "title": "测试工单",
            "description": "测试",
            "priority": priority
        }

        response = unit_http_client.post(
            "/api/crm/service-ticket",
            json_data=ticket_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if priority == "":
            self.assert_response_error(response, 400)
        else:
            assert response.status_code in [200, 201, 400], f"优先级{priority}应该被处理"

    @allure.story("数据验证")
    @allure.title("工单标题长度边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("title_length", [1, 10, 50, 100, 200])
    def test_ticket_title_length_boundary(self, unit_http_client, test_merchant, title_length):
        """测试工单标题长度边界值测试"""
        ticket_data = {
            "title": "T" * title_length,
            "description": "测试",
            "priority": "medium"
        }

        response = unit_http_client.post(
            "/api/crm/service-ticket",
            json_data=ticket_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if title_length > 100:
            self.assert_response_error(response, 400)
        else:
            assert response.status_code in [200, 201, 400], f"标题长度{title_length}应该被处理"

    @allure.story("数据验证")
    @allure.title("会员等级无效值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("level", ["vip", "gold", "silver", "bronze", "invalid_level"])
    def test_member_level_invalid_value(self, unit_http_client, test_merchant, level):
        """测试会员等级无效值测试"""
        response = unit_http_client.get(
            "/api/crm/members",
            params={"level": level},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("数据验证")
    @allure.title("分页参数边界值测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (-1, 10), (0, 0), (0, 1000)])
    def test_pagination_boundary_values(self, unit_http_client, test_merchant, page, size):
        """测试分页参数边界值测试"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if page < 0 or size <= 0:
            self.assert_response_error(response, 400)
        else:
            self.assert_response_success(response)

    @allure.story("数据验证")
    @allure.title("客服 ID 无效值测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_agent_id_invalid_value(self, unit_http_client, test_merchant):
        """测试客服 ID 无效值测试"""
        ticket_id = 1
        assign_data = {
            "agent_id": "nonexistent_agent",
            "remark": "测试"
        }

        response = unit_http_client.put(
            f"/api/crm/service-ticket/{ticket_id}/assign",
            json_data=assign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_error(response, 400)


@allure.feature("CRM 系统 API")
@pytest.mark.crm
@pytest.mark.unit_api
class TestCrmPaginationAndFilter(BaseAPITest):
    """CRM 系统分页和筛选功能测试"""

    @allure.story("分页筛选")
    @allure.title("客户列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_customer_pagination(self, unit_http_client, test_merchant, page, size):
        """测试客户列表分页"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("会员列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_member_pagination(self, unit_http_client, test_merchant, page, size):
        """测试会员列表分页"""
        response = unit_http_client.get(
            "/api/crm/members",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("工单列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_ticket_pagination(self, unit_http_client, test_merchant, page, size):
        """测试工单列表分页"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("客服列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_agent_pagination(self, unit_http_client, test_merchant, page, size):
        """测试客服列表分页"""
        response = unit_http_client.get(
            "/api/crm/service-agent",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("话术列表分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_script_pagination(self, unit_http_client, test_merchant, page, size):
        """测试话术列表分页"""
        response = unit_http_client.get(
            "/api/crm/service-script",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("满意度调查分页测试")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("page,size", [(0, 10), (1, 20), (2, 5)])
    def test_satisfaction_pagination(self, unit_http_client, test_merchant, page, size):
        """测试满意度调查分页"""
        response = unit_http_client.get(
            "/api/crm/service-satisfaction",
            params={"page": page, "size": size},
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("客户列表多条件筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_customer_multi_filter(self, unit_http_client, test_merchant):
        """测试客户列表多条件筛选"""
        response = unit_http_client.get(
            "/api/crm/customers",
            params={
                "keyword": "测试",
                "level": "vip",
                "status": "active",
                "page": 0,
                "size": 10
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("分页筛选")
    @allure.title("工单列表多条件筛选测试")
    @allure.severity(allure.severity_level.NORMAL)
    def test_ticket_multi_filter(self, unit_http_client, test_merchant):
        """测试工单列表多条件筛选"""
        response = unit_http_client.get(
            "/api/crm/service-ticket",
            params={
                "status": "pending",
                "priority": "high",
                "type": "complaint",
                "page": 0,
                "size": 10
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
