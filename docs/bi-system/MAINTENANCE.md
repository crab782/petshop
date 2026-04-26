# BI 系统维护指南

## 目录

1. [日常维护](#日常维护)
2. [监控管理](#监控管理)
3. [备份恢复](#备份恢复)
4. [性能优化](#性能优化)
5. [故障处理](#故障处理)
6. [升级指南](#升级指南)

---

## 日常维护

### 每日检查清单

#### 1. 系统状态检查

**后端服务检查**：
```powershell
# 检查服务进程
jps -l | grep petshop

# 检查端口监听
netstat -ano | findstr :8080

# 检查健康状态
curl http://localhost:8080/actuator/health
```

**前端服务检查**：
```powershell
# 检查 Nginx 状态
nginx -t

# 检查端口监听
netstat -ano | findstr :80
```

**数据库检查**：
```sql
-- 检查数据库连接
SHOW PROCESSLIST;

-- 检查慢查询
SHOW VARIABLES LIKE 'slow_query_log';

-- 检查连接数
SHOW STATUS LIKE 'Threads_connected';
```

**Redis 检查**：
```bash
# 连接 Redis
redis-cli

# 检查状态
INFO

# 检查内存使用
INFO memory

# 检查键数量
DBSIZE
```

#### 2. 日志检查

**后端日志检查**：
```powershell
# 查看错误日志
grep ERROR logs/petshop.log | tail -20

# 查看警告日志
grep WARN logs/petshop.log | tail -20

# 查看 BI 相关日志
grep "com.petshop.service.bi" logs/petshop.log | tail -50

# 统计错误数量
grep -c ERROR logs/petshop.log
```

**关键错误模式**：
- `OutOfMemoryError`: 内存溢出
- `TimeoutException`: 超时异常
- `SQLException`: 数据库异常
- `ConnectException`: 连接异常

**前端日志检查**：
- 浏览器 Console 错误
- Nginx 访问日志
- Nginx 错误日志

#### 3. 数据采集任务检查

**检查采集任务状态**：
```sql
-- 查看采集任务
SELECT * FROM bi_collection_task ORDER BY updated_at DESC;

-- 查看最近采集日志
SELECT * FROM bi_collection_log 
WHERE created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)
ORDER BY created_at DESC 
LIMIT 20;

-- 查看失败的采集任务
SELECT * FROM bi_collection_log 
WHERE status = 'failed' 
AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR);
```

**处理失败任务**：
```sql
-- 重启失败的任务
UPDATE bi_collection_task 
SET status = 'pending', is_enabled = 1 
WHERE id = <task_id>;
```

#### 4. 告警检查

**查看未处理告警**：
```sql
SELECT * FROM bi_alert_log 
WHERE is_handled = 0 
ORDER BY created_at DESC;
```

**处理告警**：
1. 查看告警详情
2. 分析告警原因
3. 采取相应措施
4. 标记为已处理

```sql
UPDATE bi_alert_log 
SET is_handled = 1, 
    handled_at = NOW(), 
    handled_by = <admin_id>,
    remark = '处理说明'
WHERE id = <alert_id>;
```

### 每周维护任务

#### 1. 数据库维护

**清理过期数据**：
```sql
-- 清理 30 天前的采集日志
DELETE FROM bi_collection_log 
WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- 清理 90 天前的告警日志
DELETE FROM bi_alert_log 
WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- 优化表
OPTIMIZE TABLE bi_collection_log;
OPTIMIZE TABLE bi_alert_log;
OPTIMIZE TABLE bi_analysis_result;
```

**检查表健康**：
```sql
-- 检查表大小
SELECT 
    table_name,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.TABLES
WHERE table_schema = 'cg'
AND table_name LIKE 'bi_%'
ORDER BY (data_length + index_length) DESC;

-- 检查表碎片
SELECT 
    table_name,
    data_free,
    ROUND((data_free / 1024 / 1024), 2) AS 'Free (MB)'
FROM information_schema.TABLES
WHERE table_schema = 'cg'
AND table_name LIKE 'bi_%';
```

#### 2. 缓存清理

**Redis 缓存清理**：
```bash
# 查看缓存键
redis-cli KEYS "bi:*"

# 查看缓存大小
redis-cli DU bi:dashboard:overview

# 清理过期缓存
redis-cli KEYS "bi:*" | xargs redis-cli DEL

# 清理特定缓存
redis-cli DEL bi:dashboard:overview
redis-cli DEL bi:analysis:*
```

**程序缓存清理**：
```yaml
# 配置缓存过期时间
bi:
  analysis:
    cache-ttl: 3600  # 1 小时
  dashboard:
    cache-ttl: 300   # 5 分钟
```

#### 3. 性能分析

**慢查询分析**：
```sql
-- 查看慢查询日志
SELECT * FROM mysql.slow_log;

-- 分析慢查询
EXPLAIN SELECT * FROM bi_collection_log WHERE status = 'failed';

-- 优化建议
-- 1. 添加索引
-- 2. 优化 SQL
-- 3. 调整配置
```

**JVM 性能分析**：
```bash
# 查看堆内存使用
jstat -gc <pid> 1000

# 生成堆转储
jmap -dump:format=b,file=heap.hprof <pid>

# 分析线程
jstack <pid> > thread_dump.txt
```

### 每月维护任务

#### 1. 数据归档

**归档历史数据**：
```sql
-- 创建归档表
CREATE TABLE bi_collection_log_archive LIKE bi_collection_log;

-- 迁移历史数据
INSERT INTO bi_collection_log_archive
SELECT * FROM bi_collection_log
WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- 删除已归档数据
DELETE FROM bi_collection_log
WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
```

#### 2. 统计报表

**生成月度统计**：
```sql
-- 月度采集统计
SELECT 
    DATE_FORMAT(created_at, '%Y-%m') AS month,
    task_type,
    COUNT(*) AS total_count,
    SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) AS success_count,
    ROUND(SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS success_rate
FROM bi_collection_log
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
GROUP BY DATE_FORMAT(created_at, '%Y-%m'), task_type;

-- 月度告警统计
SELECT 
    DATE_FORMAT(created_at, '%Y-%m') AS month,
    alert_level,
    COUNT(*) AS total_count,
    SUM(CASE WHEN is_handled = 1 THEN 1 ELSE 0 END) AS handled_count
FROM bi_alert_log
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
GROUP BY DATE_FORMAT(created_at, '%Y-%m'), alert_level;
```

#### 3. 系统审计

**操作审计**：
```sql
-- 查看用户操作日志
SELECT * FROM log
WHERE action LIKE '%BI%'
AND created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
ORDER BY created_at DESC;
```

**权限审查**：
- 检查用户权限
- 审查角色配置
- 更新权限设置

---

## 监控管理

### 监控指标

#### 1. 系统资源监控

**CPU 监控**：
```bash
# Linux
top -p <pid>
vmstat 1 5

# Windows
Get-Process -Id <pid> | Select-Object CPU
```

**内存监控**：
```bash
# JVM 内存
jstat -gc <pid> 1000

# 系统内存
free -h
```

**磁盘监控**：
```bash
# 磁盘使用率
df -h

# 目录大小
du -sh /logs
```

#### 2. 应用性能监控

**响应时间监控**：
- 平均响应时间 < 500ms
- P95 响应时间 < 1s
- P99 响应时间 < 2s

**吞吐量监控**：
- QPS (每秒查询数)
- TPS (每秒事务数)

**错误率监控**：
- HTTP 错误率 < 0.1%
- 业务错误率 < 1%

#### 3. 数据库监控

**连接池监控**：
```sql
-- 当前连接数
SHOW STATUS LIKE 'Threads_connected';

-- 最大连接数
SHOW VARIABLES LIKE 'max_connections';

-- 连接使用率
SELECT 
    (SELECT VARIABLE_VALUE FROM information_schema.GLOBAL_STATUS 
     WHERE VARIABLE_NAME = 'Threads_connected') * 100.0 /
    (SELECT VARIABLE_VALUE FROM information_schema.GLOBAL_VARIABLES 
     WHERE VARIABLE_NAME = 'max_connections') AS usage_percent;
```

**慢查询监控**：
```sql
-- 开启慢查询日志
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- 查看慢查询
SELECT * FROM mysql.slow_log;
```

### 监控工具

#### Prometheus + Grafana

**Prometheus 配置**：
```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'petshop-bi'
    static_configs:
      - targets: ['localhost:8080']
    metrics_path: '/actuator/prometheus'
```

**Grafana 仪表板**：
- JVM 监控面板
- 数据库监控面板
- 业务指标面板

#### Spring Boot Admin

**配置**：
```xml
<!-- 添加依赖 -->
<dependency>
    <groupId>de.codecentric</groupId>
    <artifactId>spring-boot-admin-starter-client</artifactId>
    <version>2.7.0</version>
</dependency>
```

```yaml
# 配置 SBA 客户端
spring:
  boot:
    admin:
      client:
        url: http://localhost:9090
      instance:
        name: petshop-bi
```

### 告警配置

#### 告警规则

**系统告警**：
```yaml
# CPU 使用率 > 80%
- alert: HighCPUUsage
  expr: process_cpu_usage > 0.8
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "CPU 使用率过高"

# 内存使用率 > 80%
- alert: HighMemoryUsage
  expr: jvm_memory_used_bytes / jvm_memory_max_bytes > 0.8
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "内存使用率过高"

# 磁盘使用率 > 90%
- alert: HighDiskUsage
  expr: node_filesystem_avail_bytes / node_filesystem_size_bytes < 0.1
  for: 5m
  labels:
    severity: critical
  annotations:
    summary: "磁盘空间不足"
```

**业务告警**：
```yaml
# 采集任务失败率 > 10%
- alert: HighCollectionFailureRate
  expr: rate(bi_collection_failed_total[5m]) / rate(bi_collection_total[5m]) > 0.1
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "采集任务失败率过高"

# 告警未处理数量 > 10
- alert: UnhandledAlerts
  expr: bi_alert_unhandled_total > 10
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "未处理告警过多"
```

#### 告警通知

**邮件通知配置**：
```yaml
spring:
  mail:
    host: smtp.qq.com
    port: 587
    username: alert@petshop.com
    password: xxxxxxx
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true

bi:
  alert:
    notification:
      email:
        enabled: true
        recipients:
          - admin@petshop.com
          - ops@petshop.com
```

**钉钉通知配置**：
```yaml
bi:
  alert:
    notification:
      dingtalk:
        enabled: true
        webhook: https://oapi.dingtalk.com/robot/send?access_token=xxx
        secret: xxx
```

---

## 备份恢复

### 备份策略

#### 备份类型

**完整备份**：
- 频率：每周一次
- 保留：4 周
- 内容：完整数据库

**增量备份**：
- 频率：每天一次
- 保留：7 天
- 内容：变更数据

**实时备份**：
- 方式：主从复制
- 延迟：< 1 分钟

### 备份操作

#### 数据库备份

**MySQL 备份**：
```powershell
# 完整备份
mysqldump -h localhost -u root -p \
  --single-transaction \
  --routines \
  --triggers \
  cg > backup_$(date +%Y%m%d).sql

# 压缩备份
mysqldump -h localhost -u root -p cg | gzip > backup_$(date +%Y%m%d).sql.gz

# 增量备份（使用 binlog）
# 确保开启 binlog
[mysqld]
log-bin=mysql-bin
binlog-format=ROW
```

**自动化备份脚本**：
```powershell
# backup_daily.ps1
$backupDir = "E:\backups\mysql"
$date = Get-Date -Format "yyyyMMdd"
$backupFile = "$backupDir\bi_backup_$date.sql"

# 创建备份目录
if (!(Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir
}

# 执行备份
mysqldump -h localhost -u root -p123456 cg > $backupFile

# 压缩备份
Compress-Archive -Path $backupFile -DestinationPath "$backupFile.zip"

# 删除原始文件
Remove-Item $backupFile

# 清理 7 天前的备份
Get-ChildItem $backupDir -Filter "*.zip" | 
    Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-7) } | 
    Remove-Item
```

**定时任务**：
```powershell
# 添加到 Windows 任务计划程序
$action = New-ScheduledTaskAction -Execute "PowerShell.exe" `
    -Argument "-File E:\scripts\backup_daily.ps1"
$trigger = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -TaskName "BI Database Backup" `
    -Action $action -Trigger $trigger -User "SYSTEM"
```

#### 文件备份

**备份内容**：
- 配置文件
- 日志文件
- 导出文件

**备份脚本**：
```powershell
# backup_files.ps1
$backupDir = "E:\backups\files"
$date = Get-Date -Format "yyyyMMdd"

# 备份配置文件
Copy-Item "E:\g\petshop\src\main\resources\application*.yml" `
    "$backupDir\config_$date" -Recurse

# 备份日志文件
Copy-Item "E:\g\petshop\logs\*.log" `
    "$backupDir\logs_$date" -Recurse
```

### 恢复操作

#### 数据库恢复

**从备份恢复**：
```powershell
# 解压备份
gunzip backup_20240101.sql.gz

# 恢复数据库
mysql -h localhost -u root -p cg < backup_20240101.sql
```

**从 binlog 恢复**：
```bash
# 查看 binlog
mysqlbinlog mysql-bin.000001 > binlog.sql

# 恢复指定时间段的数据
mysqlbinlog --start-datetime="2024-01-01 00:00:00" \
            --stop-datetime="2024-01-01 23:59:59" \
            mysql-bin.000001 | mysql -u root -p
```

**验证恢复**：
```sql
-- 检查数据量
SELECT COUNT(*) FROM bi_collection_log;
SELECT COUNT(*) FROM bi_alert_log;

-- 检查数据完整性
SELECT * FROM bi_collection_log ORDER BY created_at DESC LIMIT 10;
```

#### 应用恢复

**回滚版本**：
```powershell
# 停止服务
Stop-Process -Name java

# 备份当前版本
Copy-Item petshop-1.0.0.jar petshop-1.0.0.jar.backup

# 恢复旧版本
Copy-Item petshop-0.9.0.jar petshop-1.0.0.jar

# 启动服务
java -jar petshop-1.0.0.jar
```

### 灾难恢复

#### 恢复流程

1. **评估损失**
   - 确定故障范围
   - 评估数据丢失情况

2. **制定方案**
   - 选择备份版本
   - 制定恢复步骤

3. **执行恢复**
   - 恢复数据库
   - 恢复应用
   - 验证功能

4. **验证测试**
   - 功能测试
   - 数据验证
   - 性能测试

#### 恢复时间目标 (RTO)

- 关键业务：< 1 小时
- 重要业务：< 4 小时
- 一般业务：< 24 小时

#### 恢复点目标 (RPO)

- 关键业务：< 5 分钟
- 重要业务：< 1 小时
- 一般业务：< 24 小时

---

## 性能优化

### 数据库优化

#### 索引优化

**添加索引**：
```sql
-- 为常用查询字段添加索引
CREATE INDEX idx_collection_status ON bi_collection_log(status);
CREATE INDEX idx_collection_created_at ON bi_collection_log(created_at);
CREATE INDEX idx_alert_level ON bi_alert_log(alert_level);
CREATE INDEX idx_alert_is_handled ON bi_alert_log(is_handled);
CREATE INDEX idx_alert_created_at ON bi_alert_log(created_at);

-- 复合索引
CREATE INDEX idx_alert_level_handled ON bi_alert_log(alert_level, is_handled);
```

**索引分析**：
```sql
-- 查看索引使用情况
SHOW INDEX FROM bi_collection_log;

-- 分析查询
EXPLAIN SELECT * FROM bi_collection_log 
WHERE status = 'failed' 
AND created_at > '2024-01-01';
```

#### SQL 优化

**优化前**：
```sql
SELECT * FROM bi_collection_log 
WHERE DATE_FORMAT(created_at, '%Y-%m') = '2024-01';
```

**优化后**：
```sql
SELECT * FROM bi_collection_log 
WHERE created_at >= '2024-01-01 00:00:00' 
AND created_at < '2024-02-01 00:00:00';
```

**使用覆盖索引**：
```sql
-- 只查询需要的字段
SELECT id, task_name, status 
FROM bi_collection_log 
WHERE status = 'success';
```

#### 配置优化

**MySQL 配置**：
```ini
[mysqld]
# 内存配置
innodb_buffer_pool_size = 4G
innodb_log_file_size = 512M

# 连接配置
max_connections = 500
thread_cache_size = 50

# 查询缓存
query_cache_size = 128M
query_cache_type = 1

# 慢查询
slow_query_log = 1
long_query_time = 2
```

### 应用优化

#### 缓存优化

**多级缓存策略**：
```java
// 一级缓存：本地缓存
@Cacheable(value = "bi:dashboard", key = "#root.methodName")
public Map<String, Object> getOverviewData() {
    // 查询数据库
}

// 二级缓存：Redis 缓存
@Cacheable(value = "bi:analysis", key = "#type + #startDate + #endDate")
public Map<String, Object> getAnalysisData(String type, String startDate, String endDate) {
    // 查询数据库
}
```

**缓存预热**：
```java
@Component
public class CacheWarmer implements ApplicationRunner {
    
    @Override
    public void run(ApplicationArguments args) {
        // 预热常用数据
        biDashboardService.getOverviewData();
        biAnalysisService.getHotSellingProducts(10);
    }
}
```

#### 异步处理

**异步采集**：
```java
@Async
public void executeCollectionTask(Long taskId) {
    // 异步执行采集任务
    biCollectionService.collectData(taskId);
}
```

**批量处理**：
```java
@Transactional
public void batchInsertLogs(List<BiCollectionLog> logs) {
    // 批量插入
    int batchSize = 1000;
    for (int i = 0; i < logs.size(); i += batchSize) {
        List<BiCollectionLog> batch = logs.subList(
            i, Math.min(i + batchSize, logs.size()));
        biCollectionLogMapper.insertBatch(batch);
    }
}
```

#### 连接池优化

**HikariCP 配置**：
```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      leak-detection-threshold: 60000
```

### 前端优化

#### 打包优化

**Vite 配置**：
```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['vue', 'vue-router', 'pinia'],
          'element-plus': ['element-plus'],
          'echarts': ['echarts']
        }
      }
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  }
})
```

#### 懒加载

**路由懒加载**：
```typescript
const routes = [
  {
    path: '/bi/dashboard',
    component: () => import('@/views/admin/bi/dashboard/index.vue')
  },
  {
    path: '/bi/analysis',
    component: () => import('@/views/admin/bi/analysis/index.vue')
  }
]
```

**组件懒加载**：
```vue
<template>
  <component :is="chartComponent" />
</template>

<script setup>
const chartComponent = defineAsyncComponent(() => 
  import('@/components/Chart.vue')
)
</script>
```

#### 虚拟滚动

**大数据列表优化**：
```vue
<template>
  <el-table
    :data="visibleData"
    height="600"
    @scroll="handleScroll"
  >
    <!-- 列定义 -->
  </el-table>
</template>

<script setup>
// 只渲染可见区域数据
const visibleData = computed(() => {
  return data.slice(startIndex, endIndex)
})
</script>
```

---

## 故障处理

### 常见问题

#### 1. 内存溢出

**症状**：
```
java.lang.OutOfMemoryError: Java heap space
```

**处理步骤**：
1. 生成堆转储：`jmap -dump:format=b,file=heap.hprof <pid>`
2. 使用 MAT 分析堆转储
3. 查找内存泄漏点
4. 修复代码或增加内存

**临时方案**：
```bash
java -Xmx4g -Xms2g -jar petshop.jar
```

#### 2. CPU 占用过高

**症状**：
- CPU 使用率持续 > 90%
- 系统响应缓慢

**处理步骤**：
1. 使用 `top` 命令找到占用 CPU 高的进程
2. 使用 `jstack` 生成线程dump
3. 分析线程状态，查找死循环或耗时操作
4. 优化代码或重启服务

#### 3. 数据库连接池耗尽

**症状**：
```
CannotGetJdbcConnectionException: Failed to obtain JDBC Connection
```

**处理步骤**：
1. 检查当前连接数：`SHOW PROCESSLIST`
2. 查找长时间未释放的连接
3. 检查代码中的连接泄漏
4. 调整连接池配置

**临时方案**：
```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 50
```

#### 4. 磁盘空间不足

**症状**：
```
No space left on device
```

**处理步骤**：
1. 查找大文件：`du -ah | sort -rh | head -20`
2. 清理日志文件
3. 清理临时文件
4. 扩容磁盘

### 应急响应

#### 故障分级

**P0 - 严重故障**：
- 系统完全不可用
- 数据丢失或损坏
- 响应时间：< 15 分钟

**P1 - 重大故障**：
- 核心功能不可用
- 大面积用户受影响
- 响应时间：< 30 分钟

**P2 - 一般故障**：
- 部分功能不可用
- 小范围用户受影响
- 响应时间：< 2 小时

**P3 - 轻微故障**：
- 非核心功能异常
- 个别用户受影响
- 响应时间：< 24 小时

#### 应急流程

1. **故障发现**
   - 监控告警
   - 用户反馈
   - 主动巡检

2. **故障响应**
   - 确认故障
   - 评估影响
   - 通知相关人员

3. **故障处理**
   - 临时恢复
   - 根因分析
   - 永久修复

4. **故障复盘**
   - 编写报告
   - 总结经验
   - 改进措施

---

## 升级指南

### 版本升级

#### 升级准备

1. **备份数据**
   - 完整备份数据库
   - 备份配置文件
   - 备份当前版本

2. **阅读发布说明**
   - 查看变更日志
   - 了解不兼容变更
   - 准备迁移脚本

3. **测试环境验证**
   - 在测试环境升级
   - 执行完整测试
   - 验证功能正常

#### 升级步骤

**后端升级**：
```powershell
# 1. 停止服务
Stop-Process -Name java

# 2. 备份当前版本
Copy-Item petshop-1.0.0.jar petshop-1.0.0.jar.backup

# 3. 部署新版本
Copy-Item petshop-1.1.0.jar petshop-1.0.0.jar

# 4. 执行数据库迁移
mysql -u root -p cg < migrations/upgrade_1.0_to_1.1.sql

# 5. 启动服务
java -jar petshop-1.1.0.jar

# 6. 验证升级
curl http://localhost:8080/actuator/health
```

**前端升级**：
```powershell
# 1. 更新依赖
cd petshop-vue
npm update

# 2. 重新编译
npm run build

# 3. 部署新版本
# 替换 Nginx 的 dist 目录
```

### 回滚方案

**回滚条件**：
- 升级失败
- 严重 bug 影响业务
- 性能严重下降

**回滚步骤**：
```powershell
# 1. 停止服务
Stop-Process -Name java

# 2. 恢复数据库
mysql -u root -p cg < backup_20240101.sql

# 3. 恢复旧版本
Copy-Item petshop-1.0.0.jar.backup petshop-1.0.0.jar

# 4. 启动服务
java -jar petshop-1.0.0.jar
```

---

## 附录

### 相关文档

- [用户指南](./USER_GUIDE.md)
- [API 文档](./API_DOCUMENTATION.md)
- [部署指南](./DEPLOYMENT.md)

### 维护日历

| 周期 | 任务 | 负责人 |
|------|------|--------|
| 每日 | 系统状态检查 | 值班人员 |
| 每日 | 日志检查 | 值班人员 |
| 每日 | 告警处理 | 值班人员 |
| 每周 | 数据库清理 | DBA |
| 每周 | 缓存清理 | 运维 |
| 每周 | 性能分析 | 开发 |
| 每月 | 数据归档 | DBA |
| 每月 | 统计报表 | 分析 |
| 每月 | 系统审计 | 安全 |
| 每季 | 备份恢复演练 | 运维 |
| 每年 | 系统升级 | 全体 |

### 联系方式

**技术支持**：
- 邮箱：support@petshop.com
- 电话：400-xxx-xxxx
- 值班时间：7x24 小时

**紧急联系人**：
- 张三：138-xxxx-xxxx（开发负责人）
- 李四：139-xxxx-xxxx（运维负责人）
- 王五：136-xxxx-xxxx（DBA 负责人）

### 版本信息

- 文档版本：v1.0
- 最后更新：2024-01-01
- 适用系统版本：BI System v1.0
