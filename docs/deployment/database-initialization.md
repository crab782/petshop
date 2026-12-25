# 数据库初始化文档

## 目录

- [概述](#概述)
- [创建数据库](#创建数据库)
- [配置连接信息](#配置连接信息)
- [执行 Flyway 迁移](#执行-flyway-迁移)
- [验证数据库结构](#验证数据库结构)
- [常见问题](#常见问题)

## 概述

本项目使用 **Flyway** 作为数据库版本管理和迁移工具。所有数据库变更都通过 Flyway 迁移脚本进行管理，确保数据库结构的一致性和可追溯性。

### 数据库架构

本项目支持两种数据库：

| 数据库 | 用途 | 端口 | 默认用户 |
|--------|------|------|---------|
| MySQL 8.x | 主数据库 | 3306 | root |
| PostgreSQL 18.x | 辅助数据库 | 5432 | postgres |

### Flyway 迁移脚本位置

```
src/main/resources/db/migration/
├── V1__init_core_schema.sql                  # 28 张核心业务表
├── V2__init_core_data.sql                    # 核心表初始化数据
├── V3__create_entity_tables.sql              # 实体类对应的业务表（557 张）
├── V4__add_core_entity_columns.sql           # 为核心表补充实体字段
├── V5__create_legacy_supplementary_tables.sql # 旧迁移中的补充业务表
└── V6__create_activiti_tables.sql            # Activiti 工作流引擎表
```

旧版迁移脚本已归档到 `src/main/resources/db/migration-legacy/`，不再由 Flyway 执行，仅作历史参考。

## 创建数据库

### MySQL 数据库创建

#### 方式一：使用 MySQL 命令行

```powershell
# 连接 MySQL
mysql -u root -p
# 输入密码：123456
```

```sql
-- 创建数据库
CREATE DATABASE petshop 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 验证数据库
SHOW DATABASES LIKE 'petshop';

-- 查看数据库字符集
SHOW CREATE DATABASE petshop;
```

#### 方式二：使用 SQL 脚本

创建 `create-database.sql` 文件：

```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS petshop 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 创建用户（可选）
CREATE USER IF NOT EXISTS 'petshop'@'localhost' IDENTIFIED BY 'petshop123';
CREATE USER IF NOT EXISTS 'petshop'@'%' IDENTIFIED BY 'petshop123';

-- 授权
GRANT ALL PRIVILEGES ON petshop.* TO 'petshop'@'localhost';
GRANT ALL PRIVILEGES ON petshop.* TO 'petshop'@'%';

-- 刷新权限
FLUSH PRIVILEGES;

-- 使用数据库
USE petshop;
```

执行脚本：

```powershell
mysql -u root -p < create-database.sql
```

### PostgreSQL 数据库创建

#### 方式一：使用 psql 命令行

```powershell
# 设置密码环境变量
$env:PGPASSWORD = "123456"

# 连接 PostgreSQL
psql -U postgres -h localhost
```

```sql
-- 创建数据库
CREATE DATABASE petshop 
WITH 
  ENCODING = 'UTF8'
  LC_COLLATE = 'Chinese_China.936'
  LC_CTYPE = 'Chinese_China.936'
  TEMPLATE = template0;

-- 验证数据库
\l petshop

-- 连接到数据库
\c petshop
```

#### 方式二：使用 SQL 脚本

创建 `create-database-pg.sql` 文件：

```sql
-- 创建数据库
CREATE DATABASE petshop 
WITH 
  ENCODING = 'UTF8'
  LC_COLLATE = 'Chinese_China.936'
  LC_CTYPE = 'Chinese_China.936'
  TEMPLATE = template0;

-- 创建用户（可选）
CREATE USER petshop WITH PASSWORD 'petshop123';

-- 授权
GRANT ALL PRIVILEGES ON DATABASE petshop TO petshop;

-- 连接到数据库
\c petshop

-- 授予 schema 权限
GRANT ALL ON SCHEMA public TO petshop;
```

执行脚本：

```powershell
$env:PGPASSWORD = "123456"
psql -U postgres -h localhost -f create-database-pg.sql
```

## 配置连接信息

### application.yml 配置

编辑 `src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf-8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    
    hikari:
      minimum-idle: 5
      maximum-pool-size: 20
      idle-timeout: 300000
      connection-timeout: 20000
      max-lifetime: 1200000
      connection-test-query: SELECT 1
  
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: true
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
        format_sql: true
        use_sql_comments: true
  
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
    baseline-version: 0
    encoding: UTF-8
    validate-on-migrate: true
    out-of-order: false
    table: flyway_schema_history
```

### 环境特定配置

#### 开发环境 (application-dev.yml)

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf-8&useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
  
  jpa:
    show-sql: true
    properties:
      hibernate:
        format_sql: true
  
  flyway:
    clean-disabled: false
```

#### 测试环境 (application-test.yml)

```yaml
spring:
  datasource:
    url: jdbc:mysql://test-db-server:3306/petshop?useUnicode=true&characterEncoding=utf-8&useSSL=true&serverTimezone=Asia/Shanghai
    username: petshop
    password: ${DB_PASSWORD}
  
  jpa:
    show-sql: false
  
  flyway:
    clean-disabled: true
```

#### 生产环境 (application-prod.yml)

```yaml
spring:
  datasource:
    url: jdbc:mysql://prod-db-server:3306/petshop?useUnicode=true&characterEncoding=utf-8&useSSL=true&serverTimezone=Asia/Shanghai
    username: petshop
    password: ${DB_PASSWORD}
    hikari:
      minimum-idle: 10
      maximum-pool-size: 50
  
  jpa:
    show-sql: false
  
  flyway:
    clean-disabled: true
    validate-on-migrate: true
```

## 执行 Flyway 迁移

### Flyway 命令

#### 查看迁移状态

```powershell
# 查看迁移状态
.\mvnw flyway:info
```

输出示例：

```
+-----------+---------+-------------+------+--------------+-------+
| Category  | Version | Description | Type | Installed On | State |
+-----------+---------+-------------+------+--------------+-------+
| Versioned | 1       | Initial     | SQL  |              | Pending |
| Versioned | 2       | Add users   | SQL  |              | Pending |
+-----------+---------+-------------+------+--------------+-------+
```

#### 执行迁移

```powershell
# 执行所有待执行的迁移
.\mvnw flyway:migrate
```

输出示例：

```
Successfully applied 2 migrations to schema `petshop`, now at version v2 (execution time 00:02.345s)
```

#### 其他常用命令

```powershell
# 清理数据库（仅开发环境）
.\mvnw flyway:clean

# 验证迁移脚本
.\mvnw flyway:validate

# 修复 Flyway 历史表
.\mvnw flyway:repair

# 基线化现有数据库
.\mvnw flyway:baseline
```

### 迁移脚本编写规范

#### 命名规范

Flyway 迁移脚本命名格式：

```
V<版本号>__<描述>.sql
```

示例：

```
V1__Initial_schema.sql
V2__Add_user_table.sql
V2.1__Add_user_email_column.sql
V3__Add_product_table.sql
V4__Add_order_table.sql
```

**规则**：

- 版本号必须唯一
- 版本号之间用双下划线 `__` 分隔
- 描述使用下划线分隔单词
- 文件编码必须为 UTF-8

#### 脚本示例

**V1__Initial_schema.sql**

```sql
-- 创建用户表
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    email VARCHAR(100) COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '手机号',
    status TINYINT DEFAULT 1 COMMENT '状态：1-正常，0-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 创建角色表
CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '角色ID',
    name VARCHAR(50) NOT NULL UNIQUE COMMENT '角色名称',
    description VARCHAR(255) COMMENT '角色描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 创建用户角色关联表
CREATE TABLE user_roles (
    user_id BIGINT NOT NULL COMMENT '用户ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';
```

**V2__Add_product_table.sql**

```sql
-- 创建商品分类表
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
    name VARCHAR(100) NOT NULL COMMENT '分类名称',
    parent_id BIGINT DEFAULT 0 COMMENT '父分类ID',
    level INT DEFAULT 1 COMMENT '分类层级',
    sort_order INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态：1-启用，0-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_parent_id (parent_id),
    INDEX idx_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';

-- 创建商品表
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '商品ID',
    name VARCHAR(200) NOT NULL COMMENT '商品名称',
    category_id BIGINT NOT NULL COMMENT '分类ID',
    price DECIMAL(10, 2) NOT NULL COMMENT '价格',
    stock INT DEFAULT 0 COMMENT '库存',
    description TEXT COMMENT '商品描述',
    status TINYINT DEFAULT 1 COMMENT '状态：1-上架，0-下架',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_category_id (category_id),
    INDEX idx_status (status),
    FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品表';
```

#### 幂等性处理

对于可能重复执行的操作，使用幂等性语句：

```sql
-- 创建表（如果不存在）
CREATE TABLE IF NOT EXISTS example_table (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100)
);

-- 添加列（如果不存在）
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS nickname VARCHAR(100) COMMENT '昵称';

-- 创建索引（如果不存在）
CREATE INDEX IF NOT EXISTS idx_nickname ON users(nickname);
```

## 验证数据库结构

### 检查表结构

```powershell
# 连接 MySQL
mysql -u root -p petshop
```

```sql
-- 查看所有表
SHOW TABLES;

-- 查看表结构
DESC users;
DESC products;

-- 查看表创建语句
SHOW CREATE TABLE users\G

-- 查看索引
SHOW INDEX FROM users;
```

### 检查 Flyway 历史记录

```sql
-- 查看 Flyway 迁移历史
SELECT 
    installed_rank,
    version,
    description,
    type,
    script,
    installed_on,
    execution_time,
    success
FROM flyway_schema_history
ORDER BY installed_rank;
```

输出示例：

```
+----------------+---------+-------------+------+------------------------+---------------------+----------------+---------+
| installed_rank | version | description | type | script                 | installed_on        | execution_time | success |
+----------------+---------+-------------+------+------------------------+---------------------+----------------+---------+
|              1 | 1       | Initial     | SQL  | V1__Initial_schema.sql | 2024-01-15 10:30:00 |             45 |       1 |
|              2 | 2       | Add product | SQL  | V2__Add_product_ta...  | 2024-01-15 10:31:00 |             32 |       1 |
+----------------+---------+-------------+------+------------------------+---------------------+----------------+---------+
```

### 验证数据完整性

```sql
-- 检查外键约束
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE 
    TABLE_SCHEMA = 'petshop'
    AND REFERENCED_TABLE_NAME IS NOT NULL;

-- 检查索引
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    SEQ_IN_INDEX
FROM 
    INFORMATION_SCHEMA.STATISTICS
WHERE 
    TABLE_SCHEMA = 'petshop'
ORDER BY 
    TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;
```

### 使用 Navicat 或 DBeaver 验证

1. 连接到数据库
2. 查看数据库结构图（ER 图）
3. 检查表关系和约束
4. 验证索引是否正确创建

## 常见问题

### 1. Flyway 迁移失败

**问题**：执行 `flyway:migrate` 时报错。

**解决方案**：

1. 检查 SQL 语法错误
2. 查看错误日志：
```powershell
.\mvnw flyway:info
```

3. 修复失败的迁移：
```powershell
# 修复 Flyway 历史表
.\mvnw flyway:repair

# 重新执行迁移
.\mvnw flyway:migrate
```

### 2. 版本冲突

**问题**：多个开发者创建了相同版本号的迁移脚本。

**解决方案**：

1. 检查版本号是否重复：
```powershell
.\mvnw flyway:validate
```

2. 重新命名迁移脚本，使用递增的版本号

3. 如果允许乱序执行，配置：
```yaml
spring:
  flyway:
    out-of-order: true
```

### 3. 字符集问题

**问题**：插入中文数据时出现乱码。

**解决方案**：

1. 检查数据库字符集：
```sql
SHOW VARIABLES LIKE 'character%';
SHOW VARIABLES LIKE 'collation%';
```

2. 修改数据库字符集：
```sql
ALTER DATABASE petshop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. 修改表字符集：
```sql
ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. 外键约束失败

**问题**：创建外键时报错。

**解决方案**：

1. 确保引用的表和列存在
2. 确保数据类型匹配
3. 检查存储引擎是否支持外键（InnoDB 支持，MyISAM 不支持）

### 5. 连接超时

**问题**：数据库连接超时。

**解决方案**：

1. 检查数据库服务是否运行
2. 检查防火墙设置
3. 增加连接超时时间：
```yaml
spring:
  datasource:
    hikari:
      connection-timeout: 60000
```

### 6. 清理数据库（仅开发环境）

**警告**：此操作会删除所有数据，仅用于开发环境！

```powershell
# 清理数据库
.\mvnw flyway:clean

# 重新执行迁移
.\mvnw flyway:migrate
```

## 数据库初始化检查清单

在完成数据库初始化后，请确认以下事项：

- [ ] 数据库已创建并配置正确的字符集
- [ ] 数据库用户已创建并授权
- [ ] application.yml 配置正确
- [ ] Flyway 迁移脚本已准备好
- [ ] 所有迁移已成功执行
- [ ] 表结构正确创建
- [ ] 索引已创建
- [ ] 外键约束已创建
- [ ] Flyway 历史记录正确

## 下一步

数据库初始化完成后，请继续阅读：

- [测试数据准备文档](./test-data.md) - 准备测试数据
- [测试环境部署文档](./test-environment.md) - 部署到测试环境
- [编码规范文档](./coding-standards.md) - 了解编码规范

## 参考资料

- [Flyway 官方文档](https://flywaydb.org/documentation/)
- [MySQL 8.0 参考手册](https://dev.mysql.com/doc/refman/8.0/en/)
- [PostgreSQL 18 文档](https://www.postgresql.org/docs/18/index.html)
- [Spring Boot Flyway 文档](https://docs.spring.io/spring-boot/docs/current/reference/html/howto.html#howto.data-initialization.migration-tool.flyway)
