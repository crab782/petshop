# 第 3 批：ERP 和企业服务模块修复

## Why
ERP（企业资源计划）模块是后端项目的核心业务模块，包含库存、采购、销售、财务、仓库、店铺、产品等 7 个子模块，约 25+ 个 Service 接口，需要修复相关的 ServiceImpl 实现类和实体类引用问题，确保企业服务能够正常工作。

## What Changes
- 修复 `service/erp/` 下的 25+ 个 Service 实现
- 修复相关的 ServiceImpl 实现类
- 修复相关的实体类引用问题
- 修复相关的 DTO 类型不匹配问题

## Impact
- 受影响的能力：库存管理、采购管理、销售管理、财务管理、仓库管理、店铺管理、产品管理
- 受影响代码：`service/erp/`, `entity/erp/`, `dto/erp/`

## ADDED Requirements

### Requirement: ERP 服务实现
系统 SHALL 为所有 ERP 相关 Service 接口提供正确的 ServiceImpl 实现类

#### Scenario: ERP 模块编译通过
- **WHEN** 执行 `mvn clean compile`
- **THEN** ERP 相关 ServiceImpl 应编译通过
- **AND** 不应出现类型不匹配错误

### Requirement: ERP 实体类对齐
系统 SHALL 确保 ServiceImpl 引用的实体类字段与实际定义一致

#### Scenario: 实体类引用正确
- **WHEN** ServiceImpl 引用实体类方法
- **THEN** 引用的方法应存在于实体类中
- **AND** 不应出现找不到符号错误

## MODIFIED Requirements
无修改需求

## REMOVED Requirements
无移除需求
