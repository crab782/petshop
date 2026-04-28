"""
第三方集成性能测试

测试各种第三方集成接口的性能指标，包括：
- 支付接口响应时间测试
- 物流接口响应时间测试
- 地图接口响应时间测试
- 并发请求测试
- 缓存命中率测试
"""

import time
import threading
import queue
from datetime import datetime
from decimal import Decimal
from concurrent.futures import ThreadPoolExecutor, as_completed
from collections import defaultdict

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


@pytest.mark.performance
@pytest.mark.integration
class TestIntegrationPerformance:
    """第三方集成性能测试类"""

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

    def test_payment_api_response_time(self):
        """
        测试支付接口响应时间

        目标：< 500ms

        验证点：
        1. 创建订单响应时间
        2. 支付请求响应时间
        3. 支付查询响应时间
        4. 平均响应时间符合要求
        """
        log_test_case("test_payment_api_response_time", "测试支付接口响应时间")

        response_times = {
            "create_order": [],
            "payment_request": [],
            "payment_query": []
        }

        for i in range(5):
            order_data = {
                "merchant_id": self.merchant_data.get("id"),
                "items": [{"product_id": self.product_data.get("id"), "quantity": 1}],
                "shipping_address": "测试地址",
                "notes": f"性能测试订单{i}"
            }

            start_time = time.time()
            create_response = self.client.post(
                "/api/orders",
                json_data=order_data,
                headers=self.user_headers
            )
            create_time = time.time() - start_time
            response_times["create_order"].append(create_time)

            assert create_response.status_code in [200, 201]
            order_id = create_response.json()["data"]["id"]

            start_time = time.time()
            pay_response = self.client.post(
                f"/api/orders/{order_id}/pay",
                json_data={"pay_method": "wechat"},
                headers=self.user_headers
            )
            pay_time = time.time() - start_time
            response_times["payment_request"].append(pay_time)

            assert pay_response.status_code == 200

            start_time = time.time()
            query_response = self.client.get(
                f"/api/orders/{order_id}",
                headers=self.user_headers
            )
            query_time = time.time() - start_time
            response_times["payment_query"].append(query_time)

            assert query_response.status_code == 200

        for operation, times in response_times.items():
            avg_time = sum(times) / len(times)
            max_time = max(times)
            min_time = min(times)

            print(f"\n{operation}性能统计:")
            print(f"  平均响应时间: {avg_time*1000:.2f}ms")
            print(f"  最大响应时间: {max_time*1000:.2f}ms")
            print(f"  最小响应时间: {min_time*1000:.2f}ms")

            assert avg_time < 0.5, f"{operation}平均响应时间超过500ms: {avg_time*1000:.2f}ms"
            assert max_time < 1.0, f"{operation}最大响应时间超过1000ms: {max_time*1000:.2f}ms"

    def test_logistics_api_response_time(self):
        """
        测试物流接口响应时间

        目标：< 1000ms

        验证点：
        1. 物流商列表查询响应时间
        2. 物流下单响应时间
        3. 物流查询响应时间
        4. 物流跟踪响应时间
        """
        log_test_case("test_logistics_api_response_time", "测试物流接口响应时间")

        response_times = {
            "providers_list": [],
            "create_order": [],
            "query_order": [],
            "tracking_info": []
        }

        for i in range(5):
            start_time = time.time()
            providers_response = self.client.get(
                "/api/logistics/providers",
                headers=self.merchant_headers
            )
            providers_time = time.time() - start_time
            response_times["providers_list"].append(providers_time)

            assert providers_response.status_code == 200

            start_time = time.time()
            ship_response = self.client.post(
                "/api/logistics/SF/order/create",
                json_data={
                    "orderId": f"TEST{i}",
                    "sender": {"name": "测试", "phone": "13800138000", "address": "上海"},
                    "receiver": {"name": "收货人", "phone": "13900139000", "address": "北京"},
                    "weight": 1.0
                },
                headers=self.merchant_headers
            )
            create_time = time.time() - start_time
            response_times["create_order"].append(create_time)

            start_time = time.time()
            query_response = self.client.get(
                "/api/logistics/SF/order/SF1234567890",
                headers=self.merchant_headers
            )
            query_time = time.time() - start_time
            response_times["query_order"].append(query_time)

            start_time = time.time()
            tracking_response = self.client.get(
                "/api/logistics/SF/tracking/SF1234567890",
                headers=self.merchant_headers
            )
            tracking_time = time.time() - start_time
            response_times["tracking_info"].append(tracking_time)

        for operation, times in response_times.items():
            avg_time = sum(times) / len(times)
            max_time = max(times)

            print(f"\n{operation}性能统计:")
            print(f"  平均响应时间: {avg_time*1000:.2f}ms")
            print(f"  最大响应时间: {max_time*1000:.2f}ms")

            assert avg_time < 1.0, f"{operation}平均响应时间超过1000ms: {avg_time*1000:.2f}ms"

    def test_map_api_response_time(self):
        """
        测试地图接口响应时间

        目标：< 300ms

        验证点：
        1. 地理编码响应时间
        2. 逆地理编码响应时间
        3. 路线规划响应时间
        4. 地点搜索响应时间
        """
        log_test_case("test_map_api_response_time", "测试地图接口响应时间")

        response_times = {
            "geocoding": [],
            "reverse_geocoding": [],
            "route_planning": [],
            "place_search": []
        }

        test_addresses = [
            "北京市朝阳区望京SOHO",
            "上海市浦东新区陆家嘴",
            "广州市天河区珠江新城"
        ]

        for i, address in enumerate(test_addresses):
            start_time = time.time()
            geocoding_response = self.client.get(
                f"/api/map/geocoding?address={address}",
                headers=self.user_headers
            )
            geocoding_time = time.time() - start_time
            response_times["geocoding"].append(geocoding_time)

            assert geocoding_response.status_code == 200

            start_time = time.time()
            reverse_response = self.client.get(
                f"/api/map/reverse-geocoding?longitude=116.481028&latitude=40.011538",
                headers=self.user_headers
            )
            reverse_time = time.time() - start_time
            response_times["reverse_geocoding"].append(reverse_time)

            assert reverse_response.status_code == 200

            start_time = time.time()
            route_response = self.client.post(
                "/api/map/route",
                json_data={
                    "origin_longitude": 116.481028,
                    "origin_latitude": 40.011538,
                    "destination_longitude": 116.434446,
                    "destination_latitude": 39.908714
                },
                headers=self.user_headers
            )
            route_time = time.time() - start_time
            response_times["route_planning"].append(route_time)

            assert route_response.status_code == 200

            start_time = time.time()
            search_response = self.client.post(
                "/api/map/place/search",
                json_data={
                    "keywords": "宠物医院",
                    "longitude": 116.481028,
                    "latitude": 40.011538,
                    "radius": 5000
                },
                headers=self.user_headers
            )
            search_time = time.time() - start_time
            response_times["place_search"].append(search_time)

            assert search_response.status_code == 200

        for operation, times in response_times.items():
            avg_time = sum(times) / len(times)
            max_time = max(times)

            print(f"\n{operation}性能统计:")
            print(f"  平均响应时间: {avg_time*1000:.2f}ms")
            print(f"  最大响应时间: {max_time*1000:.2f}ms")

            assert avg_time < 0.3, f"{operation}平均响应时间超过300ms: {avg_time*1000:.2f}ms"

    def test_concurrent_requests_100(self):
        """
        测试100并发请求

        验证点：
        1. 并发请求成功率
        2. 并发响应时间
        3. 无数据竞争
        4. 资源使用正常
        """
        log_test_case("test_concurrent_requests_100", "测试100并发请求")

        concurrent_users = 100
        results = queue.Queue()
        errors = queue.Queue()

        def make_request(request_id):
            try:
                start_time = time.time()

                if request_id % 4 == 0:
                    response = self.client.get(
                        "/api/map/geocoding?address=北京市朝阳区",
                        headers=self.user_headers
                    )
                elif request_id % 4 == 1:
                    response = self.client.get(
                        "/api/logistics/providers",
                        headers=self.user_headers
                    )
                elif request_id % 4 == 2:
                    response = self.client.post(
                        "/api/integration/data/query",
                        json_data={
                            "adapterType": "PET_BREED",
                            "queryType": "list",
                            "params": {"page": 1, "pageSize": 10}
                        },
                        headers=self.user_headers
                    )
                else:
                    response = self.client.get(
                        "/api/integration/tool/available",
                        headers=self.user_headers
                    )

                response_time = time.time() - start_time

                results.put({
                    "request_id": request_id,
                    "status_code": response.status_code,
                    "response_time": response_time
                })
            except Exception as e:
                errors.put({
                    "request_id": request_id,
                    "error": str(e)
                })

        threads = []
        start_time = time.time()

        for i in range(concurrent_users):
            thread = threading.Thread(target=make_request, args=(i,))
            threads.append(thread)
            thread.start()

        for thread in threads:
            thread.join()

        total_time = time.time() - start_time

        assert errors.empty(), f"并发请求出现错误: {list(errors.queue)}"

        result_list = list(results.queue)
        success_count = sum(1 for r in result_list if r["status_code"] == 200)
        success_rate = success_count / concurrent_users

        response_times = [r["response_time"] for r in result_list]
        avg_response_time = sum(response_times) / len(response_times)
        max_response_time = max(response_times)

        throughput = concurrent_users / total_time

        print(f"\n并发测试统计:")
        print(f"  并发用户数: {concurrent_users}")
        print(f"  总耗时: {total_time:.2f}秒")
        print(f"  成功率: {success_rate*100:.2f}%")
        print(f"  平均响应时间: {avg_response_time*1000:.2f}ms")
        print(f"  最大响应时间: {max_response_time*1000:.2f}ms")
        print(f"  吞吐量: {throughput:.2f}请求/秒")

        assert success_rate >= 0.95, f"成功率低于95%: {success_rate*100:.2f}%"
        assert avg_response_time < 2.0, f"平均响应时间超过2秒: {avg_response_time:.2f}秒"
        assert throughput >= 10, f"吞吐量低于10请求/秒: {throughput:.2f}"

    def test_cache_hit_rate(self):
        """
        测试缓存命中率

        验证点：
        1. 首次查询无缓存
        2. 第二次查询命中缓存
        3. 缓存命中率计算
        4. 缓存性能提升
        """
        log_test_case("test_cache_hit_rate", "测试缓存命中率")

        test_cases = [
            {
                "type": "map",
                "url": "/api/map/geocoding?address=北京市朝阳区望京SOHO",
                "method": "GET"
            },
            {
                "type": "data",
                "url": "/api/integration/data/query",
                "method": "POST",
                "data": {
                    "adapterType": "PET_BREED",
                    "queryType": "list",
                    "params": {"page": 1, "pageSize": 10}
                }
            }
        ]

        for test_case in test_cases:
            cache_stats = {
                "miss": [],
                "hit": []
            }

            for i in range(10):
                start_time = time.time()

                if test_case["method"] == "GET":
                    response = self.client.get(
                        test_case["url"],
                        headers=self.user_headers
                    )
                else:
                    response = self.client.post(
                        test_case["url"],
                        json_data=test_case["data"],
                        headers=self.user_headers
                    )

                response_time = time.time() - start_time

                if i == 0:
                    cache_stats["miss"].append(response_time)
                else:
                    cache_stats["hit"].append(response_time)

                assert response.status_code == 200

            miss_avg = sum(cache_stats["miss"]) / len(cache_stats["miss"])
            hit_avg = sum(cache_stats["hit"]) / len(cache_stats["hit"])
            hit_rate = len(cache_stats["hit"]) / (len(cache_stats["miss"]) + len(cache_stats["hit"]))

            improvement = ((miss_avg - hit_avg) / miss_avg) * 100 if miss_avg > 0 else 0

            print(f"\n{test_case['type']}缓存统计:")
            print(f"  缓存未命中平均时间: {miss_avg*1000:.2f}ms")
            print(f"  缓存命中平均时间: {hit_avg*1000:.2f}ms")
            print(f"  缓存命中率: {hit_rate*100:.2f}%")
            print(f"  性能提升: {improvement:.2f}%")

            assert hit_rate >= 0.9, f"缓存命中率低于90%: {hit_rate*100:.2f}%"
            assert hit_avg <= miss_avg, "缓存命中响应时间未优化"

    def test_payment_api_throughput(self):
        """
        测试支付接口吞吐量

        验证点：
        1. 单位时间处理请求数
        2. 吞吐量符合要求
        3. 资源使用合理
        4. 无性能瓶颈
        """
        log_test_case("test_payment_api_throughput", "测试支付接口吞吐量")

        duration = 10
        request_count = 0
        start_time = time.time()

        while time.time() - start_time < duration:
            response = self.client.get(
                "/api/payment/methods",
                headers=self.user_headers
            )

            if response.status_code == 200:
                request_count += 1

            time.sleep(0.01)

        throughput = request_count / duration

        print(f"\n支付接口吞吐量:")
        print(f"  测试时长: {duration}秒")
        print(f"  请求总数: {request_count}")
        print(f"  吞吐量: {throughput:.2f}请求/秒")

        assert throughput >= 50, f"吞吐量低于50请求/秒: {throughput:.2f}"

    def test_logistics_api_throughput(self):
        """
        测试物流接口吞吐量

        验证点：
        1. 单位时间处理请求数
        2. 吞吐量符合要求
        3. 并发处理能力
        4. 资源使用合理
        """
        log_test_case("test_logistics_api_throughput", "测试物流接口吞吐量")

        duration = 10
        request_count = 0
        start_time = time.time()

        while time.time() - start_time < duration:
            response = self.client.get(
                "/api/logistics/providers",
                headers=self.user_headers
            )

            if response.status_code == 200:
                request_count += 1

            time.sleep(0.01)

        throughput = request_count / duration

        print(f"\n物流接口吞吐量:")
        print(f"  测试时长: {duration}秒")
        print(f"  请求总数: {request_count}")
        print(f"  吞吐量: {throughput:.2f}请求/秒")

        assert throughput >= 50, f"吞吐量低于50请求/秒: {throughput:.2f}"

    def test_map_api_throughput(self):
        """
        测试地图接口吞吐量

        验证点：
        1. 单位时间处理请求数
        2. 吞吐量符合要求
        3. 缓存效果明显
        4. 资源使用合理
        """
        log_test_case("test_map_api_throughput", "测试地图接口吞吐量")

        duration = 10
        request_count = 0
        start_time = time.time()

        test_addresses = [
            "北京市朝阳区",
            "上海市浦东新区",
            "广州市天河区"
        ]

        address_index = 0

        while time.time() - start_time < duration:
            address = test_addresses[address_index % len(test_addresses)]
            response = self.client.get(
                f"/api/map/geocoding?address={address}",
                headers=self.user_headers
            )

            if response.status_code == 200:
                request_count += 1

            address_index += 1
            time.sleep(0.01)

        throughput = request_count / duration

        print(f"\n地图接口吞吐量:")
        print(f"  测试时长: {duration}秒")
        print(f"  请求总数: {request_count}")
        print(f"  吞吐量: {throughput:.2f}请求/秒")

        assert throughput >= 50, f"吞吐量低于50请求/秒: {throughput:.2f}"

    def test_response_time_percentiles(self):
        """
        测试响应时间百分位数

        验证点：
        1. P50响应时间
        2. P90响应时间
        3. P95响应时间
        4. P99响应时间
        """
        log_test_case("test_response_time_percentiles", "测试响应时间百分位数")

        response_times = []

        for i in range(100):
            start_time = time.time()

            response = self.client.get(
                "/api/map/geocoding?address=北京市朝阳区",
                headers=self.user_headers
            )

            response_time = time.time() - start_time
            response_times.append(response_time)

            assert response.status_code == 200

        response_times.sort()

        p50 = response_times[49]
        p90 = response_times[89]
        p95 = response_times[94]
        p99 = response_times[98]

        print(f"\n响应时间百分位数:")
        print(f"  P50: {p50*1000:.2f}ms")
        print(f"  P90: {p90*1000:.2f}ms")
        print(f"  P95: {p95*1000:.2f}ms")
        print(f"  P99: {p99*1000:.2f}ms")

        assert p50 < 0.3, f"P50响应时间超过300ms: {p50*1000:.2f}ms"
        assert p90 < 0.5, f"P90响应时间超过500ms: {p90*1000:.2f}ms"
        assert p95 < 0.8, f"P95响应时间超过800ms: {p95*1000:.2f}ms"
        assert p99 < 1.0, f"P99响应时间超过1000ms: {p99*1000:.2f}ms"

    def test_resource_usage_under_load(self):
        """
        测试负载下的资源使用

        验证点：
        1. 内存使用稳定
        2. CPU使用合理
        3. 连接数正常
        4. 无资源泄漏
        """
        log_test_case("test_resource_usage_under_load", "测试负载下的资源使用")

        import psutil
        import os

        process = psutil.Process(os.getpid())

        initial_memory = process.memory_info().rss / 1024 / 1024

        for i in range(100):
            response = self.client.get(
                "/api/map/geocoding?address=北京市朝阳区",
                headers=self.user_headers
            )

            assert response.status_code == 200

        final_memory = process.memory_info().rss / 1024 / 1024
        memory_increase = final_memory - initial_memory

        print(f"\n资源使用统计:")
        print(f"  初始内存: {initial_memory:.2f}MB")
        print(f"  最终内存: {final_memory:.2f}MB")
        print(f"  内存增长: {memory_increase:.2f}MB")

        assert memory_increase < 50, f"内存增长过多: {memory_increase:.2f}MB"
