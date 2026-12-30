# 快速启动指南（数据库优化与监控体系专题）

> 说明（2026-12-30）：本文是 2026-04-26 的「任务 14.3 & 14.6 - 数据库优化与监控体系建设」专题指南，不是通用项目启动入口。通用运行方式见根目录 `README.md`。文中数据库名已按当前开发配置修正为 `cg`；`migrations/` 下的 SQL 不属于 Flyway 自动加载路径，执行前请核对。

## 任务 14.3 & 14.6 - 数据库优化与监控体系建设

**版本**: 1.0.0  
**更新日期**: 2026-04-26

---

## 一、快速部署（5 分钟）

### 1.1 前置条件

确保已安装以下软件：
- ✅ Docker Desktop（Windows）
- ✅ MySQL 8.0+
- ✅ Java 17+
- ✅ PowerShell 7+

### 1.2 一键部署监控栈

```powershell
# 进入项目根目录（按实际检出路径）
cd petshop

# 启动监控栈（包含 Prometheus + Grafana + Alertmanager + Exporters）
docker-compose -f docker-compose-monitoring.yml up -d

# 查看服务状态
docker-compose -f docker-compose-monitoring.yml ps

# 预期输出：
# NAME                      STATUS              PORTS
# petshop-prometheus        Up (healthy)        0.0.0.0:9090->9090/tcp
# petshop-grafana          Up (healthy)        0.0.0.0:3000->3000/tcp
# petshop-alertmanager     Up (healthy)        0.0.0.0:9093->9093/tcp
# petshop-node-exporter    Up (healthy)        0.0.0.0:9100->9100/tcp
# petshop-mysql-exporter   Up (healthy)        0.0.0.0:9104->9104/tcp
# petshop-redis-exporter   Up (healthy)        0.0.0.0:9121->9121/tcp
```

### 1.3 访问监控界面

打开浏览器访问：

| 服务 | URL | 账号/密码 |
|------|-----|-----------|
| 📊 **Grafana** | http://localhost:3000 | admin / admin123 |
| 🔍 **Prometheus** | http://localhost:9090 | 无需认证 |
| 🔔 **Alertmanager** | http://localhost:9093 | 无需认证 |

---

## 二、数据库优化（10 分钟）

### 2.1 执行索引优化

```powershell
# 1. 备份数据库（重要！）
mysqldump -u root -p cg > backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql

# 2. 执行索引优化脚本
mysql -u root -p cg < migrations/V20260426__optimize_indexes.sql

# 3. 验证索引创建成功
mysql -u root -p -e "
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS COLUMNS
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = 'cg'
  AND TABLE_NAME IN ('merchant', 'service', 'product', 'appointment', 'product_order')
GROUP BY TABLE_NAME, INDEX_NAME
ORDER BY TABLE_NAME, INDEX_NAME;
"

# 4. 分析和优化表
mysql -u root -p -e "
ANALYZE TABLE appointment, product_order, merchant, service, product;
OPTIMIZE TABLE appointment, product_order, merchant, service, product;
"
```

### 2.2 配置慢查询日志

**Windows (my.ini)**:

```ini
[mysqld]
slow_query_log = 1
slow_query_log_file = D:/mysql/logs/slow.log
long_query_time = 1
log_queries_not_using_indexes = 1
```

重启 MySQL 服务：
```powershell
Restart-Service MySQL80
```

### 2.3 验证优化效果

```powershell
# 执行性能对比测试
mysql -u root -p cg -e "
-- 测试 1：商家查询（优化前 vs 优化后）
EXPLAIN SELECT * FROM merchant WHERE status = 'approved' ORDER BY created_at DESC LIMIT 20;

-- 测试 2：预约查询（使用复合索引）
EXPLAIN SELECT * FROM appointment 
WHERE merchant_id = 1 AND status = 'pending' 
ORDER BY appointment_time DESC LIMIT 20;

-- 测试 3：订单统计（使用覆盖索引）
EXPLAIN SELECT merchant_id, COUNT(*), SUM(total_price) 
FROM appointment 
WHERE created_at >= '2026-04-01' 
GROUP BY merchant_id;
"
```

---

## 三、配置告警通知

### 3.1 配置邮件通知

编辑 `monitoring/alertmanager.yml`:

```yaml
global:
  smtp_smarthost: 'smtp.example.com:587'
  smtp_from: 'alertmanager@petshop.com'
  smtp_auth_username: 'your-email@example.com'
  smtp_auth_password: 'your-password'
```

### 3.2 重启 Alertmanager

