# Flyway 问题排查指南

## 常见错误及解决方案

### 1. 迁移脚本执行失败

#### 错误现象

```
[ERROR] Migration V2026.05.07.001__Add_user_phone_column.sql failed
[ERROR] SQL State  : 42000
[ERROR] Error Code : 1060
[ERROR] Message    : Duplicate column name 'phone'
```

#### 原因分析

- 迁移脚本中添加的字段已存在
- 迁移脚本重复执行
- 数据库状态与预期不一致

#### 解决方案

**方案 1：检查数据库状态**

```sql
SHOW COLUMNS FROM users LIKE 'phone';
```

**方案 2：修改迁移脚本**

添加条件判断：

```sql
SET @dbname = DATABASE();
SET @tablename = 'users';
SET @columnname = 'phone';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @dbname
    AND TABLE_NAME = @tablename
    AND COLUMN_NAME = @columnname
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(20)')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;
```

**方案 3：创建修复迁移**

```sql
V2026.05.08.001__Fix_duplicate_column.sql

-- 先检查字段是否存在
SELECT COUNT(*) INTO @col_exists 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'users' 
AND COLUMN_NAME = 'phone';

-- 如果不存在则添加
SET @sql = IF(@col_exists = 0, 
  'ALTER TABLE users ADD COLUMN phone VARCHAR(20)', 
  'SELECT ''Column already exists''');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
```

### 2. 校验和不匹配

#### 错误现象

```
[ERROR] Migration checksum mismatch for migration version 2026.05.07.001
[ERROR] -> Applied to database : 1234567890
[ERROR] -> Resolved locally    : 9876543210
```

#### 原因分析

- 已执行的迁移脚本被修改
- 文件编码不一致
- 换行符不一致（Windows vs Linux）

#### 解决方案

**方案 1：恢复原始脚本**（推荐）

从 Git 历史恢复原始脚本：

```powershell
git checkout HEAD -- migrations/V2026.05.07.001__Add_user_phone_column.sql
```

**方案 2：创建修复迁移**

不要修改已执行的迁移，创建新的迁移：

```sql
V2026.05.08.001__Fix_user_phone_column.sql

-- 修正之前迁移的问题
ALTER TABLE users MODIFY COLUMN phone VARCHAR(50);
```

**方案 3：手动修正历史表**（不推荐，仅用于紧急情况）

```sql
UPDATE flyway_schema_history 
SET checksum = 9876543210 
WHERE version = '2026.05.07.001';
```

**方案 4：使用 repair 命令**

```powershell
mvn flyway:repair
```

### 3. 版本号冲突

#### 错误现象

```
[ERROR] Found more than one migration with version 2026.05.07.001
[ERROR] Offenders:
[ERROR] -> V2026.05.07.001__Add_user_phone_column.sql (filesystem)
[ERROR] -> V2026.05.07.001__Add_user_email_column.sql (filesystem)
```

#### 原因分析

- 团队成员同时创建了相同版本号的迁移
- 文件复制时忘记修改版本号

#### 解决方案

**方案 1：重新编号**

修改其中一个迁移脚本的版本号：

```powershell
Rename-Item `
  -Path "migrations\V2026.05.07.001__Add_user_email_column.sql" `
  -NewName "V2026.05.07.002__Add_user_email_column.sql"
```

**方案 2：合并迁移**

将两个迁移合并为一个：

```sql
V2026.05.07.001__Add_user_phone_and_email_columns.sql

ALTER TABLE users ADD COLUMN phone VARCHAR(20);
ALTER TABLE users ADD COLUMN email VARCHAR(100);
```

### 4. 迁移脚本找不到

#### 错误现象

```
[ERROR] No migrations found. Is your location correct?
```

#### 原因分析

- 迁移脚本目录配置错误
- 迁移脚本命名不规范
- 文件扩展名错误

#### 解决方案

**检查配置**

```yaml
spring:
  flyway:
    locations: classpath:db/migration
```

**检查目录结构**

```
src/main/resources/
└── db/
    └── migration/
        ├── V2026.05.06.001__Create_user_table.sql
        └── V2026.05.06.002__Create_product_table.sql
```

**检查文件命名**

确保文件名符合规范：

```
V<VERSION>__<DESCRIPTION>.sql
```

### 5. 数据库连接失败

#### 错误现象

```
[ERROR] Unable to obtain connection from database
[ERROR] URL: jdbc:mysql://localhost:3306/petshop
[ERROR] Communications link failure
```

#### 原因分析

- 数据库服务未启动
- 连接 URL 错误
- 用户名或密码错误
- 防火墙阻止连接
- 数据库不存在

