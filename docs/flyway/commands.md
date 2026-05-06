# Flyway 迁移命令详解

## 命令概览

Flyway 提供了 6 个核心命令，用于管理数据库迁移生命周期：

| 命令 | 说明 | 使用频率 |
|------|------|---------|
| `migrate` | 执行数据库迁移 | 高 |
| `validate` | 验证迁移一致性 | 高 |
| `info` | 查看迁移状态 | 高 |
| `baseline` | 创建基线版本 | 低 |
| `clean` | 清理数据库对象 | 低（生产禁用） |
| `repair` | 修复历史表 | 低 |

## mvn flyway:migrate

### 命令说明

`migrate` 是 Flyway 最核心的命令，用于执行所有待处理的迁移脚本，将数据库升级到最新版本。

### 执行流程

```
1. 扫描迁移脚本目录
2. 检查 flyway_schema_history 表
3. 对比已执行和待执行的迁移
4. 按版本号顺序执行迁移脚本
5. 记录执行结果到历史表
```

### 基本用法

```powershell
mvn flyway:migrate
```

### 完整参数示例

```powershell
mvn flyway:migrate `
  -Dflyway.url=jdbc:mysql://localhost:3306/petshop `
  -Dflyway.user=root `
  -Dflyway.password=123456 `
  -Dflyway.locations=filesystem:./migrations `
  -Dflyway.baselineOnMigrate=true `
  -Dflyway.validateOnMigrate=true
```

### 常用参数

| 参数 | 说明 | 示例 |
|------|------|------|
| `url` | 数据库连接 URL | `jdbc:mysql://localhost:3306/petshop` |
| `user` | 数据库用户名 | `root` |
| `password` | 数据库密码 | `123456` |
| `locations` | 迁移脚本位置 | `filesystem:./migrations` |
| `baselineOnMigrate` | 非空数据库是否执行基线 | `true` |
| `validateOnMigrate` | 迁移前是否验证 | `true` |
| `outOfOrder` | 是否允许乱序执行 | `false` |
| `target` | 目标版本号 | `2026.05.07.001` |
| `cherryPick` | 只执行指定版本 | `2026.05.07.001` |

### 执行到指定版本

```powershell
mvn flyway:migrate -Dflyway.target=2026.05.06.002
```

### 执行指定迁移

```powershell
mvn flyway:migrate -Dflyway.cherryPick=2026.05.07.001
```

### 输出示例

```
[INFO] Flyway Community Edition 10.10.0 by Redgate
[INFO] Database: jdbc:mysql://localhost:3306/petshop (MySQL 8.0)
[INFO] Successfully validated 5 migrations (execution time 00:00.015s)
[INFO] Current version of schema `petshop`: 2026.05.06.002
[INFO] Migrating schema `petshop` to version "2026.05.07.001 - Add user phone column"
[INFO] Successfully applied 1 migration to schema `petshop`, now at version v2026.05.07.001 (execution time 00:00.234s)
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 使用场景

- 应用启动时自动执行（Spring Boot 集成）
- 部署前手动执行迁移
- CI/CD 流水线中执行
- 开发环境同步数据库结构

## mvn flyway:validate

### 命令说明

`validate` 命令用于验证已执行的迁移脚本是否被修改，确保数据库状态与迁移脚本一致。

### 验证内容

1. **校验和验证**：检查已执行脚本的校验和是否匹配
2. **版本顺序验证**：检查版本号是否按顺序排列
3. **脚本存在性验证**：检查已执行的脚本文件是否存在

### 基本用法

```powershell
mvn flyway:validate
```

### 完整参数示例

```powershell
mvn flyway:validate `
  -Dflyway.url=jdbc:mysql://localhost:3306/petshop `
  -Dflyway.user=root `
  -Dflyway.password=123456
```

### 验证成功输出

```
[INFO] Flyway Community Edition 10.10.0 by Redgate
[INFO] Database: jdbc:mysql://localhost:3306/petshop (MySQL 8.0)
[INFO] Successfully validated 5 migrations (execution time 00:00.012s)
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 验证失败输出

```
[ERROR] Migration checksum mismatch for migration version 2026.05.06.001
[ERROR] -> Applied to database : 1234567890
[ERROR] -> Resolved locally    : 9876543210
[ERROR] ------------------------------------------------------------------------
[ERROR] BUILD FAILURE
[ERROR] ------------------------------------------------------------------------
```

### 使用场景

- 部署前验证迁移一致性
- CI/CD 流水线中验证
- 定期检查数据库状态
- 团队协作时验证脚本完整性

### 最佳实践

在 `validateOnMigrate=true` 配置下，每次执行 `migrate` 前会自动执行验证：

```yaml
spring:
  flyway:
    validate-on-migrate: true