```powershell
docker-compose -f docker-compose-monitoring.yml restart alertmanager
```

### 3.3 测试告警

```powershell
# 在 Prometheus 中触发测试告警
curl -X POST http://localhost:9090/api/v1/admin/tsdb/delete_series \
  --data-urlencode "match[]={alertname='ApplicationDown'}"

# 或者手动创建测试告警
curl -X POST http://localhost:9093/api/v1/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "alerts": [{
      "labels": {
        "alertname": "TestAlert",
        "severity": "warning",
        "instance": "test"
      },
      "annotations": {
        "summary": "测试告警",
        "description": "这是一条测试告警"
      },
      "startsAt": "'$(Get-Date -Format 'c')'",
      "endsAt": "'$( (Get-Date).AddMinutes(5).ToString('c') )'"
    }]
  }'
```

---

## 四、验证监控数据

### 4.1 验证 Prometheus 数据收集

访问 Prometheus: http://localhost:9090

执行以下查询：

```
# 应用是否在线
up{application="petshop-backend"}

# JVM 堆内存使用
jvm_memory_used_bytes{area="heap"}

# 连接池活跃连接数
hikaricp_connections_active{pool="PetShopHikariCP"}

# API 请求速率
rate(http_server_requests_seconds_count[5m])
```

### 4.2 验证 Grafana 仪表盘

1. 登录 Grafana: http://localhost:3000 (admin / admin123)
2. 进入 "PetShop" 文件夹
3. 查看 "PetShop 系统监控" 仪表盘
4. 确认所有面板都有数据显示

### 4.3 验证 Actuator 端点

> 注意：`src/main/resources/application.yml` 默认设置 `management.server.port: -1`（关闭 Actuator Web 端点），`docker-compose-monitoring.yml` 的 `app` 服务未覆盖该项。若需要在 8080 端口暴露 Actuator，启动时需设置环境变量 `MANAGEMENT_SERVER_PORT=8080`，否则下列命令会返回连接失败。

```powershell
# 健康检查（需先启用 Actuator Web 端点）
curl http://localhost:8080/actuator/health

# 查看指标
curl http://localhost:8080/actuator/metrics

# Prometheus 格式指标
curl http://localhost:8080/actuator/prometheus
```

---

## 五、常用操作

### 5.1 查看日志

```powershell
# Prometheus 日志
docker-compose -f docker-compose-monitoring.yml logs -f prometheus

# Grafana 日志
docker-compose -f docker-compose-monitoring.yml logs -f grafana

# 应用日志
docker-compose -f docker-compose-monitoring.yml logs -f app
```

### 5.2 停止监控栈

```powershell
# 停止所有服务
docker-compose -f docker-compose-monitoring.yml down

# 停止并删除数据卷（谨慎使用！）
docker-compose -f docker-compose-monitoring.yml down -v
```

### 5.3 重启服务

```powershell
# 重启单个服务
docker-compose -f docker-compose-monitoring.yml restart prometheus
docker-compose -f docker-compose-monitoring.yml restart grafana

# 重启所有服务
docker-compose -f docker-compose-monitoring.yml restart
```

### 5.4 更新配置

```powershell
# Prometheus 配置热加载
curl -X POST http://localhost:9090/-/reload

# Grafana 配置更新（需要重启）
docker-compose -f docker-compose-monitoring.yml restart grafana

# Alertmanager 配置热加载
curl -X POST http://localhost:9093/-/reload
```

---

## 六、故障排查

### 6.1 Prometheus 无法收集数据

**问题**: Prometheus  Targets 显示红色

**解决方案**:
```powershell
# 1. 检查服务是否运行
docker-compose -f docker-compose-monitoring.yml ps

# 2. 查看 Prometheus 配置
curl http://localhost:9090/api/v1/status/config

# 3. 检查目标状态
curl http://localhost:9090/api/v1/targets

# 4. 验证应用 Actuator 端点
curl http://localhost:8080/actuator/prometheus
```

### 6.2 Grafana 无数据显示

**问题**: Grafana 仪表盘显示 "No data"

**解决方案**:
```powershell
# 1. 验证数据源配置
curl http://localhost:3000/api/datasources -u admin:admin123

# 2. 检查 Prometheus 是否有数据
curl 'http://localhost:9090/api/v1/query?query=up'

# 3. 验证时间范围（确保选择最近时间）
# 在 Grafana 中选择 "Last 1 hour"

# 4. 重启 Grafana
docker-compose -f docker-compose-monitoring.yml restart grafana
```