#### 解决方案

**检查数据库服务**

```powershell
Get-Service MySQL80
```

启动服务：

```powershell
Start-Service MySQL80
```

**验证连接参数**

```powershell
mysql -h localhost -P 3306 -u root -p
```

**检查数据库是否存在**

```sql
SHOW DATABASES LIKE 'petshop';
```

创建数据库：

```sql
CREATE DATABASE petshop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**检查防火墙**

```powershell
Test-NetConnection -ComputerName localhost -Port 3306
```

### 6. 权限不足

#### 错误现象

```
[ERROR] Access denied for user 'root'@'localhost'
[ERROR] ERROR 1045 (28000): Access denied for user 'root'@'localhost'
```

#### 原因分析

- 数据库用户权限不足
- 密码错误
- 用户不存在

#### 解决方案

**重置密码**

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY '123456';
FLUSH PRIVILEGES;
```

**授予权限**

```sql
GRANT ALL PRIVILEGES ON petshop.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

**创建专用用户**

```sql
CREATE USER 'flyway'@'localhost' IDENTIFIED BY 'flyway_password';
GRANT ALL PRIVILEGES ON petshop.* TO 'flyway'@'localhost';
FLUSH PRIVILEGES;
```

## 迁移失败处理

### 处理流程

```
迁移失败
    ↓
查看错误信息
    ↓
分析失败原因
    ↓
┌──────────────┬──────────────┬──────────────┐
│  SQL 错误     │  数据已存在   │  依赖缺失     │
└──────────────┴──────────────┴──────────────┘
    ↓              ↓              ↓
修正 SQL        添加条件判断    调整执行顺序
    ↓              ↓              ↓
执行 repair     执行 repair     执行 repair
    ↓              ↓              ↓
重新执行迁移    重新执行迁移    重新执行迁移
```

### 手动修复步骤

#### 1. 查看失败状态

```powershell
mvn flyway:info
```

输出：

```
| Version        | Description          | State  |
|----------------|----------------------|--------|
| 2026.05.06.001 | Create user table    | Success|
| 2026.05.07.001 | Add user phone column| Failed |
```

#### 2. 检查数据库状态

```sql
SELECT * FROM flyway_schema_history WHERE success = 0;
```

#### 3. 手动修复数据库

如果迁移部分成功，手动清理：

```sql
-- 删除部分创建的对象
ALTER TABLE users DROP COLUMN IF EXISTS phone;
```

#### 4. 修复历史表

```powershell
mvn flyway:repair
```

或手动删除失败记录：

```sql
DELETE FROM flyway_schema_history WHERE success = 0;
```

#### 5. 修正迁移脚本

根据错误原因修改迁移脚本。

#### 6. 重新执行迁移

```powershell
mvn flyway:migrate
```

### 预防措施

#### 1. 使用事务

MySQL 默认自动提交，DDL 语句不支持事务。但可以：

```sql
START TRANSACTION;

-- 数据操作（支持事务）
INSERT INTO users (username, email) VALUES ('test', 'test@example.com');

COMMIT;
```

#### 2. 添加条件判断

```sql
-- 检查表是否存在
SET @table_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.TABLES 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'users'
);

SET @sql = IF(@table_exists = 0,
    'CREATE TABLE users (id INT PRIMARY KEY)',
    'SELECT ''Table already exists'''
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
```

#### 3. 使用幂等操作

```sql
-- 创建表（如果不存在）
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50)
);

-- 添加字段（如果不存在）
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);

