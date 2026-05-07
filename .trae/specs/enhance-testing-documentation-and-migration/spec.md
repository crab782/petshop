# 完善测试、文档和迁移脚本优化 Spec

## Why
项目已完成 Flyway 数据库版本管理和双数据库支持的核心功能，但缺乏全面的测试覆盖、详细的使用文档和规范的迁移脚本管理。需要完善测试以确保系统质量，编写详细文档以指导开发和运维，优化迁移脚本以提高可维护性和可靠性。

## What Changes
- **完善测试体系**：为 MySQL 和 PostgreSQL 数据库添加全面的单元测试和集成测试
- **完善文档体系**：编写系统配置文档、Flyway 使用指南和开发部署指南
- **优化迁移脚本**：统一版本号格式、编写回滚脚本、完善依赖管理

## Impact
- **Affected specs**: integrate-flyway-and-enhance-dual-database-support, add-postgresql-support
- **Affected code**: 
  - src/test/java/（新增测试类）
  - docs/（新增文档）
  - src/main/resources/db/migration/（优化迁移脚本）
  - src/main/resources/db/migration-rollback/（新增回滚脚本）

## ADDED Requirements

### Requirement: 数据库单元测试
The system SHALL provide comprehensive unit tests for both MySQL and PostgreSQL databases.

#### 功能点
- **测试基础设施**
  - 配置 TestContainers 依赖（已有）
  - 创建 MySQL TestContainer 配置
  - 创建 PostgreSQL TestContainer 配置
  - 创建数据库测试基类
  - 配置测试专用的 application-test.yml

- **MySQL 单元测试**
  - 数据库连接测试
  - 基础 CRUD 操作测试
  - 分页查询测试
  - 事务管理测试
  - 复杂查询测试
  - 边界条件测试
  - 异常处理测试

- **PostgreSQL 单元测试**
  - 数据库连接测试
  - 基础 CRUD 操作测试
  - 分页查询测试
  - 事务管理测试
  - 复杂查询测试
  - 边界条件测试
  - 异常处理测试

- **测试覆盖率要求**
  - 数据访问层覆盖率 > 80%
  - 业务逻辑层覆盖率 > 70%
  - 整体测试覆盖率 > 60%

#### Scenario: 运行 MySQL 单元测试
- **WHEN** 执行 `mvn test -Pmysql`
- **THEN** 使用 MySQL TestContainer 运行所有数据库相关测试，验证 CRUD、分页、事务等功能，测试通过率 100%

#### Scenario: 运行 PostgreSQL 单元测试
- **WHEN** 执行 `mvn test -Ppostgresql`
- **THEN** 使用 PostgreSQL TestContainer 运行所有数据库相关测试，验证 CRUD、分页、事务等功能，测试通过率 100%

### Requirement: 数据库集成测试
The system SHALL provide integration tests using TestContainers framework.

#### 功能点
- **TestContainers 配置**
  - MySQL Container 配置
  - PostgreSQL Container 配置
  - 容器启动和停止管理
  - 数据库初始化脚本

- **业务流程测试**
  - 用户注册登录流程测试
  - 商品管理流程测试
  - 订单创建流程测试
  - 支付流程测试
  - CRM 功能测试
  - BI 报表测试

- **数据库切换测试**
  - MySQL 到 PostgreSQL 切换测试
  - PostgreSQL 到 MySQL 切换测试
  - 数据一致性验证

#### Scenario: 执行业务流程集成测试
- **WHEN** 执行集成测试套件
- **THEN** 在 MySQL 和 PostgreSQL 两种数据库环境下分别运行所有业务流程测试，验证功能正确性

### Requirement: 系统配置文档
The system SHALL provide comprehensive configuration documentation.

#### 功能点
- **环境变量配置说明**
  - DATABASE_TYPE 环境变量说明
  - 数据库连接环境变量说明
  - Flyway 相关环境变量说明
  - 其他系统环境变量说明

- **配置文件参数说明**
  - application.yml 配置说明
  - application-mysql.yml 配置说明
  - application-postgresql.yml 配置说明
  - application-prod.yml 配置说明

- **各模块配置说明**
  - 数据源配置
  - Flyway 配置
  - MyBatis-Plus 配置
  - Hibernate 配置
  - 连接池配置

- **默认值说明**
  - 各配置项的默认值
  - 推荐配置值
  - 生产环境配置建议

#### Scenario: 开发人员查阅配置文档
- **WHEN** 开发人员需要了解系统配置
- **THEN** 查阅配置文档，找到所有配置项的说明、默认值和推荐值

### Requirement: Flyway 使用指南
The system SHALL provide complete Flyway usage guide.

#### 功能点
- **Flyway 简介**
  - Flyway 是什么
  - Flyway 的优势
  - Flyway 的核心概念

- **安装配置**
  - Maven 依赖配置
  - Spring Boot 集成配置
  - 命令行工具安装

- **迁移命令**
  - mvn flyway:migrate 命令说明
  - mvn flyway:validate 命令说明
  - mvn flyway:info 命令说明
  - mvn flyway:clean 命令说明
  - mvn flyway:baseline 命令说明

- **版本管理**
  - 迁移脚本命名规范
  - 版本号格式说明
  - 版本依赖管理
  - 版本冲突解决

- **问题排查**
  - 常见错误及解决方案
  - 迁移失败处理
  - 数据库连接问题
  - 权限问题

