# 宠物服务平台

基于 Spring Boot 3 + Vue 3 的宠物服务电商平台，支持服务预约和商品购买功能。

## 核心特性

- 🛍️ **电商功能** - 商品浏览、购物车、订单管理、支付集成
- 📅 **预约系统** - 服务预约、时间选择、预约管理
- 🔐 **权限管理** - 用户端、商家端、平台端三端分离
- 📊 **数据统计** - 营收统计、预约分析、可视化报表

## 技术栈

**后端**:
- Spring Boot 3.2.0
- MyBatis-Plus 3.5.5
- MySQL 8.0
- Redis 5.0+
- JWT 认证

**前端**:
- Vue 3.5 + TypeScript
- Vite 8.x
- Element Plus 2.13
- Pinia 3.x
- Vue Router 5.x

---

## 环境要求

### 必需环境

- **操作系统**: Windows 10/11, Linux, macOS
- **JDK**: 17 或更高版本
- **Node.js**: 20.x 或更高版本
- **Maven**: 3.8+
- **MySQL**: 8.0+
- **Redis**: 5.0+
- **Docker**: Docker Desktop（可选，用于容器化部署）

### 检查环境

```powershell
# 检查 Java 版本
java -version

# 检查 Maven 版本
mvn -version

# 检查 Node.js 版本
node -v

# 检查 npm 版本
npm -v

# 检查 MySQL 服务
mysql --version

# 检查 Redis 服务
redis-cli --version

# 检查 Docker（如使用）
docker --version
docker-compose --version
```

---

## 快速开始 - 本地开发

### 1. 克隆项目

```powershell
git clone <repository-url>
cd e:\g\petshop
```

### 2. 数据库初始化

#### 2.1 创建数据库

```powershell
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE IF NOT EXISTS petshop 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

# 退出
EXIT;
```

#### 2.2 执行数据库迁移

```powershell
# 方式 1: 使用 Flyway（推荐，如已配置）
mvn flyway:migrate

# 方式 2: 手动执行 SQL 脚本
mysql -u root -p petshop < migrations/init_database.sql
```

#### 2.3 导入测试数据（可选）

```powershell
mysql -u root -p petshop < migrations/insert_test_data.sql
```

### 3. 后端启动

#### 3.1 配置数据库连接

编辑 `src/main/resources/application.yml` 或使用环境变量：

```powershell
# 方式 1: 修改配置文件
# 文件位置：src/main/resources/application.yml
# 确认以下配置：
# spring.datasource.url=jdbc:mysql://localhost:3306/petshop
# spring.datasource.username=root
# spring.datasource.password=123456

# 方式 2: 使用环境变量（推荐）
$env:SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/petshop?useSSL=false&serverTimezone=UTC&characterEncoding=utf8"
$env:SPRING_DATASOURCE_USERNAME="root"
$env:SPRING_DATASOURCE_PASSWORD="123456"
```

#### 3.2 配置 Redis 连接

```powershell
# 方式 1: 修改配置文件
# spring.redis.host=localhost
# spring.redis.port=6379

# 方式 2: 使用环境变量
$env:SPRING_REDIS_HOST="localhost"
$env:SPRING_REDIS_PORT="6379"
```

#### 3.3 编译并启动后端

```powershell
# 编译项目
mvn clean compile

# 方式 1: 直接启动（开发模式）
mvn spring-boot:run

# 方式 2: 打包后启动
mvn clean package -DskipTests
java -jar target/pet-management-system-1.0-SNAPSHOT.jar
```

#### 3.4 验证后端启动成功

访问以下地址：
- **API 文档**: http://localhost:8080/swagger-ui.html
- **健康检查**: http://localhost:8080/actuator/health
- **Actuator 监控**: http://localhost:8080/actuator

预期输出：
```
Started PetManagementApplication in X.XXX seconds
```

### 4. 前端启动

#### 4.1 进入前端目录

```powershell
cd petshop-vue
```

#### 4.2 安装依赖

```powershell
# 首次运行需要安装依赖
npm install

# 或使用国内镜像加速
npm install --registry=https://registry.npmmirror.com
```

