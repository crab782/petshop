# 第 1 批：核心服务启动修复

## Why
后端项目编译通过但无法启动，缺失约 15-20 个 ServiceImpl 实现类，需要修复这些核心阻塞问题使后端能够成功启动。

## What Changes
- 创建缺失的核心 ServiceImpl 实现类
- 修复剩余的 Bean 名称冲突
- 解决启动时的依赖注入问题
- 验证后端服务能够成功启动

## Impact
- 受影响的能力：后端服务启动、核心 API 接口
- 受影响代码：`service/api/`, `service/audit/`, `service/crm/`, `service/impl/`

## ADDED Requirements

### Requirement: 核心服务实现
系统 SHALL 为所有核心 Service 接口提供对应的 ServiceImpl 实现类

#### Scenario: 后端启动成功
- **WHEN** 执行 `mvn spring-boot:run` 命令
- **THEN** 后端服务应在 8080 端口成功启动
- **AND** `/api/health` 端点应返回 200 状态码
- **AND** 不应出现任何 NoSuchBeanDefinitionException 错误

### Requirement: Bean 名称唯一性
系统 SHALL 确保所有 Spring Bean 名称唯一

#### Scenario: Bean 冲突修复
- **WHEN** 存在同名的 Bean 定义
- **THEN** 应使用 `@Service("uniqueName")` 指定不同的 bean 名称
- **AND** 不应出现 ConflictingBeanDefinitionException 错误

## MODIFIED Requirements
无修改需求

## REMOVED Requirements
无移除需求
