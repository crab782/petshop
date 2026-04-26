# 宠物服务模块扩展 Spec

## Why
当前宠物店系统主要聚焦于洗护美容和基础医疗服务，需要扩展更多增值服务品类来满足市场需求。通过添加寄养、训练、出行、殡葬等多元化服务，可以提升平台竞争力和商家收入来源。

## What Changes
- **新增服务类别**: 在现有服务分类体系中增加 5 个新的大类
- **数据库扩展**: 添加服务特有属性字段（如寄养天数、训练类型、出行距离等）
- **API 接口扩展**: 为新增服务提供 CRUD 和管理接口
- **前端页面**: 添加新服务的管理和展示页面
- **预约流程**: 扩展预约系统支持新服务类型

## Impact
- **Affected specs**: 服务管理、预约系统、商家管理、用户预约流程
- **Affected code**: 
  - 后端：Entity、Mapper、Service、Controller
  - 前端：服务管理页面、预约页面、服务列表
  - 数据库：service_category 表数据、可能的扩展表

## ADDED Requirements

### Requirement: 寄养服务模块
The system SHALL provide boarding services including:
- 普通笼位寄养 (Basic Boarding)
- VIP 单间寄养 (Premium Boarding)  
- 上门喂养 (Home Feeding Service)

#### Scenario: 商家添加寄养服务
- **WHEN** 商家创建寄养服务时
- **THEN** 必须指定：寄养类型、床位数量、每日费用、特殊要求

### Requirement: 训练服务模块
The system SHALL provide training services including:
- 行为纠正 (Behavior Correction)
- 幼犬训导 (Puppy Training)
- 上门训练 (In-Home Training)

#### Scenario: 用户预约训练服务
- **WHEN** 用户预约训练服务时
- **THEN** 必须填写：宠物年龄、行为问题描述、训练目标

### Requirement: 出行服务模块
The system SHALL provide transportation services including:
- 专车接送 (Pet Transportation)
- 代遛狗 (Dog Walking)
- 代喂猫 (Cat Feeding)

#### Scenario: 用户预约出行服务
- **WHEN** 用户预约出行服务时
- **THEN** 必须指定：服务地址、时间要求、宠物信息

### Requirement: 殡葬服务模块
The system SHALL provide funeral services including:
- 安乐死服务 (Euthanasia)
- 火化服务 (Cremation)
- 纪念品制作 (Memorial Products)
- 告别仪式 (Farewell Ceremony)

#### Scenario: 用户预约殡葬服务
- **WHEN** 用户预约殡葬服务时
- **THEN** 必须提供：宠物信息、服务类型、时间要求

### Requirement: 其他服务模块
The system SHALL provide other miscellaneous services including:
- 宠物摄影 (Pet Photography)
- 宠物配种 (Pet Breeding)
- 宠物托管 (Pet Sitting)
- 其他定制服务 (Custom Services)

## MODIFIED Requirements

### Requirement: 服务分类管理
The system SHALL support hierarchical service categories with the following structure:
```
1. 美容洗护 (Beauty & Grooming)
   - 基础洗澡
   - 美容造型
   - SPA 护理
   - 上门洗护

2. 医疗服务 (Medical Services)
   - 各科诊疗 (按科室分)

3. 寄养服务 (Boarding Services) **[NEW]**
   - 普通笼位寄养
   - VIP 单间寄养
   - 上门喂养

4. 训练服务 (Training Services) **[NEW]**
   - 行为纠正
   - 幼犬训导
   - 上门训练

5. 出行服务 (Transportation Services) **[NEW]**
   - 专车接送
   - 代遛狗
   - 代喂猫

6. 殡葬服务 (Funeral Services) **[NEW]**
   - 安乐死服务
   - 火化服务
   - 纪念品制作
   - 告别仪式

7. 其他服务 (Other Services) **[NEW]**
   - 宠物摄影
   - 宠物配种
   - 宠物托管
   - 其他定制服务
```
