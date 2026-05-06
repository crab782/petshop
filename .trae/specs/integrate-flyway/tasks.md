# 后端 Java 项目集成 Flyway - 实施计划

## [x] Task 1: 添加 Flyway 依赖到 pom.xml
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 在 pom.xml 中添加 Flyway Core 依赖（版本 10.0.0）
  - 添加 Flyway MySQL 扩展（可选）
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-1.1: pom.xml 中存在 flyway-core 依赖
  - `programmatic` TR-1.2: Maven 编译成功

## [x] Task 2: 配置 Flyway 到 application.yml
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 在 application.yml 中添加 spring.flyway 配置
  - 配置迁移脚本位置、验证选项、基线设置
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-2.1: application.yml 包含 spring.flyway.enabled=true
  - `programmatic` TR-2.2: 配置包含 validate-on-migrate=true

## [x] Task 3: 配置 Flyway 到 application-prod.yml
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 在 application-prod.yml 中添加相应的 Flyway 配置
  - 确保生产环境配置安全（clean-disabled=true）
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-3.1: application-prod.yml 包含 Flyway 配置
  - `programmatic` TR-3.2: clean-disabled=true 配置存在

## [x] Task 4: 创建标准迁移脚本目录
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 创建 src/main/resources/db/migration 目录
  - 创建初始基线迁移脚本 V000__baseline.sql
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `programmatic` TR-4.1: db/migration 目录存在
  - `programmatic` TR-4.2: 包含 V000__baseline.sql 文件

## [x] Task 5: 整理 CRM 模块迁移脚本
- **Priority**: P1
- **Depends On**: Task 4
- **Description**: 
  - 将 migrations/001_create_crm_tables.sql 重命名为 V001__create_crm_tables.sql
  - 将 migrations/002_init_member_levels.sql 重命名为 V002__init_member_levels.sql
  - 将 migrations/003_init_customer_tags.sql 重命名为 V003__init_customer_tags.sql
  - 复制到 db/migration 目录
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `programmatic` TR-5.1: db/migration 目录包含 V001-V003 脚本

## [x] Task 6: 整理分析追踪系统迁移脚本
- **Priority**: P1
- **Depends On**: Task 4
- **Description**: 
  - 将 migrations/V2026.05.05__Create_Analytics_Tracking_Tables.sql 复制到 db/migration 目录
  - 确保命名符合 Flyway 规范
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `programmatic` TR-6.1: db/migration 目录包含分析追踪系统脚本

## [x] Task 7: 整理其他核心模块迁移脚本
- **Priority**: P1
- **Depends On**: Task 4
- **Description**: 
  - 整理 ERP、PMS、OA 等核心模块的迁移脚本
  - 统一命名规范
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgment` TR-7.1: 所有核心模块脚本已整理

## [ ] Task 8: 验证 Flyway 迁移功能
- **Priority**: P0
- **Depends On**: Tasks 1-7
- **Description**: 
  - 启动应用，观察 Flyway 迁移日志
  - 验证 flyway_schema_history 表的创建和记录
- **Acceptance Criteria Addressed**: AC-4, AC-5
- **Test Requirements**:
  - `human-judgment` TR-8.1: 启动日志显示 Flyway 迁移信息
  - `programmatic` TR-8.2: flyway_schema_history 表存在且有记录

## [ ] Task 9: 创建迁移脚本管理文档
- **Priority**: P2
- **Depends On**: Task 8
- **Description**: 
  - 更新或创建 migrations/README.md 文档
  - 说明 Flyway 使用方法和迁移流程
- **Acceptance Criteria Addressed**: None
- **Test Requirements**:
  - `human-judgment` TR-9.1: 文档内容完整，包含使用说明