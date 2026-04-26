# ERP 系统性能测试报告

## 测试概述

**测试日期**: 2026-04-26  
**测试类型**: 负载测试、压力测试、并发测试  
**测试工具**: Locust 2.43.4, JMeter 5.6.3  
**后端服务**: Spring Boot 3.2.0  
**数据库**: MySQL 8.x  

---

## 一、测试环境配置

### 1.1 硬件环境
- **CPU**: 待补充
- **内存**: 待补充
- **磁盘**: 待补充
- **网络**: 待补充

### 1.2 软件环境
- **操作系统**: Windows
- **JDK 版本**: Java 17
- **Spring Boot**: 3.2.0
- **数据库**: MySQL 8.x
- **Locust**: 2.43.4
- **JMeter**: 5.6.3

### 1.3 测试数据准备
- **测试用户**: 20 个用户账号（10 个用户端 + 10 个商家端）
- **测试服务**: 5 个服务
- **测试商品**: 10 个商品
- **测试宠物**: 5 个宠物

---

## 二、测试场景设计

### 2.1 负载测试场景

#### 场景 1: 轻负载测试 (100 并发用户)
- **场景名称**: light_load
- **并发用户数**: 100
- **用户生成速率**: 10 用户/秒
- **运行时间**: 180 秒 (3 分钟)
- **测试端点**:
  - 用户登录
  - 查询预约列表
  - 查询商品订单列表
  - 浏览商品列表

#### 场景 2: 中负载测试 (500 并发用户)
- **场景名称**: medium_load
- **并发用户数**: 500
- **用户生成速率**: 25 用户/秒
- **运行时间**: 300 秒 (5 分钟)
- **测试端点**:
  - 用户登录
  - 创建服务预约
  - 创建商品订单
  - 查询预约列表
  - 查询商品订单列表
  - 浏览商品列表
  - 查看商品详情

#### 场景 3: 重负载测试 (1000 并发用户)
- **场景名称**: heavy_load
- **并发用户数**: 1000
- **用户生成速率**: 50 用户/秒
- **运行时间**: 600 秒 (10 分钟)
- **测试端点**:
  - 用户登录
  - 创建服务预约
  - 创建商品订单
  - 支付订单
  - 查询预约列表
  - 查询商品订单列表
  - 浏览商品列表
  - 查看商品详情
  - 订单发货
  - 确认收货

### 2.2 压力测试场景

#### 场景 1: 2 倍压力测试 (2000 并发用户)
- **场景名称**: stress_2x
- **并发用户数**: 2000
- **用户生成速率**: 100 用户/秒
- **运行时间**: 900 秒 (15 分钟)

#### 场景 2: 3 倍压力测试 (3000 并发用户)
- **场景名称**: stress_3x
- **并发用户数**: 3000
- **用户生成速率**: 150 用户/秒
- **运行时间**: 1200 秒 (20 分钟)

#### 场景 3: 崩溃点测试 (5000 并发用户)
- **场景名称**: stress_break
- **并发用户数**: 5000
- **用户生成速率**: 200 用户/秒
- **运行时间**: 1800 秒 (30 分钟)

### 2.3 并发测试场景

#### 场景 1: 登录接口并发测试
- **场景名称**: concurrent_login
- **并发用户数**: 500
- **用户生成速率**: 100 用户/秒 (快速 ramp-up)
- **运行时间**: 120 秒
- **思考时间**: 0.5-1 秒

#### 场景 2: 创建订单接口并发测试
- **场景名称**: concurrent_create_order
- **并发用户数**: 300
- **用户生成速率**: 60 用户/秒
- **运行时间**: 180 秒
- **思考时间**: 1-2 秒

#### 场景 3: 查询接口并发测试
- **场景名称**: concurrent_query
- **并发用户数**: 800
- **用户生成速率**: 150 用户/秒
- **运行时间**: 120 秒
- **思考时间**: 0.5-1.5 秒

#### 场景 4: 支付接口并发测试
- **场景名称**: concurrent_payment
- **并发用户数**: 200
- **用户生成速率**: 50 用户/秒
- **运行时间**: 180 秒
- **思考时间**: 2-4 秒

#### 场景 5: 混合场景并发测试
- **场景名称**: concurrent_mixed
- **并发用户数**: 600
- **用户生成速率**: 100 用户/秒
- **运行时间**: 300 秒
- **思考时间**: 1-3 秒

---

## 三、性能指标阈值

### 3.1 登录接口
- **最大响应时间**: ≤ 500ms
- **平均响应时间**: ≤ 300ms
- **最小吞吐量**: ≥ 50 RPS
- **最大错误率**: ≤ 1%
- **P50**: ≤ 250ms
- **P90**: ≤ 400ms
- **P95**: ≤ 450ms
- **P99**: ≤ 500ms

