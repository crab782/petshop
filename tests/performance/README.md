# BI 实时数据压力测试

## 概述

本测试计划用于验证 BI 实时数据功能的性能，包括实时指标 API、地域数据 API 的压力测试。

## 测试环境要求

### 软件要求
- **JMeter**: 5.6.3 或更高版本
- **PowerShell**: 7.0 或更高版本
- **Java**: JDK 17 或更高版本

### 安装 JMeter

1. 下载 JMeter: https://jmeter.apache.org/download_jmeter.cgi
2. 解压到本地目录
3. 将 JMeter 的 `bin` 目录添加到系统 PATH 环境变量

验证安装:
```powershell
jmeter --version
```

## 测试场景

### 1. 实时指标 API 压力测试
- GET /api/admin/bi/realtime/metrics
- GET /api/admin/bi/realtime/gmv
- GET /api/admin/bi/realtime/orders

### 2. 地域数据 API 压力测试
- GET /api/admin/bi/regions/stats
- GET /api/admin/bi/regions/heatmap

## 测试参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| 并发用户数 | 100 | 同时发起请求的虚拟用户数 |
| 循环次数 | 10 | 每个用户执行的循环次数 |
| Ramp-up 时间 | 10 秒 | 启动所有线程的时间 |
| 基础 URL | http://localhost:8080 | 后端服务地址 |

## 性能目标

- API 响应时间 < 200ms
- WebSocket 推送延迟 < 1s
- 支持 100+ 并发连接
- 错误率 < 0.1%

## 执行测试

### 方法 1: 使用 PowerShell 脚本（推荐）

```powershell
# 进入测试目录
cd tests\performance

# 执行测试（使用默认参数）
.\run-bi-stress-test.ps1

# 自定义参数执行
.\run-bi-stress-test.ps1 `
    -Threads 200 `
    -RampUp 20 `
    -Loops 20 `
    -BaseUrl "http://localhost:8080" `
    -AdminUsername "admin" `
    -AdminPassword "admin123"
```

### 方法 2: 使用 JMeter GUI

```powershell
# 打开 JMeter GUI
jmeter -t bi-realtime-stress-test.jmx

# 在 GUI 中配置参数并运行
```

### 方法 3: 使用 JMeter 命令行

```powershell
# 执行测试
jmeter -n -t bi-realtime-stress-test.jmx -l results.jtl -j jmeter.log

# 生成 HTML 报告
jmeter --generate-html report --input-jtl results.jtl
```

## 测试结果

测试完成后，结果将保存在 `results` 目录下：

- `results_<timestamp>.jtl` - 原始测试结果（CSV 格式）
- `jmeter_<timestamp>.log` - JMeter 运行日志
- `report_<timestamp>/` - HTML 测试报告

### 查看报告

```powershell
# 打开 HTML 报告
start results\report_<timestamp>\index.html
```

## 结果分析

### 关键指标

1. **响应时间**
   - 平均响应时间
   - 最小/最大响应时间
   - 90% 响应时间（P90）

2. **吞吐量**
   - TPS（每秒事务数）
   - 总请求数

3. **错误率**
   - 成功/失败请求数
   - 错误率百分比

### 性能瓶颈识别

如果测试结果未达到性能目标，请检查：

1. **数据库性能**
   - 慢查询日志
   - 索引优化
   - 连接池配置

2. **缓存性能**
   - Redis 缓存命中率
   - 缓存过期策略

3. **应用性能**
   - JVM 内存配置
   - 线程池配置
   - 代码性能优化

## 优化建议

### 1. 数据库优化
- 为常用查询字段添加索引
- 使用数据库连接池
- 优化复杂查询 SQL

### 2. 缓存优化
- 增加缓存 TTL
- 使用多级缓存
- 预热缓存数据

### 3. 应用优化
- 异步处理非关键路径
- 批量查询减少数据库访问
- 使用 DTO 减少数据传输量

## 注意事项

1. **测试前准备**
   - 确保后端服务正在运行
   - 确保数据库有足够的测试数据
   - 确保管理员账号可用

2. **测试环境**
   - 建议在独立的测试环境中执行
   - 避免在生产环境中执行压力测试
   - 监控服务器资源使用情况

3. **测试数据**
   - 测试数据应具有代表性
   - 避免使用过少的数据导致缓存命中率过高
   - 定期更新测试数据

## 故障排查

### JMeter 无法连接到服务器

1. 检查后端服务是否运行
2. 检查防火墙设置
3. 验证 URL 是否正确

### 认证失败

1. 检查管理员账号密码是否正确
2. 检查 JWT Token 是否有效
3. 查看后端日志排查问题

### 响应时间过长

1. 检查数据库性能
2. 检查 Redis 缓存
3. 查看应用日志排查慢查询

## 相关文档

- [BI 实时数据 API 文档](../../docs/bi/realtime-api.md)
- [BI 实时数据功能说明](../../docs/bi/realtime-data-guide.md)
- [性能优化指南](../../docs/BI_PERFORMANCE_OPTIMIZATION.md)
