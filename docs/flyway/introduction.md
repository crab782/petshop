# Flyway 简介

## 什么是 Flyway？

Flyway 是一款开源的数据库版本管理和迁移工具，由 Boxfuse 开发维护。它允许开发者像管理应用代码一样管理数据库结构的变更，通过版本化的方式追踪和控制数据库演进过程。

### 核心定位

Flyway 的核心理念是**"数据库即代码"**（Database as Code），将数据库变更脚本纳入版本控制系统，实现：

- **版本控制**：每次数据库变更都有明确的版本标识
- **自动化执行**：通过命令自动应用未执行的迁移脚本
- **团队协作**：所有团队成员使用相同的数据库变更流程
- **环境一致性**：开发、测试、生产环境保持数据库结构一致

## 为什么选择 Flyway？

### 1. 自动化迁移

传统方式下，数据库变更需要手动执行 SQL 脚本，容易遗漏或重复执行。Flyway 自动检测并执行未应用的迁移脚本：

```powershell
mvn flyway:migrate
```

一条命令即可完成所有待执行的数据库变更。

### 2. 版本控制

每个迁移脚本都有唯一的版本号，Flyway 会记录已执行的版本，确保：

- 迁移脚本只执行一次
- 数据库状态可追溯
- 支持回滚到特定版本（需配合版本化迁移）

### 3. 团队协作

在多人协作项目中，Flyway 提供了清晰的协作机制：

| 场景 | 传统方式 | Flyway 方式 |
|------|---------|------------|
| 成员 A 添加新表 | 手动执行 SQL，通知团队成员 | 提交迁移脚本，团队成员执行 `flyway:migrate` |
| 成员 B 修改字段 | 可能与成员 A 的变更冲突 | 通过版本号顺序执行，避免冲突 |
| 环境同步 | 手动对比数据库差异 | 自动应用缺失的迁移脚本 |

### 4. CI/CD 集成

Flyway 可无缝集成到持续集成/持续部署流程中：

```yaml
deploy:
  script:
    - mvn flyway:migrate
    - mvn spring-boot:run
```

### 5. 多数据库支持

Flyway 支持主流数据库：

- MySQL / MariaDB
- PostgreSQL
- Oracle
- SQL Server
- H2 / HSQLDB
- SQLite
- DB2
- 等等

## Flyway 核心概念

### 1. 迁移（Migration）

迁移是 Flyway 的核心概念，指对数据库进行的版本化变更操作。每个迁移脚本都是一个 SQL 文件或 Java 类。

#### 迁移类型

| 类型 | 说明 | 文件前缀 | 可否回滚 |
|------|------|---------|---------|
| 版本化迁移 | 一次性执行，有版本号 | `V` | 需编写 Undo 迁移 |
| 可重复迁移 | 每次校验和变化时重新执行 | `R` | 不支持 |
| Undo 迁移 | 撤销版本化迁移 | `U` | - |

#### 示例

```sql
V2026.05.06.001__Create_user_table.sql
```

### 2. 基线（Baseline）

基线是将现有数据库标记为特定版本的操作，适用于已有数据库引入 Flyway 的场景。

#### 使用场景

- 项目中期引入 Flyway
- 数据库已有表结构，需要开始版本管理
- 从其他迁移工具迁移到 Flyway

#### 执行命令

```powershell
mvn flyway:baseline -Dflyway.baselineVersion=1.0.0
```

执行后，Flyway 会在 `flyway_schema_history` 表中创建一条基线记录，版本号之前的迁移脚本不会被执行。

### 3. 版本（Version）

每个版本化迁移都有唯一的版本号，遵循以下规则：

#### 版本号格式

```
V<主版本>.<次版本>.<修订号>.<构建号>
```

#### 示例

| 版本号 | 说明 |
|--------|------|
| V1 | 简单版本号 |
| V1.0.0 | 三段式版本号 |
| V2026.05.06.001 | 日期时间戳格式（推荐） |

#### 版本排序规则

Flyway 按版本号从小到大执行迁移：

```
V1__First.sql
V2__Second.sql
V2.1__Third.sql
V3__Fourth.sql
```

### 4. 校验和（Checksum）

Flyway 为每个迁移脚本计算校验和（CRC32），用于检测脚本内容是否被修改。

#### 校验和的作用

