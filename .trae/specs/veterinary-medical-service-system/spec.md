# 兽医医疗服务系统 - 配置化预约服务重构 Spec

## Why
当前预约服务的功能模块硬编码，无法灵活配置。需要重构为配置化的兽医医疗服务系统，支持平台端动态配置服务类别、宠物类型、科室、病历、处方、收费管理等完整的医疗服务功能。

## What Changes
- **BREAKING** 移除硬编码的服务类别，改为数据库配置
- 新增宠物类型配置管理（猫/狗/异宠等）
- 新增科室配置管理（按宠物类型分类）
- 新增病历管理模块（SOAP病历、电子病历）
- 新增处方管理模块
- 新增收费管理模块
- 新增会员与增值功能模块
- 新增平台端配置页面
- 新增商家端医疗功能页面
- 新增用户端医疗预约页面

## Impact
- Affected specs: 扩展现有 `appointment-hospital-mode-refactor` 和 `product-order-flow-optimization` 规范
- Affected code:
  - 后端：新增 `entity/MedicalRecord.java`, `entity/Prescription.java`, `entity/Treatment.java` 等实体
  - 后端：新增 `service/MedicalRecordService.java`, `service/PrescriptionService.java` 等服务
  - 后端：新增控制器 `MedicalRecordController.java`, `PrescriptionController.java` 等
  - 前端：新增平台端配置页面、商家端医疗页面、用户端医疗预约页面
  - 数据库：新增 `pet_type`, `department`, `medical_record`, `prescription`, `treatment` 等表

## ADDED Requirements

### Requirement: 服务类别配置管理
The system SHALL provide configurable service categories managed by platform.

#### Scenario: 平台端配置服务类别
- **WHEN** 平台管理员创建服务类别
- **THEN** 系统保存类别信息（名称、图标、排序、状态）并支持增删改查

#### Scenario: 服务类别层级结构
- **WHEN** 配置服务类别
- **THEN** 支持一级类别（如美容洗护、医疗服务）和二级子类

### Requirement: 宠物类型配置管理
The system SHALL provide configurable pet types managed by platform.

#### Scenario: 平台端配置宠物类型
- **WHEN** 平台管理员创建宠物类型
- **THEN** 系统保存宠物类型信息（名称、图标、分类标识）

#### Scenario: 宠物类型层级
- **WHEN** 配置宠物类型
- **THEN** 支持：
  - 猫科
  - 犬科
  - 异宠（爬行类、小型萌宠、鸟类、水族观赏类等）

### Requirement: 科室配置管理
The system SHALL provide configurable departments based on pet types.

#### Scenario: 平台端配置科室
- **WHEN** 平台管理员创建科室
- **THEN** 系统保存科室信息（名称、关联宠物类型、描述、状态）

#### Scenario: 科室分类
- **WHEN** 配置科室
- **THEN** 支持：
  - 专科：猫专科、犬专科、异宠专科
  - 临床：内科、外科、皮肤科、牙科、眼科、神经科、肿瘤科、心脏科
  - 辅助：影像科、检验科、实验室
  - 服务：急诊、康复理疗、行为科、预防保健、手术、全科诊疗

### Requirement: 病历管理模块
The system SHALL provide medical record management.

#### Scenario: 宠物档案调取
- **WHEN** 医生接诊宠物
- **THEN** 系统显示宠物历史档案和就诊记录

#### Scenario: SOAP病历
- **WHEN** 医生记录病历
- **THEN** 系统支持SOAP格式（Subjective主观、Objective客观、Assessment评估、Plan计划）

#### Scenario: 电子病历(EMR)
- **WHEN** 医生创建电子病历
- **THEN** 系统保存完整病历信息并支持附件上传

#### Scenario: 病史时间轴
- **WHEN** 查看宠物病史
- **THEN** 系统按时间轴展示所有就诊记录

#### Scenario: 模板病历
- **WHEN** 医生使用模板
- **THEN** 系统提供常用病历模板快速创建

### Requirement: 处方管理模块
The system SHALL provide prescription management.

#### Scenario: 处方创建
- **WHEN** 医生开具处方
- **THEN** 系统记录处方信息（药品、剂量、用法、疗程）

#### Scenario: 检查检验
- **WHEN** 医生开具检查
- **THEN** 系统记录检查项目并支持结果录入

#### Scenario: 检查报告打印
- **WHEN** 检查完成
- **THEN** 系统生成可打印的检查报告

#### Scenario: 转诊管理
- **WHEN** 需要转诊
- **THEN** 系统支持转诊到其他科室或医院

### Requirement: 收费管理模块
The system SHALL provide billing and charging management.

#### Scenario: 治疗项目开单
- **WHEN** 医生开具治疗项目
- **THEN** 系统生成收费单

#### Scenario: 费用预估
- **WHEN** 选择治疗项目
- **THEN** 系统显示预估费用

#### Scenario: 处方药房联动
- **WHEN** 开具处方
- **THEN** 系统自动计算药品费用并扣减库存

#### Scenario: 住院管理
- **WHEN** 宠物需要住院
- **THEN** 系统管理住院床位、费用、护理记录

#### Scenario: 手术室排期
- **WHEN** 需要手术
- **THEN** 系统管理手术室排期和预约

### Requirement: 会员与增值功能模块
The system SHALL provide membership and value-added features.

#### Scenario: 会员体系
- **WHEN** 用户注册会员
- **THEN** 系统提供不同等级的会员权益（折扣、优先预约、免费检查等）

#### Scenario: 健康档案套餐
- **WHEN** 用户购买健康套餐
- **THEN** 系统提供定期体检、疫苗接种等服务

#### Scenario: 定期提醒
- **WHEN** 设置提醒
- **THEN** 系统自动提醒疫苗接种、体检、驱虫等

#### Scenario: 保险对接
- **WHEN** 用户购买宠物保险
- **THEN** 系统支持保险理赔流程

#### Scenario: 宠物健康指南
- **WHEN** 用户查看健康指南
- **THEN** 系统提供宠物品种相关的健康建议

## MODIFIED Requirements

### Requirement: 预约服务配置化
预约服务类别不再硬编码，改为从数据库动态加载。
- 服务类别通过平台端配置
- 宠物类型通过平台端配置
- 科室通过平台端配置
- 商家可选择自己提供的服务类别和科室

## REMOVED Requirements

### Requirement: 硬编码服务类别
**Reason**: 硬编码无法灵活配置，不支持扩展
**Migration**: 将现有硬编码的服务类别迁移到数据库配置表中
