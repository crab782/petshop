# 商家端多账号权限管理系统 Spec

## Why
当前商家端一个店铺只有一个账号，无法区分店主和员工权限，不利于后续提供 ERP 系统等高级服务。需要支持一个店铺多个账号，并区分不同角色的权限。

## What Changes
- 创建商家员工账号表（merchant_user），支持一个店铺多个账号
- 添加角色系统（merchant_role），区分店主和员工角色
- 实现权限管理系统（merchant_permission），控制不同角色的操作权限
- 修改登录认证逻辑，支持商家员工账号登录
- 前端添加角色权限验证
- **BREAKING**: 现有商家账号迁移为店主账号

## Impact
- Affected specs: 商家端认证、权限管理、店铺管理
- Affected code: 
  - 后端：Merchant 实体、MerchantService、AuthController、SecurityConfig
  - 前端：商家登录、店铺设置、权限验证组件

## ADDED Requirements

### Requirement: 商家员工账号管理
The system SHALL provide multi-account support for merchant shops.

#### Scenario: 创建员工账号
- **WHEN** 店主创建员工账号
- **THEN** 员工账号关联到店铺，并分配角色和权限

#### Scenario: 员工登录
- **WHEN** 员工使用账号登录
- **THEN** 根据角色权限访问对应的功能

### Requirement: 角色权限系统
The system SHALL provide role-based access control for merchant accounts.

#### Scenario: 店主权限
- **WHEN** 用户是店主角色
- **THEN** 可以访问所有店铺管理功能（服务管理、商品管理、订单管理、员工管理、店铺设置等）

#### Scenario: 员工权限
- **WHEN** 用户是员工角色
- **THEN** 只能访问被授权的功能（如仅订单管理、仅服务管理等）

### Requirement: 权限验证
The system SHALL verify user permissions before allowing operations.

#### Scenario: 无权限操作
- **WHEN** 员工尝试访问未授权的功能
- **THEN** 系统拒绝访问并显示权限不足提示

## MODIFIED Requirements

### Requirement: 商家登录认证
原有商家登录逻辑修改为支持商家员工账号登录。

**Migration**: 
- 现有商家账号自动迁移为 merchant_user 表的店主账号
- 登录接口同时支持 merchant 表和 merchant_user 表验证

## REMOVED Requirements

### Requirement: 单一商家账号
**Reason**: 不再限制一个店铺只有一个账号
**Migration**: 现有商家账号数据迁移到 merchant_user 表