#### 4.3 配置环境变量

编辑 `petshop-vue/.env.development`：

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_TITLE=宠物服务平台
```

#### 4.4 启动开发服务器

```powershell
# 启动开发服务器
npm run dev

# 启动后访问 http://localhost:5173
```

#### 4.5 验证前端启动成功

访问 http://localhost:5173，查看页面是否正常显示。

---

## Docker 部署

### 方式一：Docker Compose（推荐）

#### 1. 使用 Docker Compose 一键部署

```powershell
# 启动所有服务（MySQL + Redis + 后端 + 前端）
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止所有服务
docker-compose down

# 停止并删除数据卷（谨慎使用）
docker-compose down -v
```

#### 2. 服务说明

| 服务名 | 端口 | 说明 |
|--------|------|------|
| mysql | 3307:3306 | MySQL 数据库（外部访问端口 3307） |
| redis | 6380:6379 | Redis 缓存（外部访问端口 6380） |
| app | 8080 | Spring Boot 后端 |
| nginx | 80 | Nginx 前端服务器 |

#### 3. 访问地址

- **前端页面**: http://localhost
- **后端 API**: http://localhost:8080/api
- **API 文档**: http://localhost:8080/swagger-ui.html
- **健康检查**: http://localhost:8080/actuator/health

### 方式二：独立 Docker 容器

#### 1. 启动 MySQL 容器

```powershell
docker run -d `
  --name petshop-mysql `
  -p 3307:3306 `
  -e MYSQL_ROOT_PASSWORD=123456 `
  -e MYSQL_DATABASE=petshop `
  -v mysql-data:/var/lib/mysql `
  mysql:8.0
```

#### 2. 启动 Redis 容器

```powershell
docker run -d `
  --name petshop-redis `
  -p 6380:6379 `
  -v redis-data:/data `
  redis:7.0-alpine
```

#### 3. 构建并启动后端容器

```powershell
# 构建后端镜像
docker build -t petshop-backend .

# 启动后端容器
docker run -d `
  --name petshop-app `
  -p 8080:8080 `
  -e SPRING_DATASOURCE_URL="jdbc:mysql://host.docker.internal:3306/petshop?useSSL=false&serverTimezone=UTC" `
  -e SPRING_DATASOURCE_USERNAME=root `
  -e SPRING_DATASOURCE_PASSWORD=123456 `
  -e SPRING_REDIS_HOST=host.docker.internal `
  -e SPRING_REDIS_PORT=6379 `
  petshop-backend
```

#### 4. 构建并启动前端容器

```powershell
# 进入前端目录
cd petshop-vue

# 构建前端镜像
docker build -t petshop-frontend .

# 启动前端容器
docker run -d `
  --name petshop-nginx `
  -p 80:80 `
  petshop-frontend
```

### Docker 常用命令

```powershell
# 查看容器列表
docker ps

# 查看容器日志
docker logs -f <container-name>

# 进入容器
docker exec -it <container-name> sh

# 重启容器
docker restart <container-name>

# 停止容器
docker stop <container-name>

# 删除容器
docker rm <container-name>

# 删除镜像
docker rmi <image-name>

# 清理未使用的资源
docker system prune -a
```

---

## 配置说明

### 后端配置

#### 核心配置项

位置：`src/main/resources/application.yml`

```yaml
# 数据库配置
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/petshop
    username: root
    password: 123456
    
  # Redis 配置
  redis:
    host: localhost
    port: 6379
    password: 

# 服务器端口
server:
  port: 8080

# JWT 密钥（生产环境必须修改）
jwt:
  secret: your-secret-key-here
```

#### 环境变量覆盖

```powershell
# 数据库配置
$env:SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/petshop"
$env:SPRING_DATASOURCE_USERNAME="root"
$env:SPRING_DATASOURCE_PASSWORD="your-password"

# Redis 配置
$env:SPRING_REDIS_HOST="localhost"
$env:SPRING_REDIS_PORT="6379"

# JWT 密钥
$env:JWT_SECRET="your-secret-key"
```

