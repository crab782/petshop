# CRM 系统部署文档

## 目录

- [系统概述](#系统概述)
- [部署前置条件](#部署前置条件)
- [数据库迁移步骤](#数据库迁移步骤)
- [后端配置说明](#后端配置说明)
- [前端配置说明](#前端配置说明)
- [验证部署成功](#验证部署成功)
- [常见问题排查](#常见问题排查)

---

## 系统概述

### 简介

宠物服务平台 CRM（Customer Relationship Management）系统是一套完整的客户关系管理解决方案，专为宠物服务行业设计。系统集成了客户管理、会员管理、营销管理、客户服务和复购管理五大核心功能模块，帮助商家更好地管理客户关系，提升服务质量和客户满意度。

### 核心功能

- **客户管理**：客户信息管理、客户分类、客户画像、客户跟进
- **会员管理**：会员等级、会员权益、会员积分、会员生命周期
- **营销管理**：营销活动、优惠券、精准营销、营销效果分析
- **客户服务**：服务预约、服务记录、客户反馈、投诉处理
- **复购管理**：复购分析、流失预警、智能推荐、回购提醒

### 技术架构

```
┌─────────────────┐
│   前端 (Vue 3)  │
│  Element Plus   │
└────────┬────────┘
         │ HTTP/HTTPS
         │
┌────────▼────────┐
│  后端 (Spring Boot) │
│   Spring Security │
│      JWT          │
└────────┬────────┘
         │
┌────────▼────────┐
│   MySQL 8.x     │
│   MyBatis-Plus  │
└─────────────────┘
```

### 系统要求

| 组件 | 版本要求 | 说明 |
|------|---------|------|
| JDK | 17+ | Java 运行环境 |
| Node.js | 18+ | 前端运行环境 |
| MySQL | 8.0+ | 数据库 |
| Maven | 3.8+ | 构建工具 |
| npm | 9+ | 包管理工具 |

---

## 部署前置条件

### 1. 硬件要求

- **CPU**: 2 核及以上
- **内存**: 4GB 及以上（推荐 8GB）
- **磁盘**: 20GB 可用空间
- **网络**: 稳定的网络连接

### 2. 软件环境安装

#### 2.1 安装 JDK 17

```powershell
# Windows 系统
# 1. 下载 JDK 17
# 访问 https://www.oracle.com/java/technologies/downloads/#jdk17-windows

# 2. 安装完成后配置环境变量
# 系统属性 -> 高级 -> 环境变量 -> 系统变量 -> 新建
JAVA_HOME=C:\Program Files\Java\jdk-17
Path=%Path%;%JAVA_HOME%\bin

# 3. 验证安装
java -version
```

#### 2.2 安装 MySQL 8.0

```powershell
# 1. 下载 MySQL 8.0
# 访问 https://dev.mysql.com/downloads/mysql/

# 2. 安装 MySQL

# 3. 配置 MySQL 服务
# 以管理员身份运行 PowerShell
mysqld --initialize --console
mysqld --install

# 4. 启动 MySQL 服务
net start mysql

# 5. 修改 root 密码
mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY 'your_password';
```

#### 2.3 安装 Node.js 18+

```powershell
# 1. 下载 Node.js
# 访问 https://nodejs.org/

# 2. 安装 Node.js

# 3. 验证安装
node -version
npm -version

# 4. 配置 npm 镜像（可选，加速下载）
npm config set registry https://registry.npmmirror.com
```

#### 2.4 安装 Maven 3.8+

```powershell
# 1. 下载 Maven
# 访问 https://maven.apache.org/download.cgi

# 2. 解压到指定目录
# 例如：C:\Program Files\Apache\maven

# 3. 配置环境变量
MAVEN_HOME=C:\Program Files\Apache\maven
Path=%Path%;%MAVEN_HOME%\bin

# 4. 验证安装
mvn -version
```

### 3. 数据库准备

#### 3.1 创建数据库

```sql
-- 创建 CRM 数据库
CREATE DATABASE IF NOT EXISTS crm 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

-- 创建数据库用户（可选）
CREATE USER 'crm_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON crm.* TO 'crm_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 3.2 验证数据库连接

```bash
mysql -u root -p -e "SHOW DATABASES;"
```

---

## 数据库迁移步骤

### 1. 数据库迁移文件说明

数据库迁移文件位于 `migrations/` 目录下，按版本号组织：

```
migrations/
├── V1.0.0__init_schema.sql          # 基础表结构
├── V1.1.0__crm_customer.sql         # 客户管理模块
├── V1.2.0__crm_member.sql           # 会员管理模块
├── V1.3.0__crm_marketing.sql        # 营销管理模块
├── V1.4.0__crm_service.sql          # 客户服务模块
├── V1.5.0__crm_repurchase.sql       # 复购管理模块
└── V1.6.0__crm_analytics.sql        # 数据分析模块
```

### 2. 执行数据库迁移

#### 方式一：手动执行 SQL 文件

```powershell
# 进入 migrations 目录
cd e:\g\petshop\migrations

# 按顺序执行迁移文件
mysql -u root -p crm < V1.0.0__init_schema.sql
mysql -u root -p crm < V1.1.0__crm_customer.sql
mysql -u root -p crm < V1.2.0__crm_member.sql
mysql -u root -p crm < V1.3.0__crm_marketing.sql
mysql -u root -p crm < V1.4.0__crm_service.sql
mysql -u root -p crm < V1.5.0__crm_repurchase.sql
mysql -u root -p crm < V1.6.0__crm_analytics.sql
```

#### 方式二：使用 Flyway 自动迁移

1. **添加 Flyway 依赖**（如未添加）

在 `pom.xml` 中添加：

```xml
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-core</artifactId>
    <version>9.22.3</version>
</dependency>

<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-mysql</artifactId>
    <version>9.22.3</version>
</dependency>
```

2. **配置 Flyway**

在 `application.yml` 中添加：

```yaml
spring:
  flyway:
    enabled: true
    baseline-on-migrate: true
    locations: classpath:db/migration
    validate-on-migrate: true
```

3. **启动时自动迁移**

```powershell
# 启动应用时会自动执行迁移
./mvnw spring-boot:run
```

### 3. 验证数据库迁移

```sql
-- 连接数据库
mysql -u root -p

-- 使用 crm 数据库
USE crm;

-- 查看迁移历史
SELECT * FROM flyway_schema_history;

-- 查看所有表
SHOW TABLES;

-- 验证核心表是否存在
DESCRIBE crm_customer;
DESCRIBE crm_member;
DESCRIBE crm_marketing_campaign;
DESCRIBE crm_service_record;
DESCRIBE crm_repurchase_analysis;
```

### 4. 初始化测试数据（可选）

```powershell
# 执行测试数据脚本
mysql -u root -p crm < V9.9.9__test_data.sql
```

---

## 后端配置说明

### 1. 配置文件位置

后端配置文件位于 `src/main/resources/` 目录下：

```
src/main/resources/
├── application.yml              # 主配置文件
├── application-dev.yml          # 开发环境配置
├── application-prod.yml         # 生产环境配置
└── application-test.yml         # 测试环境配置
```

### 2. 数据库配置

#### 开发环境配置 (`application-dev.yml`)

```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/crm?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: 123456
    
  # 连接池配置
  hikari:
    minimum-idle: 5
    maximum-pool-size: 20
    idle-timeout: 30000
    pool-name: CRMHikariCP
    max-lifetime: 1800000
    connection-timeout: 30000
```

#### 生产环境配置 (`application-prod.yml`)

```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://${DB_HOST}:${DB_PORT}/${DB_NAME}?useUnicode=true&characterEncoding=utf8&useSSL=true&serverTimezone=Asia/Shanghai
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    
  # 连接池配置
  hikari:
    minimum-idle: 10
    maximum-pool-size: 50
    idle-timeout: 30000
    pool-name: CRMHikariCP
    max-lifetime: 1800000
    connection-timeout: 30000
```

### 3. JWT 安全配置

```yaml
jwt:
  secret: your-secret-key-change-in-production-minimum-32-characters
  expiration: 86400000  # 24 小时
  token-prefix: "Bearer "
  header: "Authorization"
```

**重要提示**：生产环境必须修改 `jwt.secret` 为强随机字符串！

### 4. 文件上传配置

```yaml
spring:
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 100MB
      
# 文件上传路径
file:
  upload-path: D:/petshop/uploads/
  avatar-path: D:/petshop/uploads/avatars/
```

### 5. 日志配置

```yaml
logging:
  level:
    root: INFO
    com.petshop: DEBUG
    com.petshop.mapper: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/crm.log
    max-size: 10MB
    max-history: 30
```

### 6. 编译和运行

#### 6.1 编译项目

```powershell
# 进入项目根目录
cd e:\g\petshop

# 清理并编译
./mvnw clean compile

# 跳过测试编译
./mvnw clean compile -DskipTests
```

#### 6.2 运行项目

**开发环境运行**：

```powershell
# 方式一：使用 Maven
./mvnw spring-boot:run

# 方式二：指定 profile
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# 方式三：运行 jar 包
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar --spring.profiles.active=dev
```

**生产环境运行**：

```powershell
# 1. 打包项目
./mvnw clean package -DskipTests

# 2. 运行
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod

# 或者使用环境变量
$env:SPRING_PROFILES_ACTIVE="prod"
$env:DB_HOST="prod-db.example.com"
$env:DB_USERNAME="crm_prod"
$env:DB_PASSWORD="secure_password"
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar
```

### 7. 验证后端启动成功

```powershell
# 检查端口占用
netstat -ano | findstr :8080

# 访问健康检查接口
curl http://localhost:8080/api/health

# 访问 API 文档
# 浏览器打开：http://localhost:8080/swagger-ui.html
```

---

## 前端配置说明

### 1. 前端项目结构

```
petshop-vue/
├── public/                    # 公共静态资源
├── src/
│   ├── api/                  # API 调用模块
│   │   ├── crm/
│   │   │   ├── customer.ts   # 客户管理 API
│   │   │   ├── member.ts     # 会员管理 API
│   │   │   ├── marketing.ts  # 营销管理 API
│   │   │   ├── service.ts    # 客户服务 API
│   │   │   └── repurchase.ts # 复购管理 API
│   ├── assets/               # 资源文件
│   ├── components/           # 公共组件
│   ├── composables/          # 组合式函数
│   ├── router/               # 路由配置
│   │   └── index.ts
│   ├── stores/               # Pinia 状态管理
│   │   ├── crm/
│   │   │   ├── customer.ts
│   │   │   ├── member.ts
│   │   │   └── marketing.ts
│   ├── views/                # 页面组件
│   │   ├── crm/
│   │   │   ├── customer/     # 客户管理页面
│   │   │   ├── member/       # 会员管理页面
│   │   │   ├── marketing/    # 营销管理页面
│   │   │   ├── service/      # 客户服务页面
│   │   │   └── repurchase/   # 复购管理页面
│   ├── App.vue               # 根组件
│   └── main.ts               # 入口文件
├── .env.development          # 开发环境变量
├── .env.production           # 生产环境变量
├── .env.test                 # 测试环境变量
├── package.json              # 项目依赖
├── tsconfig.json             # TypeScript 配置
└── vite.config.ts            # Vite 配置
```

### 2. 环境配置

#### 2.1 开发环境配置 (`.env.development`)

```env
# 是否使用 Mock 数据
VITE_USE_MOCK=true

# API 基础地址
VITE_API_BASE_URL=http://localhost:8080

# 应用标题
VITE_APP_TITLE=宠物服务平台 - CRM 系统

# 版本号
VITE_APP_VERSION=1.0.0
```

#### 2.2 生产环境配置 (`.env.production`)

```env
# 是否使用 Mock 数据（生产环境必须为 false）
VITE_USE_MOCK=false

# API 基础地址
VITE_API_BASE_URL=https://api.petshop-crm.com

# 应用标题
VITE_APP_TITLE=宠物服务平台 - CRM 系统

# 版本号
VITE_APP_VERSION=1.0.0
```

### 3. 安装依赖

```powershell
# 进入前端项目目录
cd e:\g\petshop\petshop-vue

# 安装依赖
npm install

# 或者使用国内镜像
npm install --registry=https://registry.npmmirror.com
```

### 4. 开发环境运行

```powershell
# 启动开发服务器
npm run dev

# 访问地址：http://localhost:5173
```

### 5. 生产环境构建

```powershell
# 1. 构建生产版本
npm run build

# 2. 预览构建结果
npm run preview

# 3. 构建产物输出到 dist/ 目录
# dist/
# ├── index.html
# ├── assets/
# │   ├── css/
# │   └── js/
# └── static/
```

### 6. 代码检查和测试

```powershell
# 类型检查
npm run type-check

# ESLint 检查
npm run lint

# 运行单元测试
npm run test

# 运行 E2E 测试
npm run test:e2e
```

### 7. Vite 代理配置

开发环境下，`vite.config.ts` 已配置 API 代理：

```typescript
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
```

### 8. 部署到生产环境

#### 方式一：Nginx 部署

1. **安装 Nginx**

```powershell
# 下载 Nginx
# 访问：http://nginx.org/en/download.html

# 解压到指定目录
# 例如：C:\nginx
```

2. **配置 Nginx** (`nginx/conf/nginx.conf`)

```nginx
server {
    listen 80;
    server_name crm.petshop.com;
    
    root D:/petshop/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

3. **启动 Nginx**

```powershell
# 启动
start nginx

# 重新加载配置
nginx -s reload

# 停止
nginx -s stop
```

#### 方式二：Docker 部署

1. **创建 Dockerfile**

```dockerfile
# 构建阶段
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --registry=https://registry.npmmirror.com
COPY . .
RUN npm run build

# 运行阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

2. **构建镜像**

```powershell
docker build -t petshop-crm-frontend .
```

3. **运行容器**

```powershell
docker run -d -p 80:80 --name crm-frontend petshop-crm-frontend
```

---

## 验证部署成功

### 1. 后端验证

#### 1.1 健康检查

```powershell
# 访问健康检查接口
curl http://localhost:8080/api/health

# 预期返回
{
  "code": 200,
  "message": "success",
  "data": {
    "status": "UP",
    "timestamp": "2024-01-01T00:00:00"
  }
}
```

#### 1.2 API 文档访问

浏览器访问：`http://localhost:8080/swagger-ui.html`

检查以下 API 组是否存在：
- 客户管理 API
- 会员管理 API
- 营销管理 API
- 客户服务 API
- 复购管理 API

#### 1.3 数据库连接验证

```powershell
# 访问数据库状态接口（如有）
curl http://localhost:8080/api/admin/db-status

# 或查看日志
# 应看到类似信息：
# "Connected to database successfully"
# "Flyway migration completed"
```

### 2. 前端验证

#### 2.1 页面访问

浏览器访问：`http://localhost:5173`（开发环境）或 `http://crm.petshop.com`（生产环境）

检查以下页面是否正常加载：
- 登录页面
- CRM 首页（仪表盘）
- 客户管理页面
- 会员管理页面
- 营销管理页面
- 客户服务页面
- 复购管理页面

#### 2.2 功能测试

1. **登录测试**
   - 使用管理员账号登录
   - 验证 token 是否正确生成
   - 验证菜单权限是否正确显示

2. **客户管理测试**
   - 创建新客户
   - 编辑客户信息
   - 查询客户列表
   - 删除客户

3. **会员管理测试**
   - 创建会员等级
   - 设置会员权益
   - 会员积分操作

4. **营销管理测试**
   - 创建营销活动
   - 发放优惠券
   - 查看营销效果

5. **数据看板测试**
   - 查看客户统计
   - 查看会员分析
   - 查看营销转化

### 3. 集成验证

#### 3.1 前后端联调测试

```powershell
# 打开浏览器开发者工具 (F12)
# 查看 Network 标签
# 检查 API 请求是否成功

# 典型请求：
GET /api/crm/customers?page=1&size=10
POST /api/crm/customers
PUT /api/crm/customers/1
DELETE /api/crm/customers/1
```

#### 3.2 性能测试

```powershell
# 使用 Apache Bench 进行测试
ab -n 1000 -c 10 http://localhost:8080/api/crm/customers

# 预期结果：
# Requests per second: > 100
# Time per request: < 100ms
```

### 4. 验证清单

- [ ] 数据库迁移成功，所有表已创建
- [ ] 后端服务启动成功，端口 8080 可访问
- [ ] Swagger API 文档可正常访问
- [ ] 前端服务启动成功，端口 5173 可访问
- [ ] 登录功能正常
- [ ] 客户管理模块功能正常
- [ ] 会员管理模块功能正常
- [ ] 营销管理模块功能正常
- [ ] 客户服务模块功能正常
- [ ] 复购管理模块功能正常
- [ ] 数据看板显示正常
- [ ] 文件上传功能正常
- [ ] 权限控制正常

---

## 常见问题排查

### 1. 数据库相关问题

#### 问题 1：数据库连接失败

**错误信息**：
```
com.mysql.cj.jdbc.exceptions.CommunicationsException: Communications link failure
```

**解决方案**：
```yaml
# 1. 检查 MySQL 服务是否启动
net start mysql

# 2. 检查数据库配置
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/crm?useSSL=false&allowPublicKeyRetrieval=true
    username: root
    password: correct_password

# 3. 检查防火墙设置
# Windows 防火墙 -> 允许应用通过防火墙 -> MySQL
```

#### 问题 2：数据库迁移失败

**错误信息**：
```
FlywayMigrationException: Found non-empty schema without version table
```

**解决方案**：
```sql
-- 1. 手动创建 flyway 历史表
CREATE TABLE flyway_schema_history (
    installed_rank INT PRIMARY KEY,
    version VARCHAR(50),
    description VARCHAR(200),
    type VARCHAR(20),
    script VARCHAR(1000),
    checksum INT,
    installed_by VARCHAR(100),
    installed_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    execution_time INT,
    success BIT(1)
);

-- 2. 或者禁用 baseline 验证
spring:
  flyway:
    baseline-on-migrate: true
    validate-on-migrate: false
```

#### 问题 3：字符集乱码

**解决方案**：
```sql
-- 1. 检查数据库字符集
SHOW CREATE DATABASE crm;

-- 2. 修改数据库字符集
ALTER DATABASE crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 3. 修改表字符集
ALTER TABLE crm_customer CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 后端相关问题

#### 问题 1：端口被占用

**错误信息**：
```
Port 8080 was already in use
```

**解决方案**：
```powershell
# 1. 查找占用端口的进程
netstat -ano | findstr :8080

# 2. 杀死进程
taskkill /F /PID <进程 ID>

# 3. 或者修改端口
server:
  port: 8081
```

#### 问题 2：JWT Token 验证失败

**错误信息**：
```
io.jsonwebtoken.security.WeakKeyException: The signing key's size is invalid
```

**解决方案**：
```yaml
# 确保 jwt.secret 至少 32 个字符
jwt:
  secret: minimum-32-character-secret-key-for-jwt-signing
```

#### 问题 3：文件上传失败

**错误信息**：
```
MaxUploadSizeExceededException: Maximum upload size exceeded
```

**解决方案**：
```yaml
# 1. 增加上传大小限制
spring:
  servlet:
    multipart:
      max-file-size: 50MB
      max-request-size: 100MB

# 2. 检查上传目录权限
# 确保目录存在且有写权限
```

### 3. 前端相关问题

#### 问题 1：依赖安装失败

**错误信息**：
```
npm ERR! network request failed
```

**解决方案**：
```powershell
# 1. 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 2. 清除缓存
npm cache clean --force

# 3. 删除 node_modules 重新安装
rm -rf node_modules package-lock.json
npm install
```

#### 问题 2：开发服务器启动失败

**错误信息**：
```
Error: Port 5173 is already in use
```

**解决方案**：
```powershell
# 1. 查找占用端口的进程
netstat -ano | findstr :5173

# 2. 杀死进程
taskkill /F /PID <进程 ID>

# 3. 或者修改 vite.config.ts
server: {
  port: 5174
}
```

#### 问题 3：API 请求跨域错误

**错误信息**：
```
Access to XMLHttpRequest at 'http://localhost:8080/api/...' has been blocked by CORS policy
```

**解决方案**：
```java
// 1. 检查后端 CORS 配置
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}

// 2. 检查 vite 代理配置
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true
  }
}
```

### 4. 部署相关问题

#### 问题 1：Nginx 反向代理失败

**错误信息**：
```
502 Bad Gateway
```

**解决方案**：
```nginx
# 1. 检查 Nginx 配置
nginx -t

# 2. 检查后端服务是否运行
netstat -ano | findstr :8080

# 3. 检查 Nginx 日志
# logs/error.log

# 4. 确保配置正确
location /api {
    proxy_pass http://localhost:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

#### 问题 2：前端页面刷新 404

**解决方案**：
```nginx
# Nginx 配置中添加
location / {
    try_files $uri $uri/ /index.html;
}
```

### 5. 性能优化建议

#### 1. 数据库优化

```sql
-- 1. 添加索引
CREATE INDEX idx_customer_phone ON crm_customer(phone);
CREATE INDEX idx_customer_level ON crm_customer(level);
CREATE INDEX idx_member_points ON crm_member(points);

-- 2. 分析慢查询
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- 3. 定期清理数据
-- 创建定时任务清理过期数据
```

#### 2. 后端优化

```yaml
# 1. 优化 JVM 参数
JAVA_OPTS="-Xms512m -Xmx2g -XX:+UseG1GC"

# 2. 优化连接池
spring:
  datasource:
    hikari:
      maximum-pool-size: 50
      minimum-idle: 10
```

#### 3. 前端优化

```typescript
// 1. 路由懒加载
const routes = [
  {
    path: '/crm/customer',
    component: () => import('@/views/crm/customer/index.vue')
  }
]

// 2. 组件懒加载
// 3. 启用 Gzip 压缩
// 4. 使用 CDN 加速静态资源
```

---

## 附录

### A. 常用命令速查

```powershell
# 后端
./mvnw clean compile              # 编译
./mvnw clean package -DskipTests  # 打包
./mvnw spring-boot:run            # 运行
./mvnw test                       # 测试

# 前端
npm install                       # 安装依赖
npm run dev                       # 开发服务器
npm run build                     # 构建
npm run lint                      # 代码检查
npm run test                      # 测试

# 数据库
mysql -u root -p                  # 连接数据库
SHOW DATABASES;                   # 显示数据库
USE crm;                          # 使用数据库
SHOW TABLES;                      # 显示表
DESCRIBE table_name;              # 查看表结构
```

### B. 配置文件模板

完整的 `application.yml` 配置文件模板请参考项目中的 `src/main/resources/application.yml`。

### C. 联系方式

如有问题，请联系：
- 技术支持：support@petshop.com
- 项目文档：https://github.com/petshop/docs

---

**文档版本**: 1.0.0  
**最后更新**: 2026-04-26  
**维护者**: PetShop 团队
