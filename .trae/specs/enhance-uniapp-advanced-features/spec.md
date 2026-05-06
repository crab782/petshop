# UniApp 高级功能完善 Spec

## Why
基于已完成的 70% 迁移完成度，需要继续完善商家端和平台端的高级功能，包括 PMS 完整功能、HIS 医疗管理、ERP 进销存等，进一步提升 UniApp 项目的功能完整性和商业价值。

## What Changes
- 完善商家端 PMS 功能（技师排班、服务质量监控）
- 新增商家端 HIS 医疗管理功能（电子病历、处方管理）
- 新增商家端 ERP 进销存功能（库存管理、采购管理）
- 完善平台端高级功能（工作流管理、OpenAPI）
- 补充用户端特色功能（竞拍、繁殖服务）
- 性能优化和测试完善

## Impact
- Affected specs: complete-uniapp-adaptation
- Affected code: petshop-uniapp/src 下所有目录
- 迁移完成度目标：70% → 85%

## ADDED Requirements

### Requirement: 商家端 PMS 完整功能
The system SHALL provide complete PMS features:
- 技师排班管理（排班表、请假管理）
- 服务项目管理（服务分类、定价）
- 服务质量监控（满意度、投诉处理）
- 服务记录详情（完整病历、处方）

#### Scenario: 技师排班
- **WHEN** 查看技师排班
- **THEN** 显示周/月视图，支持排班调整和请假审批

### Requirement: 商家端 HIS 医疗管理
The system SHALL provide HIS features:
- 电子病历管理（病历列表、病历详情、病历编辑）
- 处方管理（处方列表、处方详情、处方编辑）
- 药品管理（药品列表、库存、处方发药）
- 检查项目管理（检查列表、检查报告）

#### Scenario: 电子病历
- **WHEN** 创建病历
- **THEN** 支持 SOAP 格式，包含主观/客观/评估/计划

### Requirement: 商家端 ERP 进销存
The system SHALL provide ERP features:
- 库存管理（入库、出库、盘点、调拨）
- 采购管理（采购订单、供应商管理）
- 销售管理（销售订单、销售分析）
- 仓库管理（多仓库、货位管理）

#### Scenario: 库存管理
- **WHEN** 管理库存
- **THEN** 支持入库/出库/盘点操作，库存预警

### Requirement: 平台端高级功能
The system SHALL provide advanced admin features:
- 工作流管理（流程设计、流程实例、任务管理）
- OpenAPI 管理（应用管理、API 密钥、权限管理）
- 完整 BI 系统（多维度分析、自定义报表）

#### Scenario: 工作流管理
- **WHEN** 设计工作流程
- **THEN** 支持可视化拖拽设计，配置节点和审批人

### Requirement: 用户端特色功能
The system SHALL provide special user features:
- 竞拍功能（竞拍列表、竞拍详情、出价）
- 繁殖服务（繁殖计划、配对管理）
- 地图服务（附近商家、路线规划）

#### Scenario: 竞拍功能
- **WHEN** 参与竞拍
- **THEN** 支持实时出价，显示当前最高价和倒计时

### Requirement: 性能优化与测试
The system SHALL provide optimization and testing:
- 图片懒加载优化
- 列表虚拟滚动
- 包体积优化（按需加载、分包）
- 单元测试覆盖
- E2E 测试
- 真机测试报告

#### Scenario: 性能优化
- **WHEN** 加载长列表
- **THEN** 使用虚拟滚动，首屏加载<1 秒

## MODIFIED Requirements
无

## REMOVED Requirements
无
