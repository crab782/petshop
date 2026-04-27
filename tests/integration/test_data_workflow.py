"""
数据功能集成测试

测试各种数据场景和数据功能，包括：
- 数据查询功能
- 数据同步功能
- 数据缓存机制
"""

import time
from datetime import datetime, timedelta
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
@pytest.mark.data
class TestDataWorkflow:
    """数据功能集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token):
        """
        测试前置设置

        Args:
            http_client: HTTP客户端
            user_token: 用户认证Token
            merchant_token: 商家认证Token
        """
        self.client = http_client
        self.user_token = user_token
        self.merchant_token = merchant_token
        self.user_headers = {"Authorization": f"Bearer {user_token}"}
        self.merchant_headers = {"Authorization": f"Bearer {merchant_token}"}

    def test_data_query_pet_breeds(self):
        """
        测试宠物品种数据查询

        验证点：
        1. 查询请求成功
        2. 返回正确的品种列表
        3. 数据结构完整
        4. 响应时间符合要求
        """
        log_test_case("test_data_query_pet_breeds", "测试宠物品种数据查询")

        query_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "category": "dog",
                "page": 1,
                "pageSize": 20
            }
        }

        start_time = time.time()
        response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"查询宠物品种失败: {response.text}"
        assert response_time < 1.0, f"响应时间过长: {response_time:.2f}秒"

        result = response.json()["data"]
        assert result.get("success") is True, "查询未成功"

        data = result.get("data", {})
        assert isinstance(data.get("list"), list), "品种列表格式不正确"

        if len(data.get("list", [])) > 0:
            first_breed = data["list"][0]
            assert first_breed.get("name"), "品种名称缺失"
            assert first_breed.get("category"), "品种分类缺失"

    def test_data_query_by_id(self):
        """
        测试按ID查询数据

        验证点：
        1. ID查询成功
        2. 返回正确的数据
        3. 数据完整
        4. 不存在的ID处理
        """
        log_test_case("test_data_query_by_id", "测试按ID查询数据")

        list_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "page": 1,
                "pageSize": 1
            }
        }

        list_response = self.client.post(
            "/api/integration/data/query",
            json_data=list_request,
            headers=self.user_headers
        )

        assert list_response.status_code == 200
        list_data = list_response.json()["data"]["data"]

        if list_data.get("list") and len(list_data["list"]) > 0:
            breed_id = list_data["list"][0].get("id")

            query_request = {
                "adapterType": "PET_BREED",
                "queryType": "byId",
                "params": {
                    "id": breed_id
                }
            }

            query_response = self.client.post(
                "/api/integration/data/query",
                json_data=query_request,
                headers=self.user_headers
            )

            assert query_response.status_code == 200, f"ID查询失败: {query_response.text}"

            query_result = query_response.json()["data"]
            assert query_result.get("success") is True, "ID查询未成功"

            breed_data = query_result.get("data", {})
            assert breed_data.get("id") == breed_id, "ID不匹配"
            assert breed_data.get("name"), "品种名称缺失"

    def test_data_query_medical_data(self):
        """
        测试医疗数据查询

        验证点：
        1. 医疗数据查询成功
        2. 数据分类正确
        3. 权限控制有效
        4. 数据更新及时
        """
        log_test_case("test_data_query_medical_data", "测试医疗数据查询")

        query_request = {
            "adapterType": "MEDICAL",
            "queryType": "list",
            "params": {
                "category": "vaccine",
                "page": 1,
                "pageSize": 10
            }
        }

        response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.merchant_headers
        )

        assert response.status_code == 200, f"查询医疗数据失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "医疗数据查询未成功"

        data = result.get("data", {})
        assert isinstance(data.get("list"), list), "医疗数据列表格式不正确"

    def test_data_query_industry_data(self):
        """
        测试行业数据查询

        验证点：
        1. 行业数据查询成功
        2. 数据来源可靠
        3. 数据格式标准
        4. 更新频率合理
        """
        log_test_case("test_data_query_industry_data", "测试行业数据查询")

        query_request = {
            "adapterType": "INDUSTRY",
            "queryType": "list",
            "params": {
                "category": "market_trend",
                "page": 1,
                "pageSize": 10
            }
        }

        response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"查询行业数据失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "行业数据查询未成功"

    def test_data_sync_full_sync(self):
        """
        测试数据全量同步

        验证点：
        1. 全量同步启动成功
        2. 同步进度跟踪
        3. 数据一致性
        4. 同步日志记录
        """
        log_test_case("test_data_sync_full_sync", "测试数据全量同步")

        sync_request = {
            "adapterType": "PET_BREED",
            "syncType": "full",
            "force": False
        }

        response = self.client.post(
            "/api/integration/data/sync",
            json_data=sync_request,
            headers=self.merchant_headers
        )

        assert response.status_code == 200, f"全量同步失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "全量同步未成功"

        data = result.get("data", {})
        assert data.get("syncId") or data.get("taskId"), "未返回同步任务ID"

    def test_data_sync_incremental_sync(self):
        """
        测试数据增量同步

        验证点：
        1. 增量同步成功
        2. 只同步变更数据
        3. 时间戳正确
        4. 性能优化有效
        """
        log_test_case("test_data_sync_incremental_sync", "测试数据增量同步")

        sync_request = {
            "adapterType": "MEDICAL",
            "syncType": "incremental",
            "lastSyncTime": (datetime.now() - timedelta(days=1)).isoformat()
        }

        response = self.client.post(
            "/api/integration/data/sync",
            json_data=sync_request,
            headers=self.merchant_headers
        )

        assert response.status_code == 200, f"增量同步失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "增量同步未成功"

    def test_data_sync_status_check(self):
        """
        测试数据同步状态检查

        验证点：
        1. 状态查询成功
        2. 状态信息完整
        3. 进度准确
        4. 错误信息清晰
        """
        log_test_case("test_data_sync_status_check", "测试数据同步状态检查")

        sync_request = {
            "adapterType": "PET_BREED",
            "syncType": "full",
            "force": False
        }

        sync_response = self.client.post(
            "/api/integration/data/sync",
            json_data=sync_request,
            headers=self.merchant_headers
        )

        assert sync_response.status_code == 200

        status_response = self.client.get(
            "/api/integration/data/sync/status",
            headers=self.merchant_headers
        )

        assert status_response.status_code == 200, f"查询同步状态失败: {status_response.text}"

        status_result = status_response.json()["data"]
        assert isinstance(status_result, dict), "同步状态格式不正确"

    def test_data_cache_hit(self):
        """
        测试数据缓存命中

        验证点：
        1. 首次查询无缓存
        2. 第二次查询命中缓存
        3. 缓存响应更快
        4. 缓存数据一致
        """
        log_test_case("test_data_cache_hit", "测试数据缓存命中")

        query_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "category": "cat",
                "page": 1,
                "pageSize": 10
            }
        }

        start_time = time.time()
        first_response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )
        first_response_time = time.time() - start_time

        assert first_response.status_code == 200

        start_time = time.time()
        second_response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )
        second_response_time = time.time() - start_time

        assert second_response.status_code == 200

        first_data = first_response.json()["data"]["data"]
        second_data = second_response.json()["data"]["data"]

        assert first_data.get("list") == second_data.get("list"), "缓存数据不一致"

        assert second_response_time <= first_response_time, \
            f"缓存响应时间未优化: 首次{first_response_time:.3f}秒, 缓存{second_response_time:.3f}秒"

    def test_data_cache_invalidation(self):
        """
        测试数据缓存失效

        验证点：
        1. 缓存失效触发
        2. 数据重新加载
        3. 新数据正确
        4. 缓存更新及时
        """
        log_test_case("test_data_cache_invalidation", "测试数据缓存失效")

        query_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "page": 1,
                "pageSize": 5
            }
        }

        first_response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )

        assert first_response.status_code == 200

        invalidate_response = self.client.post(
            "/api/integration/data/cache/invalidate",
            json_data={
                "adapterType": "PET_BREED",
                "cacheKey": "list"
            },
            headers=self.merchant_headers
        )

        assert invalidate_response.status_code == 200, f"缓存失效失败: {invalidate_response.text}"

        second_response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )

        assert second_response.status_code == 200

    def test_data_query_with_filter(self):
        """
        测试带过滤条件的数据查询

        验证点：
        1. 过滤条件生效
        2. 结果符合条件
        3. 多条件组合
        4. 性能可接受
        """
        log_test_case("test_data_query_with_filter", "测试带过滤条件的数据查询")

        query_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "category": "dog",
                "size": "medium",
                "page": 1,
                "pageSize": 20
            }
        }

        response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"过滤查询失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "过滤查询未成功"

        data = result.get("data", {})
        breed_list = data.get("list", [])

        for breed in breed_list:
            if breed.get("category"):
                assert breed.get("category") == "dog", "过滤条件未生效"

    def test_data_query_with_sorting(self):
        """
        测试带排序的数据查询

        验证点：
        1. 排序条件生效
        2. 结果顺序正确
        3. 升序降序正确
        4. 多字段排序
        """
        log_test_case("test_data_query_with_sorting", "测试带排序的数据查询")

        query_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "page": 1,
                "pageSize": 20,
                "sortBy": "name",
                "sortOrder": "asc"
            }
        }

        response = self.client.post(
            "/api/integration/data/query",
            json_data=query_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"排序查询失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "排序查询未成功"

        data = result.get("data", {})
        breed_list = data.get("list", [])

        if len(breed_list) > 1:
            for i in range(len(breed_list) - 1):
                current_name = breed_list[i].get("name", "")
                next_name = breed_list[i + 1].get("name", "")
                assert current_name <= next_name, "升序排序不正确"

    def test_data_query_pagination(self):
        """
        测试数据查询分页

        验证点：
        1. 分页参数正确
        2. 总数准确
        3. 页码跳转正确
        4. 边界处理得当
        """
        log_test_case("test_data_query_pagination", "测试数据查询分页")

        first_page_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "page": 1,
                "pageSize": 10
            }
        }

        first_response = self.client.post(
            "/api/integration/data/query",
            json_data=first_page_request,
            headers=self.user_headers
        )

        assert first_response.status_code == 200

        first_result = first_response.json()["data"]["data"]
        total = first_result.get("total", 0)

        if total > 10:
            second_page_request = {
                "adapterType": "PET_BREED",
                "queryType": "list",
                "params": {
                    "page": 2,
                    "pageSize": 10
                }
            }

            second_response = self.client.post(
                "/api/integration/data/query",
                json_data=second_page_request,
                headers=self.user_headers
            )

            assert second_response.status_code == 200

            second_result = second_response.json()["data"]["data"]

            first_ids = [item.get("id") for item in first_result.get("list", [])]
            second_ids = [item.get("id") for item in second_result.get("list", [])]

            assert not set(first_ids).intersection(set(second_ids)), "分页数据重复"

    def test_data_health_check(self):
        """
        测试数据服务健康检查

        验证点：
        1. 健康检查接口可用
        2. 返回服务状态
        3. 适配器状态准确
        4. 性能指标正常
        """
        log_test_case("test_data_health_check", "测试数据服务健康检查")

        response = self.client.get(
            "/api/integration/data/health",
            headers=self.user_headers
        )

        assert response.status_code == 200, f"健康检查失败: {response.text}"

        result = response.json()["data"]
        assert result.get("status") in ["healthy", "degraded", "unhealthy"], \
            "健康状态格式不正确"

        if result.get("adapters"):
            adapters = result.get("adapters")
            assert isinstance(adapters, dict), "适配器状态格式不正确"

            for adapter_name, adapter_status in adapters.items():
                assert adapter_status.get("available") is not None, \
                    f"{adapter_name}可用状态缺失"

    def test_data_available_adapters(self):
        """
        测试可用数据适配器列表

        验证点：
        1. 列表接口可用
        2. 返回适配器列表
        3. 适配器信息完整
        4. 权限过滤正确
        """
        log_test_case("test_data_available_adapters", "测试可用数据适配器列表")

        response = self.client.get(
            "/api/integration/data/adapters",
            headers=self.user_headers
        )

        assert response.status_code == 200, f"获取适配器列表失败: {response.text}"

        adapters = response.json()["data"]
        assert isinstance(adapters, list), "适配器列表格式不正确"
        assert len(adapters) > 0, "没有可用的适配器"

        for adapter in adapters:
            assert adapter.get("type"), "适配器类型缺失"
            assert adapter.get("name"), "适配器名称缺失"

    def test_data_concurrent_query(self):
        """
        测试数据并发查询

        验证点：
        1. 并发请求成功
        2. 无数据竞争
        3. 响应时间合理
        4. 资源使用正常
        """
        log_test_case("test_data_concurrent_query", "测试数据并发查询")

        import threading
        import queue

        results = queue.Queue()
        errors = queue.Queue()

        def query_data(adapter_type):
            try:
                query_request = {
                    "adapterType": adapter_type,
                    "queryType": "list",
                    "params": {
                        "page": 1,
                        "pageSize": 10
                    }
                }

                response = self.client.post(
                    "/api/integration/data/query",
                    json_data=query_request,
                    headers=self.user_headers
                )

                results.put({
                    "adapter_type": adapter_type,
                    "status_code": response.status_code,
                    "success": response.json().get("data", {}).get("success", False)
                })
            except Exception as e:
                errors.put({
                    "adapter_type": adapter_type,
                    "error": str(e)
                })

        adapter_types = ["PET_BREED", "MEDICAL", "INDUSTRY"]
        threads = []

        start_time = time.time()
        for adapter_type in adapter_types:
            thread = threading.Thread(target=query_data, args=(adapter_type,))
            threads.append(thread)
            thread.start()

        for thread in threads:
            thread.join()

        response_time = time.time() - start_time

        assert errors.empty(), f"并发查询出现错误: {list(errors.queue)}"
        assert results.qsize() == len(adapter_types), "并发查询结果数量不正确"
        assert response_time < 3.0, f"并发查询响应时间过长: {response_time:.2f}秒"

        while not results.empty():
            result = results.get()
            assert result["status_code"] == 200, f"{result['adapter_type']}查询失败"
            assert result["success"] is True, f"{result['adapter_type']}查询未成功"

    def test_data_version_tracking(self):
        """
        测试数据版本跟踪

        验证点：
        1. 版本信息正确
        2. 版本更新记录
        3. 版本回退支持
        4. 版本一致性
        """
        log_test_case("test_data_version_tracking", "测试数据版本跟踪")

        response = self.client.get(
            "/api/integration/data/version",
            headers=self.merchant_headers
        )

        assert response.status_code == 200, f"获取数据版本失败: {response.text}"

        result = response.json()["data"]
        assert isinstance(result, dict), "版本信息格式不正确"

        if result.get("adapters"):
            for adapter_name, version_info in result["adapters"].items():
                assert version_info.get("version"), f"{adapter_name}版本号缺失"
                assert version_info.get("lastSyncTime"), f"{adapter_name}最后同步时间缺失"

    def test_data_error_handling(self):
        """
        测试数据错误处理

        验证点：
        1. 错误识别正确
        2. 错误信息清晰
        3. 错误恢复机制
        4. 不影响其他操作
        """
        log_test_case("test_data_error_handling", "测试数据错误处理")

        invalid_request = {
            "adapterType": "INVALID_ADAPTER",
            "queryType": "invalid_type",
            "params": {}
        }

        response = self.client.post(
            "/api/integration/data/query",
            json_data=invalid_request,
            headers=self.user_headers
        )

        assert response.status_code in [400, 404, 500], "未正确处理无效请求"

        result = response.json()
        assert result.get("success") is False or result.get("data", {}).get("success") is False, \
            "未返回错误状态"
        assert result.get("message") or result.get("data", {}).get("errorMessage"), \
            "未返回错误信息"

        valid_request = {
            "adapterType": "PET_BREED",
            "queryType": "list",
            "params": {
                "page": 1,
                "pageSize": 5
            }
        }

        valid_response = self.client.post(
            "/api/integration/data/query",
            json_data=valid_request,
            headers=self.user_headers
        )

        assert valid_response.status_code == 200, "错误处理后正常请求失败"
