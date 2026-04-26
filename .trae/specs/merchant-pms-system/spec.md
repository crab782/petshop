# 商家 PMS（Practice Management System）系统 Spec

## Why
当前商家端缺乏完整的服务项目管理和预约流程管理系统。商家需要管理服务项目、预约流程、技师/兽医资源、服务过程和质量控制等核心业务。PMS 系统将帮助商家实现服务标准化、流程自动化和管理数字化，提升服务质量和运营效率。

## What Changes
- 新增服务项目管理模块（服务项目 CRUD、服务流程、服务标准、定价、套餐）
- 新增预约管理模块（预约接收、确认、修改、取消、排队、分配、提醒、异常处理）
- 新增服务过程管理模块（服务记录、反馈、质量监控、异常处理、评价、改进）
- 新增技师/兽医管理模块（技能、评级、统计、排班、请假、培训、考核、佣金）
- 新增项目数据分析模块（服务量、营收、满意度、绩效、热度、优化建议）
- 商家端左侧导航新增 PMS 系统入口

## Impact
- Affected specs: 商家端导航、预约管理、服务管理、技师管理
- Affected code: 
  - 后端：新增 PMS 相关实体、Mapper、Service、Controller（约 50+ 个文件）
  - 前端：新增 PMS 各模块页面（约 30+ 个页面）
  - 数据库：新增 PMS 相关数据表（约 20+ 张表）

## ADDED Requirements

### Requirement: 服务项目管理模块
The system SHALL provide complete service item management functionality.

#### Scenario: 服务项目管理
- **WHEN** 商家创建服务项目时
- **THEN** 系统支持设置项目名称、描述、分类、服务流程、服务标准、服务时长、定价
- **AND** 支持服务套餐定制（组合多个服务项目）
- **AND** 支持项目上下架管理

#### Scenario: 服务流程管理
- **WHEN** 商家配置服务流程时
- **THEN** 系统支持定义多步骤服务流程（如：接待→检查→服务→验收→送客）
- **AND** 每个步骤可设置标准操作时长
- **AND** 支持流程模板复用

#### Scenario: 服务标准管理
- **WHEN** 商家设置服务标准时
- **THEN** 系统支持定义服务质量标准（如：消毒标准、操作规范）
- **AND** 支持标准检查清单
- **AND** 支持标准版本管理

#### Scenario: 服务定价管理
- **WHEN** 商家设置服务价格时
- **THEN** 系统支持多种定价策略（固定价、阶梯价、会员价）
- **AND** 支持价格有效期管理
- **AND** 支持价格审批流程

#### Scenario: 服务套餐定制
- **WHEN** 商家创建服务套餐时
- **THEN** 系统支持组合多个服务项目
- **AND** 支持套餐优惠价格设置
- **AND** 支持套餐销量统计

### Requirement: 预约管理模块
The system SHALL provide comprehensive appointment management functionality.

#### Scenario: 预约接收
- **WHEN** 用户提交预约申请时
- **THEN** 系统自动接收并生成预约单
- **AND** 实时显示可预约时间段
- **AND** 支持预约冲突检测

#### Scenario: 预约确认
- **WHEN** 商家处理预约时
- **THEN** 系统支持手动确认或自动确认
- **AND** 确认后发送通知给用户
- **AND** 支持预约金收取

#### Scenario: 预约修改
- **WHEN** 需要修改预约时
- **THEN** 系统支持用户和商家双方修改
- **AND** 修改需经对方确认
- **AND** 记录修改历史

#### Scenario: 预约取消
- **WHEN** 取消预约时
- **THEN** 系统支持用户取消和商家取消
- **AND** 根据取消时间执行不同退款政策
- **AND** 释放预约资源

#### Scenario: 预约排队
- **WHEN** 预约时间段已满时
- **THEN** 系统支持用户加入排队候补
- **AND** 有位置时自动通知
- **AND** 支持优先级设置

#### Scenario: 预约分配
- **WHEN** 确认预约后
- **THEN** 系统支持自动或手动分配技师/兽医
- **AND** 考虑技师技能和排班
- **AND** 支持客户指定技师

#### Scenario: 预约提醒
- **WHEN** 预约即将开始时
- **THEN** 系统自动发送提醒（提前 1 小时、提前 1 天）
- **AND** 支持多渠道提醒（短信、微信、站内信）
- **AND** 支持提醒模板定制

#### Scenario: 预约异常处理
- **WHEN** 预约出现异常时（技师请假、设备故障等）
- **THEN** 系统自动检测并通知
- **AND** 支持改约或退款
- **AND** 记录异常原因

### Requirement: 服务过程管理模块
The system SHALL provide service process management and quality control functionality.

#### Scenario: 服务记录
- **WHEN** 提供服务时
- **THEN** 系统记录服务开始/结束时间
- **AND** 记录服务内容和使用的产品/药品
- **AND** 支持拍照/视频记录
- **AND** 生成服务报告

#### Scenario: 服务反馈
- **WHEN** 服务完成后
- **THEN** 系统收集客户反馈
- **AND** 支持满意度评分
- **AND** 支持文字评价
- **AND** 支持图片评价

#### Scenario: 服务质量监控
- **WHEN** 服务进行中
- **THEN** 系统监控服务关键节点
- **AND** 检查服务标准执行情况
- **AND** 异常时自动预警

#### Scenario: 服务异常处理
- **WHEN** 服务出现异常时（客户投诉、服务事故）
- **THEN** 系统创建异常处理单
- **AND** 支持多级处理流程
- **AND** 记录处理结果和改进措施

#### Scenario: 服务评价管理
- **WHEN** 客户完成评价后
- **THEN** 系统展示评价内容
- **AND** 支持商家回复
- **AND** 支持评价标签（专业、细心、效果好）
- **AND** 评价计入技师绩效