### 3.2 创建订单接口
- **最大响应时间**: ≤ 1000ms
- **平均响应时间**: ≤ 500ms
- **最小吞吐量**: ≥ 20 RPS
- **最大错误率**: ≤ 1%
- **P50**: ≤ 400ms
- **P90**: ≤ 800ms
- **P95**: ≤ 900ms
- **P99**: ≤ 1000ms

### 3.3 支付接口
- **最大响应时间**: ≤ 1000ms
- **平均响应时间**: ≤ 600ms
- **最小吞吐量**: ≥ 15 RPS
- **最大错误率**: ≤ 1%
- **P50**: ≤ 500ms
- **P90**: ≤ 800ms
- **P95**: ≤ 900ms
- **P99**: ≤ 1000ms

### 3.4 查询接口
- **最大响应时间**: ≤ 300ms
- **平均响应时间**: ≤ 150ms
- **最小吞吐量**: ≥ 100 RPS
- **最大错误率**: ≤ 1%
- **P50**: ≤ 100ms
- **P90**: ≤ 250ms
- **P95**: ≤ 280ms
- **P99**: ≤ 300ms

---

## 四、测试脚本配置

### 4.1 Locust 测试脚本

**文件位置**: `tests/performance/locustfile.py`

**测试类列表**:
- `UserLoginUser`: 用户登录接口测试
- `MerchantLoginUser`: 商家登录接口测试
- `CreateAppointmentUser`: 创建服务预约测试
- `CreateProductOrderUser`: 创建商品订单测试
- `QueryAppointmentsUser`: 查询预约列表测试
- `QueryProductOrdersUser`: 查询商品订单列表测试
- `OrderPaymentUser`: 订单支付测试
- `OrderShipmentUser`: 订单发货测试
- `OrderConfirmationUser`: 确认收货测试
- `ConcurrentOrderUser`: 并发订单创建测试
- `MixedOrderScenarioUser`: 混合场景测试

### 4.2 JMeter 测试脚本

**文件位置**: `tests/performance/jmeter/petshop_erp_performance_test.jmx`

**线程组配置**:
1. **负载测试线程组**
   - 线程数：`${__P(users,100)}` (可配置)
   - Ramp-up 时间：`${__P(ramp_time,60)}` (可配置)
   - 持续时间：`${__P(duration,300)}` (可配置)

2. **压力测试线程组**
   - 线程数：`${__P(users,2000)}` (可配置)
   - Ramp-up 时间：`${__P(ramp_time,120)}` (可配置)
   - 持续时间：`${__P(duration,900)}` (可配置)

3. **并发测试线程组**
   - 线程数：`${__P(users,500)}` (可配置)
   - Ramp-up 时间：`${__P(ramp_time,30)}` (可配置)
   - 持续时间：`${__P(duration,120)}` (可配置)

**监听器配置**:
- 摘要报告 (Summary Report)
- 聚合报告 (Aggregate Report)
- 响应时间图 (Response Time Graph)
- 察看结果树 (View Results Tree)

### 4.3 测试执行脚本

**文件位置**: `tests/performance/run_all_tests.py`

**使用方法**:
```bash
# 运行负载测试 - 轻负载
python tests/performance/run_all_tests.py --type load --scenario light_load

# 运行压力测试 - 2 倍压力
python tests/performance/run_all_tests.py --type stress --scenario stress_2x

# 运行并发测试 - 登录接口
python tests/performance/run_all_tests.py --type spike --scenario concurrent_login

# 运行所有场景
python tests/performance/run_all_tests.py --all

# 自定义参数
python tests/performance/run_all_tests.py --type load --users 200 --spawn-rate 20 --run-time 120s
```

---

## 五、测试执行记录

### 5.1 测试执行时间线

| 测试类型 | 场景名称 | 开始时间 | 结束时间 | 持续时间 | 状态 |
|----------|----------|----------|----------|----------|------|
| 负载测试 | light_load | - | - | - | 待执行 |
| 负载测试 | medium_load | - | - | - | 待执行 |
| 负载测试 | heavy_load | - | - | - | 待执行 |
| 压力测试 | stress_2x | - | - | - | 待执行 |
| 压力测试 | stress_3x | - | - | - | 待执行 |
| 压力测试 | stress_break | - | - | - | 待执行 |
| 并发测试 | concurrent_login | - | - | - | 待执行 |
| 并发测试 | concurrent_create_order | - | - | - | 待执行 |
| 并发测试 | concurrent_query | - | - | - | 待执行 |
| 并发测试 | concurrent_payment | - | - | - | 待执行 |
| 并发测试 | concurrent_mixed | - | - | - | 待执行 |

### 5.2 性能数据记录

