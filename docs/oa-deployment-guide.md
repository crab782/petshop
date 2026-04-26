# 平台端 OA 系统部署文档

**文档版本**: v1.0.0  
**最后更新**: 2026-04-26  
**适用环境**: 生产环境/测试环境

---

## 📋 目录

1. [环境要求](#一环境要求)
2. [数据库部署](#二数据库部署)
3. [后端部署](#三后端部署)
4. [前端部署](#四前端部署)
5. [配置说明](#五配置说明)
6. [启动验证](#六启动验证)
7. [故障排查](#七故障排查)
8. [常见问题](#八常见问题)

---

## 一、环境要求

### 1.1 软件环境

| 软件 | 版本要求 | 说明 |
|------|----------|------|
| JDK | 17+ | Java 运行环境 |
| MySQL | 8.0+ | 数据库 |
| Node.js | 18+ | 前端运行环境 |
| npm | 9+ | 前端包管理 |
| Maven | 3.8+ | Java 构建工具 |

### 1.2 硬件要求

| 资源 | 最低配置 | 推荐配置 |
|------|----------|----------|
| CPU | 2 核 | 4 核 |
| 内存 | 4GB | 8GB |
| 磁盘 | 20GB | 50GB |
| 网络 | 10Mbps | 100Mbps |

### 1.3 操作系统

- Windows Server 2019+
- Linux (CentOS 7+, Ubuntu 18.04+)
- macOS (开发环境)

---

## 二、数据库部署

### 2.1 安装 MySQL

**Windows 环境**:

```powershell
# 下载 MySQL 8.0
# 访问 https://dev.mysql.com/downloads/mysql/
# 安装 MySQL 8.0.x

# 验证安装
mysql --version
```

**Linux 环境**:

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install mysql-server-8.0

# CentOS/RHEL
sudo yum install mysql-server
```

### 2.2 创建数据库

```sql
-- 登录 MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE IF NOT EXISTS cg 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

-- 创建用户（可选）
CREATE USER 'oa_user'@'%' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON cg.* TO 'oa_user'@'%';
FLUSH PRIVILEGES;

-- 验证数据库
SHOW DATABASES;
USE cg;
```

### 2.3 执行数据库迁移

```powershell
# 进入 migrations 目录
cd e:\g\petshop\migrations

# 执行主表结构迁移
mysql -h localhost -P 3306 -u root -p cg < platform-oa-system.sql

# 执行索引优化（可选，脚本已包含在 platform-oa-system.sql 中）
# mysql -h localhost -P 3306 -u root -p cg < platform-oa-indexes.sql
```

### 2.4 验证数据库

```sql
-- 验证表创建
USE cg;
SHOW TABLES LIKE 'oa_%';

-- 应该显示 12 个表：
-- oa_approval
-- oa_approval_node
-- oa_approval_record
-- oa_document
-- oa_document_read
-- oa_meeting
-- oa_meeting_room
-- oa_task
-- oa_task_log
-- oa_material
-- oa_material_category
-- oa_reminder

-- 验证初始化数据
SELECT COUNT(*) FROM oa_meeting_room;  -- 应该返回 5
SELECT COUNT(*) FROM oa_material_category;  -- 应该返回 12
SELECT COUNT(*) FROM oa_approval;  -- 应该返回 8
```

---

## 三、后端部署

### 3.1 安装 JDK 17

**Windows 环境**:

```powershell
# 下载 JDK 17
# 访问 https://www.oracle.com/java/technologies/downloads/

# 验证安装
java -version
javac -version
```

**Linux 环境**:

```bash
# Ubuntu/Debian
sudo apt-get install openjdk-17-jdk

# CentOS/RHEL
sudo yum install java-17-openjdk-devel
```

### 3.2 构建后端项目

```powershell
# 进入项目根目录
cd e:\g\petshop

# 清理构建
./mvnw clean

# 编译项目
./mvnw compile

# 运行测试（可选）
./mvnw test

# 打包
./mvnw package -DskipTests
```

### 3.3 配置文件

**编辑 application.yml**:

```yaml
# e:\g\petshop\src\main\resources\application.yml

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: your_password  # 修改为实际密码
  
  # 文件上传配置
  servlet:
    multipart:
      max-file-size: 524288000  # 500MB
      max-request-size: 524288000

# JWT 配置
jwt:
  secret: your-secret-key-change-in-production  # 生产环境必须修改
  expiration: 86400000  # 24 小时

# 上传路径
oa:
  upload:
    max-file-size: 524288000
    allowed-types: pdf,doc,docx,xls,xlsx,ppt,pptx,png,jpg,jpeg
  path:
    upload-dir: ./uploads/oa/materials
```

### 3.4 启动后端服务

```powershell
# 方式 1: 使用 Maven
./mvnw spring-boot:run

# 方式 2: 直接运行 JAR
java -jar target/petshop-1.0.0.jar

# 方式 3: Windows 后台运行
start /b java -jar target/petshop-1.0.0.jar
```

### 3.5 验证后端服务

```powershell
# 访问 Swagger UI
http://localhost:8080/swagger-ui.html

# 访问健康检查接口
curl http://localhost:8080/api/health

# 预期响应:
# {"code": 200, "message": "success", "data": "UP"}
```

---

## 四、前端部署

### 4.1 安装 Node.js

**Windows 环境**:

```powershell
# 下载 Node.js 18+
# 访问 https://nodejs.org/

# 验证安装
node --version
npm --version
```

**Linux 环境**:

```bash
# 使用 nvm 安装
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### 4.2 安装依赖

```powershell
# 进入前端项目目录
cd e:\g\petshop\petshop-vue

# 安装依赖
npm install

# 如果使用国内镜像
npm install --registry=https://registry.npmmirror.com
```

### 4.3 配置环境变量

**创建/编辑 .env.development**:

```bash
# 开发环境
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_TITLE=宠物服务平台 - OA 系统
```

**创建/编辑 .env.production**:

```bash
# 生产环境
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://api.your-domain.com
VITE_APP_TITLE=宠物服务平台 - OA 系统
```

### 4.4 启动前端服务

```powershell
# 开发环境
npm run dev

# 生产环境构建
npm run build

# 预览生产构建
npm run preview
```

### 4.5 配置 Nginx（生产环境）

**nginx.conf 配置**:

```nginx
server {
    listen 80;
    server_name oa.your-domain.com;
    
    # 前端静态文件
    location / {
        root /var/www/petshop-oa;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    # 后端 API 代理
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # 上传文件
    location /uploads/ {
        alias /var/uploads/oa/;
        expires 30d;
    }
}
```

### 4.6 验证前端服务

```powershell
# 访问前端页面
http://localhost:5173

# 生产环境
http://localhost:80  # Nginx 端口
```

---

## 五、配置说明

### 5.1 数据库配置

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: your_password
    driver-class-name: com.mysql.cj.jdbc.Driver
  
  # 连接池配置
  hikari:
    maximum-pool-size: 20
    minimum-idle: 5
    connection-timeout: 30000
    idle-timeout: 600000
    max-lifetime: 1800000
```

### 5.2 Redis 配置（可选）

```yaml
spring:
  redis:
    host: localhost
    port: 6379
    database: 0
    timeout: 5000ms
    password:  # 如果有密码
    lettuce:
      pool:
        max-active: 8
        max-idle: 8
        min-idle: 0
        max-wait: -1ms
```

### 5.3 日志配置

```yaml
logging:
  level:
    root: INFO
    com.petshop: DEBUG
    org.springframework.web: INFO
  pattern:
    console: '%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{50} - %msg%n'
    file: '%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{50} - %msg%n'
  file:
    name: logs/petshop-oa.log
    max-size: 100MB
    max-history: 30
```

### 5.4 安全配置

```yaml
# JWT 密钥（生产环境必须修改）
jwt:
  secret: ${JWT_SECRET:change-this-secret-key-in-production}
  expiration: 86400000  # 24 小时
  refresh-expiration: 604800000  # 7 天

# CORS 配置
cors:
  allowed-origins:
    - http://localhost:5173
    - http://localhost:3000
    - https://oa.your-domain.com  # 生产环境
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS
  allowed-headers: "*"
  allow-credentials: true
```

---

## 六、启动验证

### 6.1 检查清单

- [ ] MySQL 服务已启动
- [ ] 数据库 cg 已创建
- [ ] 12 个 OA 表已创建
- [ ] 初始化数据已插入
- [ ] JDK 17 已安装
- [ ] 后端 JAR 包已构建
- [ ] application.yml 配置正确
- [ ] 后端服务已启动（端口 8080）
- [ ] Node.js 已安装
- [ ] 前端依赖已安装
- [ ] .env 配置正确
- [ ] 前端服务已启动（端口 5173 或 Nginx）

### 6.2 功能验证

**1. 访问 Swagger UI**:
```
http://localhost:8080/swagger-ui.html
```
✅ 应该显示所有 API 端点

**2. 访问前端页面**:
```
http://localhost:5173
```
✅ 应该显示登录页面

**3. 测试登录**:
- 用户名：admin
- 密码：admin123
- ✅ 应该成功登录并跳转到首页

**4. 测试 OA 功能**:
- 进入"OA 管理"菜单
- 访问"审批流程"页面
- 创建一个审批流程
- ✅ 应该成功创建并显示在列表中

**5. 测试文件上传**:
- 进入"资料管理"
- 上传一个 PDF 文件
- ✅ 应该上传成功

### 6.3 性能验证

```sql
-- 测试查询性能
USE cg;

-- 审批列表查询（应该 < 100ms）
EXPLAIN SELECT * FROM oa_approval WHERE status = 'pending' ORDER BY created_at DESC LIMIT 10;

-- 任务列表查询（应该 < 100ms）
EXPLAIN SELECT * FROM oa_task WHERE owner_id = 1 ORDER BY priority DESC LIMIT 10;

-- 验证索引使用
-- 查看 type 列应该是 'ref' 或 'range'，而不是 'ALL'（全表扫描）
```

---

## 七、故障排查

### 7.1 后端启动失败

**问题 1: 端口被占用**

```
Error: Port 8080 is already in use
```

**解决方案**:
```powershell
# 查找占用端口的进程
netstat -ano | findstr :8080

# 结束进程
taskkill /F /PID <进程 ID>

# 或者修改端口
# application.yml:
server:
  port: 8081
```

**问题 2: 数据库连接失败**

```
com.mysql.cj.jdbc.exceptions.CommunicationsException: Communications link failure
```

**解决方案**:
1. 检查 MySQL 服务是否启动
2. 检查数据库用户名密码是否正确
3. 检查防火墙是否阻止 3306 端口
4. 检查 MySQL 是否允许远程连接

**问题 3: JWT 密钥未配置**

```
io.jsonwebtoken.security.WeakKeyException: The signing key's size is invalid
```

**解决方案**:
```yaml
# 修改 JWT 密钥（至少 256 位）
jwt:
  secret: this-is-a-very-long-secret-key-for-jwt-token-generation-at-least-256-bits
```

### 7.2 前端启动失败

**问题 1: 依赖安装失败**

```
npm ERR! network timeout at: https://registry.npmjs.org/
```

**解决方案**:
```powershell
# 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 重新安装
rm -rf node_modules package-lock.json
npm install
```

**问题 2: 端口被占用**

```
Port 5173 is already in use
```

**解决方案**:
```powershell
# 修改 vite.config.ts
export default defineConfig({
  server: {
    port: 5174  # 修改端口
  }
})
```

**问题 3: API 请求失败**

```
Network Error: CORS policy
```

**解决方案**:
1. 检查后端 CORS 配置
2. 检查前端 API 基础 URL 配置
3. 检查 Nginx 代理配置（生产环境）

### 7.3 数据库问题

**问题 1: 表不存在**

```
Table 'cg.oa_approval' doesn't exist
```

**解决方案**:
```powershell
# 重新执行数据库迁移
mysql -u root -p cg < platform-oa-system.sql
```

**问题 2: 字符集问题**

```
Incorrect string value
```

**解决方案**:
```sql
-- 修改数据库字符集
ALTER DATABASE cg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 修改表字符集
ALTER TABLE oa_approval CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 八、常见问题

### Q1: 如何修改管理员密码？

**A**: 通过数据库直接修改：
```sql
UPDATE admin SET password = '$2a$10$...' WHERE username = 'admin';
-- 密码使用 BCrypt 加密，需要使用工具生成
```

### Q2: 如何添加新的审批流程？

**A**: 在系统管理界面：
1. 进入"审批流程配置"
2. 点击"新增流程"
3. 填写流程信息
4. 配置审批节点
5. 保存并启用

### Q3: 文件上传失败怎么办？

**A**: 检查以下几点：
1. 文件类型是否在白名单内
2. 文件大小是否超过 500MB
3. 上传目录是否有写权限
4. 磁盘空间是否充足

### Q4: 如何备份数据库？

**A**: 使用 mysqldump:
```powershell
# 备份整个数据库
mysqldump -u root -p cg > backup_20260426.sql

# 只备份 OA 相关表
mysqldump -u root -p cg oa_approval oa_document oa_meeting oa_task oa_material > oa_backup_20260426.sql
```

### Q5: 如何恢复数据库？

**A**: 
```powershell
# 恢复整个数据库
mysql -u root -p cg < backup_20260426.sql

# 恢复单个表
mysql -u root -p cg < table_backup.sql
```

### Q6: 系统访问慢怎么办？

**A**: 优化建议：
1. 检查数据库索引是否创建
2. 检查慢查询日志
3. 考虑实施 Redis 缓存
4. 检查服务器资源使用情况
5. 考虑使用 CDN 加速静态资源

### Q7: 如何查看系统日志？

**A**:
```powershell
# 后端日志
cd e:\g\petshop\logs
tail -f petshop-oa.log

# 前端日志（浏览器控制台）
# F12 -> Console

# Nginx 日志（Linux）
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Q8: 如何监控系统性能？

**A**: 使用 Spring Boot Actuator:
```yaml
# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,metrics,httpexchanges
  endpoint:
    health:
      show-details: always
```

访问：
- 健康检查：http://localhost:8080/actuator/health
- 性能指标：http://localhost:8080/actuator/metrics

---

## 附录

### A. 相关文档

- [API 文档](http://localhost:8080/swagger-ui.html)
- [集成测试报告](./oa-system-integration-test-report.md)
- [性能优化报告](./oa-performance-security-report.md)
- [用户手册](./oa-user-manual.md)

### B. 联系方式

- 技术支持：support@petshop.com
- 问题反馈：https://github.com/petshop/issues

### C. 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| v1.0.0 | 2026-04-26 | 初始版本 |

---

**文档结束**
