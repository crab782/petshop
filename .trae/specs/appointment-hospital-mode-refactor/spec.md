# 预约业务逻辑重构 - 医院平台模式 Spec

## Why
当前预约系统业务逻辑简单，缺乏支付流程、排班管理、签到排队等关键功能。需要重构为医院平台模式的预约系统，支持商家排班、用户支付挂号费、签到排队、爽约处理等完整业务流程。

## What Changes
- **BREAKING** 重构预约状态机：pending → paid → checked_in → in_service → completed
- 新增商家排班管理功能
- 新增号源管理功能
- 新增预约支付流程
- 新增签到排队功能
- 新增爽约记录和封禁机制
- 新增就诊前通知提醒

## Impact
- Affected specs: 预约模块完整重构
- Affected code:
  - 后端：`entity/Appointment.java`, `entity/Service.java`, 新增 `entity/Schedule.java`, `entity/TimeSlot.java`, `entity/NoShowRecord.java`, `entity/Queue.java`
  - 后端：`service/AppointmentService.java`, 新增 `service/ScheduleService.java`, `service/QueueService.java`
  - 后端：`controller/api/UserApiController.java`, `controller/api/MerchantApiController.java`
  - 前端：`views/merchant/schedule/`, `views/user/appointment-confirm/`, `views/user/check-in/`
  - 数据库：新增表 `schedule`, `time_slot`, `no_show_record`, `queue`

## ADDED Requirements

### Requirement: 商家排班管理
The system SHALL provide schedule management for merchants.

#### Scenario: 创建排班
- **WHEN** 商家创建排班
- **THEN** 系统保存排班信息（日期、时间段、号源数量、服务项目）

#### Scenario: 设置号源
- **WHEN** 商家设置某个时间段的号源数量
- **THEN** 系统生成对应数量的可预约号源

#### Scenario: 查看排班
- **WHEN** 商家查看排班列表
- **THEN** 显示所有排班及其号源使用情况

### Requirement: 预约时间选择
The system SHALL allow users to select appointment time slots.

#### Scenario: 查看可预约时间
- **WHEN** 用户选择服务查看可预约时间
- **THEN** 显示商家排班中有剩余号源的时间段

#### Scenario: 选择时间段
- **WHEN** 用户选择某个时间段
- **THEN** 系统锁定该号源，等待用户支付

#### Scenario: 号源锁定超时
- **WHEN** 用户选择时间段后10分钟内未支付
- **THEN** 系统自动释放号源

### Requirement: 预约支付流程
The system SHALL provide payment flow for appointments.

#### Scenario: 创建预约订单
- **WHEN** 用户确认预约信息并提交
- **THEN** 创建状态为 `pending_payment` 的预约订单

#### Scenario: 支付成功
- **WHEN** 用户支付成功
- **THEN** 预约状态变为 `paid`，号源确认占用

#### Scenario: 支付超时
- **WHEN** 订单创建30分钟内未支付
- **THEN** 预约自动取消，号源释放

### Requirement: 预约状态管理
The system SHALL manage appointment status with hospital-style workflow.

#### Scenario: 状态流转
- **WHEN** 预约状态变更
- **THEN** 状态按以下顺序流转：
  - `pending_payment`（待支付）
  - `paid`（已支付/待就诊）
  - `checked_in`（已签到/排队中）
  - `in_service`（就诊中）
  - `completed`（已完成）
  - `cancelled`（已取消）
  - `no_show`（爽约）

#### Scenario: 时间戳记录
- **WHEN** 预约状态变更
- **THEN** 记录对应时间戳（paid_at, checked_in_at, in_service_at, completed_at, cancelled_at）

### Requirement: 就诊前通知
The system SHALL send notification before appointment.

#### Scenario: 就诊前提醒
- **WHEN** 预约时间前一天
- **THEN** 系统发送短信/站内信提醒用户就诊

#### Scenario: 就诊当天提醒
- **WHEN** 预约时间前2小时
- **THEN** 系统发送提醒通知

### Requirement: 签到排队功能
The system SHALL provide check-in and queue management.