#### Scenario: 服务改进方案
- **WHEN** 分析服务数据时
- **THEN** 系统生成服务质量报告
- **AND** 识别改进点
- **AND** 提供改进建议
- **AND** 跟踪改进效果

### Requirement: 技师/兽医管理模块
The system SHALL provide comprehensive staff management functionality.

#### Scenario: 技能等级管理
- **WHEN** 管理技师技能时
- **THEN** 系统记录技师的技能证书和等级
- **AND** 支持技能标签（如：洗护、美容、诊疗）
- **AND** 支持技能认证和升级

#### Scenario: 服务评分
- **WHEN** 服务完成后
- **THEN** 系统自动计算技师服务评分
- **AND** 基于客户评价、服务质量、投诉率
- **AND** 支持评分趋势分析

#### Scenario: 服务量统计
- **WHEN** 统计技师工作量时
- **THEN** 系统统计日/周/月服务单数
- **AND** 统计服务时长
- **AND** 统计服务营收贡献
- **AND** 支持排行榜

#### Scenario: 排班管理
- **WHEN** 安排技师排班时
- **THEN** 系统支持可视化排班界面
- **AND** 支持早中晚班设置
- **AND** 支持休息日设置
- **AND** 支持临时调班

#### Scenario: 请假管理
- **WHEN** 技师请假时
- **THEN** 系统支持在线请假申请
- **AND** 支持审批流程
- **AND** 自动调整排班
- **AND** 记录请假类型和时长

#### Scenario: 培训记录
- **WHEN** 组织培训时
- **THEN** 系统记录培训内容和参与人员
- **AND** 支持培训考核
- **AND** 培训记录计入档案

#### Scenario: 考核记录
- **WHEN** 进行绩效考核时
- **THEN** 系统支持多维度考核（服务量、评分、出勤）
- **AND** 支持自定义考核指标
- **AND** 生成考核报告
- **AND** 考核结果与薪酬挂钩

#### Scenario: 佣金结算
- **WHEN** 结算技师佣金时
- **THEN** 系统根据服务量和提成比例计算
- **AND** 支持阶梯提成
- **AND** 支持佣金明细查询
- **AND** 支持佣金发放记录

### Requirement: 项目数据分析模块
The system SHALL provide comprehensive data analysis and reporting functionality.

#### Scenario: 服务量分析
- **WHEN** 查看服务量数据时
- **THEN** 系统显示日/周/月/年服务量趋势
- **AND** 支持按服务项目、技师、时间段分析
- **AND** 支持同比环比对比
- **AND** 可视化图表展示

#### Scenario: 服务营收分析
- **WHEN** 查看营收数据时
- **THEN** 系统显示服务收入统计
- **AND** 按项目、技师、渠道分析收入构成
- **AND** 支持利润率分析
- **AND** 支持收入预测

#### Scenario: 服务满意度分析
- **WHEN** 查看满意度数据时
- **THEN** 系统显示整体满意度评分
- **AND** 按项目、技师分析满意度
- **AND** 分析满意度趋势
- **AND** 识别不满意原因

#### Scenario: 技师/兽医绩效分析
- **WHEN** 查看技师绩效时
- **THEN** 系统显示绩效综合评分
- **AND** 展示各维度得分（服务量、评分、出勤）
- **AND** 支持绩效排名
- **AND** 支持绩效趋势分析

#### Scenario: 服务项目热度分析
- **WHEN** 分析项目热度时
- **THEN** 系统显示各项目销量排名
- **AND** 分析项目收入贡献
- **AND** 识别热门和冷门项目
- **AND** 支持项目生命周期分析

#### Scenario: 服务优化建议
- **WHEN** 系统分析运营数据时
- **THEN** 自动生成优化建议（如：增加热门项目人手）
- **AND** 基于数据洞察提供决策支持
- **AND** 支持建议效果跟踪

## MODIFIED Requirements

### Requirement: 商家端导航菜单
**原状态**: 商家端左侧导航包含商品管理、订单管理、客户服务等功能

**修改后**: 
- 新增"PMS 系统"一级菜单
- PMS 系统下包含 5 个子菜单：
  - 服务项目管理
  - 预约管理
  - 服务过程管理
  - 技师/兽医管理
  - 项目数据分析

**入口位置**: 商家端左侧导航栏，位于"店铺管理"上方

## REMOVED Requirements
无删除项，所有现有功能保持不变。

## 技术实现要求

### 数据库设计要求
1. **服务项目管理**: `service_item`, `service_process`, `service_standard`, `service_package`
2. **预约管理**: `appointment`, `appointment_queue`, `appointment_reminder`, `appointment_exception`
3. **服务过程管理**: `service_record`, `service_feedback`, `service_quality`, `service_exception`, `service_improvement`
4. **技师管理**: `technician`, `technician_skill`, `technician_schedule`, `technician_leave`, `technician_training`, `technician_assessment`, `technician_commission`
5. **数据分析**: 基于上述表进行统计分析

### 后端实现要求
1. 使用 MyBatis-Plus 进行数据访问
2. 使用 Spring Security + JWT 进行权限控制
3. 使用 Spring Task 进行定时任务（预约提醒）
4. 使用 Redis 缓存热点数据（可预约时间段）
5. 使用 WebSocket 实现实时通知

### 前端实现要求
1. 使用 Vue 3 + TypeScript + Element Plus
2. 使用 ECharts 进行数据可视化
3. 使用 FullCalendar 或类似组件进行排班管理
4. 响应式设计，支持移动端

### 性能要求
1. API 响应时间 < 300ms
2. 支持 500+ 并发用户
3. 支持千万级预约数据
4. 实时通知延迟 < 5 秒