#### Scenario: 开发人员使用 Flyway
- **WHEN** 开发人员需要执行数据库迁移
- **THEN** 查阅 Flyway 使用指南，了解如何编写迁移脚本、执行迁移命令、处理迁移问题

### Requirement: 开发和部署指南
The system SHALL provide comprehensive development and deployment guide.

#### 功能点
- **本地开发环境搭建**
  - 环境要求（JDK、Maven、MySQL、PostgreSQL）
  - 项目克隆和导入
  - 数据库安装和配置
  - 项目构建和运行

- **数据库初始化步骤**
  - 创建数据库
  - 配置连接信息
  - 执行 Flyway 迁移
  - 验证数据库结构

- **测试数据准备**
  - 测试数据脚本
  - 数据导入方法
  - 数据清理方法

- **测试环境部署**
  - 测试环境配置
  - 部署步骤
  - 验证方法

- **生产环境部署**
  - 生产环境配置
  - 数据库备份策略
  - 迁移执行计划
  - 回滚方案
  - 监控和告警配置

- **编码规范**
  - Java 编码规范
  - SQL 编码规范
  - 迁移脚本编写规范

#### Scenario: 新开发人员入职
- **WHEN** 新开发人员加入项目
- **THEN** 按照开发和部署指南快速搭建开发环境，了解项目结构和编码规范

### Requirement: 迁移脚本版本号规范化
The system SHALL standardize all migration script version numbers.

#### 功能点
- **版本号格式规范**
  - 格式：VYYYY.MM.DD.HHMM__description.sql
  - 示例：V2026.05.06.001__create_user_table.sql
  - 版本号递增规则

- **现有脚本重命名**
  - 检查所有现有迁移脚本
  - 按照新规范重命名
  - 确保版本号连续
  - 更新 Flyway 历史记录

- **版本号冲突检测**
  - 检测重复版本号
  - 自动修复冲突
  - 生成冲突报告

#### Scenario: 重命名现有迁移脚本
- **WHEN** 执行迁移脚本规范化
- **THEN** 所有迁移脚本按照新规范重命名，版本号连续无冲突

### Requirement: 迁移脚本回滚支持
The system SHALL provide rollback scripts for each migration.

#### 功能点
- **回滚脚本编写规范**
  - 命名：U<version>__description.sql
  - 内容：撤销对应迁移的所有变更
  - 测试：验证回滚脚本正确性

- **回滚脚本生成**
  - 为每个迁移脚本生成回滚脚本
  - 检查回滚脚本完整性
  - 测试回滚脚本执行

- **回滚脚本管理**
  - 存放位置：src/main/resources/db/migration-rollback/
  - 版本对应关系
  - 执行顺序管理

#### Scenario: 执行数据库回滚
- **WHEN** 需要回滚某个迁移
- **THEN** 执行对应的回滚脚本，数据库恢复到迁移前状态

### Requirement: 迁移脚本依赖管理
The system SHALL provide migration script dependency management.

#### 功能点
- **依赖关系定义**
  - 在迁移脚本中添加依赖注释
  - 定义脚本执行顺序
  - 标识必需的前置脚本

- **依赖关系验证**
  - 检查依赖脚本是否存在
  - 验证执行顺序正确性
  - 检测循环依赖

- **依赖关系文档**
  - 生成依赖关系图
  - 文档化依赖关系
  - 提供依赖查询工具

#### Scenario: 验证迁移脚本依赖
- **WHEN** 执行迁移前验证
- **THEN** 检查所有迁移脚本的依赖关系，确保执行顺序正确，无循环依赖

### Requirement: 迁移脚本代码审查
The system SHALL perform code review for all migration scripts.

#### 功能点
- **性能优化**
  - 检查 SQL 语句性能
  - 优化索引创建
  - 优化大表变更
  - 避免锁表操作

- **兼容性检查**
  - MySQL 兼容性检查
  - PostgreSQL 兼容性检查
  - 数据类型兼容性
  - 函数兼容性

- **安全性检查**
  - SQL 注入检查
  - 权限检查
  - 数据泄露检查

- **最佳实践检查**
  - 幂等性检查
  - 事务管理检查
  - 错误处理检查

#### Scenario: 执行迁移脚本代码审查
- **WHEN** 提交新的迁移脚本
- **THEN** 自动执行代码审查，检查性能、兼容性、安全性和最佳实践，生成审查报告

## MODIFIED Requirements
无

## REMOVED Requirements
无

## 技术栈要求
- **测试框架**: JUnit 5, Mockito, TestContainers 1.19.x
- **数据库**: MySQL 8.x, PostgreSQL 18.x
- **文档工具**: Markdown, Mermaid（图表）
- **迁移工具**: Flyway 9.22.3

## 质量标准
- 测试覆盖率：数据访问层 > 80%，业务逻辑层 > 70%，整体 > 60%
- 测试通过率：100%
- 文档完整性：所有配置项都有说明，所有操作都有示例
- 迁移脚本质量：所有脚本通过代码审查，无性能问题，兼容 MySQL 和 PostgreSQL

## 交付物
- 完整的测试套件（MySQL 和 PostgreSQL）
- 测试报告和覆盖率报告
- 系统配置文档
- Flyway 使用指南
- 开发和部署指南
- 规范化的迁移脚本
- 回滚脚本集
- 迁移脚本依赖关系图
- 代码审查报告