-- 创建索引（如果不存在）
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
```

## 数据库连接问题排查

### 排查步骤

#### 1. 检查数据库服务

```powershell
Get-Service MySQL80
```

#### 2. 测试网络连接

```powershell
Test-NetConnection -ComputerName localhost -Port 3306
```

#### 3. 使用客户端连接

```powershell
mysql -h localhost -P 3306 -u root -p
```

#### 4. 检查连接 URL

```
jdbc:mysql://localhost:3306/petshop?useSSL=false&serverTimezone=Asia/Shanghai
```

#### 5. 检查用户权限

```sql
SHOW GRANTS FOR 'root'@'localhost';
```

### 常见连接问题

#### 问题 1：SSL 连接错误

**错误信息**：

```
Public Key Retrieval is not allowed
```

**解决方案**：

添加连接参数：

```
jdbc:mysql://localhost:3306/petshop?useSSL=false&allowPublicKeyRetrieval=true
```

#### 问题 2：时区错误

**错误信息**：

```
The server time zone value 'CST' is unrecognized
```

**解决方案**：

指定时区：

```
jdbc:mysql://localhost:3306/petshop?serverTimezone=Asia/Shanghai
```

#### 问题 3：字符集错误

**错误信息**：

```
Incorrect string value: '\xF0\x9F...'
```

**解决方案**：

指定字符集：

```
jdbc:mysql://localhost:3306/petshop?characterEncoding=utf8mb4
```

## 权限问题排查

### 最小权限配置

Flyway 需要以下权限：

| 权限 | 说明 | 必需性 |
|------|------|--------|
| SELECT | 查询历史表 | 必需 |
| INSERT | 插入历史记录 | 必需 |
| UPDATE | 更新历史记录 | 必需 |
| DELETE | 删除历史记录 | 必需 |
| CREATE | 创建表/索引 | 必需 |
| ALTER | 修改表结构 | 必需 |
| DROP | 删除表/索引 | 可选 |
| INDEX | 创建/删除索引 | 必需 |

### 创建 Flyway 专用用户

```sql
CREATE USER 'flyway'@'localhost' IDENTIFIED BY 'flyway_password';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX 
ON petshop.* TO 'flyway'@'localhost';

FLUSH PRIVILEGES;
```

### 检查用户权限

```sql
SHOW GRANTS FOR 'flyway'@'localhost';
```

### 常见权限错误

#### 错误 1：CREATE 权限不足

**错误信息**：

```
ERROR 1142 (42000): CREATE command denied to user 'flyway'@'localhost'
```

**解决方案**：

```sql
GRANT CREATE ON petshop.* TO 'flyway'@'localhost';
FLUSH PRIVILEGES;
```

#### 错误 2：ALTER 权限不足

**错误信息**：

```
ERROR 1142 (42000): ALTER command denied to user 'flyway'@'localhost'
```

**解决方案**：

```sql
GRANT ALTER ON petshop.* TO 'flyway'@'localhost';
FLUSH PRIVILEGES;
```

## 日志与调试

### 启用详细日志

#### Maven 配置

```powershell
mvn flyway:migrate -X
```

#### Spring Boot 配置

```yaml
logging:
  level:
    org.flywaydb: DEBUG
```

### 查看历史表

```sql
SELECT 
    installed_rank,
    version,
    description,
    type,
    script,
    checksum,
    installed_by,
    installed_on,
    execution_time,
    success
FROM flyway_schema_history
ORDER BY installed_rank;
```

### 查看数据库对象

```sql
-- 查看所有表
SHOW TABLES;

-- 查看表结构
DESCRIBE users;

-- 查看索引
SHOW INDEX FROM users;
```

## 问题排查工具

### 1. Flyway Info

```powershell
mvn flyway:info
```

### 2. 数据库客户端

- MySQL Workbench
- DBeaver
- Navicat
- phpMyAdmin

### 3. 日志分析

查看应用日志：

```powershell
Get-Content logs\application.log -Tail 100
```

### 4. Git 历史

查看迁移脚本修改历史：

```powershell
git log --oneline migrations/
git diff HEAD~1 migrations/V2026.05.07.001__Add_user_phone_column.sql
```

## 常见问题 FAQ

### Q1: 如何跳过某个迁移？

**A**: 不推荐跳过迁移。如果必须跳过，可以：

1. 将迁移脚本移出迁移目录
2. 在历史表中手动添加记录（不推荐）

### Q2: 如何回滚迁移？

**A**: Flyway 社区版不支持自动回滚。解决方案：

1. 创建反向迁移脚本
2. 手动执行回滚 SQL
3. 使用企业版的 Undo 迁移

### Q3: 如何处理大表迁移？

**A**: 大表迁移建议：

1. 分批执行
2. 在低峰期执行
3. 使用在线 DDL 工具（pt-online-schema-change）
4. 添加超时配置

```yaml
spring:
  flyway:
    connect-retries: 10
    init-sqls: SET SESSION lock_wait_timeout = 300
```

### Q4: 如何在多环境管理迁移？

**A**: 使用 Spring Profile：

```yaml
spring:
  profiles:
    active: dev
  flyway:
    locations:
      - classpath:db/migration
      - classpath:db/${spring.profiles.active}
```

### Q5: 如何处理团队协作冲突？

**A**: 团队协作建议：

1. 使用日期时间戳版本号
2. 每日同步代码
3. 创建迁移前检查最新版本
4. 代码审查迁移脚本

## 相关文档

- [Flyway 简介](./introduction.md)
- [安装配置指南](./installation.md)
- [迁移命令详解](./commands.md)
- [版本管理规范](./version-management.md)