### 前端配置

#### 开发环境

位置：`petshop-vue/.env.development`

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_TITLE=宠物服务平台
```

#### 生产环境

位置：`petshop-vue/.env.production`

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://api.pet-service.com
VITE_APP_TITLE=宠物服务平台
```

---

## 常见问题

### 1. 端口冲突

**问题**: 启动时提示端口已被占用

**解决方案**:

```powershell
# 查看端口占用
netstat -ano | findstr :8080
netstat -ano | findstr :5173
netstat -ano | findstr :3306
netstat -ano | findstr :6379

# 结束占用端口的进程
taskkill /F /PID <进程 ID>

# 或修改配置文件中的端口号
```

### 2. 数据库连接失败

**问题**: 后端启动时报数据库连接错误

**解决方案**:

```powershell
# 1. 检查 MySQL 服务是否启动
Get-Service MySQL80
Start-Service MySQL80

# 2. 检查数据库是否存在
mysql -u root -p -e "SHOW DATABASES LIKE 'petshop';"

# 3. 检查用户权限
mysql -u root -p -e "SELECT user, host FROM mysql.user;"

# 4. 检查连接配置
# 确认 application.yml 中的数据库连接信息正确
```

### 3. Redis 连接失败

**问题**: 后端启动时报 Redis 连接错误

**解决方案**:

```powershell
# 1. 检查 Redis 服务是否启动
Get-Service Redis
Start-Service Redis

# 2. 测试 Redis 连接
redis-cli ping

# 3. 检查 Redis 配置
# 确认 application.yml 中的 Redis 配置正确
```

### 4. 前端无法访问后端 API

**问题**: 前端调用后端接口报 CORS 错误或网络错误

**解决方案**:

```powershell
# 1. 检查后端 CORS 配置
# 文件位置：src/main/resources/application.yml
cors:
  allowed-origins: http://localhost:5173,http://localhost:3000

# 2. 检查前端 API 代理配置
# 文件位置：petshop-vue/vite.config.ts
# 确保 /api 代理指向正确的后端地址

# 3. 检查后端是否启动成功
curl http://localhost:8080/actuator/health
```

### 5. Docker 容器启动失败

**问题**: Docker 容器启动后立即退出

**解决方案**:

```powershell
# 1. 查看容器日志
docker logs petshop-app

# 2. 检查网络连接
docker network ls
docker network inspect petshop-network

# 3. 检查资源是否充足
docker stats

# 4. 重启 Docker Desktop
# Windows: 右键 Docker Desktop 图标 -> Restart
```

### 6. Maven/Node 依赖下载失败

**问题**: 依赖下载超时或失败

**解决方案**:

```powershell
# Maven 使用国内镜像
# 编辑 ~/.m2/settings.xml，添加阿里云镜像
<mirror>
  <id>aliyun</id>
  <mirrorOf>central</mirrorOf>
  <url>https://maven.aliyun.com/repository/public</url>
</mirror>

# npm 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 清理缓存后重试
mvn clean
rm -rf node_modules package-lock.json
npm install
```

### 7. 前端页面白屏

**问题**: 前端启动后页面白屏

**解决方案**:

```powershell
# 1. 检查浏览器控制台错误
# F12 打开开发者工具，查看 Console 和 Network 标签

# 2. 清除缓存
# 硬刷新：Ctrl + Shift + R

# 3. 重新构建
npm run build

# 4. 检查路由配置
# 确认 router/index.ts 配置正确
```

---

## 验证和测试

### 后端测试

```powershell
# 运行单元测试
mvn test

# 运行特定测试类
mvn test -Dtest=TestClassName

# 生成测试报告
mvn test jacoco:report
```

### 前端测试

```powershell
# 运行单元测试
npm run test

# 运行 E2E 测试
npm run test:e2e

# 生成测试报告
npm run test:coverage
```

### API 测试

```powershell
# 测试健康检查端点
curl http://localhost:8080/actuator/health

# 测试登录接口
curl -X POST http://localhost:8080/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"username":"test","password":"123456"}'

# 访问 Swagger UI
# http://localhost:8080/swagger-ui.html
```

