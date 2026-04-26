"""
ERP 系统性能测试执行脚本
支持负载测试、压力测试、并发测试
自动生成性能测试报告
"""

import argparse
import csv
import json
import os
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

# 添加父目录到路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from performance.config import performance_config
from performance.scenarios import (
    LOAD_TEST_SCENARIOS,
    STRESS_TEST_SCENARIOS,
    SPIKE_TEST_SCENARIOS,
    PERFORMANCE_THRESHOLDS,
    get_scenario,
)


class PerformanceTestExecutor:
    """性能测试执行器"""

    def __init__(self, test_type: str = "load", scenario_name: str = None):
        """
        初始化性能测试执行器
        
        Args:
            test_type: 测试类型 (load/stress/spike)
            scenario_name: 场景名称
        """
        self.test_type = test_type
        self.scenario_name = scenario_name
        self.timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.report_dir = Path(performance_config.REPORT_CONFIG["output_dir"])
        self.report_dir.mkdir(parents=True, exist_ok=True)
        
        # 获取场景配置
        if scenario_name:
            self.scenario = get_scenario(scenario_name, test_type)
        else:
            # 默认使用第一个场景
            scenarios = {
                "load": LOAD_TEST_SCENARIOS,
                "stress": STRESS_TEST_SCENARIOS,
                "spike": SPIKE_TEST_SCENARIOS,
            }
            first_scenario_name = list(scenarios[test_type].keys())[0]
            self.scenario = get_scenario(first_scenario_name, test_type)
        
        # 输出文件
        self.html_report = self.report_dir / f"performance_report_{self.test_type}_{self.timestamp}.html"
        self.stats_csv = self.report_dir / f"stats_{self.test_type}_{self.timestamp}.csv"
        self.failures_csv = self.report_dir / f"failures_{self.test_type}_{self.timestamp}.csv"
        self.json_report = self.report_dir / f"report_{self.test_type}_{self.timestamp}.json"

    def check_prerequisites(self) -> bool:
        """检查前置条件"""
        print("\n" + "=" * 70)
        print("检查性能测试前置条件")
        print("=" * 70)
        
        # 检查 Locust
        try:
            result = subprocess.run(
                ["locust", "--version"],
                capture_output=True,
                text=True,
                timeout=5
            )
            if result.returncode == 0:
                print(f"✓ Locust 已安装：{result.stdout.strip()}")
            else:
                print("✗ Locust 未正确安装")
                return False
        except FileNotFoundError:
            print("✗ Locust 未安装，请先安装：pip install locust")
            return False
        except subprocess.TimeoutExpired:
            print("✗ 检查 Locust 版本超时")
            return False
        
        # 检查后端服务
        print(f"\n检查后端服务：{performance_config.API_BASE_URL}")
        try:
            import requests
            response = requests.get(f"{performance_config.API_BASE_URL}/api/health", timeout=5)
            if response.status_code == 200:
                print(f"✓ 后端服务运行正常")
            else:
                print(f"⚠ 后端服务响应异常：{response.status_code}")
        except Exception as e:
            print(f"✗ 后端服务不可达：{str(e)}")
            print("  请确保后端服务已启动：http://localhost:8080")
            return False
        
        # 检查测试数据文件
        test_data_file = Path(__file__).parent / "testdata" / "test_users.csv"
        if test_data_file.exists():
            print(f"✓ 测试数据文件存在：{test_data_file}")
        else:
            print(f"⚠ 测试数据文件不存在：{test_data_file}")
            print("  将使用默认测试数据")
        
        print("=" * 70 + "\n")
        return True

    def build_locust_command(self, override_users: int = None, override_spawn_rate: int = None, 
                            override_run_time: str = None) -> List[str]:
        """构建 Locust 命令"""
        users = override_users or self.scenario.users
        spawn_rate = override_spawn_rate or self.scenario.spawn_rate
        run_time = override_run_time or self.scenario.run_time
        
        cmd = [
            "locust",
            "-f",
            os.path.join(os.path.dirname(__file__), "locustfile.py"),
            "--host",
            performance_config.API_BASE_URL,
        ]
        
        # 指定测试类
        if self.scenario.endpoints:
            # 根据端点选择对应的测试类
            user_classes = self._map_endpoints_to_classes()
            if user_classes:
                cmd.extend(user_classes)
        
        # 无头模式参数
        cmd.extend([
            "--headless",
            "-u", str(users),
            "-r", str(spawn_rate),
            "-t", run_time,
            "--html", str(self.html_report),
            "--csv", str(self.stats_csv).replace(f"_{self.timestamp}", ""),
            "--only-summary",
        ])
        
        return cmd

    def _map_endpoints_to_classes(self) -> List[str]:
        """将端点映射到 Locust 测试类"""
        class_mapping = {
            "login": "-c UserLoginUser",
            "create_appointment": "-c CreateAppointmentUser",
            "create_order": "-c CreateProductOrderUser",
            "pay_order": "-c OrderPaymentUser",
            "query_appointments": "-c QueryAppointmentsUser",
            "query_orders": "-c QueryProductOrdersUser",
            "browse_products": "-c MixedOrderScenarioUser",
            "view_product_detail": "-c MixedOrderScenarioUser",
            "ship_order": "-c OrderShipmentUser",
            "confirm_order": "-c OrderConfirmationUser",
        }
        
        classes = set()
        for endpoint in self.scenario.endpoints:
            if endpoint in class_mapping:
                classes.add(class_mapping[endpoint])
        
        return list(classes)

    def run_test(self, override_users: int = None, override_spawn_rate: int = None, 
                override_run_time: str = None) -> Dict:
        """运行性能测试"""
        print("\n" + "=" * 70)
        print(f"性能测试配置")
        print("=" * 70)
        print(f"测试类型：{self.test_type}")
        print(f"场景名称：{self.scenario.name}")
        print(f"场景描述：{self.scenario.description}")
        print(f"并发用户数：{override_users or self.scenario.users}")
        print(f"用户生成速率：{override_spawn_rate or self.scenario.spawn_rate}/s")
        print(f"运行时间：{override_run_time or self.scenario.run_time}")
        print(f"测试端点：{', '.join(self.scenario.endpoints)}")
        print(f"报告目录：{self.report_dir}")
        print("=" * 70 + "\n")
        
        cmd = self.build_locust_command(override_users, override_spawn_rate, override_run_time)
        
        print(f"执行命令：{' '.join(cmd)}\n")
        
        start_time = time.time()
        
        try:
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                cwd=os.path.dirname(__file__),
                timeout=3600  # 1 小时超时
            )
            
            end_time = time.time()
            duration = end_time - start_time
            
            return {
                "success": result.returncode == 0,
                "returncode": result.returncode,
                "stdout": result.stdout,
                "stderr": result.stderr,
                "duration": duration,
                "html_report": str(self.html_report),
                "stats_csv": str(self.stats_csv),
                "json_report": str(self.json_report),
            }
        except subprocess.TimeoutExpired:
            return {
                "success": False,
                "error": "测试执行超时（超过 1 小时）",
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
            }

    def parse_stats_csv(self) -> List[Dict]:
        """解析 CSV 统计数据"""
        stats_file = Path(str(self.stats_csv).replace("_stats", "_stats_requests"))
        if not stats_file.exists():
            # 尝试查找最新的 stats 文件
            stats_files = list(self.report_dir.glob(f"stats_{self.test_type}_*_requests.csv"))
            if stats_files:
                stats_file = max(stats_files, key=lambda p: p.stat().st_mtime)
            else:
                return []
        
        stats = []
        try:
            with open(stats_file, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    stats.append(dict(row))
        except Exception as e:
            print(f"解析统计数据失败：{e}")
        
        return stats

    def analyze_performance(self, stats: List[Dict]) -> Dict:
        """分析性能数据"""
        analysis = {
            "total_requests": 0,
            "total_failures": 0,
            "failure_rate": 0,
            "avg_response_time": 0,
            "max_response_time": 0,
            "min_response_time": float('inf'),
            "rps": 0,
            "endpoint_stats": {},
            "threshold_violations": [],
        }
        
        for stat in stats:
            name = stat.get("Name", "Unknown")
            num_requests = int(stat.get("Num Requests", 0))
            num_failures = int(stat.get("Num Failures", 0))
            avg_response_time = float(stat.get("Average Response Time", 0))
            max_response_time = float(stat.get("Max Response Time", 0))
            min_response_time = float(stat.get("Min Response Time", float('inf')))
            requests_per_sec = float(stat.get("Requests/s", 0))
            
            # 累加总计
            analysis["total_requests"] += num_requests
            analysis["total_failures"] += num_failures
            
            # 更新极值
            if max_response_time > analysis["max_response_time"]:
                analysis["max_response_time"] = max_response_time
            if min_response_time < analysis["min_response_time"]:
                analysis["min_response_time"] = min_response_time
            
            # 存储端点统计
            analysis["endpoint_stats"][name] = {
                "num_requests": num_requests,
                "num_failures": num_failures,
                "failure_rate": num_failures / num_requests if num_requests > 0 else 0,
                "avg_response_time": avg_response_time,
                "max_response_time": max_response_time,
                "min_response_time": min_response_time,
                "rps": requests_per_sec,
            }
            
            # 检查阈值违规
            threshold = PERFORMANCE_THRESHOLDS.get(name, {})
            if threshold:
                violations = []
                if avg_response_time > threshold.get("max_avg_response_time_ms", float('inf')):
                    violations.append(f"平均响应时间 {avg_response_time:.2f}ms 超过阈值 {threshold['max_avg_response_time_ms']}ms")
                if max_response_time > threshold.get("max_response_time_ms", float('inf')):
                    violations.append(f"最大响应时间 {max_response_time:.2f}ms 超过阈值 {threshold['max_response_time_ms']}ms")
                if requests_per_sec < threshold.get("min_rps", 0):
                    violations.append(f"RPS {requests_per_sec:.2f} 低于阈值 {threshold['min_rps']}")
                
                if violations:
                    analysis["threshold_violations"].append({
                        "endpoint": name,
                        "violations": violations,
                    })
        
        # 计算总体指标
        if analysis["total_requests"] > 0:
            analysis["failure_rate"] = analysis["total_failures"] / analysis["total_requests"]
        
        # 计算加权平均响应时间
        total_weighted_rt = 0
        for endpoint, endpoint_stat in analysis["endpoint_stats"].items():
            total_weighted_rt += endpoint_stat["avg_response_time"] * endpoint_stat["num_requests"]
        if analysis["total_requests"] > 0:
            analysis["avg_response_time"] = total_weighted_rt / analysis["total_requests"]
        
        # 计算总 RPS
        analysis["rps"] = sum(es["rps"] for es in analysis["endpoint_stats"].values())
        
        if analysis["min_response_time"] == float('inf'):
            analysis["min_response_time"] = 0
        
        return analysis

    def generate_json_report(self, test_result: Dict, analysis: Dict) -> str:
        """生成 JSON 格式报告"""
        report = {
            "test_info": {
                "test_type": self.test_type,
                "scenario_name": self.scenario.name,
                "scenario_description": self.scenario.description,
                "users": self.scenario.users,
                "spawn_rate": self.scenario.spawn_rate,
                "run_time": self.scenario.run_time,
                "endpoints": self.scenario.endpoints,
                "timestamp": self.timestamp,
            },
            "test_result": {
                "success": test_result.get("success", False),
                "duration_seconds": test_result.get("duration", 0),
                "error": test_result.get("error"),
            },
            "performance_metrics": {
                "total_requests": analysis.get("total_requests", 0),
                "total_failures": analysis.get("total_failures", 0),
                "failure_rate": f"{analysis.get('failure_rate', 0) * 100:.2f}%",
                "avg_response_time_ms": f"{analysis.get('avg_response_time', 0):.2f}",
                "max_response_time_ms": f"{analysis.get('max_response_time', 0):.2f}",
                "min_response_time_ms": f"{analysis.get('min_response_time', 0):.2f}",
                "total_rps": f"{analysis.get('rps', 0):.2f}",
            },
            "endpoint_details": analysis.get("endpoint_stats", {}),
            "threshold_violations": analysis.get("threshold_violations", []),
            "recommendations": self._generate_recommendations(analysis),
        }
        
        with open(self.json_report, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        return str(self.json_report)

    def _generate_recommendations(self, analysis: Dict) -> List[str]:
        """生成优化建议"""
        recommendations = []
        
        # 基于失败率
        if analysis.get("failure_rate", 0) > 0.01:
            recommendations.append(
                f"错误率较高 ({analysis['failure_rate']*100:.2f}%)，建议检查系统稳定性和错误日志"
            )
        
        # 基于响应时间
        if analysis.get("avg_response_time", 0) > 500:
            recommendations.append(
                f"平均响应时间较长 ({analysis['avg_response_time']:.2f}ms)，建议优化数据库查询和缓存策略"
            )
        
        # 基于阈值违规
        if analysis.get("threshold_violations"):
            recommendations.append(
                f"发现 {len(analysis['threshold_violations'])} 个接口性能不达标，建议针对性优化"
            )
        
        # 基于 RPS
        if analysis.get("rps", 0) < 50:
            recommendations.append(
                f"系统吞吐量较低 (RPS={analysis['rps']:.2f})，建议检查系统瓶颈并优化"
            )
        
        if not recommendations:
            recommendations.append("性能指标正常，无明显优化建议")
        
        return recommendations

    def print_summary(self, test_result: Dict, analysis: Dict):
        """打印测试摘要"""
        print("\n" + "=" * 70)
        print("性能测试摘要报告")
        print("=" * 70)
        
        print(f"\n测试类型：{self.test_type}")
        print(f"测试场景：{self.scenario.name}")
        print(f"测试状态：{'✓ 成功' if test_result.get('success') else '✗ 失败'}")
        print(f"测试耗时：{test_result.get('duration', 0):.2f}秒")
        
        print(f"\n【性能指标】")
        print(f"  总请求数：{analysis.get('total_requests', 0):,}")
        print(f"  总失败数：{analysis.get('total_failures', 0):,}")
        print(f"  失败率：{analysis.get('failure_rate', 0) * 100:.2f}%")
        print(f"  平均响应时间：{analysis.get('avg_response_time', 0):.2f}ms")
        print(f"  最大响应时间：{analysis.get('max_response_time', 0):.2f}ms")
        print(f"  最小响应时间：{analysis.get('min_response_time', 0):.2f}ms")
        print(f"  吞吐量 (RPS): {analysis.get('rps', 0):.2f}")
        
        if analysis.get("threshold_violations"):
            print(f"\n【阈值违规】")
            for violation in analysis["threshold_violations"]:
                print(f"  ⚠ {violation['endpoint']}:")
                for v in violation["violations"]:
                    print(f"    - {v}")
        
        print(f"\n【优化建议】")
        recommendations = self._generate_recommendations(analysis)
        for i, rec in enumerate(recommendations, 1):
            print(f"  {i}. {rec}")
        
        print(f"\n【报告文件】")
        print(f"  HTML 报告：{test_result.get('html_report')}")
        print(f"  JSON 报告：{self.json_report}")
        print(f"  CSV 数据：{test_result.get('stats_csv')}")
        
        print("\n" + "=" * 70 + "\n")


def main():
    """主函数"""
    parser = argparse.ArgumentParser(description="ERP 系统性能测试执行脚本")
    parser.add_argument(
        "--type", "-t",
        choices=["load", "stress", "spike"],
        default="load",
        help="测试类型：load(负载测试), stress(压力测试), spike(并发测试)"
    )
    parser.add_argument(
        "--scenario", "-s",
        type=str,
        help="场景名称（不指定则使用默认场景）"
    )
    parser.add_argument(
        "--users", "-u",
        type=int,
        help="覆盖并发用户数"
    )
    parser.add_argument(
        "--spawn-rate", "-r",
        type=int,
        help="覆盖用户生成速率"
    )
    parser.add_argument(
        "--run-time",
        type=str,
        help="覆盖运行时间（如：60s, 5m, 1h）"
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="运行所有场景（按顺序执行）"
    )
    parser.add_argument(
        "--skip-check",
        action="store_true",
        help="跳过前置条件检查"
    )
    
    args = parser.parse_args()
    
    # 运行所有场景
    if args.all:
        scenarios_map = {
            "load": LOAD_TEST_SCENARIOS,
            "stress": STRESS_TEST_SCENARIOS,
            "spike": SPIKE_TEST_SCENARIOS,
        }
        
        all_results = {}
        for test_type in ["load", "stress", "spike"]:
            print(f"\n{'='*70}")
            print(f"开始执行 {test_type.upper()} 测试")
            print(f"{'='*70}\n")
            
            for scenario_name in scenarios_map[test_type].keys():
                executor = PerformanceTestExecutor(test_type, scenario_name)
                
                if not args.skip_check and not executor.check_prerequisites():
                    print(f"跳过场景 {scenario_name}：前置条件不满足")
                    continue
                
                result = executor.run_test(args.users, args.spawn_rate, args.run_time)
                stats = executor.parse_stats_csv()
                analysis = executor.analyze_performance(stats)
                executor.generate_json_report(result, analysis)
                executor.print_summary(result, analysis)
                
                all_results[f"{test_type}_{scenario_name}"] = {
                    "result": result,
                    "analysis": analysis,
                }
        
        # 保存总摘要
        summary_file = executor.report_dir / f"all_scenarios_summary_{executor.timestamp}.json"
        with open(summary_file, 'w', encoding='utf-8') as f:
            json.dump(all_results, f, indent=2, ensure_ascii=False)
        print(f"\n总摘要报告已保存：{summary_file}")
        
    else:
        # 运行单个场景
        executor = PerformanceTestExecutor(args.type, args.scenario)
        
        if not args.skip_check and not executor.check_prerequisites():
            print("性能测试无法执行：前置条件不满足")
            sys.exit(1)
        
        result = executor.run_test(args.users, args.spawn_rate, args.run_time)
        
        if not result.get("success"):
            print(f"\n性能测试失败：{result.get('error', result.get('stderr', 'Unknown error'))}")
            sys.exit(1)
        
        stats = executor.parse_stats_csv()
        analysis = executor.analyze_performance(stats)
        json_report = executor.generate_json_report(result, analysis)
        executor.print_summary(result, analysis)
        
        print(f"\n性能测试完成")
        print(f"详细报告：{json_report}")


if __name__ == "__main__":
    main()