```

## mvn flyway:info

### 命令说明

`info` 命令用于查看数据库迁移状态，显示所有迁移脚本的执行情况。

### 基本用法

```powershell
mvn flyway:info
```

### 完整参数示例

```powershell
mvn flyway:info `
  -Dflyway.url=jdbc:mysql://localhost:3306/petshop `
  -Dflyway.user=root `
  -Dflyway.password=123456
```

### 输出示例

```
[INFO] Flyway Community Edition 10.10.0 by Redgate
[INFO] Database: jdbc:mysql://localhost:3306/petshop (MySQL 8.0)
[INFO] Schema version: 2026.05.07.001
[INFO] 
[INFO] +-----------+---------------------+---------------------+------+--------------+-------+
| Category  | Version             | Description         | Type | Installed On | State |
+-----------+---------------------+---------------------+------+--------------+-------+
| Versioned | 2026.05.06.001      | Create user table   | SQL  | 2026-05-06   | Success |
| Versioned | 2026.05.06.002      | Create product table| SQL  | 2026-05-06   | Success |
| Versioned | 2026.05.07.001      | Add user phone col  | SQL  | 2026-05-07   | Success |
| Versioned | 2026.05.08.001      | Create order table  | SQL  |              | Pending |
| Repeatable| R__Insert_test_data | Insert test data    | SQL  | 2026-05-07   | Success |
+-----------+---------------------+---------------------+------+--------------+-------+
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 迁移状态说明

| 状态 | 说明 |
|------|------|
| `Success` | 已成功执行 |
| `Pending` | 待执行 |
| `Failed` | 执行失败 |
| `Out of Order` | 乱序待执行 |
| `Future` | 未来版本（数据库版本高于本地） |
| `Missing` | 已执行但脚本文件缺失 |
| `Ignored` | 被忽略 |

### 使用场景

- 查看当前数据库版本
- 检查待执行的迁移
- 排查迁移问题
- 生成迁移报告

### 输出为 JSON 格式

```powershell
mvn flyway:info -Dflyway.outputType=json
```

## mvn flyway:clean

### 命令说明

`clean` 命令用于清理数据库中的所有对象（表、视图、存储过程等），将数据库恢复到空白状态。

### ⚠️ 警告

**此命令会删除所有数据，仅用于开发环境，生产环境必须禁用！**

### 基本用法

```powershell
mvn flyway:clean
```

### 完整参数示例

```powershell
mvn flyway:clean `
  -Dflyway.url=jdbc:mysql://localhost:3306/petshop `
  -Dflyway.user=root `
  -Dflyway.password=123456
```

### 输出示例

```
[INFO] Flyway Community Edition 10.10.0 by Redgate
[INFO] Database: jdbc:mysql://localhost:3306/petshop (MySQL 8.0)
[INFO] Successfully cleaned schema `petshop` (execution time 00:00.456s)
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 生产环境禁用

在 `application-prod.yml` 中配置：

```yaml
spring:
  flyway:
    clean-disabled: true
```

或在 Maven 插件配置中：

```xml
<configuration>
    <cleanDisabled>true</cleanDisabled>
</configuration>
```

### 使用场景

- 开发环境重置数据库
- 测试环境清理数据
- 数据库结构重建

### 安全建议

1. **生产环境禁用**：确保 `clean-disabled: true`
2. **权限控制**：生产数据库用户不应有 DROP 权限
3. **备份策略**：执行前备份数据库

## mvn flyway:baseline

### 命令说明

`baseline` 命令用于在现有数据库上创建基线版本，适用于项目中期引入 Flyway 的场景。

### 执行流程

```
1. 检查 flyway_schema_history 表
2. 创建基线记录（不执行任何 SQL）
3. 标记数据库为指定版本
```

### 基本用法

```powershell
mvn flyway:baseline
```

### 指定基线版本

```powershell
mvn flyway:baseline -Dflyway.baselineVersion=1.0.0
```

### 完整参数示例

```powershell
mvn flyway:baseline `
  -Dflyway.url=jdbc:mysql://localhost:3306/petshop `
  -Dflyway.user=root `
  -Dflyway.password=123456 `
  -Dflyway.baselineVersion=1.0.0 `
  -Dflyway.baselineDescription="Initial baseline"
```

### 输出示例

```
[INFO] Flyway Community Edition 10.10.0 by Redgate
[INFO] Database: jdbc:mysql://localhost:3306/petshop (MySQL 8.0)
[INFO] Successfully baselined schema `petshop` with version 1.0.0
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 使用场景

#### 场景 1：项目中期引入 Flyway

```powershell
# 1. 创建基线
mvn flyway:baseline -Dflyway.baselineVersion=1.0.0

# 2. 创建后续迁移脚本
# V1.0.1__Add_user_email_column.sql

