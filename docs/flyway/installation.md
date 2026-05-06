# Flyway 安装与配置

## Maven 依赖配置

### 基础依赖

在 `pom.xml` 中添加 Flyway 核心依赖：

```xml
<dependencies>
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-core</artifactId>
        <version>10.10.0</version>
    </dependency>
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-mysql</artifactId>
        <version>10.10.0</version>
    </dependency>
</dependencies>
```

### 完整配置示例

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>
    
    <properties>
        <flyway.version>10.10.0</flyway.version>
    </properties>
    
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jdbc</artifactId>
        </dependency>
        
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-mysql</artifactId>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
            
            <plugin>
                <groupId>org.flywaydb</groupId>
                <artifactId>flyway-maven-plugin</artifactId>
                <version>${flyway.version}</version>
                <configuration>
                    <url>jdbc:mysql://localhost:3306/petshop</url>
                    <user>root</user>
                    <password>123456</password>
                    <locations>
                        <location>filesystem:src/main/resources/db/migration</location>
                    </locations>
                    <cleanDisabled>true</cleanDisabled>
                </configuration>
                <dependencies>
                    <dependency>
                        <groupId>com.mysql</groupId>
                        <artifactId>mysql-connector-j</artifactId>
                        <version>8.0.33</version>
                    </dependency>
                </dependencies>
            </plugin>
        </plugins>
    </build>
</project>
```

### 依赖说明

| 依赖 | 说明 | 必需性 |
|------|------|--------|
| flyway-core | Flyway 核心库 | 必需 |
| flyway-mysql | MySQL 数据库支持 | MySQL 必需 |
| flyway-postgresql | PostgreSQL 数据库支持 | PostgreSQL 必需 |
| mysql-connector-j | MySQL JDBC 驱动 | 必需 |

## Spring Boot 集成配置

### application.yml 配置

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/petshop?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
    baseline-version: 0
    validate-on-migrate: true
    out-of-order: false
    clean-disabled: true
    table: flyway_schema_history
    encoding: UTF-8
    placeholder-replacement: false
```

### 配置项详解

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `enabled` | `true` | 是否启用 Flyway |
| `locations` | `classpath:db/migration` | 迁移脚本位置 |
| `baseline-on-migrate` | `false` | 是否在非空数据库执行基线 |
| `baseline-version` | `1` | 基线版本号 |
| `validate-on-migrate` | `true` | 迁移前是否验证 |
| `out-of-order` | `false` | 是否允许乱序执行 |
| `clean-disabled` | `false` | 是否禁用 clean 命令 |
| `table` | `flyway_schema_history` | 历史记录表名 |
| `encoding` | `UTF-8` | 脚本文件编码 |
| `placeholder-replacement` | `true` | 是否替换占位符 |

### 环境差异化配置

#### 开发环境（application-dev.yml）

```yaml
spring:
  flyway:
    enabled: true
    clean-disabled: false
    validate-on-migrate: false
    locations:
      - classpath:db/migration
      - classpath:db/dev
```

#### 测试环境（application-test.yml）

```yaml
spring:
  flyway:
    enabled: true
    clean-disabled: true
    validate-on-migrate: true
    locations: classpath:db/migration
```

#### 生产环境（application-prod.yml）

```yaml
spring:
  flyway:
    enabled: true
    clean-disabled: true
    validate-on-migrate: true
    baseline-on-migrate: false
    locations: classpath:db/migration
```

### 迁移脚本目录结构

```
src/main/resources/
└── db/
    ├── migration/              # 主迁移脚本目录
    │   ├── V2026.05.06.001__Create_user_table.sql
    │   ├── V2026.05.06.002__Create_product_table.sql
    │   └── V2026.05.07.001__Add_user_phone_column.sql
    ├── dev/                    # 开发环境专用脚本
    │   └── R__Insert_test_data.sql
    └── test/                   # 测试环境专用脚本
        └── R__Insert_test_data.sql
```

## 命令行工具安装

### Windows 安装

#### 方式一：手动安装

1. **下载 Flyway**

访问官网下载页面：https://flywaydb.org/download

或使用 PowerShell 下载：

```powershell
Invoke-WebRequest -Uri "https://repo1.maven.org/maven2/org/flywaydb/flyway-commandline/10.10.0/flyway-commandline-10.10.0-windows-x64.zip" -OutFile "flyway.zip"
```

2. **解压文件**

```powershell
Expand-Archive -Path "flyway.zip" -DestinationPath "C:\Program Files\"
Rename-Item -Path "C:\Program Files\flyway-10.10.0" -NewName "flyway"
```

3. **配置环境变量**

```powershell
$flywayPath = "C:\Program Files\flyway"
$currentPath = [Environment]::GetEnvironmentVariable("PATH", "User")

if ($currentPath -notlike "*$flywayPath*") {
    [Environment]::SetEnvironmentVariable("PATH", "$currentPath;$flywayPath", "User")
}
```

4. **验证安装**

```powershell
flyway --version
```

#### 方式二：使用 Scoop 安装

```powershell
scoop install flyway
```

#### 方式三：使用 Chocolatey 安装

```powershell
choco install flyway.commandline
```

### Linux/macOS 安装

#### 使用 Homebrew（macOS）

