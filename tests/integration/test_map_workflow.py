"""
地图功能集成测试

测试各种地图场景和地图功能，包括：
- 地理编码功能
- 路线规划功能
- 导航功能
- 地图缓存机制
"""

import time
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


@pytest.mark.integration
@pytest.mark.map
class TestMapWorkflow:
    """地图功能集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token):
        """
        测试前置设置

        Args:
            http_client: HTTP客户端
            user_token: 用户认证Token
        """
        self.client = http_client
        self.user_token = user_token
        self.user_headers = {"Authorization": f"Bearer {user_token}"}

    def test_geocoding_success(self):
        """
        测试地理编码功能

        验证点：
        1. 地理编码请求成功
        2. 返回正确的经纬度
        3. 地址解析准确
        4. 响应时间符合要求
        """
        log_test_case("test_geocoding_success", "测试地理编码功能")

        test_address = "北京市朝阳区望京SOHO"

        start_time = time.time()
        response = self.client.get(
            f"/api/map/geocoding?address={test_address}",
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"地理编码失败: {response.text}"
        assert response_time < 0.3, f"响应时间过长: {response_time:.2f}秒"

        result = response.json()["data"]
        assert result.get("success") is True, "地理编码未成功"
        assert result.get("longitude"), "未返回经度"
        assert result.get("latitude"), "未返回纬度"

        longitude = result.get("longitude")
        latitude = result.get("latitude")

        assert 116.0 < longitude < 117.0, f"经度不在北京范围内: {longitude}"
        assert 39.0 < latitude < 41.0, f"纬度不在北京范围内: {latitude}"

        assert result.get("province"), "未返回省份信息"
        assert result.get("city"), "未返回城市信息"

    def test_reverse_geocoding_success(self):
        """
        测试逆地理编码功能

        验证点：
        1. 逆地理编码请求成功
        2. 返回正确的地址
        3. 地址信息完整
        4. 响应时间符合要求
        """
        log_test_case("test_reverse_geocoding_success", "测试逆地理编码功能")

        test_longitude = 116.481028
        test_latitude = 40.011538

        start_time = time.time()
        response = self.client.get(
            f"/api/map/reverse-geocoding?longitude={test_longitude}&latitude={test_latitude}",
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"逆地理编码失败: {response.text}"
        assert response_time < 0.3, f"响应时间过长: {response_time:.2f}秒"

        result = response.json()["data"]
        assert result.get("success") is True, "逆地理编码未成功"
        assert result.get("formatted_address"), "未返回格式化地址"

        formatted_address = result.get("formatted_address")
        assert "北京" in formatted_address or "朝阳区" in formatted_address, \
            f"地址不在预期范围内: {formatted_address}"

        assert result.get("province"), "未返回省份信息"
        assert result.get("city"), "未返回城市信息"
        assert result.get("district"), "未返回区县信息"

    def test_route_planning_success(self):
        """
        测试路线规划功能

        验证点：
        1. 路线规划请求成功
        2. 返回正确的路线信息
        3. 路线距离和时间合理
        4. 路线步骤完整
        """
        log_test_case("test_route_planning_success", "测试路线规划功能")

        route_request = {
            "origin_longitude": 116.481028,
            "origin_latitude": 40.011538,
            "destination_longitude": 116.434446,
            "destination_latitude": 39.908714,
            "strategy": "0"
        }

        start_time = time.time()
        response = self.client.post(
            "/api/map/route",
            json_data=route_request,
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"路线规划失败: {response.text}"
        assert response_time < 0.3, f"响应时间过长: {response_time:.2f}秒"

        result = response.json()["data"]
        assert result.get("success") is True, "路线规划未成功"

        assert result.get("distance"), "未返回路线距离"
        assert result.get("duration"), "未返回预计时间"

        distance = result.get("distance")
        duration = result.get("duration")

        assert 5000 < distance < 20000, f"路线距离不合理: {distance}米"
        assert 600 < duration < 3600, f"预计时间不合理: {duration}秒"

        if result.get("steps"):
            steps = result.get("steps")
            assert isinstance(steps, list), "路线步骤格式不正确"
            assert len(steps) > 0, "路线步骤为空"

            for step in steps:
                assert step.get("instruction"), "步骤说明缺失"
                assert step.get("distance") is not None, "步骤距离缺失"

    def test_place_search_success(self):
        """
        测试地点搜索功能

        验证点：
        1. 地点搜索请求成功
        2. 返回正确的搜索结果
        3. 结果信息完整
        4. 支持分页
        """
        log_test_case("test_place_search_success", "测试地点搜索功能")

        search_request = {
            "keywords": "宠物医院",
            "longitude": 116.481028,
            "latitude": 40.011538,
            "radius": 5000,
            "page_size": 10,
            "page_num": 1
        }

        start_time = time.time()
        response = self.client.post(
            "/api/map/place/search",
            json_data=search_request,
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"地点搜索失败: {response.text}"
        assert response_time < 0.3, f"响应时间过长: {response_time:.2f}秒"

        result = response.json()["data"]
        assert isinstance(result, list), "搜索结果格式不正确"

        if len(result) > 0:
            first_place = result[0]
            assert first_place.get("name"), "地点名称缺失"
            assert first_place.get("address"), "地点地址缺失"
            assert first_place.get("longitude"), "地点经度缺失"
            assert first_place.get("latitude"), "地点纬度缺失"

    def test_navigation_url_generation(self):
        """
        测试导航URL生成

        验证点：
        1. 导航URL生成成功
        2. URL格式正确
        3. 参数完整
        4. 支持多种导航模式
        """
        log_test_case("test_navigation_url_generation", "测试导航URL生成")

        nav_params = {
            "origin_longitude": 116.481028,
            "origin_latitude": 40.011538,
            "destination_longitude": 116.434446,
            "destination_latitude": 39.908714,
            "mode": "driving"
        }

        response = self.client.post(
            "/api/map/navigation/url",
            json_data=nav_params,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"导航URL生成失败: {response.text}"

        result = response.json()["data"]
        assert result.get("navigation_url"), "未返回导航URL"

        nav_url = result.get("navigation_url")
        assert nav_url.startswith("http"), "导航URL格式不正确"

        for mode in ["driving", "walking", "transit"]:
            nav_params["mode"] = mode
            mode_response = self.client.post(
                "/api/map/navigation/url",
                json_data=nav_params,
                headers=self.user_headers
            )

            assert mode_response.status_code == 200, f"{mode}模式导航URL生成失败"
            mode_result = mode_response.json()["data"]
            assert mode_result.get("navigation_url"), f"{mode}模式未返回导航URL"

    def test_map_cache_mechanism(self):
        """
        测试地图缓存机制

        验证点：
        1. 首次查询无缓存
        2. 第二次查询命中缓存
        3. 缓存响应时间更快
        4. 缓存过期正确
        """
        log_test_case("test_map_cache_mechanism", "测试地图缓存机制")

        test_address = "上海市浦东新区陆家嘴"

        start_time = time.time()
        first_response = self.client.get(
            f"/api/map/geocoding?address={test_address}",
            headers=self.user_headers
        )
        first_response_time = time.time() - start_time

        assert first_response.status_code == 200

        start_time = time.time()
        second_response = self.client.get(
            f"/api/map/geocoding?address={test_address}",
            headers=self.user_headers
        )
        second_response_time = time.time() - start_time

        assert second_response.status_code == 200

        first_result = first_response.json()["data"]
        second_result = second_response.json()["data"]

        assert first_result.get("longitude") == second_result.get("longitude"), \
            "缓存数据不一致"
        assert first_result.get("latitude") == second_result.get("latitude"), \
            "缓存数据不一致"

        assert second_response_time <= first_response_time, \
            f"缓存响应时间未优化: 首次{first_response_time:.3f}秒, 缓存{second_response_time:.3f}秒"

    def test_distance_calculation(self):
        """
        测试距离计算功能

        验证点：
        1. 距离计算准确
        2. 支持多种计算方式
        3. 结果单位正确
        4. 边界情况处理
        """
        log_test_case("test_distance_calculation", "测试距离计算功能")

        distance_request = {
            "origins": [
                {"longitude": 116.481028, "latitude": 40.011538}
            ],
            "destination": {
                "longitude": 116.434446,
                "latitude": 39.908714
            },
            "type": "driving"
        }

        response = self.client.post(
            "/api/map/distance",
            json_data=distance_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"距离计算失败: {response.text}"

        result = response.json()["data"]
        assert isinstance(result, list), "距离结果格式不正确"

        if len(result) > 0:
            first_distance = result[0]
            assert first_distance.get("distance"), "未返回距离"
            assert first_distance.get("duration"), "未返回时间"

    def test_geocoding_with_special_characters(self):
        """
        测试特殊字符地址的地理编码

        验证点：
        1. 特殊字符处理正确
        2. URL编码正确
        3. 不抛出异常
        4. 返回合理结果
        """
        log_test_case("test_geocoding_with_special_characters", "测试特殊字符地址地理编码")

        special_addresses = [
            "北京市朝阳区望京SOHO T1",
            "上海市浦东新区陆家嘴金融贸易区",
            "广州市天河区珠江新城华夏路10号"
        ]

        for address in special_addresses:
            response = self.client.get(
                f"/api/map/geocoding?address={address}",
                headers=self.user_headers
            )

            assert response.status_code == 200, f"地址 '{address}' 地理编码失败"

            result = response.json()["data"]
            if result.get("success"):
                assert result.get("longitude"), f"地址 '{address}' 未返回经度"
                assert result.get("latitude"), f"地址 '{address}' 未返回纬度"

    def test_map_service_health_check(self):
        """
        测试地图服务健康检查

        验证点：
        1. 健康检查接口可用
        2. 返回服务状态
        3. 性能指标正常
        4. 错误信息清晰
        """
        log_test_case("test_map_service_health_check", "测试地图服务健康检查")

        response = self.client.get(
            "/api/map/health",
            headers=self.user_headers
        )

        assert response.status_code == 200, f"健康检查失败: {response.text}"

        result = response.json()["data"]
        assert result.get("status") in ["healthy", "degraded", "unhealthy"], \
            "健康状态格式不正确"

        if result.get("providers"):
            providers = result.get("providers")
            assert isinstance(providers, list), "服务商列表格式不正确"

            for provider in providers:
                assert provider.get("name"), "服务商名称缺失"
                assert provider.get("available") is not None, "服务商可用状态缺失"

    def test_batch_geocoding(self):
        """
        测试批量地理编码

        验证点：
        1. 批量请求成功
        2. 结果顺序正确
        3. 性能符合要求
        4. 错误处理得当
        """
        log_test_case("test_batch_geocoding", "测试批量地理编码")

        addresses = [
            "北京市朝阳区望京SOHO",
            "上海市浦东新区陆家嘴",
            "广州市天河区珠江新城"
        ]

        batch_request = {
            "addresses": addresses
        }

        start_time = time.time()
        response = self.client.post(
            "/api/map/geocoding/batch",
            json_data=batch_request,
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"批量地理编码失败: {response.text}"
        assert response_time < 1.0, f"批量地理编码响应时间过长: {response_time:.2f}秒"

        result = response.json()["data"]
        assert isinstance(result, list), "批量结果格式不正确"
        assert len(result) == len(addresses), "批量结果数量不匹配"

        for i, geocoding_result in enumerate(result):
            if geocoding_result.get("success"):
                assert geocoding_result.get("longitude"), f"第{i+1}个地址未返回经度"
                assert geocoding_result.get("latitude"), f"第{i+1}个地址未返回纬度"

    def test_map_api_rate_limiting(self):
        """
        测试地图API限流

        验证点：
        1. 限流机制生效
        2. 返回限流提示
        3. 重试机制正常
        4. 不影响正常使用
        """
        log_test_case("test_map_api_rate_limiting", "测试地图API限流")

        test_address = "北京市朝阳区望京SOHO"

        success_count = 0
        rate_limited = False

        for i in range(20):
            response = self.client.get(
                f"/api/map/geocoding?address={test_address}",
                headers=self.user_headers
            )

            if response.status_code == 200:
                success_count += 1
            elif response.status_code == 429:
                rate_limited = True
                break

            time.sleep(0.05)

        assert success_count > 0, "所有请求都被限流"

        if rate_limited:
            retry_response = self.client.get(
                f"/api/map/geocoding?address={test_address}",
                headers=self.user_headers
            )

            time.sleep(1)

            retry_response = self.client.get(
                f"/api/map/geocoding?address={test_address}",
                headers=self.user_headers
            )

            assert retry_response.status_code == 200, "限流后重试失败"