### 6.3 数据库索引未生效

**问题**: EXPLAIN 显示未使用索引

**解决方案**:
```sql
-- 1. 分析表更新统计信息
ANALYZE TABLE appointment;
ANALYZE TABLE product_order;

-- 2. 检查索引是否存在
SHOW INDEX FROM appointment;
SHOW INDEX FROM product_order;

-- 3. 强制使用索引
SELECT * FROM appointment 
USE INDEX (idx_merchant_status_time)
WHERE merchant_id = 1 AND status = 'pending';

-- 4. 优化表
OPTIMIZE TABLE appointment;
```

### 6.4 告警未触发

**问题**: 达到阈值但未收到告警

**解决方案**:
```powershell
# 1. 检查告警规则
curl http://localhost:9090/api/v1/rules

# 2. 检查 Alertmanager 状态
curl http://localhost:9093/api/v1/status

# 3. 查看待发送告警
curl http://localhost:9093/api/v1/alerts

# 4. 测试邮件配置
# 在 alertmanager.yml 中添加测试接收器
```

---

## 七、性能调优

### 7.1 Prometheus 性能优化

编辑 `monitoring/prometheus.yml`:

```yaml
global:
  scrape_interval: 30s  # 增加抓取间隔（默认 15s）
  evaluation_interval: 30s

# 调整保留策略
command:
  - '--storage.tsdb.retention.time=7d'  # 减少保留时间
  - '--storage.tsdb.retention.size=2GB'  # 限制存储大小
```

### 7.2 Grafana 性能优化

编辑 `monitoring/grafana-dashboard.yml`:

```yaml
providers:
  - updateIntervalSeconds: 60  # 增加更新间隔
```

### 7.3 数据库连接池优化

根据实际负载调整 `application.yml`:

```yaml
spring:
  datasource:
    hikari:
      # 低负载环境
      minimum-idle: 5
      maximum-pool-size: 20
      
      # 高负载环境
      # minimum-idle: 20
      # maximum-pool-size: 100
```

---

## 八、监控指标说明

### 8.1 关键指标

| 指标名称 | 类型 | 告警阈值 | 说明 |
|----------|------|----------|------|
| `up` | Gauge | = 0 | 应用是否在线 |
| `jvm_memory_used_bytes` | Gauge | > 85% | JVM 内存使用率 |
| `hikaricp_connections_active` | Gauge | > 80% | 连接池使用率 |
| `http_server_requests_seconds_bucket` | Histogram | P95 > 1s | API 响应时间 |
| `rate(http_server_requests_seconds_count{status=~"5.."})` | Rate | > 5% | 5xx 错误率 |

### 8.2 推荐查询

```promql
# 应用在线状态
up{application="petshop-backend"}

# API P95 响应时间
histogram_quantile(0.95, rate(http_server_requests_seconds_bucket[5m]))

# 连接池使用率
hikaricp_connections_active / hikaricp_connections_max

# JVM 内存使用率
jvm_memory_used_bytes{area="heap"} / jvm_memory_max_bytes{area="heap"}

# 慢查询速率
rate(mysql_global_status_slow_queries[5m])
```

---

## 九、最佳实践

### 9.1 日常检查清单

每天检查：
- [ ] Grafana 仪表盘无红色告警
- [ ] Prometheus Targets 全部绿色
- [ ] 慢查询日志无新增慢查询
- [ ] 数据库连接池使用率 < 80%

每周检查：
- [ ] 分析慢查询日志
- [ ] 检查索引使用情况
- [ ] 审查告警规则有效性
- [ ] 清理过期监控数据

每月检查：
- [ ] 执行表优化（ANALYZE/OPTIMIZE）
- [ ] 审查性能基准
- [ ] 更新监控仪表盘
- [ ] 进行告警演练

### 9.2 告警分级处理

**P0 - 紧急告警**（立即处理）:
- 应用宕机
- 数据库宕机
- 系统资源耗尽

**P1 - 警告告警**（2 小时内处理）:
- API 响应时间过长
- 连接池使用率过高
- 内存使用率过高

**P2 - 信息告警**（24 小时内处理）:
- 业务指标异常
- 非关键功能异常

---

## 十、联系支持

如遇到问题，请：

1. 查看文档：`TASK_COMPLETION_SUMMARY.md`
2. 检查日志：`docker-compose logs -f <service>`
3. 联系团队：dev-team@petshop.com

---

**快速启动指南版本**: 1.0.0  
**最后更新**: 2026-04-26  
**维护者**: PetShop 技术团队
