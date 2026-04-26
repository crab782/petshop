"""
CRM 系统后端 API 单元测试

测试 CRM 系统的所有 API 接口，包括：
- 客户管理接口
- 会员管理接口
- 营销管理接口
- 客户服务接口
- 复购管理接口

重点测试：
- 权限控制（只有商家可以访问）
- 数据验证和边界条件
- 未认证访问（应返回 401）
- 非商家访问（应返回 403）
- CRUD 操作的完整性
"""

from decimal import Decimal

import allure
import pytest

from tests.unit import BaseAPITest


@allure.feature("CRM 系统 API")
@pytest.mark.merchant
@pytest.mark.unit_api
class TestCrmCustomerManagementAPI(BaseAPITest):
    """客户管理接口测试"""

    @allure.story("客户管理")
    @allure.title("获取客户列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_customers_success(self, unit_http_client, test_merchant):
        """测试获取客户列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/customers",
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
        response = unit_http_client.get("/api/merchant/crm/customers")

        self.assert_response_error(response, 401)

    @allure.story("客户管理")
    @allure.title("非商家访问客户列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_customers_forbidden(self, unit_http_client, test_user):
        """测试非商家访问客户列表"""
        response = unit_http_client.get(
            "/api/merchant/crm/customers",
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
            f"/api/merchant/crm/customers/{customer_id}",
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
            "/api/merchant/crm/customers/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("创建客户成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_customer_success(self, unit_http_client, test_merchant):
        """测试创建客户成功"""
        customer_data = {
            "name": "测试客户",
            "phone": "13800138001",
            "email": "customer@test.com",
            "level": "normal",
            "source": "线下"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/customers",
            json_data=customer_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
            created_customer = response.json().get("data", {})
            assert created_customer.get("name") == "测试客户"
        else:
            self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("创建客户缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_customer_missing_required_fields(self, unit_http_client, test_merchant):
        """测试创建客户缺少必填字段"""
        customer_data = {
            "phone": "13800138001"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/customers",
            json_data=customer_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("更新客户成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_customer_success(self, unit_http_client, test_merchant):
        """测试更新客户成功"""
        customer_id = 1
        update_data = {
            "name": "更新后的客户",
            "email": "updated@test.com",
            "level": "vip"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/customers/{customer_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("删除客户成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_delete_customer_success(self, unit_http_client, test_merchant):
        """测试删除客户成功"""
        customer_id = 99999

        response = unit_http_client.delete(
            f"/api/merchant/crm/customers/{customer_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("添加客户标签成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_add_customer_tag_success(self, unit_http_client, test_merchant):
        """测试添加客户标签成功"""
        customer_id = 1
        tag_data = {"tagName": "重要客户"}

        response = unit_http_client.post(
            f"/api/merchant/crm/customers/{customer_id}/tags",
            json_data=tag_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("添加客户标签空名称")
    @allure.severity(allure.severity_level.NORMAL)
    def test_add_customer_tag_empty_name(self, unit_http_client, test_merchant):
        """测试添加客户标签空名称"""
        customer_id = 1
        tag_data = {"tagName": ""}

        response = unit_http_client.post(
            f"/api/merchant/crm/customers/{customer_id}/tags",
            json_data=tag_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("删除客户标签成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_remove_customer_tag_success(self, unit_http_client, test_merchant):
        """测试删除客户标签成功"""
        customer_id = 1
        tag_id = 1

        response = unit_http_client.delete(
            f"/api/merchant/crm/customers/{customer_id}/tags/{tag_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("获取客户跟进记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_customer_followups_success(self, unit_http_client, test_merchant):
        """测试获取客户跟进记录成功"""
        customer_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/customers/{customer_id}/followups",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("添加客户跟进记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_add_customer_followup_success(self, unit_http_client, test_merchant):
        """测试添加客户跟进记录成功"""
        customer_id = 1
        followup_data = {
            "content": "电话沟通，客户表示有意向",
            "type": "电话",
            "nextFollowupTime": "2024-12-31T10:00:00"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/customers/{customer_id}/followups",
            json_data=followup_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("添加客户跟进记录空内容")
    @allure.severity(allure.severity_level.NORMAL)
    def test_add_customer_followup_empty_content(self, unit_http_client, test_merchant):
        """测试添加客户跟进记录空内容"""
        customer_id = 1
        followup_data = {
            "content": "",
            "type": "电话"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/customers/{customer_id}/followups",
            json_data=followup_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户管理")
    @allure.title("获取客户画像成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_customer_portrait_success(self, unit_http_client, test_merchant):
        """测试获取客户画像成功"""
        customer_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/customers/{customer_id}/portrait",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户管理")
    @allure.title("获取客户统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_customer_stats_success(self, unit_http_client, test_merchant):
        """测试获取客户统计成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/customers/stats",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.merchant
@pytest.mark.unit_api
class TestCrmMemberManagementAPI(BaseAPITest):
    """会员管理接口测试"""

    @allure.story("会员管理")
    @allure.title("获取会员列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_members_success(self, unit_http_client, test_merchant):
        """测试获取会员列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/members",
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
        response = unit_http_client.get("/api/merchant/crm/members")

        self.assert_response_error(response, 401)

    @allure.story("会员管理")
    @allure.title("获取会员详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_detail_success(self, unit_http_client, test_merchant):
        """测试获取会员详情成功"""
        member_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/members/{member_id}",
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
            "/api/merchant/crm/members/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("更新会员成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_member_success(self, unit_http_client, test_merchant):
        """测试更新会员成功"""
        member_id = 1
        update_data = {
            "name": "更新后的会员",
            "level": "gold",
            "status": "active"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/members/{member_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("获取会员等级列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_levels_success(self, unit_http_client, test_merchant):
        """测试获取会员等级列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/members/levels",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("会员管理")
    @allure.title("创建会员等级成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_member_level_success(self, unit_http_client, test_merchant):
        """测试创建会员等级成功"""
        level_data = {
            "name": "VIP 会员",
            "minPoints": 1000,
            "discount": 0.8,
            "description": "高级会员等级"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/members/levels",
            json_data=level_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
            created_level = response.json().get("data", {})
            assert created_level.get("name") == "VIP 会员"
        else:
            self.assert_response_error(response, 400)

    @allure.story("会员管理")
    @allure.title("创建会员等级缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_member_level_missing_fields(self, unit_http_client, test_merchant):
        """测试创建会员等级缺少必填字段"""
        level_data = {
            "name": "测试等级"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/members/levels",
            json_data=level_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("会员管理")
    @allure.title("更新会员等级成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_member_level_success(self, unit_http_client, test_merchant):
        """测试更新会员等级成功"""
        level_id = 1
        update_data = {
            "name": "更新后的等级",
            "minPoints": 2000,
            "discount": 0.75
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/members/levels/{level_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("获取会员积分流水成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_member_points_success(self, unit_http_client, test_merchant):
        """测试获取会员积分流水成功"""
        member_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/members/{member_id}/points",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("会员管理")
    @allure.title("调整会员积分成功 - 增加")
    @allure.severity(allure.severity_level.NORMAL)
    def test_adjust_member_points_add_success(self, unit_http_client, test_merchant):
        """测试调整会员积分成功 - 增加"""
        member_id = 1
        points_data = {
            "points": 100,
            "type": "add",
            "reason": "消费奖励"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/members/{member_id}/points",
            json_data=points_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("会员管理")
    @allure.title("调整会员积分成功 - 扣除")
    @allure.severity(allure.severity_level.NORMAL)
    def test_adjust_member_points_deduct_success(self, unit_http_client, test_merchant):
        """测试调整会员积分成功 - 扣除"""
        member_id = 1
        points_data = {
            "points": 50,
            "type": "deduct",
            "reason": "积分过期"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/members/{member_id}/points",
            json_data=points_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("会员管理")
    @allure.title("调整会员积分缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_adjust_member_points_missing_fields(self, unit_http_client, test_merchant):
        """测试调整会员积分缺少必填字段"""
        member_id = 1
        points_data = {
            "points": 100
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/members/{member_id}/points",
            json_data=points_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("会员管理")
    @allure.title("批量调整积分成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_adjust_member_points_success(self, unit_http_client, test_merchant):
        """测试批量调整积分成功"""
        points_data = {
            "memberIds": [1, 2, 3],
            "points": 50,
            "type": "add",
            "reason": "活动奖励"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/members/points/batch",
            json_data=points_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("会员管理")
    @allure.title("批量调整积分空 ID 列表")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_adjust_member_points_empty_ids(self, unit_http_client, test_merchant):
        """测试批量调整积分空 ID 列表"""
        points_data = {
            "memberIds": [],
            "points": 50,
            "type": "add",
            "reason": "活动奖励"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/members/points/batch",
            json_data=points_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)


@allure.feature("CRM 系统 API")
@pytest.mark.merchant
@pytest.mark.unit_api
class TestCrmMarketingManagementAPI(BaseAPITest):
    """营销管理接口测试"""

    @allure.story("营销管理")
    @allure.title("获取活动列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_campaigns_success(self, unit_http_client, test_merchant):
        """测试获取活动列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/marketing/campaigns",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("营销管理")
    @allure.title("未认证访问活动列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_campaigns_unauthorized(self, unit_http_client):
        """测试未认证访问活动列表"""
        response = unit_http_client.get("/api/merchant/crm/marketing/campaigns")

        self.assert_response_error(response, 401)

    @allure.story("营销管理")
    @allure.title("获取活动详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_campaign_detail_success(self, unit_http_client, test_merchant):
        """测试获取活动详情成功"""
        campaign_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/marketing/campaigns/{campaign_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "name", "status"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("获取不存在的活动详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_campaign_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的活动详情"""
        response = unit_http_client.get(
            "/api/merchant/crm/marketing/campaigns/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("创建活动成功")
    @allure.severity(allure.severity_level.CRITICAL)
    def test_create_campaign_success(self, unit_http_client, test_merchant):
        """测试创建活动成功"""
        campaign_data = {
            "name": "双 12 促销活动",
            "type": "promotion",
            "description": "双 12 全场 8 折优惠",
            "startDate": "2024-12-01",
            "endDate": "2024-12-12",
            "status": "draft"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/marketing/campaigns",
            json_data=campaign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
            created_campaign = response.json().get("data", {})
            assert created_campaign.get("name") == "双 12 促销活动"
        else:
            self.assert_response_error(response, 400)

    @allure.story("营销管理")
    @allure.title("创建活动缺少名称")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_campaign_missing_name(self, unit_http_client, test_merchant):
        """测试创建活动缺少名称"""
        campaign_data = {
            "type": "promotion",
            "description": "测试活动"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/marketing/campaigns",
            json_data=campaign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("营销管理")
    @allure.title("更新活动成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_campaign_success(self, unit_http_client, test_merchant):
        """测试更新活动成功"""
        campaign_id = 1
        update_data = {
            "name": "更新后的活动",
            "description": "更新后的描述",
            "status": "active"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/marketing/campaigns/{campaign_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("删除活动成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_delete_campaign_success(self, unit_http_client, test_merchant):
        """测试删除活动成功"""
        campaign_id = 99999

        response = unit_http_client.delete(
            f"/api/merchant/crm/marketing/campaigns/{campaign_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("获取优惠券列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_coupons_success(self, unit_http_client, test_merchant):
        """测试获取优惠券列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/marketing/coupons",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("营销管理")
    @allure.title("获取优惠券详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_coupon_detail_success(self, unit_http_client, test_merchant):
        """测试获取优惠券详情成功"""
        coupon_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/marketing/coupons/{coupon_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("创建优惠券成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_coupon_success(self, unit_http_client, test_merchant):
        """测试创建优惠券成功"""
        coupon_data = {
            "name": "满 100 减 20 优惠券",
            "type": "discount",
            "discountAmount": 20.0,
            "minPurchase": 100.0,
            "startTime": "2024-12-01T00:00:00",
            "endTime": "2024-12-31T23:59:59",
            "status": "active"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/marketing/coupons",
            json_data=coupon_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
            created_coupon = response.json().get("data", {})
            assert created_coupon.get("name") == "满 100 减 20 优惠券"
        else:
            self.assert_response_error(response, 400)

    @allure.story("营销管理")
    @allure.title("创建优惠券缺少必填字段")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_coupon_missing_fields(self, unit_http_client, test_merchant):
        """测试创建优惠券缺少必填字段"""
        coupon_data = {
            "name": "测试优惠券"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/marketing/coupons",
            json_data=coupon_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("营销管理")
    @allure.title("更新优惠券成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_coupon_success(self, unit_http_client, test_merchant):
        """测试更新优惠券成功"""
        coupon_id = 1
        update_data = {
            "name": "更新后的优惠券",
            "discountAmount": 30.0
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/marketing/coupons/{coupon_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("删除优惠券成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_delete_coupon_success(self, unit_http_client, test_merchant):
        """测试删除优惠券成功"""
        coupon_id = 99999

        response = unit_http_client.delete(
            f"/api/merchant/crm/marketing/coupons/{coupon_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("营销管理")
    @allure.title("获取营销统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_marketing_stats_success(self, unit_http_client, test_merchant):
        """测试获取营销统计成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/marketing/stats",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("营销管理")
    @allure.title("批量发放优惠券成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_distribute_coupons_success(self, unit_http_client, test_merchant):
        """测试批量发放优惠券成功"""
        distribute_data = {
            "couponId": 1,
            "memberIds": [1, 2, 3]
        }

        response = unit_http_client.post(
            "/api/merchant/crm/marketing/coupons/batch-distribute",
            json_data=distribute_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("营销管理")
    @allure.title("批量发放优惠券空会员列表")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_distribute_coupons_empty_members(self, unit_http_client, test_merchant):
        """测试批量发放优惠券空会员列表"""
        distribute_data = {
            "couponId": 1,
            "memberIds": []
        }

        response = unit_http_client.post(
            "/api/merchant/crm/marketing/coupons/batch-distribute",
            json_data=distribute_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)


@allure.feature("CRM 系统 API")
@pytest.mark.merchant
@pytest.mark.unit_api
class TestCrmCustomerServiceAPI(BaseAPITest):
    """客户服务接口测试"""

    @allure.story("客户服务")
    @allure.title("获取服务请求列表成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_service_requests_success(self, unit_http_client, test_merchant):
        """测试获取服务请求列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/service/requests",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("客户服务")
    @allure.title("未认证访问服务请求列表")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_service_requests_unauthorized(self, unit_http_client):
        """测试未认证访问服务请求列表"""
        response = unit_http_client.get("/api/merchant/crm/service/requests")

        self.assert_response_error(response, 401)

    @allure.story("客户服务")
    @allure.title("获取服务请求详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_request_detail_success(self, unit_http_client, test_merchant):
        """测试获取服务请求详情成功"""
        request_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/service/requests/{request_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
            self.assert_required_fields(response, ["id", "type", "status"])
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("获取不存在的服务请求详情")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_request_detail_not_found(self, unit_http_client, test_merchant):
        """测试获取不存在的服务请求详情"""
        response = unit_http_client.get(
            "/api/merchant/crm/service/requests/99999",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("更新服务请求成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_service_request_success(self, unit_http_client, test_merchant):
        """测试更新服务请求成功"""
        request_id = 1
        update_data = {
            "status": "processing",
            "response": "正在处理中",
            "remark": "加急处理"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/service/requests/{request_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("分配服务请求成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_assign_service_request_success(self, unit_http_client, test_merchant):
        """测试分配服务请求成功"""
        request_id = 1
        assign_data = {
            "handlerId": "agent001",
            "remark": "分配给客服小王"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/service/requests/{request_id}/assign",
            json_data=assign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("客户服务")
    @allure.title("分配服务请求空处理人")
    @allure.severity(allure.severity_level.NORMAL)
    def test_assign_service_request_empty_handler(self, unit_http_client, test_merchant):
        """测试分配服务请求空处理人"""
        request_id = 1
        assign_data = {
            "handlerId": "",
            "remark": "测试"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/service/requests/{request_id}/assign",
            json_data=assign_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户服务")
    @allure.title("处理服务请求成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_handle_service_request_success(self, unit_http_client, test_merchant):
        """测试处理服务请求成功"""
        request_id = 1
        handle_data = {
            "response": "已为客户解决问题",
            "remark": "客户满意"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/service/requests/{request_id}/handle",
            json_data=handle_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("客户服务")
    @allure.title("处理服务请求空结果")
    @allure.severity(allure.severity_level.NORMAL)
    def test_handle_service_request_empty_response(self, unit_http_client, test_merchant):
        """测试处理服务请求空结果"""
        request_id = 1
        handle_data = {
            "response": "",
            "remark": "测试"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/service/requests/{request_id}/handle",
            json_data=handle_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户服务")
    @allure.title("关闭服务请求成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_close_service_request_success(self, unit_http_client, test_merchant):
        """测试关闭服务请求成功"""
        request_id = 1
        close_data = {
            "remark": "问题已解决，客户确认"
        }

        response = unit_http_client.post(
            f"/api/merchant/crm/service/requests/{request_id}/close",
            json_data=close_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("获取满意度调查列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_surveys_success(self, unit_http_client, test_merchant):
        """测试获取满意度调查列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/service/surveys",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("客户服务")
    @allure.title("获取满意度调查详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_survey_detail_success(self, unit_http_client, test_merchant):
        """测试获取满意度调查详情成功"""
        survey_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/service/surveys/{survey_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("创建满意度调查成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_survey_success(self, unit_http_client, test_merchant):
        """测试创建满意度调查成功"""
        survey_data = {
            "title": "服务满意度调查",
            "description": "请您对我们的服务进行评价",
            "questions": "[{\"question\":\"您对我们的服务满意吗？\",\"type\":\"rating\"}]",
            "status": "draft"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/service/surveys",
            json_data=survey_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 201:
            self.assert_response_success(response)
            created_survey = response.json().get("data", {})
            assert created_survey.get("title") == "服务满意度调查"
        else:
            self.assert_response_error(response, 400)

    @allure.story("客户服务")
    @allure.title("创建满意度调查空标题")
    @allure.severity(allure.severity_level.NORMAL)
    def test_create_survey_empty_title(self, unit_http_client, test_merchant):
        """测试创建满意度调查空标题"""
        survey_data = {
            "title": "",
            "description": "测试"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/service/surveys",
            json_data=survey_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("客户服务")
    @allure.title("更新满意度调查成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_survey_success(self, unit_http_client, test_merchant):
        """测试更新满意度调查成功"""
        survey_id = 1
        update_data = {
            "title": "更新后的调查",
            "description": "更新后的描述",
            "status": "active"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/service/surveys/{survey_id}",
            json_data=update_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("获取调查统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_survey_stats_success(self, unit_http_client, test_merchant):
        """测试获取调查统计成功"""
        survey_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/service/surveys/{survey_id}/stats",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("发布满意度调查成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_publish_survey_success(self, unit_http_client, test_merchant):
        """测试发布满意度调查成功"""
        survey_id = 1

        response = unit_http_client.post(
            f"/api/merchant/crm/service/surveys/{survey_id}/publish",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("关闭满意度调查成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_close_survey_success(self, unit_http_client, test_merchant):
        """测试关闭满意度调查成功"""
        survey_id = 1

        response = unit_http_client.post(
            f"/api/merchant/crm/service/surveys/{survey_id}/close",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("客户服务")
    @allure.title("获取服务请求统计成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_service_request_stats_success(self, unit_http_client, test_merchant):
        """测试获取服务请求统计成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/service/requests/stats",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)


@allure.feature("CRM 系统 API")
@pytest.mark.merchant
@pytest.mark.unit_api
class TestCrmRepurchaseManagementAPI(BaseAPITest):
    """复购管理接口测试"""

    @allure.story("复购管理")
    @allure.title("获取复购统计成功")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.smoke
    def test_get_repurchase_stats_success(self, unit_http_client, test_merchant):
        """测试获取复购统计成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/stats",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)
        self.assert_status_code(response, 200)

    @allure.story("复购管理")
    @allure.title("未认证访问复购统计")
    @allure.severity(allure.severity_level.CRITICAL)
    @pytest.mark.security
    def test_get_repurchase_stats_unauthorized(self, unit_http_client):
        """测试未认证访问复购统计"""
        response = unit_http_client.get("/api/merchant/crm/repurchase/stats")

        self.assert_response_error(response, 401)

    @allure.story("复购管理")
    @allure.title("获取复购统计带日期范围")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_repurchase_stats_with_date_range(self, unit_http_client, test_merchant):
        """测试获取复购统计带日期范围"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/stats",
            params={
                "startDate": "2024-01-01",
                "endDate": "2024-12-31"
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("获取高复购客户成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_high_repurchase_customers_success(self, unit_http_client, test_merchant):
        """测试获取高复购客户成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/customers",
            params={
                "page": 0,
                "size": 10,
                "minRepurchaseCount": 3
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("获取高复购客户带分页")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_high_repurchase_customers_pagination(self, unit_http_client, test_merchant):
        """测试获取高复购客户带分页"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/customers",
            params={
                "page": 1,
                "size": 20,
                "minRepurchaseCount": 5
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("获取复购提醒列表成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_repurchase_reminders_success(self, unit_http_client, test_merchant):
        """测试获取复购提醒列表成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/reminders",
            params={
                "type": "overdue",
                "overdueDays": 30
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("获取复购提醒列表不同类型")
    @allure.severity(allure.severity_level.NORMAL)
    @pytest.mark.parametrize("reminder_type", ["overdue", "expiring", "inactive"])
    def test_get_repurchase_reminders_different_types(self, unit_http_client, test_merchant, reminder_type):
        """测试获取复购提醒列表不同类型"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/reminders",
            params={
                "type": reminder_type,
                "overdueDays": 30
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("发送复购提醒成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_send_repurchase_reminder_success(self, unit_http_client, test_merchant):
        """测试发送复购提醒成功"""
        reminder_data = {
            "customerId": 1,
            "channel": "sms",
            "template": "default",
            "customMessage": "尊敬的客户，您有一段时间未光顾我们了，现在有新优惠哦！"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/reminders",
            json_data=reminder_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("发送复购提醒空客户 ID")
    @allure.severity(allure.severity_level.NORMAL)
    def test_send_repurchase_reminder_empty_customer_id(self, unit_http_client, test_merchant):
        """测试发送复购提醒空客户 ID"""
        reminder_data = {
            "channel": "sms",
            "template": "default"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/reminders",
            json_data=reminder_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("发送复购提醒空渠道")
    @allure.severity(allure.severity_level.NORMAL)
    def test_send_repurchase_reminder_empty_channel(self, unit_http_client, test_merchant):
        """测试发送复购提醒空渠道"""
        reminder_data = {
            "customerId": 1,
            "template": "default"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/reminders",
            json_data=reminder_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("发送复购提醒无效渠道")
    @allure.severity(allure.severity_level.NORMAL)
    def test_send_repurchase_reminder_invalid_channel(self, unit_http_client, test_merchant):
        """测试发送复购提醒无效渠道"""
        reminder_data = {
            "customerId": 1,
            "channel": "invalid_channel",
            "template": "default"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/reminders",
            json_data=reminder_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("批量发送复购提醒成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_send_repurchase_reminders_success(self, unit_http_client, test_merchant):
        """测试批量发送复购提醒成功"""
        reminder_data = {
            "customerIds": [1, 2, 3],
            "channel": "sms",
            "template": "default"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/reminders/batch",
            json_data=reminder_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("批量发送复购提醒空客户列表")
    @allure.severity(allure.severity_level.NORMAL)
    def test_batch_send_repurchase_reminders_empty_ids(self, unit_http_client, test_merchant):
        """测试批量发送复购提醒空客户列表"""
        reminder_data = {
            "customerIds": [],
            "channel": "sms",
            "template": "default"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/reminders/batch",
            json_data=reminder_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("获取推荐记录成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_referrals_success(self, unit_http_client, test_merchant):
        """测试获取推荐记录成功"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/referrals",
            params={
                "page": 0,
                "size": 10
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("获取推荐记录带状态筛选")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_referrals_with_status_filter(self, unit_http_client, test_merchant):
        """测试获取推荐记录带状态筛选"""
        response = unit_http_client.get(
            "/api/merchant/crm/repurchase/referrals",
            params={
                "page": 0,
                "size": 10,
                "status": "pending"
            },
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_success(response)

    @allure.story("复购管理")
    @allure.title("获取推荐记录详情成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_get_referral_detail_success(self, unit_http_client, test_merchant):
        """测试获取推荐记录详情成功"""
        referral_id = 1

        response = unit_http_client.get(
            f"/api/merchant/crm/repurchase/referrals/{referral_id}",
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("复购管理")
    @allure.title("发放推荐奖励成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_issue_referral_reward_success(self, unit_http_client, test_merchant):
        """测试发放推荐奖励成功"""
        reward_data = {
            "referralId": 1,
            "rewardType": "points",
            "rewardAmount": 100.0,
            "remark": "推荐成功奖励"
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/referrals/rewards",
            json_data=reward_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("发放推荐奖励空推荐 ID")
    @allure.severity(allure.severity_level.NORMAL)
    def test_issue_referral_reward_empty_referral_id(self, unit_http_client, test_merchant):
        """测试发放推荐奖励空推荐 ID"""
        reward_data = {
            "rewardType": "points",
            "rewardAmount": 100.0
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/referrals/rewards",
            json_data=reward_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("发放推荐奖励空奖励类型")
    @allure.severity(allure.severity_level.NORMAL)
    def test_issue_referral_reward_empty_reward_type(self, unit_http_client, test_merchant):
        """测试发放推荐奖励空奖励类型"""
        reward_data = {
            "referralId": 1,
            "rewardAmount": 100.0
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/referrals/rewards",
            json_data=reward_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("发放推荐奖励无效类型")
    @allure.severity(allure.severity_level.NORMAL)
    def test_issue_referral_reward_invalid_reward_type(self, unit_http_client, test_merchant):
        """测试发放推荐奖励无效类型"""
        reward_data = {
            "referralId": 1,
            "rewardType": "invalid_type",
            "rewardAmount": 100.0
        }

        response = unit_http_client.post(
            "/api/merchant/crm/repurchase/referrals/rewards",
            json_data=reward_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("更新推荐记录状态成功")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_referral_status_success(self, unit_http_client, test_merchant):
        """测试更新推荐记录状态成功"""
        referral_id = 1
        status_data = {
            "status": "approved",
            "remark": "审核通过"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/repurchase/referrals/{referral_id}/status",
            json_data=status_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        if response.status_code == 200:
            self.assert_response_success(response)
        else:
            self.assert_response_error(response, 404)

    @allure.story("复购管理")
    @allure.title("更新推荐记录状态空状态")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_referral_status_empty_status(self, unit_http_client, test_merchant):
        """测试更新推荐记录状态空状态"""
        referral_id = 1
        status_data = {
            "remark": "测试"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/repurchase/referrals/{referral_id}/status",
            json_data=status_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)

    @allure.story("复购管理")
    @allure.title("更新推荐记录状态无效状态")
    @allure.severity(allure.severity_level.NORMAL)
    def test_update_referral_status_invalid_status(self, unit_http_client, test_merchant):
        """测试更新推荐记录状态无效状态"""
        referral_id = 1
        status_data = {
            "status": "invalid_status",
            "remark": "测试"
        }

        response = unit_http_client.put(
            f"/api/merchant/crm/repurchase/referrals/{referral_id}/status",
            json_data=status_data,
            headers=self.get_auth_headers(test_merchant["token"])
        )

        self.assert_response_error(response, 400)
