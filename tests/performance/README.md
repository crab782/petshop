# ERP 系统性能测试执行指南

## 快速开始

### 前置条件

1. **安装 Locust**
```bash
pip install locust
```

2. **启动后端服务**
```bash
cd e:\g\petshop
./mvnw spring-boot:run
```

3. **验证后端服务**
```bash
curl http://localhost:8080/api/health
```

### 执行测试

```bash
# 运行轻负载测试 (100 并发用户)
python tests/performance/run_all_tests.py --type load --scenario light_load

# 运行所有测试场景
python tests/performance/run_all_tests.py --all
```

---

## 测试工具配置

### Locust 配置

**文件位置**: `tests/performance/`

#### 核心文件
- `locustfile.py` - Locust 测试脚本
- `config.py` - 性能测试配置
- `scenarios.py` - 测试场景定义
- `run_all_tests.py` - 测试执行脚本

#### 环境变量配置
```bash
# API 地址
export API_BASE_URL=http://localhost:8080

# 测试用户
export PERF_USER_PHONE=13800138000
export PERF_USER_PASSWORD=testpass123

# 测试数据
export PERF_SERVICE_ID=1
export PERF_PET_ID=1
export PERF_PRODUCT_ID=1
```

### JMeter 配置

**文件位置**: `tests/performance/jmeter/`

#### 核心文件
- `petshop_erp_performance_test.jmx` - JMeter 测试脚本
- `results/` - 测试结果输出目录
- `testdata/` - 测试数据文件

#### 运行 JMeter 测试
```bash
# 命令行运行
jmeter -n -t tests/performance/jmeter/petshop_erp_performance_test.jmx \
  -Jusers=100 -Jramp_time=60 -Jduration=300 \
  -l tests/performance/jmeter/results/results.jtl \
  -e -o tests/performance/jmeter/results/html_report

# GUI 模式
jmeter -f tests/performance/jmeter/petshop_erp_performance_test.jmx
```

---

## 测试场景详解

### 1. 负载测试 (Load Test)

**目的**: 测试系统在不同并发用户数下的性能表现

#### 场景配置

| 场景名称 | 并发用户 | 生成速率 | 运行时间 | 描述 |
|----------|----------|----------|----------|------|
| light_load | 100 | 10/s | 180s | 轻负载 - 日常低峰期 |
| medium_load | 500 | 25/s | 300s | 中负载 - 日常高峰期 |
| heavy_load | 1000 | 50/s | 600s | 重负载 - 大促活动 |

#### 执行命令
```bash
# 轻负载测试
python tests/performance/run_all_tests.py --type load --scenario light_load

# 中负载测试
python tests/performance/run_all_tests.py --type load --scenario medium_load

# 重负载测试
python tests/performance/run_all_tests.py --type load --scenario heavy_load
```

### 2. 压力测试 (Stress Test)

**目的**: 测试系统在超出正常负载 2-3 倍情况下的表现，找到系统崩溃点

#### 场景配置

| 场景名称 | 并发用户 | 生成速率 | 运行时间 | 描述 |
|----------|----------|----------|----------|------|
| stress_2x | 2000 | 100/s | 900s | 2 倍压力测试 |
| stress_3x | 3000 | 150/s | 1200s | 3 倍压力测试 |
| stress_break | 5000 | 200/s | 1800s | 崩溃点测试 |

#### 执行命令
```bash
# 2 倍压力测试
python tests/performance/run_all_tests.py --type stress --scenario stress_2x

# 3 倍压力测试
python tests/performance/run_all_tests.py --type stress --scenario stress_3x

# 崩溃点测试
python tests/performance/run_all_tests.py --type stress --scenario stress_break
```

### 3. 并发测试 (Spike Test)

**目的**: 测试高频 API 接口的并发访问能力

#### 场景配置

| 场景名称 | 并发用户 | 生成速率 | 运行时间 | 描述 |
|----------|----------|----------|----------|------|
| concurrent_login | 500 | 100/s | 120s | 登录接口并发 |
| concurrent_create_order | 300 | 60/s | 180s | 创建订单并发 |
| concurrent_query | 800 | 150/s | 120s | 查询接口并发 |
| concurrent_payment | 200 | 50/s | 180s | 支付接口并发 |
| concurrent_mixed | 600 | 100/s | 300s | 混合场景并发 |

#### 执行命令
```bash
# 登录接口并发测试
python tests/performance/run_all_tests.py --type spike --scenario concurrent_login

# 创建订单并发测试
python tests/performance/run_all_tests.py --type spike --scenario concurrent_create_order

# 查询接口并发测试
python tests/performance/run_all_tests.py --type spike --scenario concurrent_query

# 支付接口并发测试
python tests/performance/run_all_tests.py --type spike --scenario concurrent_payment

# 混合场景并发测试
python tests/performance/run_all_tests.py --type spike --scenario concurrent_mixed
```

---

## 自定义测试参数

### 覆盖场景参数

```bash
# 自定义并发用户数
python tests/performance/run_all_tests.py --type load --users 200

# 自定义生成速率
python tests/performance/run_all_tests.py --type load --spawn-rate 20

# 自定义运行时间
python tests/performance/run_all_tests.py --type load --run-time 120s

# 组合使用
python tests/performance/run_all_tests.py --type load \
  --scenario light_load \
  --users 150 \
  --spawn-rate 15 \
  --run-time 180s
```

### 跳过前置检查

```bash
# 跳过前置条件检查（加速执行）
python tests/performance/run_all_tests.py --type load --skip-check
```

