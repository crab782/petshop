# 生产环境部署配置

## 概述

本文档提供第三方集成模块的生产环境部署配置指南。

---

## 1. 生产环境参数配置

### 1.1 应用配置

```yaml
# application-prod.yml
spring:
  profiles:
    active: prod
  
  application:
    name: petshop-integration
  
  datasource:
    url: jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:cg}?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
    username: ${DB_USER:root}
    password: ${DB_PASSWORD:123456}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  redis:
    host: ${REDIS_HOST:localhost}
    port: ${REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}
    database: 0
    timeout: 5000
    lettuce:
      pool:
        max-active: 20
        max-idle: 10
        min-idle: 5
        max-wait: 3000

server:
  port: ${SERVER_PORT:8080}
  servlet:
    context-path: /
  tomcat:
    max-threads: 200
    min-spare-threads: 10
    accept-count: 100
  ssl:
    enabled: true
    key-store: classpath:keystore.p12
    key-store-password: ${SSL_KEYSTORE_PASSWORD:}
    key-store-type: PKCS12
    key-alias: tomcat

jwt:
  secret: ${JWT_SECRET:your_production_jwt_secret_key_here}
  expiration: ${JWT_EXPIRATION:86400000}
  header: Authorization
  prefix: "Bearer "
```

### 1.2 第三方服务配置

```yaml
# 支付配置
integration:
  payment:
    wechat:
      enabled: ${WECHAT_PAY_ENABLED:true}
      app-id: ${WECHAT_APP_ID:}
      mch-id: ${WECHAT_MCH_ID:}
      api-key: ${WECHAT_API_KEY:}
      api-v3-key: ${WECHAT_API_V3_KEY:}
      cert-path: ${WECHAT_CERT_PATH:/opt/certs/wechat/apiclient_cert.p12}
      notify-url: ${WECHAT_NOTIFY_URL:https://api.pet-service.com/api/payment/callback/wechat}
      refund-notify-url: ${WECHAT_REFUND_NOTIFY_URL:https://api.pet-service.com/api/payment/callback/wechat/refund}
      connect-timeout: 5000
      read-timeout: 10000
    
    alipay:
      enabled: ${ALIPAY_ENABLED:true}
      app-id: ${ALIPAY_APP_ID:}
      private-key: ${ALIPAY_PRIVATE_KEY:}
      public-key: ${ALIPAY_PUBLIC_KEY:}
      alipay-public-key: ${ALIPAY_ALIPAY_PUBLIC_KEY:}
      gateway-url: https://openapi.alipay.com/gateway.do
      notify-url: ${ALIPAY_NOTIFY_URL:https://api.pet-service.com/api/payment/callback/alipay}
      return-url: ${ALIPAY_RETURN_URL:https://www.pet-service.com/payment/result}
    
    unionpay:
      enabled: ${UNIONPAY_ENABLED:true}
      merchant-id: ${UNIONPAY_MERCHANT_ID:}
      cert-path: ${UNIONPAY_CERT_PATH:/opt/certs/unionpay/merchant.pfx}
      cert-password: ${UNIONPAY_CERT_PASSWORD:}
      api-url: https://gateway.95516.com
      notify-url: ${UNIONPAY_NOTIFY_URL:https://api.pet-service.com/api/payment/callback/unionpay}

  # 物流配置
  logistics:
    sf:
      enabled: ${SF_ENABLED:true}
      partner-id: ${SF_PARTNER_ID:}
      check-word: ${SF_CHECK_WORD:}
      api-url: https://bsp-oisp.sf-express.com
      callback-url: ${SF_CALLBACK_URL:https://api.pet-service.com/api/logistics/callback/SF}
    
    jd:
      enabled: ${JD_ENABLED:true}
      app-key: ${JD_APP_KEY:}
      app-secret: ${JD_APP_SECRET:}
      api-url: https://api.jdl.com
      callback-url: ${JD_CALLBACK_URL:https://api.pet-service.com/api/logistics/callback/JD}
    
    zto:
      enabled: ${ZTO_ENABLED:true}
      company-id: ${ZTO_COMPANY_ID:}
      api-key: ${ZTO_API_KEY:}
      api-url: https://japi.zto.com
      callback-url: ${ZTO_CALLBACK_URL:https://api.pet-service.com/api/logistics/callback/ZTO}

  # 地图配置
  map:
    amap:
      enabled: ${AMAP_ENABLED:true}
      key: ${AMAP_KEY:}
      secret: ${AMAP_SECRET:}
      base-url: https://restapi.amap.com/v3
    
    baidu:
      enabled: ${BAIDU_MAP_ENABLED:true}
      ak: ${BAIDU_MAP_AK:}
      base-url: https://api.map.baidu.com

  # 工具配置
  tool:
    editor:
      enabled: ${EDITOR_ENABLED:true}
      provider: online
      api-key: ${EDITOR_API_KEY:}
      endpoint: ${EDITOR_ENDPOINT:https://api.editor.com}
      timeout: 30000
    
    collaboration:
      enabled: ${COLLABORATION_ENABLED:true}
      provider: doc
      api-key: ${COLLABORATION_API_KEY:}
      endpoint: ${COLLABORATION_ENDPOINT:https://api.collaboration.com}
      timeout: 30000
    
    video:
      enabled: ${VIDEO_ENABLED:true}
      provider: editor
      api-key: ${VIDEO_API_KEY:}
      endpoint: ${VIDEO_ENDPOINT:https://api.video.com}
      timeout: 60000

  # 数据配置
  data:
    sync:
      enabled: ${DATA_SYNC_ENABLED:true}
      cron: "0 0 2 * * ?"
      batch-size: 1000
```