- **一致性保证**：确保已执行的迁移脚本未被篡改
- **变更检测**：可重复迁移的校验和变化时重新执行
- **安全机制**：防止意外修改导致数据库状态不一致

#### 校验和存储

校验和存储在 `flyway_schema_history` 表中：

```sql
SELECT version, checksum FROM flyway_schema_history;
```

#### 校验失败处理

如果已执行的迁移脚本被修改，执行 `flyway:validate` 会报错：

```
Migration checksum mismatch for migration version 1.0.0
-> Applied to database : 1234567890
-> Resolved locally    : 9876543210
```

解决方案：
1. 恢复原始脚本内容
2. 创建新的修复迁移脚本
3. 手动修正 `flyway_schema_history` 表（不推荐）

## Flyway 工作流程

### 完整生命周期

```
┌─────────────┐
│  启动 Flyway │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│ 检查 flyway_schema_ │
│ history 表是否存在   │
└──────┬──────────────┘
       │
       ├── 不存在 ──> 创建表
       │
       ▼
┌─────────────────────┐
│ 扫描迁移脚本目录     │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ 对比已执行迁移记录   │
└──────┬──────────────┘
       │
       ├── 有待执行迁移 ──> 执行迁移 ──> 记录到历史表
       │
       └── 无待执行迁移 ──> 完成
```

### 执行顺序

Flyway 按以下顺序执行迁移：

1. **版本化迁移**：按版本号升序执行
2. **可重复迁移**：在校验和变化时执行（无特定顺序）

## Flyway Schema History 表

Flyway 在数据库中创建 `flyway_schema_history` 表，记录所有已执行的迁移：

### 表结构

| 字段 | 类型 | 说明 |
|------|------|------|
| installed_rank | INT | 执行顺序 |
| version | VARCHAR(50) | 版本号 |
| description | VARCHAR(200) | 描述信息 |
| type | VARCHAR(20) | 迁移类型（SQL/JAVA） |
| script | VARCHAR(1000) | 脚本文件名 |
| checksum | INT | 校验和 |
| installed_by | VARCHAR(100) | 执行用户 |
| installed_on | TIMESTAMP | 执行时间 |
| execution_time | INT | 执行耗时（毫秒） |
| success | BOOLEAN | 是否成功 |

### 查询示例

```sql
SELECT 
    version,
    description,
    installed_on,
    execution_time,
    success
FROM flyway_schema_history
ORDER BY installed_rank;
```

## 与其他工具对比

### Flyway vs Liquibase

| 特性 | Flyway | Liquibase |
|------|--------|-----------|
| 学习曲线 | 简单 | 较复杂 |
| 迁移格式 | SQL/XML/Java | XML/YAML/JSON/SQL |
| 回滚支持 | 需编写 Undo 迁移 | 自动生成回滚 |
| 数据库支持 | 主流数据库 | 更多数据库 |
| 社区活跃度 | 高 | 高 |
| 开源协议 | Apache 2.0 | Apache 2.0 |

### Flyway vs MyBatis Migrations

| 特性 | Flyway | MyBatis Migrations |
|------|--------|-------------------|
| 集成方式 | Maven/Gradle/命令行 | 命令行 |
| Spring 集成 | 原生支持 | 需手动集成 |
| 社区规模 | 大 | 小 |
| 文档质量 | 优秀 | 一般 |

## 适用场景

### 推荐使用 Flyway 的场景

- 新项目从零开始
- 需要严格的数据库版本控制
- 团队协作开发
- CI/CD 自动化部署
- 多环境数据库同步

### 不推荐使用 Flyway 的场景

- 数据库变更非常频繁且无规律
- 需要频繁回滚数据库变更
- 团队成员缺乏版本控制意识
- 数据库结构完全由 ORM 自动生成

## 总结

Flyway 是一款轻量级、易用的数据库版本管理工具，通过简单的迁移脚本和命令，实现了数据库变更的自动化和版本化。它特别适合：

- 追求简洁的团队
- 需要快速上手的场景
- Spring Boot 项目集成
- CI/CD 流程集成

在宠物服务平台项目中，我们使用 Flyway 管理数据库迁移，确保开发、测试、生产环境的数据库结构一致性，提升团队协作效率。

## 相关文档

- [安装配置指南](./installation.md)
- [迁移命令详解](./commands.md)
- [版本管理规范](./version-management.md)
- [问题排查指南](./troubleshooting.md)
