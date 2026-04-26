# CRM 系统部署与测试规范

## Why
确保平台端 CRM 系统能够正确部署到生产环境，所有功能正常运行，性能达到预期标准，为正式上线做好准备。

## What Changes
- 数据库初始化：按顺序执行所有 SQL 迁移文件
- 服务启动测试：验证前后端服务正常启动和运行
- 测试数据填充：创建覆盖各种场景的测试数据
- 性能调优：识别并优化性能瓶颈

## Impact
- **Affected specs**: 数据库配置、服务部署、测试流程
- **Affected code**: 数据库表结构、API 接口、前端页面
- **系统环境**: 开发环境、测试环境

## ADDED Requirements

### Requirement: 数据库初始化
The system SHALL 按正确顺序执行所有 SQL 迁移文件，确保表结构、索引、约束正确创建

#### Scenario: 数据库初始化成功
- **WHEN** 执行数据库初始化脚本
- **THEN** 所有 17 张 CRM 表成功创建，索引和约束正确配置，无 SQL 错误

### Requirement: 服务启动测试
The system SHALL 成功启动后端和前端服务，所有功能页面可正常访问

#### Scenario: 服务正常启动
- **WHEN** 启动后端 Spring Boot 应用
- **THEN** 服务在 8080 端口启动，无错误日志，所有 API 端点可访问

- **WHEN** 启动前端 Vue 应用
- **THEN** 应用在 5173 端口启动，页面加载正常，路由切换流畅

### Requirement: 测试数据填充
The system SHALL 提供覆盖正常、异常、边界情况的测试数据

#### Scenario: 测试数据完整
- **WHEN** 执行测试数据插入脚本
- **THEN** 各表都有测试数据，包含正常数据、边界数据、异常数据

### Requirement: 性能调优
The system SHALL 在预期并发下保持稳定，关键性能指标达标

#### Scenario: 性能指标达标
- **WHEN** 进行性能测试
- **THEN** 页面加载 < 2 秒，API 响应 < 500ms，支持 50+ 并发

## MODIFIED Requirements

### Requirement: 数据库配置
数据库连接配置需要支持多个迁移文件的顺序执行，确保外键依赖正确。

## REMOVED Requirements
无