```bash
brew install flyway
```

#### 使用 SDKMAN（Linux/macOS）

```bash
sdk install flyway 10.10.0
```

#### 手动安装（Linux）

```bash
wget https://repo1.maven.org/maven2/org/flywaydb/flyway-commandline/10.10.0/flyway-commandline-10.10.0-linux-x64.tar.gz
tar -xzf flyway-commandline-10.10.0-linux-x64.tar.gz -C /opt/
ln -s /opt/flyway-10.10.0/flyway /usr/local/bin/flyway
```

### 命令行配置文件

创建 `flyway.conf` 配置文件：

```properties
flyway.url=jdbc:mysql://localhost:3306/petshop
flyway.user=root
flyway.password=123456
flyway.locations=filesystem:./migrations
flyway.table=flyway_schema_history
flyway.baselineOnMigrate=true
flyway.validateOnMigrate=true
flyway.cleanDisabled=true
flyway.encoding=UTF-8
```

### 命令行使用示例

```powershell
flyway migrate
flyway validate
flyway info
flyway clean
flyway baseline
```

## Docker 环境配置

### Docker Compose 配置

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: 123456
      MYSQL_DATABASE: petshop
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  flyway:
    image: flyway/flyway:10.10.0
    command: migrate
    volumes:
      - ./migrations:/flyway/sql
    environment:
      - FLYWAY_URL=jdbc:mysql://mysql:3306/petshop?useSSL=false&allowPublicKeyRetrieval=true
      - FLYWAY_USER=root
      - FLYWAY_PASSWORD=123456
      - FLYWAY_BASELINE_ON_MIGRATE=true
    depends_on:
      - mysql

volumes:
  mysql_data:
```

### 执行迁移

```powershell
docker-compose run flyway migrate
```

## IDE 集成

### IntelliJ IDEA 配置

1. **安装插件**

Settings → Plugins → 搜索 "Flyway Migration" → Install

2. **配置数据源**

Database 工具窗口 → + → Data Source → MySQL

3. **配置 Flyway**

Settings → Build, Execution, Deployment → Build Tools → Maven → Runner

添加 VM Options：
```
-Dflyway.url=jdbc:mysql://localhost:3306/petshop
-Dflyway.user=root
-Dflyway.password=123456
```

### Eclipse 配置

1. 安装 Maven 插件（m2e）
2. 右键项目 → Run As → Maven build...
3. Goals 输入：`flyway:migrate`

## 配置最佳实践

### 1. 安全配置

**不要在代码中硬编码密码**，使用环境变量或配置中心：

```yaml
spring:
  flyway:
    url: ${FLYWAY_URL:jdbc:mysql://localhost:3306/petshop}
    user: ${FLYWAY_USER:root}
    password: ${FLYWAY_PASSWORD:}
```

```powershell
$env:FLYWAY_PASSWORD = "your_password"
mvn flyway:migrate
```

### 2. 生产环境安全

```yaml
spring:
  flyway:
    clean-disabled: true
    validate-on-migrate: true
    baseline-on-migrate: false
```

### 3. 多环境配置

使用 Spring Profile 管理不同环境：

```yaml
spring:
  profiles:
    active: dev
```

### 4. 迁移脚本管理

```
migrations/
├── V2026.05.06.001__Create_user_table.sql
├── V2026.05.06.002__Create_product_table.sql
├── V2026.05.07.001__Add_user_phone_column.sql
└── README.md
```

### 5. 版本控制

将 `flyway.conf` 和迁移脚本纳入 Git 管理：

```powershell
git add migrations/
git add flyway.conf
git commit -m "feat(db): 添加 Flyway 配置和迁移脚本"
```

## 验证安装

### 检查 Flyway 版本

```powershell
mvn flyway:info
```

### 测试数据库连接

```powershell
mvn flyway:info -Dflyway.url=jdbc:mysql://localhost:3306/petshop -Dflyway.user=root -Dflyway.password=123456
```

### 创建测试迁移

创建文件 `src/main/resources/db/migration/V1__Test.sql`：

```sql
SELECT 1;
```

执行迁移：

```powershell
mvn flyway:migrate
```

## 常见问题

### 1. 找不到 Flyway 命令

**问题**：`flyway : 无法将"flyway"项识别为 cmdlet、函数、脚本文件或可运行程序的名称。`

**解决**：
- 检查环境变量是否配置正确
- 重新打开 PowerShell 窗口
- 使用完整路径：`C:\Program Files\flyway\flyway.exe`

### 2. Maven 插件版本不匹配

**问题**：`Unsupported database: MySQL 8.0`

**解决**：
- 升级 flyway-mysql 依赖版本
- 确保 MySQL 驱动版本兼容

```xml
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-mysql</artifactId>
    <version>10.10.0</version>
</dependency>
```

### 3. 数据库连接失败

**问题**：`Unable to obtain connection from database`

**解决**：
- 检查数据库服务是否启动
- 验证连接 URL、用户名、密码
- 检查防火墙设置
- 确认数据库存在

```powershell
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS petshop;"
```

## 相关文档

- [Flyway 简介](./introduction.md)
- [迁移命令详解](./commands.md)
- [版本管理规范](./version-management.md)
- [问题排查指南](./troubleshooting.md)