---

## 2. 监控告警配置

### 2.1 Prometheus 配置

```yaml
# prometheus.yml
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
  - job_name: 'petshop-integration'
    metrics_path: '/actuator/prometheus'
    static_configs:
      - targets: ['localhost:8080']
    relabel_configs:
      - source_labels: [__address__]
        target_label: instance
```

### 2.2 告警规则

```yaml
# alert_rules.yml
groups:
  - name: integration_alerts
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m])) 
          / 
          sum(rate(http_server_requests_seconds_count[5m])) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "高错误率告警"
          description: "错误率超过5%，当前值: {{ $value }}"
      
      - alert: SlowResponse
        expr: |
          histogram_quantile(0.95, 
            sum(rate(http_server_requests_seconds_bucket[5m])) by (le)
          ) > 1.0
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "响应时间过长"
          description: "P95响应时间超过1秒，当前值: {{ $value }}秒"
      
      - alert: PaymentServiceDown
        expr: up{job="payment-service"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "支付服务不可用"
          description: "支付服务已宕机"
      
      - alert: LogisticsServiceDown
        expr: up{job="logistics-service"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "物流服务不可用"
          description: "物流服务已宕机"
```

### 2.3 Grafana Dashboard

```json
{
  "dashboard": {
    "title": "第三方集成监控",
    "panels": [
      {
        "title": "API响应时间",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(http_server_requests_seconds_bucket[5m])) by (le))",
            "legendFormat": "P95"
          },
          {
            "expr": "histogram_quantile(0.99, sum(rate(http_server_requests_seconds_bucket[5m])) by (le))",
            "legendFormat": "P99"
          }
        ]
      },
      {
        "title": "请求成功率",
        "type": "gauge",
        "targets": [
          {
            "expr": "sum(rate(http_server_requests_seconds_count{status!~\"5..\"}[5m])) / sum(rate(http_server_requests_seconds_count[5m])) * 100",
            "legendFormat": "成功率"
          }
        ]
      }
    ]
  }
}
```

---

## 3. 日志收集配置

### 3.1 Logback 配置

```xml
<!-- logback-spring.xml -->
<configuration>
    <property name="LOG_PATH" value="/var/log/petshop" />
    <property name="LOG_FILE" value="integration" />
    
    <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
        <file>${LOG_PATH}/${LOG_FILE}.log</file>
        <encoder>
            <pattern>%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{50} - %msg%n</pattern>
            <charset>UTF-8</charset>
        </encoder>
        <rollingPolicy class="ch.qos.logback.core.rolling.TimeBasedRollingPolicy">
            <fileNamePattern>${LOG_PATH}/${LOG_FILE}-%d{yyyy-MM-dd}.%i.log</fileNamePattern>
            <timeBasedFileNamingAndTriggeringPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedFNATP">
                <maxFileSize>100MB</maxFileSize>
            </timeBasedFileNamingAndTriggeringPolicy>
            <maxHistory>30</maxHistory>
        </rollingPolicy>
    </appender>
    
    <appender name="ASYNC" class="ch.qos.logback.classic.AsyncAppender">
        <appender-ref ref="FILE" />
        <queueSize>512</queueSize>
        <discardingThreshold>0</discardingThreshold>
    </appender>
    
    <root level="INFO">
        <appender-ref ref="ASYNC" />
    </root>
    
    <logger name="com.petshop.integration" level="DEBUG" additivity="false">
        <appender-ref ref="ASYNC" />
    </logger>
</configuration>
```

