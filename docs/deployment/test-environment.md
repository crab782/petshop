# 测试环境部署文档

## 目录

- [概述](#概述)
- [测试环境配置](#测试环境配置)
- [部署步骤](#部署步骤)
- [验证方法](#验证方法)
- [常见问题](#常见问题)

## 概述

测试环境是用于功能测试、集成测试和用户验收测试的独立环境。本文档提供了测试环境的配置、部署和验证方法。

### 环境架构

```
┌─────────────────────────────────────────────────────────┐
│                    测试环境架构                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐      ┌─────────────┐                 │
│  │   Nginx     │──────│  Frontend   │                 │
│  │  (反向代理)  │      │  (Vue.js)   │                 │
│  └──────┬──────┘      └─────────────┘                 │
│         │                                              │
│         │                                              │
│  ┌──────▼──────┐                                       │
│  │   Backend   │                                       │
│  │ (Spring Boot)│                                      │
│  └──────┬──────┘                                       │
│         │                                              │
│    ┌────┴────┬─────────┐                              │
│    │         │         │                              │
│  ┌─▼──┐   ┌─▼──┐   ┌──▼──┐                           │
│  │MySQL│   │Redis│   │ PG  │                          │
│  └────┘   └────┘   └─────┘                           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 环境信息

| 组件 | 版本 | 配置 | 用途 |
|------|------|------|------|
| 应用服务器 | CentOS 7.x | 4核8GB | 运行后端服务 |
| 数据库服务器 | MySQL 8.x | 4核16GB | 主数据库 |
| 缓存服务器 | Redis 5.0+ | 2核4GB | 缓存服务 |
| PostgreSQL | 18.x | 2核4GB | 辅助数据库 |
| Nginx | 1.20+ | 2核2GB | 反向代理和前端服务 |

## 测试环境配置

### 服务器配置

#### 应用服务器配置

| 配置项 | 推荐值 | 说明 |
|--------|--------|------|
| CPU | 4核+ | 运行 Java 应用 |
| 内存 | 8GB+ | JVM 堆内存 4GB |
| 磁盘 | 100GB SSD | 应用日志和临时文件 |
| 网络 | 内网 + 公网 IP | 允许外部访问 |

#### 数据库服务器配置

| 配置项 | 推荐值 | 说明 |
|--------|--------|------|
| CPU | 4核+ | 数据库计算 |
| 内存 | 16GB+ | InnoDB 缓冲池 |
| 磁盘 | 500GB SSD | 数据存储 |
| 网络 | 内网 | 仅内网访问 |

### 环境变量配置

#### 后端环境变量

创建 `.env` 文件：

```env
# 数据库配置
DB_HOST=test-db-server
DB_PORT=3306
DB_NAME=petshop
DB_USERNAME=petshop
DB_PASSWORD=your_secure_password

# Redis 配置
REDIS_HOST=test-redis-server
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# JWT 配置
JWT_SECRET=your_jwt_secret_key_for_test
JWT_EXPIRATION=86400000

# 应用配置
SPRING_PROFILES_ACTIVE=test
SERVER_PORT=8080

# 日志配置
LOG_LEVEL=INFO
LOG_PATH=/var/log/petshop
```

#### 前端环境变量

创建 `.env.test` 文件：

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://test-api.petshop.com
VITE_APP_TITLE=宠物服务平台 - 测试环境
```

### Nginx 配置

创建 `/etc/nginx/conf.d/petshop-test.conf`：

```nginx
upstream backend {
    server 127.0.0.1:8080;
}

server {
    listen 80;
    server_name test.petshop.com;
    
    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name test.petshop.com;
    
    # SSL 配置
    ssl_certificate /etc/nginx/ssl/test.petshop.com.crt;
    ssl_certificate_key /etc/nginx/ssl/test.petshop.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    # 前端静态文件
    location / {
        root /var/www/petshop-frontend;
        try_files $uri $uri/ /index.html;
        index index.html;
    }
    
    # API 代理
    location /api/ {
        proxy_pass http://backend/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # 超时配置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # WebSocket 代理
    location /ws/ {
        proxy_pass http://backend/ws/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
    
    # 日志配置
    access_log /var/log/nginx/petshop-test-access.log;
    error_log /var/log/nginx/petshop-test-error.log;
}
```

### 数据库配置

#### MySQL 配置优化

编辑 `/etc/my.cnf`：

```ini
[mysqld]
# 基本配置
port = 3306
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
default-storage-engine = InnoDB

# InnoDB 配置
innodb_buffer_pool_size = 8G
innodb_log_file_size = 512M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT

# 连接配置
max_connections = 500
max_connect_errors = 1000
wait_timeout = 28800
interactive_timeout = 28800

# 查询缓存
query_cache_type = 0
query_cache_size = 0

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# 二进制日志（用于备份恢复）
log_bin = mysql-bin
binlog_format = ROW
expire_logs_days = 7

# 安全配置
skip-name-resolve
```

#### Redis 配置

编辑 `/etc/redis.conf`：

```conf
# 基本配置
bind 127.0.0.1
port 6379
protected-mode yes

# 密码认证
requirepass your_redis_password

# 内存配置
maxmemory 2gb
maxmemory-policy allkeys-lru

# 持久化配置
save 900 1
save 300 10
save 60 10000

appendonly yes
appendfilename "appendonly.aof"
appendfsync everysec

# 日志配置
loglevel notice
logfile /var/log/redis/redis.log
```

## 部署步骤

### 1. 准备工作

#### 1.1 安装依赖软件

```bash
# 安装 Java 17
sudo yum install -y java-17-openjdk java-17-openjdk-devel

# 安装 Maven
sudo yum install -y maven

# 安装 Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 安装 Nginx
sudo yum install -y nginx

# 安装 MySQL 客户端
sudo yum install -y mysql
```

#### 1.2 创建目录结构

```bash
# 创建应用目录
sudo mkdir -p /opt/petshop
sudo mkdir -p /var/log/petshop
sudo mkdir -p /var/www/petshop-frontend

# 设置权限
sudo chown -R petshop:petshop /opt/petshop
sudo chown -R petshop:petshop /var/log/petshop
sudo chown -R petshop:petshop /var/www/petshop-frontend
```

### 2. 构建应用

#### 2.1 构建后端

```powershell
# 在本地开发环境执行
cd E:\g\petshop

# 清理并打包
.\mvnw clean package -DskipTests -Ptest

# 生成的 JAR 包位于 target/petshop-0.0.1-SNAPSHOT.jar
```

#### 2.2 构建前端

```powershell
# 在本地开发环境执行
cd E:\g\petshop\petshop-vue

# 安装依赖
npm install

# 构建生产版本
npm run build -- --mode test

# 生成的文件位于 dist/ 目录
```

### 3. 上传文件

#### 3.1 上传后端 JAR 包

```powershell
# 使用 SCP 上传
scp target\petshop-0.0.1-SNAPSHOT.jar user@test-server:/opt/petshop/

# 或使用 WinSCP 等工具上传
```

#### 3.2 上传前端文件

```powershell
# 上传前端构建文件
scp -r petshop-vue\dist\* user@test-server:/var/www/petshop-frontend/
```

#### 3.3 上传配置文件

```powershell
# 上传环境变量文件
scp .env user@test-server:/opt/petshop/

# 上传 Nginx 配置
scp nginx\petshop-test.conf user@test-server:/tmp/
```

### 4. 配置系统服务

#### 4.1 创建 Systemd 服务

创建 `/etc/systemd/system/petshop.service`：

```ini
[Unit]
Description=Petshop Application
After=syslog.target network.target

[Service]
Type=simple
User=petshop
Group=petshop
WorkingDirectory=/opt/petshop
Environment="SPRING_PROFILES_ACTIVE=test"
EnvironmentFile=/opt/petshop/.env
ExecStart=/usr/bin/java -Xms4g -Xmx4g -jar /opt/petshop/petshop-0.0.1-SNAPSHOT.jar
ExecStop=/bin/kill -15 $MAINPID
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

#### 4.2 启动服务

```bash
# 重载 systemd 配置
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start petshop

# 设置开机自启
sudo systemctl enable petshop

# 查看服务状态
sudo systemctl status petshop

# 查看日志
sudo journalctl -u petshop -f
```

### 5. 配置 Nginx

```bash
# 移动配置文件
sudo mv /tmp/petshop-test.conf /etc/nginx/conf.d/

# 测试配置
sudo nginx -t

# 重载 Nginx
sudo systemctl reload nginx

# 设置开机自启
sudo systemctl enable nginx
```

### 6. 数据库初始化

```bash
# 连接到数据库服务器
mysql -h test-db-server -u petshop -p

# 执行迁移脚本
source /opt/petshop/migrations/init.sql

# 导入测试数据
source /opt/petshop/migrations/test-data/base-data.sql
source /opt/petshop/migrations/test-data/user-data.sql
source /opt/petshop/migrations/test-data/product-data.sql
```

## 验证方法

### 1. 健康检查

#### 1.1 应用健康检查

```bash
# 检查应用是否运行
curl -X GET http://localhost:8080/actuator/health

# 预期响应
{
  "status": "UP",
  "components": {
    "db": {"status": "UP"},
    "redis": {"status": "UP"},
    "diskSpace": {"status": "UP"}
  }
}
```

#### 1.2 数据库连接检查

```bash
# 连接数据库
mysql -h test-db-server -u petshop -p -e "SELECT 1"

# 检查表结构
mysql -h test-db-server -u petshop -p petshop -e "SHOW TABLES"
```

#### 1.3 Redis 连接检查

```bash
# 连接 Redis
redis-cli -h test-redis-server -a your_redis_password ping

# 预期响应
PONG
```

### 2. 接口测试

#### 2.1 使用 Postman 测试

导入 Postman 集合，执行以下测试：

1. **用户注册**
   - URL: `POST /api/auth/register`
   - Body: `{"username": "testuser", "password": "Test123456", "email": "test@example.com"}`

2. **用户登录**
   - URL: `POST /api/auth/login`
   - Body: `{"username": "testuser", "password": "Test123456"}`
   - 预期：返回 JWT Token

3. **获取商品列表**
   - URL: `GET /api/products`
   - Headers: `Authorization: Bearer {token}`
   - 预期：返回商品列表

#### 2.2 使用 curl 测试

```bash
# 用户登录
curl -X POST https://test.petshop.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 获取商品列表
curl -X GET https://test.petshop.com/api/products \
  -H "Authorization: Bearer {token}"

# 创建订单
curl -X POST https://test.petshop.com/api/orders \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'
```

### 3. 性能测试

#### 3.1 使用 Apache Bench

```bash
# 安装 Apache Bench
sudo yum install -y httpd-tools

# 并发测试
ab -n 1000 -c 10 https://test.petshop.com/api/products

# 预期结果
# - 无失败请求
# - 平均响应时间 < 500ms
# - 吞吐量 > 100 req/s
```

#### 3.2 使用 JMeter

1. 创建 JMeter 测试计划
2. 配置线程组：100 线程，循环 10 次
3. 添加 HTTP 请求采样器
4. 运行测试并分析结果

### 4. 日志检查

#### 4.1 应用日志

```bash
# 查看应用日志
tail -f /var/log/petshop/application.log

# 查看错误日志
grep -i error /var/log/petshop/application.log

# 查看 Spring Boot 日志
sudo journalctl -u petshop -f
```

#### 4.2 Nginx 日志

```bash
# 查看访问日志
tail -f /var/log/nginx/petshop-test-access.log

# 查看错误日志
tail -f /var/log/nginx/petshop-test-error.log

# 统计状态码
awk '{print $9}' /var/log/nginx/petshop-test-access.log | sort | uniq -c | sort -rn
```

### 5. 监控检查

#### 5.1 系统资源监控

```bash
# CPU 使用率
top -bn1 | grep "Cpu(s)"

# 内存使用率
free -h

# 磁盘使用率
df -h

# 网络连接
netstat -tuln | grep -E ':(80|443|8080|3306|6379)'
```

#### 5.2 JVM 监控

```bash
# 查看 Java 进程
jps -l

# 查看 JVM 统计信息
jstat -gc <pid> 1000 10

# 生成堆转储
jmap -dump:format=b,file=/tmp/heap.hprof <pid>
```

## 常见问题

### 1. 应用启动失败

**问题**：应用无法启动或启动后立即退出。

**解决方案**：

1. 检查日志：
```bash
sudo journalctl -u petshop -n 100
```

2. 检查端口占用：
```bash
netstat -tuln | grep 8080
```

3. 检查配置文件：
```bash
cat /opt/petshop/.env
```

4. 检查数据库连接：
```bash
mysql -h test-db-server -u petshop -p
```

### 2. 数据库连接失败

**问题**：应用无法连接到数据库。

**解决方案**：

1. 检查数据库服务：
```bash
sudo systemctl status mysqld
```

2. 检查防火墙：
```bash
sudo firewall-cmd --list-ports
```

3. 检查用户权限：
```sql
SHOW GRANTS FOR 'petshop'@'%';
```

### 3. Redis 连接失败

**问题**：应用无法连接到 Redis。

**解决方案**：

1. 检查 Redis 服务：
```bash
sudo systemctl status redis
```

2. 测试连接：
```bash
redis-cli -h test-redis-server -a your_redis_password ping
```

3. 检查密码配置：
```bash
grep requirepass /etc/redis.conf
```

### 4. Nginx 502 错误

**问题**：访问网站时出现 502 Bad Gateway。

**解决方案**：

1. 检查后端服务：
```bash
curl http://localhost:8080/actuator/health
```

2. 检查 Nginx 配置：
```bash
sudo nginx -t
```

3. 查看 Nginx 错误日志：
```bash
tail -f /var/log/nginx/error.log
```

### 5. 内存不足

**问题**：应用因内存不足而崩溃。

**解决方案**：

1. 检查内存使用：
```bash
free -h
```

2. 调整 JVM 堆内存：
```ini
# 编辑 /etc/systemd/system/petshop.service
ExecStart=/usr/bin/java -Xms2g -Xmx2g -jar /opt/petshop/petshop-0.0.1-SNAPSHOT.jar
```

3. 重启服务：
```bash
sudo systemctl daemon-reload
sudo systemctl restart petshop
```

## 测试环境部署检查清单

在完成测试环境部署后，请确认以下事项：

- [ ] 服务器已准备就绪
- [ ] 数据库已安装并配置
- [ ] Redis 已安装并配置
- [ ] 应用已部署并启动
- [ ] Nginx 已配置并启动
- [ ] SSL 证书已配置
- [ ] 健康检查通过
- [ ] 接口测试通过
- [ ] 性能测试通过
- [ ] 日志正常输出
- [ ] 监控已配置

## 下一步

测试环境部署完成后，请继续阅读：

- [生产环境部署文档](./production-deployment.md) - 部署到生产环境
- [编码规范文档](./coding-standards.md) - 了解编码规范

## 参考资料

- [Spring Boot 部署文档](https://docs.spring.io/spring-boot/docs/current/reference/html/deployment.html)
- [Nginx 官方文档](https://nginx.org/en/docs/)
- [MySQL 8.0 部署指南](https://dev.mysql.com/doc/refman/8.0/en/deployment.html)
- [Redis 生产环境部署](https://redis.io/topics/admin)