#### 负载测试数据

| 场景 | 并发用户 | 总请求数 | 失败数 | 失败率 | 平均 RT | 最大 RT | 最小 RT | RPS |
|------|----------|----------|--------|--------|---------|---------|---------|-----|
| light_load | 100 | - | - | - | - | - | - | - |
| medium_load | 500 | - | - | - | - | - | - | - |
| heavy_load | 1000 | - | - | - | - | - | - | - |

#### 压力测试数据

| 场景 | 并发用户 | 总请求数 | 失败数 | 失败率 | 平均 RT | 最大 RT | 最小 RT | RPS |
|------|----------|----------|--------|--------|---------|---------|---------|-----|
| stress_2x | 2000 | - | - | - | - | - | - | - |
| stress_3x | 3000 | - | - | - | - | - | - | - |
| stress_break | 5000 | - | - | - | - | - | - | - |

#### 并发测试数据

| 场景 | 并发用户 | 总请求数 | 失败数 | 失败率 | 平均 RT | 最大 RT | 最小 RT | RPS |
|------|----------|----------|--------|--------|---------|---------|---------|-----|
| concurrent_login | 500 | - | - | - | - | - | - | - |
| concurrent_create_order | 300 | - | - | - | - | - | - | - |
| concurrent_query | 800 | - | - | - | - | - | - | - |
| concurrent_payment | 200 | - | - | - | - | - | - | - |
| concurrent_mixed | 600 | - | - | - | - | - | - | - |

---

## 六、性能瓶颈分析

### 6.1 响应时间分析

#### P50/P90/P95/P99 百分位分析
- **P50 (中位数)**: 50% 的请求响应时间
- **P90**: 90% 的请求响应时间
- **P95**: 95% 的请求响应时间
- **P99**: 99% 的请求响应时间

#### 响应时间分布图
```
[待测试完成后生成图表]
```

### 6.2 吞吐量分析

#### RPS 趋势图
```
[待测试完成后生成图表]
```

#### 并发用户数 vs RPS
```
[待测试完成后生成图表]
```

### 6.3 错误率分析

#### 错误类型统计
- HTTP 5xx 错误：待统计
- HTTP 4xx 错误：待统计
- 超时错误：待统计
- 连接错误：待统计

#### 错误率趋势图
```
[待测试完成后生成图表]
```

### 6.4 系统资源监控

#### CPU 使用率
- **警告阈值**: 70%
- **严重阈值**: 90%
- **实测峰值**: 待测试

#### 内存使用率
- **警告阈值**: 75%
- **严重阈值**: 90%
- **实测峰值**: 待测试

#### 磁盘 IO
- **警告阈值**: 80%
- **严重阈值**: 95%
- **实测峰值**: 待测试

#### 网络带宽
- **警告阈值**: 70%
- **严重阈值**: 90%
- **实测峰值**: 待测试

#### 数据库连接池
- **最大连接数**: 100
- **警告阈值**: 80%
- **实测峰值**: 待测试

---

## 七、性能瓶颈识别

### 7.1 潜在瓶颈点

#### 应用层
- [ ] JVM 内存配置是否合理
- [ ] 线程池配置是否充足
- [ ] 数据库连接池大小是否合适
- [ ] 缓存命中率是否达标
- [ ] 是否存在 N+1 查询问题

#### 数据库层
- [ ] 是否有慢查询 (>50ms)
- [ ] 索引是否合理
- [ ] 是否存在锁等待
- [ ] 表空间是否充足
- [ ] 是否有死锁风险

#### 网络层
- [ ] 带宽是否充足
- [ ] 网络延迟是否过高
- [ ] 是否有网络瓶颈

### 7.2 性能热点分析

#### 高耗时接口 Top 5
1. 待测试统计
2. 待测试统计
3. 待测试统计
4. 待测试统计
5. 待测试统计

#### 高错误率接口 Top 5
1. 待测试统计
2. 待测试统计
3. 待测试统计
4. 待测试统计
5. 待测试统计

---

## 八、优化建议

### 8.1 数据库优化

#### 索引优化
- [ ] 为高频查询字段添加索引
- [ ] 优化复合索引顺序
- [ ] 删除冗余索引
- [ ] 定期分析慢查询日志

#### 查询优化
- [ ] 重构 N+1 查询为批量查询
- [ ] 优化复杂 SQL 语句
- [ ] 使用查询缓存
- [ ] 避免深度分页

#### 连接池优化
- [ ] 配置 HikariCP 连接池参数
- [ ] 优化最大/最小连接数
- [ ] 配置连接超时和空闲回收

### 8.2 应用层优化

#### 缓存策略
- [ ] 配置 Redis 缓存
- [ ] 实现热点数据缓存
- [ ] 配置缓存过期策略
- [ ] 实现缓存预热

