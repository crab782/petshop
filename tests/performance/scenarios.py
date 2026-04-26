"""
性能测试场景配置
定义负载测试、压力测试、并发测试的详细场景
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional


@dataclass
class PerformanceScenario:
    """性能测试场景基类"""
    name: str
    description: str
    users: int
    spawn_rate: int
    run_time: str
    endpoints: List[str] = field(default_factory=list)
    think_time: tuple = (1, 3)  # 用户思考时间范围 (min, max) 秒


@dataclass
class LoadTestScenario(PerformanceScenario):
    """负载测试场景 - 测试不同并发用户数下的系统性能"""
    test_type: str = "load"


@dataclass
class StressTestScenario(PerformanceScenario):
    """压力测试场景 - 超出正常负载 2-3 倍"""
    test_type: str = "stress"


@dataclass
class SpikeTestScenario(PerformanceScenario):
    """并发测试场景 - 高频 API 接口并发访问"""
    test_type: str = "spike"
    ramp_up_time: str = "30s"  # 快速 ramp-up 时间


# ============ 负载测试场景配置 ============
LOAD_TEST_SCENARIOS = {
    "light_load": LoadTestScenario(
        name="轻负载测试",
        description="100 并发用户 - 模拟日常低峰期",
        users=100,
        spawn_rate=10,
        run_time="180s",  # 3 分钟
        endpoints=[
            "login",
            "query_appointments",
            "query_orders",
            "browse_products",
        ],
    ),
    "medium_load": LoadTestScenario(
        name="中负载测试",
        description="500 并发用户 - 模拟日常高峰期",
        users=500,
        spawn_rate=25,
        run_time="300s",  # 5 分钟
        endpoints=[
            "login",
            "create_appointment",
            "create_order",
            "query_appointments",
            "query_orders",
            "browse_products",
            "view_product_detail",
        ],
    ),
    "heavy_load": LoadTestScenario(
        name="重负载测试",
        description="1000 并发用户 - 模拟大促活动",
        users=1000,
        spawn_rate=50,
        run_time="600s",  # 10 分钟
        endpoints=[
            "login",
            "create_appointment",
            "create_order",
            "pay_order",
            "query_appointments",
            "query_orders",
            "browse_products",
            "view_product_detail",
            "ship_order",
            "confirm_order",
        ],
    ),
}

# ============ 压力测试场景配置 ============
STRESS_TEST_SCENARIOS = {
    "stress_2x": StressTestScenario(
        name="2 倍压力测试",
        description="2000 并发用户 - 超出正常负载 2 倍",
        users=2000,
        spawn_rate=100,
        run_time="900s",  # 15 分钟
        endpoints=[
            "login",
            "create_appointment",
            "create_order",
            "pay_order",
            "query_appointments",
            "query_orders",
            "browse_products",
        ],
    ),
    "stress_3x": StressTestScenario(
        name="3 倍压力测试",
        description="3000 并发用户 - 超出正常负载 3 倍",
        users=3000,
        spawn_rate=150,
        run_time="1200s",  # 20 分钟
        endpoints=[
            "login",
            "create_appointment",
            "create_order",
            "pay_order",
            "query_appointments",
            "query_orders",
            "browse_products",
        ],
    ),
    "stress_break": StressTestScenario(
        name="崩溃点测试",
        description="5000 并发用户 - 测试系统最大承载能力",
        users=5000,
        spawn_rate=200,
        run_time="1800s",  # 30 分钟
        endpoints=[
            "login",
            "create_order",
            "query_orders",
        ],
    ),
}

# ============ 并发测试场景配置 ============
SPIKE_TEST_SCENARIOS = {
    "concurrent_login": SpikeTestScenario(
        name="登录接口并发测试",
        description="高频登录接口并发访问",
        users=500,
        spawn_rate=100,  # 快速 ramp-up
        run_time="120s",
        ramp_up_time="30s",
        endpoints=["login"],
        think_time=(0.5, 1),
    ),
    "concurrent_create_order": SpikeTestScenario(
        name="创建订单接口并发测试",
        description="高频创建订单接口并发访问 - 测试库存一致性",
        users=300,
        spawn_rate=60,
        run_time="180s",
        ramp_up_time="30s",
        endpoints=["create_order"],
        think_time=(1, 2),
    ),
    "concurrent_query": SpikeTestScenario(
        name="查询接口并发测试",
        description="高频查询接口并发访问 - 测试数据库读性能",
        users=800,
        spawn_rate=150,
        run_time="120s",
        ramp_up_time="20s",
        endpoints=["query_appointments", "query_orders", "browse_products"],
        think_time=(0.5, 1.5),
    ),
    "concurrent_payment": SpikeTestScenario(
        name="支付接口并发测试",
        description="高频支付接口并发访问 - 测试支付一致性",
        users=200,
        spawn_rate=50,
        run_time="180s",
        ramp_up_time="30s",
        endpoints=["pay_order"],
        think_time=(2, 4),
    ),
    "concurrent_mixed": SpikeTestScenario(
        name="混合场景并发测试",
        description="多接口混合并发访问 - 模拟真实高并发场景",
        users=600,
        spawn_rate=100,
        run_time="300s",
        ramp_up_time="60s",
        endpoints=[
            "login",
            "create_appointment",
            "create_order",
            "pay_order",
            "query_appointments",
            "query_orders",
        ],
        think_time=(1, 3),
    ),
}

# ============ 性能指标阈值配置 ============
PERFORMANCE_THRESHOLDS = {
    "login": {
        "max_response_time_ms": 500,
        "max_avg_response_time_ms": 300,
        "min_rps": 50,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 250,
        "p90_threshold_ms": 400,
        "p95_threshold_ms": 450,
        "p99_threshold_ms": 500,
    },
    "create_appointment": {
        "max_response_time_ms": 1000,
        "max_avg_response_time_ms": 500,
        "min_rps": 20,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 400,
        "p90_threshold_ms": 800,
        "p95_threshold_ms": 900,
        "p99_threshold_ms": 1000,
    },
    "create_order": {
        "max_response_time_ms": 1000,
        "max_avg_response_time_ms": 500,
        "min_rps": 20,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 400,
        "p90_threshold_ms": 800,
        "p95_threshold_ms": 900,
        "p99_threshold_ms": 1000,
    },
    "pay_order": {
        "max_response_time_ms": 1000,
        "max_avg_response_time_ms": 600,
        "min_rps": 15,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 500,
        "p90_threshold_ms": 800,
        "p95_threshold_ms": 900,
        "p99_threshold_ms": 1000,
    },
    "ship_order": {
        "max_response_time_ms": 800,
        "max_avg_response_time_ms": 400,
        "min_rps": 20,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 300,
        "p90_threshold_ms": 600,
        "p95_threshold_ms": 700,
        "p99_threshold_ms": 800,
    },
    "confirm_order": {
        "max_response_time_ms": 500,
        "max_avg_response_time_ms": 250,
        "min_rps": 30,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 200,
        "p90_threshold_ms": 400,
        "p95_threshold_ms": 450,
        "p99_threshold_ms": 500,
    },
    "query_appointments": {
        "max_response_time_ms": 300,
        "max_avg_response_time_ms": 150,
        "min_rps": 100,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 100,
        "p90_threshold_ms": 250,
        "p95_threshold_ms": 280,
        "p99_threshold_ms": 300,
    },
    "query_orders": {
        "max_response_time_ms": 300,
        "max_avg_response_time_ms": 150,
        "min_rps": 100,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 100,
        "p90_threshold_ms": 250,
        "p95_threshold_ms": 280,
        "p99_threshold_ms": 300,
    },
    "browse_products": {
        "max_response_time_ms": 300,
        "max_avg_response_time_ms": 150,
        "min_rps": 100,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 100,
        "p90_threshold_ms": 250,
        "p95_threshold_ms": 280,
        "p99_threshold_ms": 300,
    },
    "view_product_detail": {
        "max_response_time_ms": 200,
        "max_avg_response_time_ms": 100,
        "min_rps": 150,
        "max_error_rate": 0.01,
        "p50_threshold_ms": 80,
        "p90_threshold_ms": 160,
        "p95_threshold_ms": 180,
        "p99_threshold_ms": 200,
    },
}

# ============ 系统资源监控配置 ============
RESOURCE_MONITORING_CONFIG = {
    "cpu": {
        "warning_threshold": 70,  # CPU 使用率警告阈值 (%)
        "critical_threshold": 90,  # CPU 使用率严重阈值 (%)
    },
    "memory": {
        "warning_threshold": 75,  # 内存使用率警告阈值 (%)
        "critical_threshold": 90,  # 内存使用率严重阈值 (%)
    },
    "disk_io": {
        "warning_threshold": 80,  # 磁盘 IO 使用率警告阈值 (%)
        "critical_threshold": 95,  # 磁盘 IO 使用率严重阈值 (%)
    },
    "network": {
        "warning_threshold": 70,  # 网络带宽使用率警告阈值 (%)
        "critical_threshold": 90,  # 网络带宽使用率严重阈值 (%)
    },
    "database": {
        "max_connections": 100,  # 数据库最大连接数
        "slow_query_threshold_ms": 50,  # 慢查询阈值 (ms)
        "connection_pool_warning": 80,  # 连接池使用率警告阈值 (%)
    },
}

# ============ 测试数据配置 ============
TEST_DATA_CONFIG = {
    "service_ids": [1, 2, 3, 4, 5],  # 用于测试的服务 ID 列表
    "pet_ids": [1, 2, 3, 4, 5],  # 用于测试的宠物 ID 列表
    "product_ids": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],  # 用于测试的商品 ID 列表
    "merchant_ids": [1, 2, 3, 4, 5],  # 用于测试的商家 ID 列表
    "address_ids": [1, 2, 3, 4, 5],  # 用于测试的地址 ID 列表
}

# ============ 报告配置 ============
REPORT_CONFIG = {
    "output_dir": "tests/performance/reports",
    "formats": ["html", "csv", "json", "pdf"],
    "include_charts": True,
    "include_raw_data": False,
    "export_comparison": True,
}


def get_scenario(scenario_name: str, test_type: str = "load") -> Optional[PerformanceScenario]:
    """获取指定的测试场景"""
    scenario_map = {
        "load": LOAD_TEST_SCENARIOS,
        "stress": STRESS_TEST_SCENARIOS,
        "spike": SPIKE_TEST_SCENARIOS,
    }
    
    scenarios = scenario_map.get(test_type, {})
    return scenarios.get(scenario_name)


def get_all_scenarios(test_type: str = None) -> Dict[str, PerformanceScenario]:
    """获取所有测试场景"""
    if test_type:
        scenario_map = {
            "load": LOAD_TEST_SCENARIOS,
            "stress": STRESS_TEST_SCENARIOS,
            "spike": SPIKE_TEST_SCENARIOS,
        }
        return scenario_map.get(test_type, {})
    
    # 返回所有场景
    return {
        **LOAD_TEST_SCENARIOS,
        **STRESS_TEST_SCENARIOS,
        **SPIKE_TEST_SCENARIOS,
    }


def get_threshold(endpoint: str) -> Dict:
    """获取指定接口的性能阈值"""
    return PERFORMANCE_THRESHOLDS.get(endpoint, {})


def get_resource_thresholds() -> Dict:
    """获取系统资源监控阈值"""
    return RESOURCE_MONITORING_CONFIG
