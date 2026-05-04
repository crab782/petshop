# 添加 PostgreSQL 支持规范

## Why
项目当前仅支持 MySQL 数据库，需要添加对 PostgreSQL 18.3 的支持，以提供更灵活的数据库选择。PostgreSQL 安装在 Windows 本地，使用 petshop 数据库名称，密码为 123456。

## What Changes
- 添加 PostgreSQL JDBC 驱动依赖
- 修改 application.yml 配置，支持 PostgreSQL 连接
- 修改数据库方言配置（Hibernate Dialect）
- 修改 MyBatis-Plus 配置以支持 PostgreSQL
- 修改 Activiti 配置以支持 PostgreSQL
- 确保数据库表字段与后端实体类一致

## Impact
- 受影响配置：application.yml 中的 datasource、jpa、mybatis-plus 配置
- 受影响代码：MybatisPlusConfig.java、ActivitiConfig.java
- 数据库：PostgreSQL 18.3 (localhost:5432/petshop)

## ADDED Requirements
### Requirement: PostgreSQL 数据库支持
系统 SHALL 支持使用 PostgreSQL 18.3 作为数据库
- 数据库名称：petshop
- 主机：localhost
- 端口：5432
- 用户名：postgres
- 密码：123456

#### 场景：成功连接 PostgreSQL
- **WHEN** 应用程序启动
- **THEN** 成功连接到 PostgreSQL 数据库 petshop

## MODIFIED Requirements
### Requirement: 数据库配置
数据库配置 SHALL 支持 PostgreSQL 连接字符串和驱动
- JDBC URL: jdbc:postgresql://localhost:5432/petshop
- Driver: org.postgresql.Driver
- Dialect: org.hibernate.dialect.PostgreSQLDialect

### Requirement: MyBatis-Plus 配置
MyBatis-Plus SHALL 根据数据源自动选择正确的数据库类型（MySQL 或 PostgreSQL）
- PostgreSQL 不使用反引号 (`)，使用双引号 (")
- 分页插件需要识别 PostgreSQL 数据库类型

### Requirement: Activiti 配置
Activiti 工作流引擎 SHALL 支持 PostgreSQL 数据库
- 数据库模式更新策略保持不变
- 使用 PostgreSQL 方言

## REMOVED Requirements
无
