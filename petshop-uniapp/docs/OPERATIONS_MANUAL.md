# 宠物服务平台移动端 (petshop-uniapp) - 运维手册

**版本号**: v1.0.0  
**文档版本**: v1.0  
**更新日期**: 2026-05-06  
**维护团队**: DevOps Team

---

## 目录

1. [系统架构说明](#系统架构说明)
2. [监控指标和告警](#监控指标和告警)
3. [日常运维操作](#日常运维操作)
4. [故障处理流程](#故障处理流程)
5. [性能优化建议](#性能优化建议)
6. [扩容方案](#扩容方案)

---

## 系统架构说明

### 1. 整体架构

```
┌─────────────────────────────────────────────────────────┐
│                     用户层                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │  H5 用户   │  │ 小程序用户 │  │  App 用户  │              │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘              │
│       │             │             │                     │
│       └─────────────┴─────────────┘                     │
│                     │                                   │
│              ┌──────▼──────┐                            │
│              │    CDN      │ 静态资源加速                │
│              └──────┬──────┘                            │
└─────────────────────┼───────────────────────────────────┘
                      │
              ┌───────▼───────┐
              │  负载均衡 SLB  │
              └───────┬───────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼───────┐ ┌──▼────────┐ ┌──▼────────┐
│  Web 服务器 1   │ │ Web 服务器 2 │ │ Web 服务器 3 │
│   (Nginx)     │ │  (Nginx)  │ │  (Nginx)  │
└───────┬───────┘ └───┬───────┘ └───┬───────┘
        │             │             │
        └─────────────┼─────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
┌───────▼───────┐           ┌───────▼───────┐
│   API 网关     │           │   消息队列    │
│  (Kong/Nginx) │           │  (RabbitMQ)   │
└───────┬───────┘           └───────────────┘
        │
┌───────┴───────────────────────────────┐
│             后端服务层                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐
│  │ 用户服务  │  │ 商品服务  │  │ 订单服务  │
│  └──────────┘  └──────────┘  └──────────┘
│  ┌──────────┐  ┌──────────┐  ┌──────────┐
│  │ 支付服务  │  │ 预约服务  │  │ 消息服务  │
│  └──────────┘  └──────────┘  └──────────┘
└─────────────────────────────────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
┌───────▼───────┐           ┌───────▼───────┐
│  MySQL 主从   │           │  Redis 集群   │
│  (主 + 从 + 备) │           │ (哨兵模式)    │
└───────────────┘           └───────────────┘
```

### 2. 技术栈

#### 2.1 前端技术栈

| 技术 | 版本 | 用途 |
|-----|------|------|
| Vue.js | 3.4.x | 前端框架 |
| uni-app | 3.0.x | 跨平台框架 |
| TypeScript | 5.4.x | 类型系统 |
| Pinia | 2.1.x | 状态管理 |
| Vant | 4.8.x | UI 组件库 |
| Vite | 5.2.x | 构建工具 |

#### 2.2 后端技术栈

| 技术 | 版本 | 用途 |
|-----|------|------|
| Spring Boot | 3.2.x | 后端框架 |
| Spring Cloud | 2023.x | 微服务框架 |
| MyBatis-Plus | 3.5.x | ORM 框架 |
| MySQL | 8.0.x | 关系数据库 |
| Redis | 5.0.x | 缓存数据库 |
| RabbitMQ | 3.9.x | 消息队列 |
| Elasticsearch | 7.x | 搜索引擎 |

#### 2.3 运维技术栈

| 技术 | 版本 | 用途 |
|-----|------|------|
| Docker | 20.x | 容器化 |
| Kubernetes | 1.28.x | 容器编排 |
| Nginx | 1.20.x | Web 服务器 |
| Prometheus | 2.x | 监控系统 |
| Grafana | 9.x | 可视化 |
| ELK | 7.x | 日志系统 |
| Jenkins | 2.x | CI/CD |

### 3. 网络架构

```
┌─────────────────────────────────────────┐
│              公网区域                    │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │           WAF 防火墙             │   │
│  └─────────────┬───────────────────┘   │
│                │                        │
│  ┌─────────────▼───────────────────┐   │
│  │         负载均衡 SLB             │   │
│  │    (公网 IP: 123.45.67.89)      │   │
│  └─────────────┬───────────────────┘   │
└────────────────┼───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│              DMZ 区域                   │
│                                         │
│  ┌─────────────┐     ┌─────────────┐   │
│  │  Web 服务器 1  │     │  Web 服务器 2  │   │
│  │ 192.168.1.10│     │ 192.168.1.11│   │
│  └─────────────┘     └─────────────┘   │
└────────────────┼───────────────────────┘
                 │
┌────────────────▼───────────────────────┐
│              内网区域                   │
│                                         │
│  ┌─────────────┐     ┌─────────────┐   │
│  │  API 服务器 1  │     │  API 服务器 2  │   │
│  │ 192.168.2.10│     │ 192.168.2.11│   │
│  └─────────────┘     └─────────────┘   │
│                                         │
│  ┌─────────────┐     ┌─────────────┐   │
│  │  MySQL 主库  │ ──→ │  MySQL 从库  │   │
│  │ 192.168.3.10│     │ 192.168.3.11│   │
│  └─────────────┘     └─────────────┘   │
│                                         │
│  ┌─────────────┐     ┌─────────────┐   │
│  │ Redis Master│ ──→ │ Redis Slave │   │
│  │ 192.168.4.10│     │ 192.168.4.11│   │
│  └─────────────┘     └─────────────┘   │
└─────────────────────────────────────────┘
```

---

## 监控指标和告警

### 1. 应用监控

#### 1.1 核心指标

| 指标 | 描述 | 告警阈值 | 检查频率 |
|-----|------|---------|---------|
| **HTTP 请求成功率** | API 接口请求成功比例 | < 99% (P1) < 95% (P0) | 1 分钟 |
| **HTTP 请求延迟** | API 接口平均响应时间 | P95 > 500ms (P2) P95 > 1s (P1) | 1 分钟 |
| **错误率** | 应用错误发生比例 | > 1% (P2) > 5% (P1) | 1 分钟 |
| **QPS** | 每秒请求数 | 突增 200% (P2) | 1 分钟 |
| **活跃用户数** | 当前在线用户数 | 突降 50% (P2) | 5 分钟 |

#### 1.2 业务指标

| 指标 | 描述 | 告警阈值 | 检查频率 |
|-----|------|---------|---------|
| **订单量** | 每分钟订单数量 | 突降 80% (P1) | 5 分钟 |
| **支付成功率** | 支付成功比例 | < 98% (P1) | 5 分钟 |
| **登录成功率** | 用户登录成功比例 | < 95% (P2) | 5 分钟 |
| **转化率** | 下单转化率 | 突降 50% (P2) | 15 分钟 |

### 2. 系统监控

#### 2.1 服务器指标

| 指标 | 描述 | 告警阈值 | 检查频率 |
|-----|------|---------|---------|
| **CPU 使用率** | 服务器 CPU 使用比例 | > 80% (P2) > 90% (P1) | 1 分钟 |
| **内存使用率** | 服务器内存使用比例 | > 85% (P2) > 95% (P1) | 1 分钟 |
| **磁盘使用率** | 磁盘空间使用比例 | > 85% (P2) > 95% (P1) | 5 分钟 |
| **磁盘 IO** | 磁盘读写延迟 | > 100ms (P2) | 1 分钟 |
| **网络带宽** | 网络流量使用 | > 80% (P2) | 1 分钟 |
| **TCP 连接数** | 当前 TCP 连接数 | > 10000 (P2) | 1 分钟 |

#### 2.2 中间件指标

**MySQL**:
| 指标 | 告警阈值 | 检查频率 |
|-----|---------|---------|
| 连接数使用率 | > 80% (P2) | 1 分钟 |
| 慢查询数量 | > 10/分钟 (P2) | 1 分钟 |
| 主从延迟 | > 10 秒 (P1) | 1 分钟 |
| QPS | > 5000 (P2) | 1 分钟 |
| 锁等待时间 | > 5 秒 (P2) | 1 分钟 |

**Redis**:
| 指标 | 告警阈值 | 检查频率 |
|-----|---------|---------|
| 内存使用率 | > 85% (P2) | 1 分钟 |
| 连接数 | > 5000 (P2) | 1 分钟 |
| 命中率 | < 80% (P2) | 5 分钟 |
| 响应延迟 | > 10ms (P2) | 1 分钟 |
| Key 过期数量 | > 1000/分钟 (P3) | 5 分钟 |

**RabbitMQ**:
| 指标 | 告警阈值 | 检查频率 |
|-----|---------|---------|
| 队列消息积压 | > 10000 (P2) | 1 分钟 |
| 消费者数量 | = 0 (P1) | 1 分钟 |
| 消息发送失败 | > 100/分钟 (P2) | 1 分钟 |
| 内存使用 | > 80% (P2) | 1 分钟 |

### 3. 告警配置

#### 3.1 告警级别

| 级别 | 名称 | 响应时间 | 通知方式 | 示例 |
|-----|------|---------|---------|------|
| **P0** | 致命 | 5 分钟 | 电话 + 短信 + 钉钉 | 系统不可用、数据丢失 |
| **P1** | 紧急 | 15 分钟 | 短信 + 钉钉 | 核心功能不可用、大量错误 |
| **P2** | 高 | 1 小时 | 钉钉 + 邮件 | 性能下降、部分功能异常 |
| **P3** | 中 | 4 小时 | 邮件 | 轻微问题、可容忍错误 |
| **P4** | 低 | 24 小时 | 邮件 | 建议优化、信息通知 |

#### 3.2 告警规则配置

Prometheus AlertManager 配置示例 (`alert_rules.yml`):

```yaml
groups:
  - name: petshop_alerts
    interval: 30s
    rules:
      # P0 - 系统不可用
      - alert: SystemDown
        expr: up{job="petshop-h5"} == 0
        for: 1m
        labels:
          severity: P0
        annotations:
          summary: "系统不可用 - {{ $labels.instance }}"
          description: "{{ $labels.instance }} 已经宕机超过 1 分钟"
          
      # P1 - API 错误率高
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m])) 
          / sum(rate(http_requests_total[5m])) > 0.05
        for: 2m
        labels:
          severity: P1
        annotations:
          summary: "API 错误率过高"
          description: "当前错误率 {{ $value | humanizePercentage }}"
          
      # P1 - 支付成功率下降
      - alert: LowPaymentSuccessRate
        expr: |
          sum(rate(payment_success_total[5m])) 
          / sum(rate(payment_request_total[5m])) < 0.98
        for: 5m
        labels:
          severity: P1
        annotations:
          summary: "支付成功率下降"
          description: "当前支付成功率 {{ $value | humanizePercentage }}"
          
      # P2 - CPU 使用率高
      - alert: HighCPUUsage
        expr: |
          100 - (avg by(instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 5m
        labels:
          severity: P2
        annotations:
          summary: "CPU 使用率过高 - {{ $labels.instance }}"
          description: "CPU 使用率 {{ $value }}%"
          
      # P2 - 内存使用率高
      - alert: HighMemoryUsage
        expr: |
          (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) 
          / node_memory_MemTotal_bytes * 100 > 85
        for: 5m
        labels:
          severity: P2
        annotations:
          summary: "内存使用率过高 - {{ $labels.instance }}"
          description: "内存使用率 {{ $value }}%"
          
      # P2 - 磁盘空间不足
      - alert: LowDiskSpace
        expr: |
          (node_filesystem_avail_bytes{mountpoint="/"} 
          / node_filesystem_size_bytes{mountpoint="/"}) * 100 < 15
        for: 10m
        labels:
          severity: P2
        annotations:
          summary: "磁盘空间不足 - {{ $labels.instance }}"
          description: "可用磁盘空间 {{ $value }}%"
```

#### 3.3 告警通知配置

AlertManager 配置示例 (`alertmanager.yml`):

```yaml
global:
  resolve_timeout: 5m
  smtp_smarthost: 'smtp.pet-service.com:587'
  smtp_from: 'alert@pet-service.com'
  smtp_auth_username: 'alert@pet-service.com'
  smtp_auth_password: 'password'

route:
  group_by: ['alertname', 'severity']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'default-receiver'
  routes:
    - match:
        severity: P0
      receiver: 'p0-receiver'
      repeat_interval: 5m
    - match:
        severity: P1
      receiver: 'p1-receiver'
      repeat_interval: 15m
    - match:
        severity: P2
      receiver: 'p2-receiver'
      repeat_interval: 1h

receivers:
  - name: 'default-receiver'
    email_configs:
      - to: 'devops@pet-service.com'
        send_resolved: true

  - name: 'p0-receiver'
    webhook_configs:
      - url: 'https://oapi.dingtalk.com/robot/send?access_token=P0_TOKEN'
    webhook_configs:
      - url: 'https://api.twilio.com/2010-04-01/Accounts/ACCOUNT_SID/Messages.json'
    email_configs:
      - to: 'cto@pet-service.com'
        send_resolved: true

  - name: 'p1-receiver'
    webhook_configs:
      - url: 'https://oapi.dingtalk.com/robot/send?access_token=P1_TOKEN'
    email_configs:
      - to: 'ops-team@pet-service.com'
        send_resolved: true

  - name: 'p2-receiver'
    webhook_configs:
      - url: 'https://oapi.dingtalk.com/robot/send?access_token=P2_TOKEN'
    email_configs:
      - to: 'dev-team@pet-service.com'
        send_resolved: true
```

### 4. 监控面板

#### 4.1 Grafana 仪表板

**系统概览仪表板**:
- 服务器资源使用 (CPU/内存/磁盘/网络)
- 应用健康状态
- 服务可用性
- 告警统计

**业务监控仪表板**:
- DAU/MAU 趋势
- 订单量统计
- 支付成功率
- 转化率分析
- 用户行为分析

**性能监控仪表板**:
- API 响应时间 (P50/P75/P90/P95/P99)
- 请求量 (QPS)
- 错误率统计
- 慢查询分析

**中间件监控仪表板**:
- MySQL 性能指标
- Redis 性能指标
- RabbitMQ 队列状态
- Elasticsearch 集群状态

---

## 日常运维操作

### 1. 巡检操作

#### 1.1 每日巡检清单

**时间**: 每天 9:00, 14:00, 20:00

```bash
# 1. 系统资源检查
ssh server "top -bn1 | head -20"
ssh server "free -h"
ssh server "df -h"

# 2. 服务状态检查
ssh server "systemctl status nginx"
ssh server "systemctl status mysql"
ssh server "systemctl status redis"

# 3. 应用日志检查
ssh server "tail -100 /var/log/nginx/error.log"
ssh server "tail -100 /var/log/petshop/error.log"

# 4. 监控面板检查
# 访问 Grafana 查看各项指标
# 检查是否有未处理的告警

# 5. 备份检查
ssh server "ls -lth /backup/mysql/ | head -5"
```

**巡检记录表**:

| 检查项 | 状态 | 异常说明 | 处理人 | 处理时间 |
|-------|------|---------|-------|---------|
| CPU 使用率 | □正常 □异常 | _______ | _______ | _______ |
| 内存使用率 | □正常 □异常 | _______ | _______ | _______ |
| 磁盘使用率 | □正常 □异常 | _______ | _______ | _______ |
| Nginx 服务 | □正常 □异常 | _______ | _______ | _______ |
| MySQL 服务 | □正常 □异常 | _______ | _______ | _______ |
| Redis 服务 | □正常 □异常 | _______ | _______ | _______ |
| 应用日志 | □正常 □异常 | _______ | _______ | _______ |
| 监控告警 | □正常 □异常 | _______ | _______ | _______ |
| 数据备份 | □正常 □异常 | _______ | _______ | _______ |

#### 1.2 每周巡检清单

**时间**: 每周一 10:00

```bash
# 1. 系统更新检查
sudo yum check-update  # CentOS
sudo apt update        # Ubuntu

# 2. 安全补丁检查
sudo yum update --security  # CentOS
sudo unattended-upgrade -v  # Ubuntu

# 3. 日志清理
sudo find /var/log -type f -name "*.log" -mtime +30 -exec rm {} \;

# 4. 临时文件清理
sudo rm -rf /tmp/*
sudo rm -rf /var/tmp/*

# 5. 数据库优化
mysql -u root -p -e "OPTIMIZE TABLE table1, table2;"

# 6. 性能分析
# 查看慢查询日志
# 分析性能瓶颈
```

### 2. 备份操作

#### 2.1 备份策略

| 数据类型 | 备份方式 | 备份频率 | 保留周期 | 存储位置 |
|---------|---------|---------|---------|---------|
| MySQL 数据库 | 全量备份 | 每天 2:00 | 30 天 | 本地 + OSS |
| MySQL 数据库 | 增量备份 | 每小时 | 7 天 | 本地 |
| Redis 数据 | RDB 快照 | 每天 3:00 | 7 天 | 本地 + OSS |
| 应用日志 | 文件备份 | 每天 4:00 | 90 天 | OSS |
| 配置文件 | Git 备份 | 实时 | 永久 | Git 仓库 |
| 静态资源 | OSS 冗余 | 实时 | 永久 | OSS 多副本 |

#### 2.2 MySQL 备份脚本

创建备份脚本 `/usr/local/bin/mysql_backup.sh`:

```bash
#!/bin/bash

# 备份配置
BACKUP_DIR="/backup/mysql"
DATE=$(date +%Y%m%d-%H%M%S)
DB_USER="backup_user"
DB_PASS="backup_password"
DB_HOST="localhost"
RETENTION_DAYS=30
OSS_BUCKET="petshop-backup"

# 创建备份目录
mkdir -p ${BACKUP_DIR}

# 全量备份
echo "开始 MySQL 全量备份..."
mysqldump -u${DB_USER} -p${DB_PASS} -h${DB_HOST} \
  --all-databases \
  --single-transaction \
  --quick \
  --lock-tables=false \
  | gzip > ${BACKUP_DIR}/full-${DATE}.sql.gz

# 检查备份是否成功
if [ $? -eq 0 ]; then
  echo "备份成功：${BACKUP_DIR}/full-${DATE}.sql.gz"
  
  # 上传到 OSS
  ossutil cp ${BACKUP_DIR}/full-${DATE}.sql.gz oss://${OSS_BUCKET}/mysql/
  
  # 清理过期备份
  find ${BACKUP_DIR} -name "*.sql.gz" -mtime +${RETENTION_DAYS} -delete
  ossutil rm oss://${OSS_BUCKET}/mysql/ --recursive --force \
    --include "*-full-*.sql.gz" \
    --older-than ${RETENTION_DAYS}d
  
  echo "备份完成"
else
  echo "备份失败！"
  # 发送告警
  curl -X POST "https://oapi.dingtalk.com/robot/send" \
    -H "Content-Type: application/json" \
    -d "{\"msgtype\":\"text\",\"text\":{\"content\":\"MySQL 备份失败！\"}}"
  exit 1
fi
```

设置定时任务:
```bash
crontab -e
# 每天 2:00 执行备份
0 2 * * * /usr/local/bin/mysql_backup.sh >> /var/log/mysql_backup.log 2>&1
```

#### 2.3 Redis 备份脚本

创建备份脚本 `/usr/local/bin/redis_backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/backup/redis"
DATE=$(date +%Y%m%d-%H%M%S)
REDIS_CLI="redis-cli"
REDIS_HOST="localhost"
RETENTION_DAYS=7

# 创建备份目录
mkdir -p ${BACKUP_DIR}

# 触发 RDB 保存
echo "触发 Redis RDB 保存..."
${REDIS_CLI} -h ${REDIS_HOST} BGSAVE

# 等待保存完成
sleep 10

# 复制 RDB 文件
cp /var/lib/redis/dump.rdb ${BACKUP_DIR}/dump-${DATE}.rdb

# 压缩备份
gzip ${BACKUP_DIR}/dump-${DATE}.rdb

# 清理过期备份
find ${BACKUP_DIR} -name "*.rdb.gz" -mtime +${RETENTION_DAYS} -delete

echo "Redis 备份完成：${BACKUP_DIR}/dump-${DATE}.rdb.gz"
```

### 3. 日志管理

#### 3.1 日志收集

使用 Filebeat 收集日志:

```yaml
# filebeat.yml
filebeat.inputs:
  - type: log
    enabled: true
    paths:
      - /var/log/nginx/*.log
    fields:
      log_type: nginx
    fields_under_root: true

  - type: log
    enabled: true
    paths:
      - /var/log/petshop/*.log
    fields:
      log_type: application
    fields_under_root: true

output.logstash:
  hosts: ["logstash:5044"]
```

#### 3.2 日志分析

常用日志分析命令:

```bash
# Nginx 访问日志分析
# 统计 PV
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -10

# 统计 UV
awk '{print $1}' /var/log/nginx/access.log | sort -u | wc -l

# 统计状态码
awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn

# 统计慢请求 (响应时间>1s)
awk '($NF > 1) {print $0}' /var/log/nginx/access.log

# 应用错误日志分析
grep "ERROR" /var/log/petshop/error.log | tail -100
grep "Exception" /var/log/petshop/error.log | wc -l
```

### 4. 性能优化

#### 4.1 Nginx 优化

```nginx
# 工作进程数 (建议设置为 CPU 核数)
worker_processes auto;

# 最大连接数
worker_connections 10240;

# 开启高效文件传输
sendfile on;
tcp_nopush on;
tcp_nodelay on;

# 连接超时
keepalive_timeout 65;
keepalive_requests 100;

# 客户端请求体大小限制
client_max_body_size 10M;

# 代理超时
proxy_connect_timeout 60s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;

# 缓存配置
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=app_cache:100m max_size=1g inactive=30d use_temp_path=off;
```

#### 4.2 MySQL 优化

```ini
# my.cnf 配置

[mysqld]
# 最大连接数
max_connections = 2000

# InnoDB 缓冲池
innodb_buffer_pool_size = 16G
innodb_buffer_pool_instances = 16

# 日志配置
innodb_log_file_size = 512M
innodb_log_buffer_size = 64M

# 查询缓存 (MySQL 5.7)
query_cache_size = 128M
query_cache_type = 1

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# 连接参数
wait_timeout = 28800
interactive_timeout = 28800
```

---

## 故障处理流程

### 1. 故障分级

| 级别 | 名称 | 定义 | 响应时间 | 升级时间 |
|-----|------|------|---------|---------|
| **P0** | 致命故障 | 系统完全不可用，核心业务中断 | 5 分钟 | 15 分钟 |
| **P1** | 严重故障 | 核心功能不可用，大量用户受影响 | 15 分钟 | 30 分钟 |
| **P2** | 高优故障 | 部分功能不可用，部分用户受影响 | 1 小时 | 2 小时 |
| **P3** | 一般故障 | 非核心功能异常，少量用户受影响 | 4 小时 | 8 小时 |
| **P4** | 轻微故障 | 轻微问题，不影响使用 | 24 小时 | 48 小时 |

### 2. 应急响应流程

```
┌─────────────────────────────────────────────────────────┐
│                   故障发现和报告                         │
│  监控告警 / 用户反馈 / 巡检发现 / 其他渠道               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   故障确认和定级                         │
│  值班人员确认故障 → 初步定级 → 通知相关负责人           │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   应急响应启动                           │
│  成立应急小组 → 明确分工 → 建立沟通渠道                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   故障排查和定位                         │
│  收集信息 → 分析原因 → 定位问题 → 制定方案             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   故障处理和恢复                         │
│  执行方案 → 验证效果 → 恢复服务 → 持续观察             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   故障复盘和改进                         │
│  故障报告 → 根因分析 → 改进措施 → 跟踪落实             │
└─────────────────────────────────────────────────────────┘
```

### 3. 常见故障处理

#### 3.1 服务器宕机

**现象**:
- 服务器无法 SSH 连接
- 监控显示服务器离线
- 服务不可用

**处理步骤**:
```bash
# 1. 确认服务器状态
ping server_ip
telnet server_ip 22

# 2. 尝试重启服务器 (云服务器)
# 阿里云：ecs.reboot-instance
# 腾讯云：cvm.reboot-instances

# 3. 如果无法重启，联系机房人员
# 检查电源、网络、硬件

# 4. 切换流量到备用服务器
# 修改负载均衡配置
# 更新 DNS 解析

# 5. 数据恢复
# 从备份恢复数据
# 验证数据完整性
```

#### 3.2 数据库连接失败

**现象**:
- 应用报错 "Cannot connect to MySQL"
- 数据库连接数已满
- 查询超时

**处理步骤**:
```bash
# 1. 检查数据库服务状态
ssh db_server "systemctl status mysql"

# 2. 查看连接数
mysql -u root -p -e "SHOW PROCESSLIST;"
mysql -u root -p -e "SHOW STATUS LIKE 'Threads_connected';"

# 3. 清理空闲连接
mysql -u root -p -e "KILL <connection_id>;"

# 4. 重启数据库 (谨慎操作)
ssh db_server "systemctl restart mysql"

# 5. 主从切换 (如主库故障)
# 提升从库为主库
# 修改应用配置
# 通知相关人员
```

#### 3.3 Redis 故障

**现象**:
- 缓存失效
- 应用报错 "Redis connection refused"
- 响应变慢

**处理步骤**:
```bash
# 1. 检查 Redis 服务
ssh redis_server "systemctl status redis"
ssh redis_server "redis-cli ping"

# 2. 查看内存使用
ssh redis_server "redis-cli info memory"

# 3. 清理 Key (紧急情况)
ssh redis_server "redis-cli FLUSHDB"  # 谨慎使用

# 4. 重启 Redis
ssh redis_server "systemctl restart redis"

# 5. 主从切换 (哨兵模式)
# 哨兵会自动故障转移
# 检查新主库是否正常
```

#### 3.4 应用服务异常

**现象**:
- HTTP 500 错误
- 应用日志大量 ERROR
- 用户反馈功能异常

**处理步骤**:
```bash
# 1. 查看应用日志
tail -f /var/log/petshop/error.log

# 2. 检查应用状态
systemctl status petshop

# 3. 重启应用
systemctl restart petshop

# 4. 回滚版本 (如新版本导致)
# 切换到上一版本
# 重启应用

# 5. 扩容 (如流量过大)
# 增加服务器
# 负载均衡
```

### 4. 故障沟通

#### 4.1 内部沟通

**应急群通知模板**:
```
【故障通报】
时间：2026-05-10 14:30
级别：P1
影响：支付功能不可用，约 30% 用户受影响
现象：用户支付时提示"系统繁忙"
处理中：@技术负责人 @运维负责人 @后端负责人
下次更新：15 分钟后
```

#### 4.2 用户公告

**公告模板**:
```
尊敬的用户：

您好！由于系统升级，部分功能可能暂时无法使用。
我们的技术团队正在紧急处理，预计恢复时间：XX:XX。

给您带来的不便，我们深表歉意。
如有疑问，请联系客服：400-123-4567

宠物服务平台团队
2026-05-10
```

---

## 性能优化建议

### 1. 前端优化

#### 1.1 资源优化

- ✅ 图片懒加载
- ✅ 虚拟滚动
- ✅ 代码分割
- ✅ Tree Shaking
- ✅ 资源压缩

#### 1.2 缓存优化

```javascript
// API 响应缓存
const cache = new Map();

const fetchWithCache = async (url, ttl = 300000) => {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.time < ttl) {
    return cached.data;
  }
  
  const data = await fetch(url);
  cache.set(url, { data, time: Date.now() });
  return data;
};
```

### 2. 后端优化

#### 2.1 数据库优化

- 使用索引优化查询
- 避免 N+1 查询
- 使用连接池
- 读写分离
- 分库分表 (大数据量时)

#### 2.2 缓存优化

```java
// Redis 缓存示例
@Cacheable(value = "products", key = "#id", unless = "#result == null")
public Product getProductById(Long id) {
    return productMapper.selectById(id);
}

@CacheEvict(value = "products", key = "#product.id")
public void updateProduct(Product product) {
    productMapper.updateById(product);
}
```

### 3. 架构优化

#### 3.1 微服务拆分

- 按业务领域拆分
- 服务自治
- 独立部署
- 服务治理

#### 3.2 消息队列

- 异步处理
- 削峰填谷
- 服务解耦
- 延迟处理

---

## 扩容方案

### 1. 垂直扩容

| 资源 | 当前配置 | 扩容配置 | 适用场景 |
|-----|---------|---------|---------|
| CPU | 16 核 | 32 核 | CPU 密集型场景 |
| 内存 | 32GB | 64GB | 内存密集型场景 |
| 磁盘 | 500GB | 1TB | 数据存储需求 |
| 带宽 | 100Mbps | 200Mbps | 高流量场景 |

### 2. 水平扩容

#### 2.1 Web 服务器扩容

```bash
# 当前：3 台 Web 服务器
# 扩容到：5 台 Web 服务器

# 1. 准备新服务器
# 安装系统、配置网络

# 2. 部署应用
# 安装依赖、部署代码

# 3. 加入负载均衡
# 更新 SLB 配置

# 4. 验证服务
# 健康检查、流量测试
```

#### 2.2 数据库扩容

**读写分离**:
```
写操作 → MySQL 主库
读操作 → MySQL 从库 1, 从库 2, 从库 3
```

**分库分表**:
```
用户表按 user_id 分片:
shard-0: user_id % 4 = 0
shard-1: user_id % 4 = 1
shard-2: user_id % 4 = 2
shard-3: user_id % 4 = 3
```

### 3. 自动扩容

#### 3.1 Kubernetes HPA

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: petshop-h5-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: petshop-h5
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

#### 3.2 云服务器自动伸缩

**阿里云 Auto Scaling**:
- 最小实例数：3
- 最大实例数：10
- 期望实例数：5
- 伸缩规则：CPU > 70% 扩容，CPU < 30% 缩容
- 冷却时间：300 秒

---

## 附录

### A. 运维工具清单

| 工具 | 用途 | 安装命令 |
|-----|------|---------|
| htop | 进程监控 | `yum install htop` |
| iotop | IO 监控 | `yum install iotop` |
| nethogs | 网络监控 | `yum install nethogs` |
| mysqldump | 数据库备份 | `yum install mysql` |
| redis-cli | Redis 客户端 | `yum install redis` |
| curl | HTTP 工具 | `yum install curl` |
| tcpdump | 抓包工具 | `yum install tcpdump` |
| strace | 系统调用追踪 | `yum install strace` |

### B. 常用命令速查

### C. 联系人列表

| 角色 | 姓名 | 电话 | 邮箱 |
|-----|------|------|------|
| 运维负责人 | _______ | _______ | _______ |
| 技术负责人 | _______ | _______ | _______ |
| DBA | _______ | _______ | _______ |
| 网络工程师 | _______ | _______ | _______ |
| 安全工程师 | _______ | _______ | _______ |

---

**文档版本**: v1.0  
**创建时间**: 2026-05-06  
**维护团队**: DevOps Team  
**保密级别**: 内部公开
