# 本地开发环境搭建指南

## 目录

- [环境要求](#环境要求)
- [项目克隆和导入](#项目克隆和导入)
- [数据库安装和配置](#数据库安装和配置)
- [项目构建和运行](#项目构建和运行)
- [常见问题](#常见问题)

## 环境要求

### 必需软件

| 软件 | 版本要求 | 用途 | 下载链接 |
|------|---------|------|---------|
| JDK | 17+ | Java 运行环境 | [Oracle JDK](https://www.oracle.com/java/technologies/downloads/) 或 [OpenJDK](https://adoptium.net/) |
| Maven | 3.6+ | 项目构建工具 | [Maven 官网](https://maven.apache.org/download.cgi) |
| MySQL | 8.x | 主数据库 | [MySQL 官网](https://dev.mysql.com/downloads/mysql/) |
| PostgreSQL | 18.x | 辅助数据库 | [PostgreSQL 官网](https://www.postgresql.org/download/) |
| Node.js | 18+ | 前端运行环境 | [Node.js 官网](https://nodejs.org/) |
| Git | 2.x | 版本控制 | [Git 官网](https://git-scm.com/downloads) |
| Redis | 5.0+ | 缓存服务 | [Redis 官网](https://redis.io/download) |

### 推荐开发工具

| 工具 | 用途 | 下载链接 |
|------|------|---------|
| IntelliJ IDEA | Java 开发 IDE | [JetBrains 官网](https://www.jetbrains.com/idea/download/) |
| Visual Studio Code | 前端开发编辑器 | [VS Code 官网](https://code.visualstudio.com/) |
| Navicat / DBeaver | 数据库管理工具 | [Navicat](https://www.navicat.com.cn/) / [DBeaver](https://dbeaver.io/) |
| Postman | API 测试工具 | [Postman 官网](https://www.postman.com/downloads/) |

### 硬件要求

| 配置项 | 最低要求 | 推荐配置 |
|--------|---------|---------|
| CPU | 4 核 | 8 核+ |
| 内存 | 8 GB | 16 GB+ |
| 磁盘空间 | 20 GB | 50 GB+ |

## 项目克隆和导入

### 1. 克隆项目

```powershell
# 设置 Git 代理（如需要）
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"

# 克隆项目
git clone https://github.com/your-org/petshop.git
cd petshop
```

### 2. 导入到 IntelliJ IDEA

1. 打开 IntelliJ IDEA
2. 选择 `File` -> `Open`
3. 选择项目根目录下的 `pom.xml` 文件
4. 点击 `Open as Project`
5. 等待 Maven 依赖下载完成

### 3. 配置 IDE

#### IntelliJ IDEA 配置

**Java 版本设置**

1. `File` -> `Project Structure` -> `Project`
2. 设置 `SDK`: JDK 17
3. 设置 `Language level`: 17 - Sealed types, always-strict floating-point semantics

**Maven 配置**

1. `File` -> `Settings` -> `Build, Execution, Deployment` -> `Build Tools` -> `Maven`
2. 设置 `Maven home path`: Maven 安装路径
3. 设置 `User settings file`: Maven 配置文件路径

**代码格式化**

1. `File` -> `Settings` -> `Editor` -> `Code Style` -> `Java`
2. 导入项目根目录下的代码格式化配置文件（如有）

#### VS Code 配置（前端开发）

1. 安装推荐扩展：
   - Vetur / Volar (Vue 3 支持)
   - TypeScript Vue Plugin (Volar)
   - ESLint
   - Prettier

2. 打开前端项目：
```powershell
cd petshop-vue
code .
```

## 数据库安装和配置

### MySQL 8.x 安装

#### Windows 安装步骤

1. **下载 MySQL 安装包**

访问 [MySQL 官网](https://dev.mysql.com/downloads/mysql/)，选择 Windows 版本下载。

2. **安装 MySQL**

运行安装包，选择 `Developer Default` 或 `Server only` 安装类型。

3. **配置 MySQL**

- 设置 root 密码：`123456`（开发环境）
- 设置端口：`3306`（默认）
- 设置字符集：`utf8mb4`

4. **验证安装**

```powershell
# 启动 MySQL 服务
net start MySQL80

# 连接 MySQL
mysql -u root -p
# 输入密码：123456

# 验证版本
SELECT VERSION();
```

#### 创建数据库

```sql
-- 连接 MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE petshop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户（可选）
CREATE USER 'petshop'@'localhost' IDENTIFIED BY 'petshop123';
GRANT ALL PRIVILEGES ON petshop.* TO 'petshop'@'localhost';
FLUSH PRIVILEGES;
```

### PostgreSQL 18.x 安装

#### Windows 安装步骤

1. **下载 PostgreSQL 安装包**

访问 [PostgreSQL 官网](https://www.postgresql.org/download/windows/)，选择 Windows 版本下载。

2. **安装 PostgreSQL**

运行安装包，按照向导完成安装：
- 设置密码：`123456`
- 设置端口：`5432`
- 设置区域：`Chinese (Simplified), China`

3. **验证安装**

```powershell
# 设置密码环境变量
$env:PGPASSWORD = "123456"

# 连接 PostgreSQL
psql -U postgres -h localhost

# 验证版本
SELECT version();
```

#### 创建数据库

```sql
-- 连接 PostgreSQL
psql -U postgres -h localhost

-- 创建数据库
CREATE DATABASE petshop;

-- 创建用户（可选）
CREATE USER petshop WITH PASSWORD 'petshop123';
GRANT ALL PRIVILEGES ON DATABASE petshop TO petshop;
```

### Redis 安装

#### Windows 安装步骤

1. **下载 Redis for Windows**

访问 [Redis Windows 版本](https://github.com/microsoftarchive/redis/releases)，下载 `.msi` 安装包。

2. **安装 Redis**

运行安装包，选择安装路径，勾选 `Add Redis to PATH`。

3. **启动 Redis 服务**

```powershell
# 启动 Redis 服务
redis-server

# 或安装为 Windows 服务
redis-server --service-install redis.windows.conf
redis-server --service-start
```

4. **验证安装**

```powershell
# 连接 Redis
redis-cli

# 测试连接
127.0.0.1:6379> ping
PONG

# 设置测试键值
127.0.0.1:6379> set test "Hello Redis"
OK
127.0.0.1:6379> get test
"Hello Redis"
```

## 项目构建和运行

### 后端项目构建

#### 1. 配置数据库连接

编辑 `src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf-8&useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
  
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: true
    properties:
      hibernate:
        format_sql: true

  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
```

#### 2. 构建项目

```powershell
# 清理并编译
.\mvnw clean compile

# 运行测试
.\mvnw test

# 打包项目
.\mvnw clean package -DskipTests
```

#### 3. 运行项目

**方式一：使用 Maven 插件**

```powershell
.\mvnw spring-boot:run
```

**方式二：运行 JAR 包**

```powershell
# 打包
.\mvnw clean package -DskipTests

# 运行
java -jar target\petshop-0.0.1-SNAPSHOT.jar
```

**方式三：在 IDE 中运行**

1. 打开 `src/main/java/com/petshop/PetshopApplication.java`
2. 右键点击 `main` 方法
3. 选择 `Run 'PetshopApplication'`

#### 4. 验证后端启动

访问以下地址验证服务是否正常：

- 健康检查：http://localhost:8080/actuator/health
- API 文档：http://localhost:8080/swagger-ui.html
- 应用信息：http://localhost:8080/actuator/info

### 前端项目构建

#### 1. 安装依赖

```powershell
cd petshop-vue

# 安装 npm 依赖
npm install
```

#### 2. 配置环境变量

编辑 `petshop-vue/.env.development`：

```env
VITE_USE_MOCK=true
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_TITLE=宠物服务平台
```

#### 3. 运行开发服务器

```powershell
# 启动开发服务器
npm run dev
```

访问 http://localhost:5173 查看前端页面。

#### 4. 构建生产版本

```powershell
# 类型检查
npm run type-check

# 构建
npm run build

# 预览构建结果
npm run preview
```

### 完整启动流程

```powershell
# 1. 启动数据库服务
net start MySQL80

# 2. 启动 Redis 服务
redis-server

# 3. 启动后端服务（终端 1）
cd E:\g\petshop
.\mvnw spring-boot:run

# 4. 启动前端服务（终端 2）
cd E:\g\petshop\petshop-vue
npm run dev
```

## 常见问题

### 1. Maven 依赖下载失败

**问题**：Maven 无法下载依赖或下载速度慢。

**解决方案**：

配置 Maven 镜像源，编辑 `~/.m2/settings.xml`：

```xml
<settings>
  <mirrors>
    <mirror>
      <id>aliyun</id>
      <mirrorOf>central</mirrorOf>
      <name>Aliyun Maven Mirror</name>
      <url>https://maven.aliyun.com/repository/public</url>
    </mirror>
  </mirrors>
</settings>
```

### 2. 数据库连接失败

**问题**：无法连接到 MySQL 或 PostgreSQL。

**解决方案**：

1. 检查数据库服务是否启动：
```powershell
# MySQL
net start MySQL80

# PostgreSQL
net start postgresql-x64-18
```

2. 检查防火墙设置：
```powershell
# 检查端口是否开放
netstat -an | findstr "3306"
netstat -an | findstr "5432"
```

3. 验证用户名和密码是否正确。

### 3. 端口被占用

**问题**：启动时提示端口 8080 或 5173 被占用。

**解决方案**：

```powershell
# 查找占用端口的进程
netstat -ano | findstr ":8080"
netstat -ano | findstr ":5173"

# 结束进程（替换 PID）
taskkill /F /PID <进程ID>
```

### 4. Node.js 版本不兼容

**问题**：npm install 失败或运行时报错。

**解决方案**：

使用 nvm 管理 Node.js 版本：

```powershell
# 安装 nvm-windows
# 下载：https://github.com/coreybutler/nvm-windows/releases

# 安装 Node.js 18
nvm install 18
nvm use 18

# 验证版本
node -v
npm -v
```

### 5. Redis 连接失败

**问题**：无法连接到 Redis 服务。

**解决方案**：

1. 检查 Redis 服务是否运行：
```powershell
redis-cli ping
```

2. 检查 Redis 配置文件 `redis.windows.conf`：
```conf
bind 127.0.0.1
port 6379
```

3. 重启 Redis 服务：
```powershell
redis-server --service-stop
redis-server --service-start
```

### 6. Flyway 迁移失败

**问题**：数据库迁移执行失败。

**解决方案**：

1. 检查 Flyway 脚本是否有语法错误
2. 清理 Flyway 历史记录：
```sql
DELETE FROM flyway_schema_history;
```
3. 重新执行迁移：
```powershell
.\mvnw flyway:migrate
```

## 开发环境检查清单

在开始开发前，请确认以下事项：

- [ ] JDK 17+ 已安装并配置环境变量
- [ ] Maven 3.6+ 已安装并配置环境变量
- [ ] MySQL 8.x 已安装并创建数据库
- [ ] PostgreSQL 18.x 已安装（如需要）
- [ ] Redis 5.0+ 已安装并启动
- [ ] Node.js 18+ 已安装
- [ ] 项目已克隆到本地
- [ ] 项目已导入 IDE
- [ ] Maven 依赖已下载
- [ ] 数据库连接配置正确
- [ ] 后端服务可以正常启动
- [ ] 前端服务可以正常启动
- [ ] 可以访问 API 文档页面

## 下一步

环境搭建完成后，请继续阅读：

- [数据库初始化文档](./database-initialization.md) - 初始化数据库结构
- [测试数据准备文档](./test-data.md) - 准备测试数据
- [编码规范文档](./coding-standards.md) - 了解项目编码规范
