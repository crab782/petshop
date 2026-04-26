# 预约业务逻辑重构 - Implementation Tasks

## Phase 1: 数据库设计

### [x] Task 1: 创建排班表和时间段表
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 `schedule` 表（排班表）：id, merchant_id, service_id, date, status, created_at, updated_at
  - 创建 `time_slot` 表（时间段表）：id, schedule_id, start_time, end_time, total_slots, available_slots, status, created_at, updated_at
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引正确

### [x] Task 2: 创建爽约记录表和排队表
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 `no_show_record` 表：id, user_id, appointment_id, no_show_at, reason
  - 创建 `queue` 表：id, merchant_id, appointment_id, queue_number, status, check_in_at, called_at
  - 创建 `user_ban` 表：id, user_id, ban_start, ban_end, reason
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引正确

### [x] Task 3: 修改预约表结构
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 添加字段：paid_at, checked_in_at, in_service_at, completed_at, cancelled_at
  - 添加字段：cancel_reason, schedule_id, time_slot_id, queue_number, refund_amount
  - 修改 status 字段支持新状态：pending_payment, paid, checked_in, in_service, completed, cancelled, no_show
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 字段添加成功，数据迁移正确

## Phase 2: 后端实体和Mapper

### [x] Task 4: 创建后端实体类
- **Priority**: P0
- **Depends On**: Task 1, Task 2
- **Description**:
  - 创建 `Schedule.java` 实体类
  - 创建 `TimeSlot.java` 实体类
  - 创建 `NoShowRecord.java` 实体类
  - 创建 `Queue.java` 实体类
  - 创建 `UserBan.java` 实体类
  - 修改 `Appointment.java` 实体类
- **Acceptance Criteria**: 实体类与数据库表对应正确

### [x] Task 5: 创建Mapper接口
- **Priority**: P0
- **Depends On**: Task 4
- **Description**:
  - 创建 `ScheduleMapper.java`
  - 创建 `TimeSlotMapper.java`
  - 创建 `NoShowRecordMapper.java`
  - 创建 `QueueMapper.java`
  - 创建 `UserBanMapper.java`
  - 创建对应的 XML 映射文件
- **Acceptance Criteria**: Mapper 接口正确，SQL 正确

## Phase 3: 后端服务层

### [x] Task 6: 实现排班服务
- **Priority**: P0
- **Depends On**: Task 5
- **Description**:
  - 创建 `ScheduleService.java`
  - 实现创建排班功能
  - 实现设置时间段和号源功能
  - 实现查询排班功能
  - 实现批量设置排班功能
- **Acceptance Criteria**: 排班服务功能完整

### [x] Task 7: 实现预约服务重构
- **Priority**: P0
- **Depends On**: Task 5, Task 6
- **Description**:
  - 重构 `AppointmentService.java`
  - 实现选择时间段功能（锁定号源）
  - 实现创建预约订单功能
  - 实现支付成功处理功能
  - 实现支付超时自动取消功能
  - 实现取消预约功能（含退款逻辑）
- **Acceptance Criteria**: 预约流程完整，状态转换正确

### [x] Task 8: 实现签到排队服务
- **Priority**: P0
- **Depends On**: Task 5
- **Description**:
  - 创建 `QueueService.java`
  - 实现签到功能（提前签到、正常签到、超时签到）
  - 实现排队规则计算
  - 实现叫号功能
  - 实现队列查询功能
- **Acceptance Criteria**: 签到排队逻辑正确

### [x] Task 9: 实现爽约封禁服务
- **Priority**: P0
- **Depends On**: Task 5
- **Description**:
  - 创建 `NoShowService.java`
  - 实现爽约记录功能
  - 实现封禁检查功能
  - 实现封禁规则判断功能
  - 实现封禁解除功能
- **Acceptance Criteria**: 爽约封禁逻辑正确

### [x] Task 10: 实现通知服务
- **Priority**: P1
- **Depends On**: Task 5
- **Description**:
  - 创建 `AppointmentNotificationService.java`
  - 实现就诊前一天提醒
  - 实现就诊当天提醒
  - 实现叫号通知
- **Acceptance Criteria**: 通知发送正确

## Phase 4: 后端API接口

### [x] Task 11: 实现商家端排班API
- **Priority**: P0
- **Depends On**: Task 6
- **Description**:
  - POST `/api/merchant/schedules` - 创建排班
  - GET `/api/merchant/schedules` - 查询排班列表
  - PUT `/api/merchant/schedules/{id}` - 更新排班
  - DELETE `/api/merchant/schedules/{id}` - 删除排班
  - POST `/api/merchant/schedules/{id}/time-slots` - 设置时间段
  - POST `/api/merchant/schedules/batch` - 批量设置排班
- **Acceptance Criteria**: API 接口正确，参数验证完整

### [x] Task 12: 实现用户端预约API
- **Priority**: P0
- **Depends On**: Task 7
- **Description**:
  - GET `/api/user/services/{id}/available-slots` - 查询可预约时间
  - POST `/api/user/appointments` - 创建预约（锁定号源）
  - POST `/api/user/appointments/{id}/pay` - 支付预约
  - POST `/api/user/appointments/{id}/cancel` - 取消预约
  - GET `/api/user/appointments/{id}` - 查询预约详情
  - GET `/api/user/appointments` - 查询预约列表
