# 金融与保险模块部署文档

## 目录

1. [环境要求](#环境要求)
2. [配置说明](#配置说明)
3. [部署步骤](#部署步骤)
4. [第三方API配置](#第三方api配置)
5. [监控与运维](#监控与运维)

---

## 环境要求

### 硬件要求

| 配置项 | 最低要求 | 推荐配置 |
|--------|----------|----------|
| CPU | 2核 | 4核+ |
| 内存 | 4GB | 8GB+ |
| 磁盘 | 50GB | 100GB+ SSD |
| 网络 | 10Mbps | 100Mbps+ |

### 软件要求

| 软件 | 版本要求 | 说明 |
|------|----------|------|
| Java | 17+ | JDK 17 或更高版本 |
| MySQL | 8.0+ | 数据库 |
| Redis | 6.0+ | 缓存服务 |
| Nginx | 1.18+ | 反向代理（可选） |

### 操作系统

- Linux: CentOS 7+, Ubuntu 18.04+
- Windows: Windows Server 2016+

---

## 配置说明

### 1. 数据库配置

#### 1.1 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS cg DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 1.2 执行数据库迁移

```bash
# 进入迁移脚本目录
cd migrations/financial-insurance-module

# 执行迁移脚本
mysql -u root -p cg < V20260426__create_financial_insurance_module.sql
```

#### 1.3 数据库连接配置

```yaml
# application.yml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: your_password
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
```

### 2. Redis配置

```yaml
# application.yml
spring:
  redis:
    host: localhost
    port: 6379
    password: your_redis_password
    database: 0
    timeout: 3000
    lettuce:
      pool:
        max-active: 20
        max-idle: 10
        min-idle: 5
        max-wait: 3000
```

### 3. 应用配置

#### 3.1 基础配置

```yaml
# application.yml
server:
  port: 8080
  servlet:
    context-path: /

spring:
  application:
    name: petshop-finance
  
  jackson:
    date-format: yyyy-MM-dd HH:mm:ss
    time-zone: Asia/Shanghai
    serialization:
      write-dates-as-timestamps: false
  
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 20MB
```

#### 3.2 JWT配置

```yaml
jwt:
  secret: your_jwt_secret_key_at_least_256_bits_long
  expiration: 86400000
  header: Authorization
  prefix: Bearer
```

#### 3.3 日志配置

```yaml
logging:
  level:
    root: INFO
    com.petshop: DEBUG
    org.springframework.web: INFO
    org.hibernate: INFO
  file:
    name: logs/petshop-finance.log
    max-size: 10MB
    max-history: 30
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
```

### 4. 金融模块配置

```yaml
finance:
  insurance:
    policy-number-prefix: INS
    claim-number-prefix: CLM
  
  installment:
    order-number-prefix: INS
    default-down-payment-rate: 0.2
  
  loan:
    loan-number-prefix: ML
    default-interest-rate: 0.01
    overdue-penalty-rate: 1.5
  
  credit:
    min-score: 300
    max-score: 900
    base-score: 600
    validity-months: 6
```

---

## 部署步骤

### 1. 准备工作

#### 1.1 安装Java环境

```bash
# CentOS
sudo yum install java-17-openjdk java-17-openjdk-devel

# Ubuntu
sudo apt update
sudo apt install openjdk-17-jdk

# 验证安装
java -version
```

#### 1.2 安装MySQL

```bash
# CentOS
sudo yum install mysql-server
sudo systemctl start mysqld
sudo systemctl enable mysqld

# Ubuntu
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

#### 1.3 安装Redis

```bash
# CentOS
sudo yum install redis
sudo systemctl start redis
sudo systemctl enable redis

# Ubuntu
sudo apt install redis-server
sudo systemctl start redis
sudo systemctl enable redis
```

### 2. 构建应用

#### 2.1 克隆代码

```bash
git clone https://github.com/your-repo/petshop.git
cd petshop
```

#### 2.2 构建项目

```bash
# 使用Maven构建
./mvnw clean package -DskipTests

# 构建产物位于 target/ 目录
```

### 3. 部署应用

#### 3.1 创建部署目录

```bash
sudo mkdir -p /opt/petshop
sudo mkdir -p /opt/petshop/logs
sudo mkdir -p /opt/petshop/config
```

#### 3.2 复制文件

```bash
# 复制JAR包
sudo cp target/petshop-0.0.1-SNAPSHOT.jar /opt/petshop/

# 复制配置文件
sudo cp src/main/resources/application.yml /opt/petshop/config/
sudo cp src/main/resources/application-prod.yml /opt/petshop/config/
```

#### 3.3 创建系统服务

创建 `/etc/systemd/system/petshop.service` 文件：

```ini
[Unit]
Description=PetShop Finance Service
After=syslog.target network.target

[Service]
Type=simple
User=root
ExecStart=/usr/bin/java -jar /opt/petshop/petshop-0.0.1-SNAPSHOT.jar \
  --spring.config.location=/opt/petshop/config/application.yml \
  --spring.profiles.active=prod
ExecStop=/bin/kill -15 $MAINPID
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

#### 3.4 启动服务

```bash
# 重载systemd配置
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start petshop

# 设置开机自启
sudo systemctl enable petshop

# 查看服务状态
sudo systemctl status petshop
```

### 4. 配置Nginx（可选）

#### 4.1 安装Nginx

```bash
# CentOS
sudo yum install nginx

# Ubuntu
sudo apt install nginx
```

#### 4.2 配置反向代理

创建 `/etc/nginx/conf.d/petshop.conf` 文件：

```nginx
upstream petshop_backend {
    server 127.0.0.1:8080;
    keepalive 32;
}

server {
    listen 80;
    server_name your-domain.com;

    client_max_body_size 20M;

    location /api/ {
        proxy_pass http://petshop_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location / {
        root /var/www/petshop;
        try_files $uri $uri/ /index.html;
    }
}
```

#### 4.3 启动Nginx

```bash
# 测试配置
sudo nginx -t

# 重载配置
sudo nginx -s reload

# 设置开机自启
sudo systemctl enable nginx
```

---

## 第三方API配置

### 1. 保险公司API配置

#### 1.1 平安保险API配置

```yaml
insurance:
  pingan:
    api-url: https://api.pingan.com
    app-id: your_app_id
    app-secret: your_app_secret
    callback-url: https://your-domain.com/api/finance/insurance/callback/pingan
```

#### 1.2 人保财险API配置

```yaml
insurance:
  picc:
    api-url: https://api.picc.com
    app-id: your_app_id
    app-secret: your_app_secret
    callback-url: https://your-domain.com/api/finance/insurance/callback/picc
```

### 2. 分期服务API配置

#### 2.1 花呗API配置

```yaml
installment:
  huabei:
    api-url: https://api.alipay.com
    app-id: your_app_id
    private-key: your_private_key
    public-key: alipay_public_key
    callback-url: https://your-domain.com/api/finance/installment/callback/huabei
```

#### 2.2 信用卡分期API配置

```yaml
installment:
  credit-card:
    api-url: https://api.credit-card.com
    merchant-id: your_merchant_id
    api-key: your_api_key
    callback-url: https://your-domain.com/api/finance/installment/callback/credit-card
```

### 3. 征信服务API配置

```yaml
credit:
  assessment:
    api-url: https://api.credit-service.com
    app-id: your_app_id
    app-secret: your_app_secret
```

### 4. 支付服务API配置

```yaml
payment:
  alipay:
    api-url: https://openapi.alipay.com/gateway.do
    app-id: your_app_id
    private-key: your_private_key
    public-key: alipay_public_key
    callback-url: https://your-domain.com/api/payment/callback/alipay
  
  wechat:
    api-url: https://api.mch.weixin.qq.com
    app-id: your_wechat_app_id
    mch-id: your_mch_id
    api-key: your_api_key
    callback-url: https://your-domain.com/api/payment/callback/wechat
```

### 5. 短信服务API配置

```yaml
sms:
  provider: aliyun
  aliyun:
    access-key-id: your_access_key_id
    access-key-secret: your_access_key_secret
    sign-name: 宠物服务平台
    template-code: SMS_123456789
```

### 6. 文件存储配置

```yaml
storage:
  provider: aliyun-oss
  aliyun:
    endpoint: https://oss-cn-hangzhou.aliyuncs.com
    access-key-id: your_access_key_id
    access-key-secret: your_access_key_secret
    bucket-name: petshop-files
```

---

## 监控与运维

### 1. 健康检查

#### 1.1 应用健康检查

```bash
# 检查应用状态
curl http://localhost:8080/actuator/health

# 检查数据库连接
curl http://localhost:8080/actuator/health/db

# 检查Redis连接
curl http://localhost:8080/actuator/health/redis
```

#### 1.2 配置健康检查端点

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
```

### 2. 日志管理

#### 2.1 日志文件位置

```
/opt/petshop/logs/
├── petshop-finance.log      # 应用日志
├── petshop-finance-error.log # 错误日志
└── petshop-finance-access.log # 访问日志
```

#### 2.2 日志轮转配置

```xml
<!-- logback-spring.xml -->
<configuration>
    <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
        <file>/opt/petshop/logs/petshop-finance.log</file>
        <rollingPolicy class="ch.qos.logback.core.rolling.TimeBasedRollingPolicy">
            <fileNamePattern>/opt/petshop/logs/petshop-finance.%d{yyyy-MM-dd}.log</fileNamePattern>
            <maxHistory>30</maxHistory>
            <totalSizeCap>1GB</totalSizeCap>
        </rollingPolicy>
        <encoder>
            <pattern>%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n</pattern>
        </encoder>
    </appender>
</configuration>
```

### 3. 性能监控

#### 3.1 JVM监控

```bash
# 查看JVM内存使用
jstat -gc <pid>

# 查看线程状态
jstack <pid>

# 生成堆转储
jmap -dump:format=b,file=heap.hprof <pid>
```

#### 3.2 数据库监控

```sql
-- 查看连接数
SHOW STATUS LIKE 'Threads_connected';

-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query_log';

-- 查看锁等待
SHOW ENGINE INNODB STATUS;
```

### 4. 备份策略

#### 4.1 数据库备份

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/petshop_${DATE}.sql"

mkdir -p ${BACKUP_DIR}

mysqldump -u root -p'your_password' \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  cg > ${BACKUP_FILE}

gzip ${BACKUP_FILE}

# 删除7天前的备份
find ${BACKUP_DIR} -name "*.sql.gz" -mtime +7 -delete
```

#### 4.2 配置定时备份

```bash
# 添加到crontab
crontab -e

# 每天凌晨2点执行备份
0 2 * * * /opt/petshop/scripts/backup.sh
```

### 5. 故障排查

#### 5.1 常见问题

**问题1: 应用无法启动**

检查步骤：
1. 查看日志文件
2. 检查端口是否被占用
3. 检查数据库连接
4. 检查Redis连接

```bash
# 查看日志
tail -f /opt/petshop/logs/petshop-finance.log

# 检查端口
netstat -tlnp | grep 8080

# 检查数据库连接
mysql -u root -p -e "SELECT 1"

# 检查Redis连接
redis-cli ping
```

**问题2: 数据库连接失败**

检查步骤：
1. 确认MySQL服务运行
2. 检查数据库用户权限
3. 检查连接配置

```bash
# 检查MySQL服务
sudo systemctl status mysql

# 测试连接
mysql -h localhost -u root -p
```

**问题3: Redis连接失败**

检查步骤：
1. 确认Redis服务运行
2. 检查Redis配置
3. 测试连接

```bash
# 检查Redis服务
sudo systemctl status redis

# 测试连接
redis-cli ping
```

### 6. 安全配置

#### 6.1 防火墙配置

```bash
# 开放必要端口
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=443/tcp

# 重载防火墙
sudo firewall-cmd --reload
```

#### 6.2 SSL配置

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 升级指南

### 1. 备份数据

```bash
# 备份数据库
mysqldump -u root -p cg > backup_before_upgrade.sql

# 备份配置文件
cp -r /opt/petshop/config /backup/config_backup
```

### 2. 停止服务

```bash
sudo systemctl stop petshop
```

### 3. 更新代码

```bash
cd /path/to/petshop
git pull origin main
./mvnw clean package -DskipTests
```

### 4. 执行数据库迁移

```bash
mysql -u root -p cg < migrations/new_migration.sql
```

### 5. 更新应用

```bash
sudo cp target/petshop-0.0.1-SNAPSHOT.jar /opt/petshop/
```

### 6. 启动服务

```bash
sudo systemctl start petshop
```

### 7. 验证升级

```bash
# 检查服务状态
sudo systemctl status petshop

# 检查日志
tail -f /opt/petshop/logs/petshop-finance.log

# 测试API
curl http://localhost:8080/actuator/health
```
