# 后端 Redis 移除和 API 优化 Spec

## Why
项目需要移除 Redis 依赖以简化架构，同时优化 API 接口实现以提高性能和可维护性。

## What Changes
- 移除所有 Redis 相关配置、依赖和代码
- 实现替代的缓存机制（基于内存或数据库）
- 优化 API 接口代码结构
- 改进错误处理和异常管理
- 优化数据库查询性能
- **BREAKING**: 移除 Redis 相关功能，需要提供替代实现

## Impact
- 受影响模块：所有使用 Redis 的模块（43 个文件）
- 受影响配置：application.yml、pom.xml
- 受影响功能：缓存、限流、分布式锁、会话管理

## ADDED Requirements

### Requirement: Redis 组件移除
系统 SHALL 完全移除所有 Redis 相关组件

#### Scenario: 移除 Redis 依赖
- **WHEN** 检查 pom.xml 文件
- **THEN** 不包含任何 Redis 相关依赖

#### Scenario: 移除 Redis 配置
- **WHEN** 检查配置文件
- **THEN** 不包含任何 Redis 配置项

#### Scenario: 移除 Redis 代码
- **WHEN** 检查源代码
- **THEN** 不包含任何 Redis 相关的类和方法

### Requirement: 替代缓存实现
系统 SHALL 提供基于内存或数据库的缓存替代方案

#### Scenario: 内存缓存
- **WHEN** 需要缓存数据
- **THEN** 使用 Caffeine 或 ConcurrentHashMap 实现缓存

#### Scenario: 分布式锁替代
- **WHEN** 需要分布式锁
- **THEN** 使用数据库乐观锁或 ZooKeeper 实现

### Requirement: API 接口优化
系统 SHALL 优化所有 API 接口实现

#### Scenario: 代码结构优化
- **WHEN** 检查 API 代码
- **THEN** 代码结构清晰，符合 RESTful 设计原则

#### Scenario: 错误处理优化
- **WHEN** API 发生错误
- **THEN** 返回统一的错误响应格式

#### Scenario: 性能优化
- **WHEN** 调用 API
- **THEN** 响应时间在可接受范围内（<500ms）

## MODIFIED Requirements

### Requirement: 缓存机制
原有的 Redis 缓存机制修改为内存缓存

**原因**: 简化架构，减少外部依赖
**迁移**: 使用 Caffeine Cache 替代 Redis Cache

### Requirement: 限流机制
原有的 Redis 限流修改为内存限流

**原因**: 移除 Redis 依赖
**迁移**: 使用 Guava RateLimiter 或 Bucket4j 替代

## REMOVED Requirements

### Requirement: Redis 分布式锁
**Reason**: 移除 Redis 依赖，使用数据库乐观锁替代
**Migration**: 使用数据库版本号或唯一索引实现分布式锁