### 数据库验证

```powershell
# 连接数据库
mysql -u root -p petshop

# 检查表结构
SHOW TABLES;
DESCRIBE user;

# 检查测试数据
SELECT * FROM user LIMIT 10;
```

---

## 生产环境部署

### 1. 环境变量配置

```powershell
# 创建生产环境配置文件
cat > .env.production << EOF
SPRING_PROFILES_ACTIVE=production
SPRING_DATASOURCE_URL=jdbc:mysql://prod-db:3306/petshop
SPRING_DATASOURCE_USERNAME=prod_user
SPRING_DATASOURCE_PASSWORD=strong-password
SPRING_REDIS_HOST=prod-redis
JWT_SECRET=very-long-and-secure-secret-key
SERVER_PORT=8080
EOF
```

### 2. HTTPS 配置

编辑 `application.yml`：

```yaml
server:
  port: 443
  ssl:
    key-store: classpath:certs/your-cert.p12
    key-store-password: your-password
    key-alias: your-alias
```

### 3. 数据库备份策略

```powershell
# 创建备份脚本
@echo off
set BACKUP_DIR=D:\backups\petshop
set DATE=%DATE:~0,4%%DATE:~5,2%%DATE:~8,2%
set TIME=%TIME:~0,2%%TIME:~3,2%

mysqldump -u root -p petshop > %BACKUP_DIR%\petshop_%DATE%_%TIME%.sql

# 添加到 Windows 任务计划程序
schtasks /create /tn "PetShop Backup" /tr "D:\scripts\backup.bat" /sc daily /st 02:00
```

### 4. 日志管理

```yaml
# 配置日志文件滚动
logging:
  file:
    name: logs/petshop.log
  logback:
    rollingpolicy:
      max-file-size: 100MB
      max-history: 30
      total-size-cap: 3GB
```

### 5. 性能优化建议

```yaml
# 数据库连接池优化
spring:
  datasource:
    hikari:
      minimum-idle: 20
      maximum-pool-size: 100
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000

# Redis 连接池优化
  redis:
    lettuce:
      pool:
        max-active: 100
        max-idle: 50
        min-idle: 10
```

### 6. 监控和告警

```yaml
# 启用 Prometheus 监控
management:
  endpoints:
    web:
      exposure:
        include: prometheus,health,info,metrics
  
  metrics:
    export:
      prometheus:
        enabled: true
```

部署 Prometheus + Grafana 进行监控。

---

## 项目结构

```
e:\g\petshop
├── src/                          # 后端源代码
│   └── main/java/com/petshop/
│       ├── config/               # 配置类
│       ├── controller/           # 控制器
│       ├── dto/                  # 数据传输对象
│       ├── entity/               # 实体类
│       ├── mapper/               # MyBatis Mapper
│       ├── security/             # 安全相关
│       └── service/              # 服务层
├── petshop-vue/                  # 前端项目
│   ├── src/
│   │   ├── api/                 # API 调用
│   │   ├── components/           # 组件
│   │   ├── router/               # 路由
│   │   ├── stores/               # Pinia 状态管理
│   │   └── views/                # 页面
│   └── package.json
├── migrations/                   # 数据库迁移脚本
├── docker-compose.yml            # Docker Compose 配置
├── Dockerfile                    # 后端 Docker 镜像
└── pom.xml                       # Maven 配置
```

---

## 开发命令速查

### 后端

```powershell
# 编译
mvn clean compile

# 打包
mvn clean package -DskipTests

# 运行
mvn spring-boot:run

# 测试
mvn test

# 代码格式化
mvn spotless:apply
```

### 前端

```powershell
cd petshop-vue

# 开发
npm run dev

# 构建
npm run build

# 类型检查
npm run type-check

# 测试
npm run test

# E2E 测试
npm run test:e2e

# 代码格式化
npm run format
```

---

## 许可证

MIT License

## 联系方式

如有问题，请提交 Issue 或联系开发团队。
