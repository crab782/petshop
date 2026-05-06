# 第 4 批：医疗和 HIS 模块修复

## Why
医疗和 HIS（医院信息系统）模块是宠物服务平台的特色功能模块，包含 HIS 系统、医疗记录、处方、检查报告等服务，约 10+ 个 Service 接口，需要修复相关的 ServiceImpl 实现类和医疗相关的实体类和 DTO，确保医疗服务能够正常工作。

## What Changes
- 修复 `service/his/` 下的 5 个 Service 实现
- 修复医疗记录、处方、检查等相关服务
- 修复医疗相关的实体类和 DTO
- 修复医疗相关的 Controller 引用问题

## Impact
- 受影响的能力：HIS 系统、医疗记录、处方管理、检查报告
- 受影响代码：`service/his/`, `entity/his/`, `dto/his/`

## ADDED Requirements

### Requirement: HIS 服务实现
系统 SHALL 为所有 HIS 相关 Service 接口提供正确的 ServiceImpl 实现类

#### Scenario: HIS 模块编译通过
- **WHEN** 执行 `mvn clean compile`
- **THEN** HIS 相关 ServiceImpl 应编译通过
- **AND** 不应出现类型不匹配错误

### Requirement: 医疗服务实现
系统 SHALL 为医疗记录、处方、检查等相关 Service 接口提供正确的 ServiceImpl 实现类

#### Scenario: 医疗模块启动正常
- **WHEN** 后端服务启动
- **THEN** 医疗相关 Bean 应正确注入
- **AND** 不应出现依赖注入错误

## MODIFIED Requirements
无修改需求

## REMOVED Requirements
无移除需求
