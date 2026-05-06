# 后端 Java 项目集成 Flyway - 产品需求文档

## Overview
- **Summary**: 为后端 Java Spring Boot 项目集成 Flyway 数据库迁移工具，实现自动化数据库版本管理和迁移流程。
- **Purpose**: 解决当前手动执行 SQL 脚本的问题，确保数据库迁移的自动化、可追踪性和环境一致性。
- **Target Users**: 开发团队、运维团队

## Goals
- 集成 Flyway 核心依赖到项目中
- 配置 Flyway 自动迁移和验证功能
- 整理现有数据库迁移脚本，统一命名规范
- 支持多数据库（MySQL、PostgreSQL）的迁移管理
- 确保应用启动时自动执行数据库迁移

## Non-Goals (Out of Scope)
- 不涉及数据迁移（schema 变更除外）
- 不修改现有业务逻辑代码
- 不涉及 Flyway Teams 版本的高级功能（如 undo 回滚）

## Background & Context
当前项目使用手动执行 SQL 脚本的方式管理数据库迁移，存在以下问题：
- 无法追踪哪些迁移已执行
- 容易遗漏或重复执行脚本
- 没有迁移历史记录
- 无法保证开发、测试、生产环境数据库结构一致
- 迁移脚本命名混乱（混合使用多种命名规范）

## Functional Requirements
- **FR-1**: 集成 Flyway 核心依赖到 pom.xml
- **FR-2**: 在 application.yml 和 application-prod.yml 中配置 Flyway
- **FR-3**: 创建标准的 Flyway 迁移脚本目录结构
- **FR-4**: 整理现有 SQL 脚本，统一命名规范为 `V版本__描述.sql`
- **FR-5**: 配置 Flyway 基线功能，支持现有数据库迁移
- **FR-6**: 配置 Flyway 验证功能，确保迁移脚本正确性

## Non-Functional Requirements
- **NFR-1**: 支持 MySQL 8.x 和 PostgreSQL 18.x 数据库
- **NFR-2**: 应用启动时自动执行迁移，不影响启动时间超过 30 秒
- **NFR-3**: 迁移失败时应用启动失败，确保数据一致性
- **NFR-4**: 生产环境禁止 Flyway clean 操作

## Constraints
- **Technical**: Spring Boot 3.2.0, Java 17, MyBatis-Plus 3.5.5
- **Dependencies**: 需要添加 Flyway Core 依赖
- **Migration**: 需要整理现有的 100+ 个 SQL 脚本

## Assumptions
- 数据库已存在，且包含现有数据
- 所有现有数据库结构需要作为基线处理
- 开发团队了解 Flyway 基本概念

## Acceptance Criteria

### AC-1: Flyway 依赖已添加
- **Given**: pom.xml 文件存在
- **When**: 检查 pom.xml 内容
- **Then**: 包含 flyway-core 依赖（版本 10.0.0+）
- **Verification**: `programmatic`

### AC-2: Flyway 配置已完成
- **Given**: application.yml 文件存在
- **When**: 检查配置内容
- **Then**: 包含 spring.flyway 配置，enabled=true，validate-on-migrate=true
- **Verification**: `programmatic`

### AC-3: 迁移脚本目录结构正确
- **Given**: src/main/resources/db/migration 目录存在
- **When**: 检查目录内容
- **Then**: 包含以 `V` 开头、遵循 Flyway 命名规范的 SQL 文件
- **Verification**: `programmatic`

### AC-4: 应用启动时自动迁移
- **Given**: 应用启动
- **When**: 观察启动日志
- **Then**: 日志中显示 Flyway 迁移信息，包括执行的迁移脚本列表
- **Verification**: `human-judgment`

### AC-5: flyway_schema_history 表已创建
- **Given**: 应用启动成功
- **When**: 查询数据库
- **Then**: flyway_schema_history 表存在，且包含迁移历史记录
- **Verification**: `programmatic`

## Open Questions
- [ ] 是否需要为现有数据库创建基线迁移脚本？
- [ ] 是否需要保留原有的 migrations/ 目录作为备份？