### 3.2 ELK 配置

```yaml
# filebeat.yml
filebeat.inputs:
  - type: log
    enabled: true
    paths:
      - /var/log/petshop/*.log
    fields:
      app: petshop-integration
      env: production
    fields_under_root: true

output.logstash:
  hosts: ["logstash:5044"]

# logstash.conf
input {
  beats {
    port => 5044
  }
}

filter {
  grok {
    match => {
      "message" => "%{TIMESTAMP_ISO8601:timestamp} \[%{DATA:thread}\] %{LOGLEVEL:level} %{DATA:logger} - %{GREEDYDATA:message}"
    }
  }
  
  date {
    match => ["timestamp", "yyyy-MM-dd HH:mm:ss.SSS"]
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "petshop-integration-%{+YYYY.MM.dd}"
  }
}
```

---

## 4. 备份策略配置

### 4.1 数据库备份

```bash
#!/bin/bash
# backup_database.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/database"
DB_NAME="cg"
DB_USER="root"
DB_PASS="123456"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 执行备份
mysqldump -u$DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/${DB_NAME}_${DATE}.sql.gz

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

# 上传到云存储
# aws s3 cp $BACKUP_DIR/${DB_NAME}_${DATE}.sql.gz s3://petshop-backup/database/
```

### 4.2 配置文件备份

```bash
#!/bin/bash
# backup_config.sh

DATE=$(date +%Y%m%d)
BACKUP_DIR="/backup/config"
CONFIG_DIR="/opt/petshop/config"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 打包配置文件
tar -czf $BACKUP_DIR/config_${DATE}.tar.gz $CONFIG_DIR

# 删除30天前的备份
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete
```

### 4.3 定时任务

```bash
# crontab -e

# 每天凌晨2点备份数据库
0 2 * * * /opt/scripts/backup_database.sh

# 每周日凌晨3点备份配置
0 3 * * 0 /opt/scripts/backup_config.sh

# 每小时检查服务状态
0 * * * * /opt/scripts/check_service.sh
```

---

## 5. Docker 部署配置

### 5.1 Dockerfile

```dockerfile
FROM openjdk:17-jdk-slim

WORKDIR /app

COPY target/petshop-integration.jar app.jar

ENV TZ=Asia/Shanghai
ENV JAVA_OPTS="-Xms512m -Xmx1024m -XX:+UseG1GC"

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
```

### 5.2 docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    container_name: petshop-integration
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DB_HOST=mysql
      - DB_PORT=3306
      - DB_NAME=cg
      - DB_USER=root
      - DB_PASSWORD=123456
      - REDIS_HOST=redis
      - REDIS_PORT=6379
    depends_on:
      - mysql
      - redis
    networks:
      - petshop-network
    restart: always
  
  mysql:
    image: mysql:8.0
    container_name: petshop-mysql
    environment:
      - MYSQL_ROOT_PASSWORD=123456
      - MYSQL_DATABASE=cg
    volumes:
      - mysql-data:/var/lib/mysql
    networks:
      - petshop-network
    restart: always
  
  redis:
    image: redis:7-alpine
    container_name: petshop-redis
    volumes:
      - redis-data:/data
    networks:
      - petshop-network
    restart: always

networks:
  petshop-network:
    driver: bridge

volumes:
  mysql-data:
  redis-data:
```

---

## 6. Kubernetes 部署配置

### 6.1 Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: petshop-integration
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: petshop-integration
  template:
    metadata:
      labels:
        app: petshop-integration
    spec:
      containers:
      - name: app
        image: petshop/integration:latest
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "prod"
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: host
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /actuator/health
            port: 8080
          initialDelaySeconds: 60
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 5
```

### 6.2 Service

```yaml
apiVersion: v1
kind: Service
metadata:
  name: petshop-integration
  namespace: production
spec:
  selector:
    app: petshop-integration
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8080
  type: LoadBalancer
```

---

## 7. 安全检查清单

- [ ] 所有密钥使用环境变量或密钥管理服务
- [ ] 启用HTTPS
- [ ] 配置防火墙规则
- [ ] 启用日志审计
- [ ] 配置访问控制
- [ ] 定期更新依赖
- [ ] 启用监控告警
- [ ] 配置备份策略
- [ ] 制定灾难恢复计划
- [ ] 定期进行安全扫描