- **Acceptance Criteria**: API 接口正确，状态转换正确

### [x] Task 13: 实现签到排队API
- **Priority**: P0
- **Depends On**: Task 8
- **Description**:
  - POST `/api/user/appointments/{id}/check-in` - 用户签到
  - GET `/api/user/appointments/{id}/queue-status` - 查询排队状态
  - GET `/api/merchant/queue` - 商家查询当前队列
  - POST `/api/merchant/queue/call-next` - 商家叫号
  - POST `/api/merchant/queue/{id}/complete` - 完成服务
- **Acceptance Criteria**: API 接口正确，排队逻辑正确

### [x] Task 14: 实现爽约封禁API
- **Priority**: P0
- **Depends On**: Task 9
- **Description**:
  - GET `/api/admin/no-show-records` - 查询爽约记录
  - GET `/api/admin/user-bans` - 查询封禁记录
  - POST `/api/admin/user-bans` - 手动封禁用户
  - DELETE `/api/admin/user-bans/{id}` - 解除封禁
- **Acceptance Criteria**: API 接口正确

## Phase 5: 前端页面

### [x] Task 15: 实现商家端排班管理页面
- **Priority**: P0
- **Depends On**: Task 11
- **Description**:
  - 创建 `views/merchant/schedule/index.vue` - 排班日历页面
  - 创建 `views/merchant/schedule/edit.vue` - 排班编辑页面
  - 实现日历视图显示排班
  - 实现时间段设置功能
  - 实现批量设置排班功能
- **Acceptance Criteria**: 页面功能完整，交互流畅

### [x] Task 16: 重构用户端预约确认页面
- **Priority**: P0
- **Depends On**: Task 12
- **Description**:
  - 修改 `views/user/appointment-confirm/index.vue`
  - 实现时间段选择功能
  - 实现号源显示功能
  - 实现支付流程
- **Acceptance Criteria**: 页面功能完整，流程正确

### [x] Task 17: 实现用户端签到页面
- **Priority**: P0
- **Depends On**: Task 13
- **Description**:
  - 创建 `views/user/check-in/index.vue` - 签到页面
  - 实现签到按钮
  - 实现排队状态显示
  - 实现预计等待时间显示
- **Acceptance Criteria**: 页面功能完整

### [x] Task 18: 实现商家端排队管理页面
- **Priority**: P0
- **Depends On**: Task 13
- **Description**:
  - 创建 `views/merchant/queue/index.vue` - 排队管理页面
  - 实现当前队列显示
  - 实现叫号按钮
  - 实现完成服务按钮
  - 实现跳过功能
- **Acceptance Criteria**: 页面功能完整

### [x] Task 19: 修改用户端预约列表页面
- **Priority**: P0
- **Depends On**: Task 12
- **Description**:
  - 修改 `views/user/user-appointments/index.vue`
  - 增加新状态显示
  - 增加签到入口
  - 增加取消预约功能
- **Acceptance Criteria**: 页面功能完整

### [x] Task 20: 修改商家端预约列表页面
- **Priority**: P0
- **Depends On**: Task 13
- **Description**:
  - 修改 `views/merchant/merchant-appointments/index.vue`
  - 增加新状态显示
  - 增加叫号功能入口
- **Acceptance Criteria**: 页面功能完整

## Phase 6: 测试和验证

### [x] Task 21: 编写后端单元测试
- **Priority**: P0
- **Depends On**: Task 6, Task 7, Task 8, Task 9
- **Description**:
  - 编写 `ScheduleServiceTest.java`
  - 编写 `AppointmentServiceTest.java`
  - 编写 `QueueServiceTest.java`
  - 编写 `NoShowServiceTest.java`
- **Acceptance Criteria**: 测试覆盖核心逻辑

### [x] Task 22: 编写集成测试
- **Priority**: P0
- **Depends On**: Task 21
- **Description**:
  - 编写预约完整流程测试
  - 编写签到排队流程测试
  - 编写爽约封禁流程测试
- **Acceptance Criteria**: 测试覆盖完整流程

### [x] Task 23: 运行所有测试验证
- **Priority**: P0
- **Depends On**: Task 21, Task 22
- **Description**:
  - 运行后端所有测试
  - 修复发现的问题
  - 确保测试通过率100%
- **Acceptance Criteria**: 所有测试通过

# Task Dependencies
- Task 4 depends on Task 1, Task 2
- Task 5 depends on Task 4
- Task 6 depends on Task 5
- Task 7 depends on Task 5, Task 6
- Task 8 depends on Task 5
- Task 9 depends on Task 5
- Task 10 depends on Task 5
- Task 11 depends on Task 6
- Task 12 depends on Task 7
- Task 13 depends on Task 8
- Task 14 depends on Task 9
- Task 15 depends on Task 11
- Task 16 depends on Task 12
- Task 17 depends on Task 13
- Task 18 depends on Task 13
- Task 19 depends on Task 12
- Task 20 depends on Task 13
- Task 21 depends on Task 6, Task 7, Task 8, Task 9
- Task 22 depends on Task 21
- Task 23 depends on Task 21, Task 22