#### 异步处理
- [ ] 识别可异步的操作
- [ ] 配置线程池
- [ ] 实现@Async 异步方法
- [ ] 使用 CompletableFuture 异步编排

#### API 限流
- [ ] 集成 Sentinel/RateLimiter
- [ ] 配置 API 限流规则
- [ ] 实现降级策略

### 8.3 前端优化

#### 资源压缩
- [ ] 配置 CSS 压缩
- [ ] 配置 JS 压缩
- [ ] 图片压缩和优化
- [ ] HTML 压缩

#### 懒加载
- [ ] 实现路由懒加载
- [ ] 实现组件懒加载
- [ ] 实现图片懒加载

#### 缓存策略
- [ ] 配置浏览器缓存
- [ ] 配置 CDN 缓存策略
- [ ] 实现本地存储缓存

---

## 九、测试报告附件

### 9.1 报告文件清单

| 文件名 | 类型 | 描述 |
|--------|------|------|
| performance_report_*.html | HTML | Locust HTML 报告 |
| stats_*.csv | CSV | 请求统计数据 |
| failures_*.csv | CSV | 失败请求数据 |
| report_*.json | JSON | 详细性能分析报告 |
| summary_*.md | Markdown | 测试摘要报告 |

### 9.2 报告生成位置

所有报告文件生成在：`tests/performance/reports/`

### 9.3 查看报告

#### Locust HTML 报告
```bash
# 直接在浏览器打开
start tests\performance\reports\performance_report_*.html
```

#### JSON 分析报告
```bash
# 使用任意 JSON 查看器
code tests\performance\reports\report_*.json
```

---

## 十、测试执行步骤

### 10.1 测试前准备

1. **启动后端服务**
```bash
cd e:\g\petshop
./mvnw spring-boot:run
```

2. **确认后端服务运行正常**
```bash
curl http://localhost:8080/api/health
```

3. **准备测试数据**
- 确保数据库中存在测试用户、商品、服务
- 更新 `tests/performance/testdata/test_users.csv`

### 10.2 执行测试

```bash
# 执行单个场景
python tests/performance/run_all_tests.py --type load --scenario light_load

# 执行所有场景
python tests/performance/run_all_tests.py --all
```

### 10.3 监控测试过程

- 观察 Locust 输出日志
- 监控系统资源使用（CPU/内存/磁盘/网络）
- 监控数据库连接池状态
- 记录异常和错误

### 10.4 测试后分析

1. **查看 HTML 报告**
   - 打开生成的 HTML 报告
   - 分析响应时间分布
   - 查看吞吐量趋势
   - 检查错误率

2. **分析 JSON 报告**
   - 查看性能指标详情
   - 检查阈值违规
   - 阅读优化建议

3. **生成测试总结**
   - 填写测试数据表格
   - 绘制性能趋势图
   - 编写性能瓶颈分析
   - 制定优化计划

---

## 十一、结论

### 11.1 测试总结

[待测试完成后填写]

### 11.2 性能评估

[待测试完成后填写]

### 11.3 后续计划

[待测试完成后填写]

---

## 附录：测试命令速查

```bash
# 负载测试 - 100 并发
python tests/performance/run_all_tests.py --type load --scenario light_load

# 负载测试 - 500 并发
python tests/performance/run_all_tests.py --type load --scenario medium_load

# 负载测试 - 1000 并发
python tests/performance/run_all_tests.py --type load --scenario heavy_load

# 压力测试 - 2000 并发
python tests/performance/run_all_tests.py --type stress --scenario stress_2x

# 压力测试 - 3000 并发
python tests/performance/run_all_tests.py --type stress --scenario stress_3x

# 压力测试 - 5000 并发
python tests/performance/run_all_tests.py --type stress --scenario stress_break

# 并发测试 - 登录接口
python tests/performance/run_all_tests.py --type spike --scenario concurrent_login

# 并发测试 - 创建订单
python tests/performance/run_all_tests.py --type spike --scenario concurrent_create_order

# 并发测试 - 查询接口
python tests/performance/run_all_tests.py --type spike --scenario concurrent_query

# 并发测试 - 支付接口
python tests/performance/run_all_tests.py --type spike --scenario concurrent_payment

# 并发测试 - 混合场景
python tests/performance/run_all_tests.py --type spike --scenario concurrent_mixed

# 运行所有测试
python tests/performance/run_all_tests.py --all

# 自定义参数
python tests/performance/run_all_tests.py --type load --users 200 --spawn-rate 20 --run-time 120s
```

---

**报告生成时间**: 2026-04-26  
**报告版本**: v1.0  
**测试负责人**: 待填写  
**审核人**: 待填写