# 3. 执行迁移
mvn flyway:migrate
```

#### 场景 2：从其他迁移工具迁移

```powershell
# 1. 清理旧迁移工具的历史表
# DROP TABLE old_migration_history;

# 2. 创建 Flyway 基线
mvn flyway:baseline -Dflyway.baselineVersion=2026.05.06.000

# 3. 后续使用 Flyway 管理迁移
```

### 自动基线

在 Spring Boot 中配置自动基线：

```yaml
spring:
  flyway:
    baseline-on-migrate: true
    baseline-version: 0
```

### 注意事项

1. 基线版本之前的迁移脚本不会被执行
2. 基线版本必须小于后续迁移版本
3. 基线操作不会修改数据库结构

## mvn flyway:repair

### 命令说明

`repair` 命令用于修复 `flyway_schema_history` 表中的问题，主要用于处理迁移失败后的清理工作。

### 修复内容

1. 删除失败的迁移记录
2. 重新计算校验和
3. 对齐历史表与实际数据库状态

### 基本用法

```powershell
mvn flyway:repair
```

### 完整参数示例

```powershell
mvn flyway:repair `
  -Dflyway.url=jdbc:mysql://localhost:3306/petshop `
  -Dflyway.user=root `
  -Dflyway.password=123456
```

### 输出示例

```
[INFO] Flyway Community Edition 10.10.0 by Redgate
[INFO] Database: jdbc:mysql://localhost:3306/petshop (MySQL 8.0)
[INFO] Successfully repaired schema `petshop` (execution time 00:00.123s)
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 使用场景

#### 场景 1：迁移失败后修复

```powershell
# 1. 迁移失败
mvn flyway:migrate
# [ERROR] Migration V2026.05.07.001 failed

# 2. 修复历史表
mvn flyway:repair

# 3. 修正迁移脚本后重新执行
mvn flyway:migrate
```

#### 场景 2：校验和不匹配

```powershell
# 1. 验证失败
mvn flyway:validate
# [ERROR] Migration checksum mismatch

# 2. 修复校验和
mvn flyway:repair

# 3. 重新验证
mvn flyway:validate
```

### 注意事项

1. `repair` 只修复历史表，不修改数据库结构
2. 使用前确保理解问题原因
3. 生产环境谨慎使用

## 命令组合使用

### 开发环境初始化

```powershell
# 清理数据库
mvn flyway:clean

# 执行所有迁移
mvn flyway:migrate

# 查看迁移状态
mvn flyway:info
```

### 部署前验证

```powershell
# 查看待执行的迁移
mvn flyway:info

# 验证迁移一致性
mvn flyway:validate

# 执行迁移
mvn flyway:migrate

# 再次验证
mvn flyway:validate
```

### 迁移失败处理

```powershell
# 1. 查看失败状态
mvn flyway:info

# 2. 修复历史表
mvn flyway:repair

# 3. 修正迁移脚本

# 4. 重新执行迁移
mvn flyway:migrate
```

## 命令行工具使用

### 使用 flyway 命令

如果安装了 Flyway 命令行工具，可以直接使用：

```powershell
flyway migrate
flyway validate
flyway info
flyway clean
flyway baseline
flyway repair
```

### 指定配置文件

```powershell
flyway -configFiles=flyway.conf migrate
```

### 指定参数

```powershell
flyway `
  -url=jdbc:mysql://localhost:3306/petshop `
  -user=root `
  -password=123456 `
  migrate
```

## Spring Boot 自动执行

### 启动时自动迁移

Spring Boot 默认在应用启动时自动执行 `migrate`：

```yaml
spring:
  flyway:
    enabled: true
```

### 禁用自动迁移

```yaml
spring:
  flyway:
    enabled: false
```

手动执行：

```powershell
mvn flyway:migrate
```

### 条件执行

```yaml
spring:
  flyway:
    enabled: true
    baseline-on-migrate: true
    validate-on-migrate: true
```

## 最佳实践

### 1. 部署前验证

```powershell
mvn flyway:validate
```

### 2. 查看迁移状态

```powershell
mvn flyway:info
```

### 3. 生产环境安全配置

```yaml
spring:
  flyway:
    clean-disabled: true
    validate-on-migrate: true
```

### 4. CI/CD 集成

```yaml
deploy:
  script:
    - mvn flyway:validate
    - mvn flyway:migrate
    - mvn flyway:info
```

### 5. 迁移脚本命名规范

```
V<VERSION>__<DESCRIPTION>.sql
```

示例：
```
V2026.05.07.001__Add_user_phone_column.sql
```

## 相关文档

- [Flyway 简介](./introduction.md)
- [安装配置指南](./installation.md)
- [版本管理规范](./version-management.md)
- [问题排查指南](./troubleshooting.md)