---

## 测试数据准备

### 测试用户 CSV 文件

**文件位置**: `tests/performance/testdata/test_users.csv`

**格式**:
```csv
username,password,userType
13800138000,testpass123,user
13900139000,merchant123,merchant
```

### 添加测试用户

1. 编辑 `tests/performance/testdata/test_users.csv`
2. 添加更多测试用户账号
3. 确保账号在数据库中存在

### 测试数据 ID 配置

编辑 `tests/performance/config.py`:
```python
TEST_DATA = {
    "service_id": 1,
    "pet_id": 1,
    "product_id": 1,
    "merchant_id": 1,
}
```

---

## 监控测试过程

### Locust Web UI

```bash
# 启动 Web UI
locust -f tests/performance/locustfile.py --host http://localhost:8080

# 访问 http://localhost:8089
```

### 系统资源监控

#### Windows 性能监视器
```bash
# 打开性能监视器
perfmon
```

#### 任务管理器
```bash
# 打开任务管理器
taskmgr
```

### 数据库监控

```sql
-- 查看当前连接数
SHOW STATUS LIKE 'Threads_connected';

-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query_log';
SHOW VARIABLES LIKE 'long_query_time';

-- 查看当前运行的查询
SHOW PROCESSLIST;
```

---

## 测试结果分析

### 查看 HTML 报告

```bash
# 打开最新的 HTML 报告
start tests\performance\reports\performance_report_*.html
```

### 查看 JSON 报告

```bash
# 使用 VS Code 打开
code tests\performance\reports\report_*.json
```

### 关键指标解读

#### 响应时间 (Response Time)
- **Average**: 平均响应时间
- **Median (P50)**: 50% 请求的响应时间
- **P90**: 90% 请求的响应时间
- **P95**: 95% 请求的响应时间
- **P99**: 99% 请求的响应时间
- **Min/Max**: 最小/最大响应时间

#### 吞吐量 (Throughput)
- **RPS**: Requests Per Second (每秒请求数)
- **TPS**: Transactions Per Second (每秒事务数)

#### 错误率 (Error Rate)
- **Failure Ratio**: 失败请求占比
- **Failures**: 失败请求总数

### 性能阈值判断

#### 优秀
- 平均响应时间 < 200ms
- P95 响应时间 < 500ms
- 错误率 < 0.1%
- RPS > 100

#### 良好
- 平均响应时间 < 500ms
- P95 响应时间 < 1000ms
- 错误率 < 1%
- RPS > 50

#### 需要优化
- 平均响应时间 > 500ms
- P95 响应时间 > 1000ms
- 错误率 > 1%
- RPS < 50

---

## 常见问题排查

### 问题 1: 后端服务不可达

**现象**: `Connection refused` 错误

**解决**:
```bash
# 检查后端服务是否启动
netstat -ano | findstr :8080

# 重启后端服务
./mvnw spring-boot:run
```

### 问题 2: 测试用户不存在

**现象**: 登录接口返回 401 错误

**解决**:
1. 检查 `tests/performance/testdata/test_users.csv` 中的用户账号
2. 在数据库中创建对应的测试用户

### 问题 3: Locust 未安装

**现象**: `locust: command not found`

**解决**:
```bash
pip install locust
```

### 问题 4: 测试数据不足

**现象**: 创建订单失败，商品库存不足

**解决**:
1. 更新 `tests/performance/config.py` 中的商品 ID
2. 在数据库中增加商品库存

---

## 最佳实践

### 1. 测试环境隔离

- 使用独立的测试环境
- 避免影响生产数据
- 使用测试数据库

### 2. 逐步增加负载

- 从轻负载开始 (100 用户)
- 逐步增加到中负载 (500 用户)
- 最后执行重负载 (1000 用户)

### 3. 多次测试取平均值

- 每个场景执行 3 次
- 去除异常值
- 取平均值作为最终结果

### 4. 监控关键指标

- CPU 使用率 < 70%
- 内存使用率 < 75%
- 数据库连接池使用率 < 80%
- 错误率 < 1%

### 5. 记录测试过程

- 记录测试时间
- 记录系统配置
- 记录异常和错误
- 保存测试报告

---

## 报告生成

### 自动生成报告

```bash
# 执行测试后自动生成
python tests/performance/run_all_tests.py --type load --scenario light_load

# 报告位置
# - HTML: tests/performance/reports/performance_report_*.html
# - JSON: tests/performance/reports/report_*.json
# - CSV:  tests/performance/reports/stats_*.csv
```

### 手动生成摘要报告

```bash
# 使用 Python 脚本生成
python tests/performance/generate_report.py
```

---

## 下一步

### 性能优化

根据测试结果，执行以下优化：

1. **数据库优化**
   - 添加索引
   - 优化 SQL 查询
   - 配置连接池

2. **应用层优化**
   - 实现缓存
   - 异步处理
   - API 限流

3. **前端优化**
   - 资源压缩
   - 懒加载
   - CDN 加速

### 回归测试

优化后重新执行性能测试，验证优化效果：

```bash
# 执行相同的测试场景
python tests/performance/run_all_tests.py --type load --scenario light_load

# 对比优化前后的性能数据
```

---

## 参考文档

- [Locust 官方文档](https://docs.locust.io/)
- [JMeter 官方文档](https://jmeter.apache.org/usermanual/index.html)
- [性能测试最佳实践](https://example.com/performance-testing-best-practices)

---

**文档更新时间**: 2026-04-26  
**文档版本**: v1.0  
**负责人**: 待填写