#### Scenario: 提前签到
- **WHEN** 用户在预约时间段之前签到（如9:00的号在8:00-8:59签到）
- **THEN** 系统将其排在当前时间段队列末尾，不影响当前时间段正常就诊

#### Scenario: 正常签到
- **WHEN** 用户在预约时间段内签到（如9:00的号在9:00-9:59签到）
- **THEN** 系统按预约时间顺序排队

#### Scenario: 超时签到
- **WHEN** 用户在预约时间段之后签到（如9:00的号在10:00之后签到）
- **THEN** 系统将其排在当前队列最后一位，视为下一时间段的号

#### Scenario: 空队列立即叫号
- **WHEN** 队列为空且有用户签到
- **THEN** 系统自动叫号，用户立即就诊

#### Scenario: 排队规则
- **WHEN** 多个用户签到
- **THEN** 按以下规则排序：
  1. 当前时间段的正常签到用户按预约时间排序
  2. 提前签到的用户排在当前时间段末尾
  3. 超时签到的用户排在队列最后

### Requirement: 叫号服务
The system SHALL provide calling service management.

#### Scenario: 商家叫号
- **WHEN** 商家点击叫号
- **THEN** 系统通知当前排队第一位用户，状态变为 `in_service`

#### Scenario: 服务完成
- **WHEN** 商家完成服务
- **THEN** 预约状态变为 `completed`，自动叫下一位

### Requirement: 取消预约规则
The system SHALL enforce cancellation rules.

#### Scenario: 提前24小时取消
- **WHEN** 用户在预约时间24小时前取消
- **THEN** 全额退款，不记录爽约

#### Scenario: 24小时内取消
- **WHEN** 用户在预约时间24小时内取消
- **THEN** 不退挂号费，记录爽约一次

#### Scenario: 未签到爽约
- **WHEN** 用户在预约当天营业结束仍未签到
- **THEN** 状态变为 `no_show`，记录爽约一次

### Requirement: 爽约封禁机制
The system SHALL enforce no-show penalty.

#### Scenario: 爽约记录
- **WHEN** 用户爽约
- **THEN** 系统记录爽约次数和时间

#### Scenario: 封禁规则
- **WHEN** 用户在一定时间内爽约达到次数限制
- **THEN** 封禁用户预约权限（如：30天内爽约3次封禁7天）

#### Scenario: 封禁解除
- **WHEN** 封禁期满
- **THEN** 自动解除封禁

### Requirement: 商家端排班页面
The system SHALL provide schedule management page for merchants.

#### Scenario: 排班日历
- **WHEN** 商家访问排班页面
- **THEN** 显示日历视图，可查看和管理每日排班

#### Scenario: 批量设置排班
- **WHEN** 商家批量设置排班
- **THEN** 可复制排班到多个日期

### Requirement: 用户端预约页面
The system SHALL provide appointment booking page for users.

#### Scenario: 选择服务
- **WHEN** 用户选择服务
- **THEN** 显示该服务的可预约时间

#### Scenario: 选择时间
- **WHEN** 用户选择时间
- **THEN** 显示该时间段的剩余号源

#### Scenario: 确认预约
- **WHEN** 用户确认预约信息
- **THEN** 跳转支付页面

### Requirement: 用户端签到页面
The system SHALL provide check-in page for users.

#### Scenario: 签到入口
- **WHEN** 用户在预约当天访问签到页面
- **THEN** 显示签到按钮和当前排队情况

#### Scenario: 签到成功
- **WHEN** 用户点击签到
- **THEN** 显示当前排队位置和预计等待时间

## MODIFIED Requirements

### Requirement: 预约实体类
Appointment 实体类需增加以下字段：
- `status` 状态改为枚举：pending_payment, paid, checked_in, in_service, completed, cancelled, no_show
- `paidAt` 支付时间
- `checkedInAt` 签到时间
- `inServiceAt` 开始服务时间
- `completedAt` 完成时间
- `cancelledAt` 取消时间
- `cancelReason` 取消原因
- `scheduleId` 关联排班ID
- `timeSlotId` 关联时间段ID
- `queueNumber` 排队号码
- `refundAmount` 退款金额

## REMOVED Requirements
### Requirement: None
无删除需求，原有功能保留并增强
