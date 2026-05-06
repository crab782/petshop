# 生产环境部署文档

## 目录

- [概述](#概述)
- [生产环境配置](#生产环境配置)
- [数据库备份策略](#数据库备份策略)
- [迁移执行计划](#迁移执行计划)
- [回滚方案](#回滚方案)
- [监控和告警配置](#监控和告警配置)
- [常见问题](#常见问题)

## 概述

生产环境是面向真实用户的正式环境，需要确保高可用性、高性能和安全性。本文档提供了生产环境的配置、部署、监控和运维方法。

### 环境架构

```
┌────────────────────────────────────────────────────────────────┐
│                      生产环境架构                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────┐         ┌──────────────┐                   │
│  │   CDN        │         │   WAF        │                   │
│  │  (静态资源)   │         │  (防火墙)     │                   │
│  └──────┬───────┘         └──────┬───────┘                   │
│         │                        │                            │
│         └────────┬───────────────┘                            │
│                  │                                            │
│         ┌────────▼────────┐                                   │
│         │  Load Balancer  │                                   │
│         │    (负载均衡)    │                                   │
│         └────────┬────────┘                                   │
│                  │                                            │
│    ┌─────────────┼─────────────┐                             │
│    │             │             │                             │
│  ┌─▼────┐     ┌─▼────┐     ┌─▼────┐                         │
│  │ App1 │     │ App2 │     │ App3 │                         │
│  └──┬───┘     └──┬───┘     └──┬───┘                         │
│     │            │            │                              │
│     └────────────┼────────────┘                              │
│                  │                                            │
│         ┌────────▼────────┐                                   │
│         │  Master-Slave   │                                   │
│         │   (MySQL 主从)  │                                   │
│         └─────────────────┘                                   │
│                                                                │
│         ┌─────────────────┐                                   │
│         │ Redis Cluster   │                                   │
│         └─────────────────┘                                   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 环境信息

| 组件 | 版本 | 配置 | 数量 | 用途 |
|------|------|------|------|------|
| 应用服务器 | CentOS 7.x | 8核16GB | 3+ | 运行后端服务 |
| 数据库主库 | MySQL 8.x | 16核64GB | 1 | 主数据库 |
| 数据库从库 | MySQL 8.x | 16核64GB | 2 | 读写分离 |
| Redis 集群 | Redis 6.0+ | 8核32GB | 6 | 缓存集群 |
| 负载均衡 | Nginx | 4核8GB | 2 | 负载均衡 |
| 监控服务器 | Prometheus | 4核8GB | 1 | 监控告警 |

## 生产环境配置

### 服务器规格

#### 应用服务器

| 配置项 | 推荐值 | 说明 |
|--------|--------|------|
| CPU | 8核+ | 高并发处理 |
| 内存 | 16GB+ | JVM 堆内存 8GB |
| 磁盘 | 200GB SSD | 应用日志和临时文件 |
| 网络 | 万兆网卡 | 高带宽网络 |

#### 数据库服务器

| 配置项 | 推荐值 | 说明 |
|--------|--------|------|
| CPU | 16核+ | 数据库计算 |
| 内存 | 64GB+ | InnoDB 缓冲池 |
| 磁盘 | 1TB NVMe SSD | 高速存储 |
| 网络 | 万兆网卡 | 低延迟网络 |

### 数据库配置

#### MySQL 主从配置

**主库配置** (`/etc/my.cnf`)：

```ini
[mysqld]
# 服务器标识
server-id = 1
log-bin = mysql-bin
binlog-format = ROW

# 基本配置
port = 3306
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
default-storage-engine = InnoDB

# InnoDB 配置
innodb_buffer_pool_size = 48G
innodb_log_file_size = 1G
innodb_flush_log_at_trx_commit = 1
innodb_flush_method = O_DIRECT
innodb_file_per_table = 1

# 连接配置
max_connections = 2000
max_connect_errors = 10000
wait_timeout = 28800
interactive_timeout = 28800

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 1

# 二进制日志
binlog_cache_size = 1M
max_binlog_size = 500M
expire_logs_days = 7

# GTID 配置
gtid_mode = ON
enforce_gtid_consistency = ON

# 半同步复制
plugin-load = "rpl_semi_sync_master=semisync_master.so"
rpl_semi_sync_master_enabled = 1
rpl_semi_sync_master_timeout = 1000
```

**从库配置** (`/etc/my.cnf`)：

```ini
[mysqld]
# 服务器标识
server-id = 2
log-bin = mysql-bin
binlog-format = ROW
relay-log = relay-bin
read-only = 1

# 基本配置（与主库相同）
port = 3306
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

# InnoDB 配置（与主库相同）
innodb_buffer_pool_size = 48G
innodb_log_file_size = 1G

# GTID 配置
gtid_mode = ON
enforce_gtid_consistency = ON

# 半同步复制
plugin-load = "rpl_semi_sync_slave=semisync_slave.so"
rpl_semi_sync_slave_enabled = 1
```

#### Redis 集群配置

**Redis 配置** (`/etc/redis.conf`)：

```conf
# 集群配置
cluster-enabled yes
cluster-config-file nodes.conf
cluster-node-timeout 5000
cluster-require-full-coverage yes

# 基本配置
bind 0.0.0.0
port 6379
protected-mode yes

# 密码认证
requirepass your_strong_password
masterauth your_strong_password

# 内存配置
maxmemory 24gb
maxmemory-policy allkeys-lru

# 持久化配置
save 900 1
save 300 10
save 60 10000

appendonly yes
appendfilename "appendonly.aof"
appendfsync everysec

# 性能优化
tcp-backlog 511
tcp-keepalive 300
timeout 0

# 日志配置
loglevel notice
logfile /var/log/redis/redis.log
```

### 应用配置

#### JVM 参数优化

```bash
# 编辑 /etc/systemd/system/petshop.service
ExecStart=/usr/bin/java \
  -Xms8g \
  -Xmx8g \
  -XX:+UseG1GC \
  -XX:MaxGCPauseMillis=200 \
  -XX:+HeapDumpOnOutOfMemoryError \
  -XX:HeapDumpPath=/var/log/petshop/heap_dump.hprof \
  -XX:+PrintGCDetails \
  -XX:+PrintGCDateStamps \
  -Xloggc:/var/log/petshop/gc.log \
  -Dspring.profiles.active=prod \
  -jar /opt/petshop/petshop.jar
```

#### Spring Boot 配置

`application-prod.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://master-db:3306,slave-db1:3306,slave-db2:3306/petshop?useUnicode=true&characterEncoding=utf-8&useSSL=true&serverTimezone=Asia/Shanghai&autoReconnect=true&failOverReadOnly=false&roundRobinLoadBalance=true
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      minimum-idle: 20
      maximum-pool-size: 100
      idle-timeout: 300000
      connection-timeout: 30000
      max-lifetime: 1200000
      connection-test-query: SELECT 1
      leak-detection-threshold: 60000
  
  redis:
    cluster:
      nodes:
        - redis-node1:6379
        - redis-node2:6379
        - redis-node3:6379
        - redis-node4:6379
        - redis-node5:6379
        - redis-node6:6379
      max-redirects: 3
    password: ${REDIS_PASSWORD}
    lettuce:
      pool:
        max-active: 100
        max-idle: 50
        min-idle: 10
        max-wait: 3000ms
  
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
        format_sql: false
  
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: false
    validate-on-migrate: true
    clean-disabled: true

server:
  port: 8080
  compression:
    enabled: true
    mime-types: application/json,text/html,text/xml,text/plain,text/css,text/javascript,application/javascript
  http2:
    enabled: true

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: when-authorized
  metrics:
    export:
      prometheus:
        enabled: true

logging:
  level:
    root: INFO
    com.petshop: INFO
  file:
    name: /var/log/petshop/application.log
  logback:
    rollingpolicy:
      max-file-size: 100MB
      max-history: 30
      total-size-cap: 10GB
```

### 负载均衡配置

**Nginx 负载均衡配置**：

```nginx
upstream backend {
    least_conn;
    server app1:8080 weight=1 max_fails=3 fail_timeout=30s;
    server app2:8080 weight=1 max_fails=3 fail_timeout=30s;
    server app3:8080 weight=1 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

server {
    listen 80;
    server_name api.petshop.com;
    
    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.petshop.com;
    
    # SSL 配置
    ssl_certificate /etc/nginx/ssl/api.petshop.com.crt;
    ssl_certificate_key /etc/nginx/ssl/api.petshop.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # 安全头
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # API 代理
    location /api/ {
        proxy_pass http://backend/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";
        
        # 超时配置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # 缓冲配置
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
    }
    
    # 健康检查
    location /actuator/health {
        proxy_pass http://backend/actuator/health;
        access_log off;
    }
    
    # 限流配置
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;
    }
}
```

## 数据库备份策略

### 备份策略

| 备份类型 | 频率 | 保留时间 | 存储位置 |
|---------|------|---------|---------|
| 全量备份 | 每天 1 次 | 30 天 | 异地存储 |
| 增量备份 | 每小时 1 次 | 7 天 | 本地 + 异地 |
| 二进制日志 | 实时 | 7 天 | 本地 + 异地 |
| 配置备份 | 每周 1 次 | 90 天 | 异地存储 |

### 备份脚本

#### 全量备份脚本

创建 `/opt/scripts/mysql_full_backup.sh`：

```bash
#!/bin/bash

# 配置变量
BACKUP_DIR="/data/backup/mysql"
MYSQL_USER="backup"
MYSQL_PASSWORD="backup_password"
DATABASE="petshop"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/${DATABASE}_full_${DATE}.sql.gz"

# 创建备份目录
mkdir -p ${BACKUP_DIR}

# 执行全量备份
mysqldump -u${MYSQL_USER} -p${MYSQL_PASSWORD} \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  --master-data=2 \
  --flush-logs \
  ${DATABASE} | gzip > ${BACKUP_FILE}

# 检查备份是否成功
if [ $? -eq 0 ]; then
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Full backup completed: ${BACKUP_FILE}" >> ${BACKUP_DIR}/backup.log
    
    # 上传到异地存储
    aws s3 cp ${BACKUP_FILE} s3://petshop-backup/mysql/full/
    
    # 删除 30 天前的备份
    find ${BACKUP_DIR} -name "*_full_*.sql.gz" -mtime +30 -delete
else
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Full backup failed!" >> ${BACKUP_DIR}/backup.log
    exit 1
fi
```

#### 增量备份脚本

创建 `/opt/scripts/mysql_incremental_backup.sh`：

```bash
#!/bin/bash

# 配置变量
BACKUP_DIR="/data/backup/mysql"
MYSQL_USER="backup"
MYSQL_PASSWORD="backup_password"
DATE=$(date +%Y%m%d_%H%M%S)

# 刷新日志
mysqladmin -u${MYSQL_USER} -p${MYSQL_PASSWORD} flush-logs

# 复制二进制日志
BINLOG_DIR="/var/lib/mysql"
LATEST_BINLOG=$(ls -t ${BINLOG_DIR}/mysql-bin.* | head -n 1)

# 备份二进制日志
cp ${BINLOG_DIR}/mysql-bin.* ${BACKUP_DIR}/binlog/

# 上传到异地存储
aws s3 sync ${BACKUP_DIR}/binlog/ s3://petshop-backup/mysql/binlog/

echo "$(date '+%Y-%m-%d %H:%M:%S') - Incremental backup completed" >> ${BACKUP_DIR}/backup.log
```

### 定时任务配置

编辑 crontab：

```bash
# 每天凌晨 2 点执行全量备份
0 2 * * * /opt/scripts/mysql_full_backup.sh

# 每小时执行增量备份
0 * * * * /opt/scripts/mysql_incremental_backup.sh
```

### 备份验证

#### 验证备份完整性

```bash
# 检查备份文件
ls -lh /data/backup/mysql/

# 验证备份文件可读
gunzip -c /data/backup/mysql/petshop_full_*.sql.gz | head -n 20

# 测试恢复（在测试环境）
mysql -u root -p test_petshop < /data/backup/mysql/petshop_full_*.sql
```

## 迁移执行计划

### 迁移前检查

#### 1. 代码检查

- [ ] 所有单元测试通过
- [ ] 集成测试通过
- [ ] 代码审查完成
- [ ] 安全审计完成
- [ ] 性能测试通过

#### 2. 数据库检查

- [ ] 数据库备份完成
- [ ] 迁移脚本已测试
- [ ] 数据一致性验证
- [ ] 索引优化完成
- [ ] 慢查询优化完成

#### 3. 环境检查

- [ ] 生产服务器已准备
- [ ] 网络配置正确
- [ ] SSL 证书已安装
- [ ] 监控系统已配置
- [ ] 告警规则已配置

#### 4. 回滚准备

- [ ] 回滚脚本已准备
- [ ] 回滚流程已测试
- [ ] 数据库快照已创建
- [ ] 旧版本代码已备份

### 迁移步骤

#### 阶段一：准备阶段（T-1 天）

```bash
# 1. 通知用户维护时间
# 通过邮件、短信、站内信等方式通知用户

# 2. 创建数据库快照
aws rds create-db-snapshot \
  --db-instance-identifier petshop-prod \
  --db-snapshot-identifier petshop-prod-$(date +%Y%m%d)

# 3. 备份当前版本
cp -r /opt/petshop /opt/petshop_backup_$(date +%Y%m%d)

# 4. 准备新版本文件
scp target/petshop.jar prod-server:/opt/petshop/petshop_new.jar
```

#### 阶段二：维护窗口（T 时刻）

```bash
# 1. 停止应用服务
sudo systemctl stop petshop

# 2. 验证服务已停止
curl http://localhost:8080/actuator/health

# 3. 执行数据库迁移
mysql -u root -p petshop < migrations/new_migration.sql

# 4. 验证数据库迁移
mysql -u root -p petshop -e "SELECT * FROM flyway_schema_history ORDER BY installed_rank DESC LIMIT 5"

# 5. 更新应用
mv /opt/petshop/petshop_new.jar /opt/petshop/petshop.jar

# 6. 启动应用服务
sudo systemctl start petshop

# 7. 验证服务启动
curl http://localhost:8080/actuator/health

# 8. 执行烟雾测试
./scripts/smoke-test.sh
```

#### 阶段三：验证阶段（T+30 分钟）

```bash
# 1. 检查应用日志
tail -f /var/log/petshop/application.log

# 2. 检查错误日志
grep -i error /var/log/petshop/application.log

# 3. 验证关键功能
# - 用户登录
# - 商品浏览
# - 下单流程
# - 支付流程

# 4. 检查监控指标
# - CPU 使用率
# - 内存使用率
# - 数据库连接数
# - 响应时间

# 5. 通知用户服务恢复
```

### 迁移后验证

#### 功能验证清单

- [ ] 用户可以正常登录
- [ ] 商品列表正常显示
- [ ] 商品详情正常显示
- [ ] 购物车功能正常
- [ ] 下单流程正常
- [ ] 支付功能正常
- [ ] 订单查询正常
- [ ] 用户中心正常

#### 性能验证

```bash
# 使用 Apache Bench 进行压力测试
ab -n 10000 -c 100 https://api.petshop.com/api/products

# 使用 JMeter 进行性能测试
jmeter -n -t performance_test.jmx -l results.jtl

# 检查响应时间
curl -w "@curl-format.txt" -o /dev/null -s https://api.petshop.com/api/products
```

## 回滚方案

### 快速回滚

#### 应用回滚

```bash
# 1. 停止当前服务
sudo systemctl stop petshop

# 2. 恢复旧版本
cp /opt/petshop_backup_*/petshop.jar /opt/petshop/petshop.jar

# 3. 启动服务
sudo systemctl start petshop

# 4. 验证服务
curl http://localhost:8080/actuator/health
```

#### 数据库回滚

```bash
# 1. 停止应用服务
sudo systemctl stop petshop

# 2. 恢复数据库快照
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier petshop-prod \
  --db-snapshot-identifier petshop-prod-$(date +%Y%m%d)

# 3. 等待数据库恢复完成

# 4. 验证数据库连接
mysql -u root -p -e "SELECT 1"

# 5. 启动应用服务
sudo systemctl start petshop
```

### 完整回滚流程

#### 回滚决策标准

以下情况需要立即回滚：

1. **严重错误**：应用无法启动或频繁崩溃
2. **数据错误**：数据丢失或数据不一致
3. **性能问题**：响应时间超过阈值（> 5 秒）
4. **安全问题**：发现安全漏洞
5. **用户投诉**：大量用户反馈功能异常

#### 回滚步骤

```bash
# 1. 通知团队回滚决定
# 通过企业微信、钉钉等方式通知

# 2. 停止应用服务
sudo systemctl stop petshop

# 3. 备份当前状态（用于问题分析）
cp /var/log/petshop/application.log /var/log/petshop/application_rollback_$(date +%Y%m%d).log

# 4. 执行数据库回滚
mysql -u root -p petshop < /opt/scripts/rollback_$(date +%Y%m%d).sql

# 5. 恢复旧版本应用
cp /opt/petshop_backup_$(date +%Y%m%d)/petshop.jar /opt/petshop/petshop.jar

# 6. 启动应用服务
sudo systemctl start petshop

# 7. 验证服务
./scripts/smoke-test.sh

# 8. 通知用户服务恢复
```

## 监控和告警配置

### Prometheus 配置

#### prometheus.yml

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

rule_files:
  - /etc/prometheus/rules/*.yml

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

  - job_name: 'petshop-app'
    metrics_path: '/actuator/prometheus'
    static_configs:
      - targets:
        - app1:8080
        - app2:8080
        - app3:8080
    relabel_configs:
      - source_labels: [__address__]
        target_label: instance
        regex: '([^:]+):\d+'
        replacement: '$1'

  - job_name: 'mysql'
    static_configs:
      - targets: ['mysql-exporter:9104']

  - job_name: 'redis'
    static_configs:
      - targets: ['redis-exporter:9121']

  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx-exporter:9113']

  - job_name: 'node'
    static_configs:
      - targets:
        - node1:9100
        - node2:9100
        - node3:9100
```

### 告警规则

#### alert-rules.yml

```yaml
groups:
  - name: petshop-alerts
    rules:
      # 应用告警
      - alert: ApplicationDown
        expr: up{job="petshop-app"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "应用实例 {{ $labels.instance }} 已下线"
          description: "应用实例 {{ $labels.instance }} 已经超过 1 分钟无法访问"

      - alert: HighErrorRate
        expr: rate(http_server_requests_seconds_count{status=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "应用错误率过高"
          description: "应用 5xx 错误率超过 5%，当前值: {{ $value }}"

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, rate(http_server_requests_seconds_bucket[5m])) > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "应用响应时间过长"
          description: "95% 的请求响应时间超过 2 秒，当前值: {{ $value }}s"

      # JVM 告警
      - alert: HighMemoryUsage
        expr: jvm_memory_used_bytes{area="heap"} / jvm_memory_max_bytes{area="heap"} > 0.9
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "JVM 堆内存使用率过高"
          description: "JVM 堆内存使用率超过 90%，当前值: {{ $value | humanizePercentage }}"

      - alert: HighGCOverhead
        expr: rate(jvm_gc_pause_seconds_sum[5m]) > 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "GC 开销过高"
          description: "GC 时间占比超过 50%，当前值: {{ $value }}s/s"

      # 数据库告警
      - alert: MySQLDown
        expr: mysql_up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "MySQL 数据库已下线"
          description: "MySQL 数据库已经超过 1 分钟无法访问"

      - alert: MySQLTooManyConnections
        expr: mysql_global_status_threads_connected / mysql_global_variables_max_connections > 0.8
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "MySQL 连接数过高"
          description: "MySQL 连接数使用率超过 80%，当前值: {{ $value | humanizePercentage }}"

      - alert: MySQLSlowQueries
        expr: rate(mysql_global_status_slow_queries[5m]) > 10
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "MySQL 慢查询过多"
          description: "MySQL 慢查询数量超过 10/分钟，当前值: {{ $value }}/s"

      # Redis 告警
      - alert: RedisDown
        expr: redis_up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Redis 服务已下线"
          description: "Redis 服务已经超过 1 分钟无法访问"

      - alert: RedisHighMemoryUsage
        expr: redis_memory_used_bytes / redis_memory_max_bytes > 0.9
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Redis 内存使用率过高"
          description: "Redis 内存使用率超过 90%，当前值: {{ $value | humanizePercentage }}"

      # 系统告警
      - alert: HighCPUUsage
        expr: 100 - (avg by(instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "CPU 使用率过高"
          description: "实例 {{ $labels.instance }} CPU 使用率超过 80%，当前值: {{ $value }}%"

      - alert: HighDiskUsage
        expr: (node_filesystem_size_bytes - node_filesystem_avail_bytes) / node_filesystem_size_bytes > 0.85
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "磁盘使用率过高"
          description: "实例 {{ $labels.instance }} 磁盘使用率超过 85%，当前值: {{ $value | humanizePercentage }}"
```

### AlertManager 配置

#### alertmanager.yml

```yaml
global:
  resolve_timeout: 5m
  smtp_smarthost: 'smtp.example.com:587'
  smtp_from: 'alertmanager@example.com'
  smtp_auth_username: 'alertmanager@example.com'
  smtp_auth_password: 'your_password'

route:
  group_by: ['alertname', 'cluster', 'service']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 12h
  receiver: 'team-email'
  routes:
    - match:
        severity: critical
      receiver: 'team-email-critical'
    - match:
        severity: warning
      receiver: 'team-email'

receivers:
  - name: 'team-email'
    email_configs:
      - to: 'team@example.com'
        send_resolved: true

  - name: 'team-email-critical'
    email_configs:
      - to: 'team-critical@example.com'
        send_resolved: true
    webhook_configs:
      - url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=your_key'
        send_resolved: true

inhibit_rules:
  - source_match:
      severity: 'critical'
    target_match:
      severity: 'warning'
    equal: ['alertname', 'cluster', 'service']
```

### Grafana 仪表板

#### 应用监控仪表板

导入 Grafana 仪表板：

1. JVM Micrometer Dashboard: ID 4701
2. Spring Boot Statistics: ID 12900
3. MySQL Overview: ID 7362
4. Redis Dashboard: ID 11835

## 常见问题

### 1. 应用启动失败

**问题**：应用无法启动或启动后立即退出。

**解决方案**：

1. 检查日志：
```bash
sudo journalctl -u petshop -n 100
```

2. 检查 JVM 内存配置：
```bash
free -h
```

3. 检查数据库连接：
```bash
mysql -h master-db -u petshop -p
```

### 2. 数据库主从同步失败

**问题**：从库无法同步主库数据。

**解决方案**：

1. 检查复制状态：
```sql
SHOW SLAVE STATUS\G
```

2. 检查网络连接：
```bash
telnet master-db 3306
```

3. 重新配置复制：
```sql
STOP SLAVE;
CHANGE MASTER TO MASTER_HOST='master-db', MASTER_USER='repl', MASTER_PASSWORD='password', MASTER_AUTO_POSITION=1;
START SLAVE;
```

### 3. Redis 集群故障

**问题**：Redis 集群节点下线或数据丢失。

**解决方案**：

1. 检查集群状态：
```bash
redis-cli -c cluster info
```

2. 检查节点状态：
```bash
redis-cli -c cluster nodes
```

3. 重新添加节点：
```bash
redis-cli --cluster add-node new-node:6379 existing-node:6379
```

### 4. 性能问题

**问题**：应用响应缓慢或超时。

**解决方案**：

1. 检查系统资源：
```bash
top
free -h
df -h
```

2. 检查 JVM 状态：
```bash
jstat -gc <pid> 1000 10
```

3. 检查数据库慢查询：
```sql
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

4. 检查 Redis 慢查询：
```bash
redis-cli slowlog get 10
```

## 生产环境部署检查清单

在完成生产环境部署后，请确认以下事项：

- [ ] 所有服务器已准备就绪
- [ ] 数据库主从已配置
- [ ] Redis 集群已配置
- [ ] 应用已部署并启动
- [ ] 负载均衡已配置
- [ ] SSL 证书已安装
- [ ] 监控系统已配置
- [ ] 告警规则已配置
- [ ] 备份策略已配置
- [ ] 回滚方案已测试
- [ ] 性能测试已通过
- [ ] 安全审计已完成

## 参考资料

- [Spring Boot 生产环境部署](https://docs.spring.io/spring-boot/docs/current/reference/html/deployment.html)
- [MySQL 生产环境最佳实践](https://dev.mysql.com/doc/mysql-security-excerpt/8.0/en/)
- [Redis 集群生产环境部署](https://redis.io/topics/cluster-tutorial)
- [Prometheus 最佳实践](https://prometheus.io/docs/practices/)
- [Grafana 仪表板最佳实践](https://grafana.com/docs/grafana/latest/best-practices/)
