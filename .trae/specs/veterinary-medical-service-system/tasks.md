# 兽医医疗服务系统 - Implementation Tasks

## Phase 1: 数据库设计

### [ ] Task 1: 创建服务配置相关表
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 `service_category` 表（服务类别）：id, name, icon, parent_id, sort_order, status, created_at, updated_at
  - 创建 `pet_type` 表（宠物类型）：id, name, icon, category, description, status, created_at, updated_at
  - 创建 `department` 表（科室）：id, name, pet_type_id, description, icon, status, created_at, updated_at
  - 创建 `service_department` 表（服务科室关联）：id, service_id, department_id
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引和外键正确

### [ ] Task 2: 创建病历相关表
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 `medical_record` 表（病历主表）：id, appointment_id, pet_id, doctor_id, visit_date, diagnosis, soap_notes, status, created_at, updated_at
  - 创建 `medical_record_attachment` 表（病历附件）：id, record_id, file_url, file_type, description, created_at
  - 创建 `medical_record_template` 表（病历模板）：id, name, pet_type_id, department_id, template_content, status, created_at
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引和外键正确

### [ ] Task 3: 创建处方和检查相关表
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 `prescription` 表（处方）：id, medical_record_id, doctor_id, prescription_date, total_amount, status, created_at, updated_at
  - 创建 `prescription_item` 表（处方明细）：id, prescription_id, medicine_id, quantity, dosage, usage_instructions, price
  - 创建 `examination` 表（检查）：id, medical_record_id, examination_type, examination_date, result, report_url, status, created_at
  - 创建 `referral` 表（转诊）：id, medical_record_id, from_department_id, to_department_id, reason, status, created_at
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引和外键正确

### [ ] Task 4: 创建收费和住院相关表
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 `treatment_order` 表（治疗开单）：id, medical_record_id, service_id, estimated_amount, actual_amount, status, created_at
  - 创建 `hospitalization` 表（住院）：id, pet_id, admission_date, discharge_date, bed_number, daily_fee, total_fee, status, created_at
  - 创建 `operating_room_schedule` 表（手术室排期）：id, medical_record_id, room_number, scheduled_date, start_time, end_time, status, created_at
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引和外键正确

### [ ] Task 5: 创建会员和增值功能相关表
- **Priority**: P1
- **Depends On**: None
- **Description**:
  - 创建 `membership_level` 表（会员等级）：id, name, discount_rate, benefits, price, duration_days, status
  - 创建 `user_membership` 表（用户会员）：id, user_id, level_id, start_date, end_date, status, created_at
  - 创建 `health_package` 表（健康套餐）：id, name, description, price, duration_days, services_included, status
  - 创建 `reminder` 表（提醒）：id, user_id, pet_id, reminder_type, reminder_date, status, created_at
  - 创建 `insurance` 表（保险）：id, user_id, pet_id, insurance_company, policy_number, start_date, end_date, coverage_amount, status
  - 创建数据库迁移脚本
- **Acceptance Criteria**: 表创建成功，索引和外键正确

## Phase 2: 后端实体和Mapper

### [ ] Task 6: 创建服务配置实体类
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建 `ServiceCategory.java` 实体类
  - 创建 `PetType.java` 实体类
  - 创建 `Department.java` 实体类
  - 创建 `ServiceDepartment.java` 实体类
- **Acceptance Criteria**: 实体类与数据库表对应正确

### [ ] Task 7: 创建病历相关实体类
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 `MedicalRecord.java` 实体类
  - 创建 `MedicalRecordAttachment.java` 实体类
  - 创建 `MedicalRecordTemplate.java` 实体类
- **Acceptance Criteria**: 实体类与数据库表对应正确

### [ ] Task 8: 创建处方和检查实体类
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 创建 `Prescription.java` 实体类
  - 创建 `PrescriptionItem.java` 实体类
  - 创建 `Examination.java` 实体类
  - 创建 `Referral.java` 实体类
- **Acceptance Criteria**: 实体类与数据库表对应正确

### [ ] Task 9: 创建收费和住院实体类
- **Priority**: P0
- **Depends On**: Task 4
- **Description**:
  - 创建 `TreatmentOrder.java` 实体类
  - 创建 `Hospitalization.java` 实体类
  - 创建 `OperatingRoomSchedule.java` 实体类
- **Acceptance Criteria**: 实体类与数据库表对应正确

### [ ] Task 10: 创建会员实体类
- **Priority**: P1
- **Depends On**: Task 5
- **Description**:
  - 创建 `MembershipLevel.java` 实体类
  - 创建 `UserMembership.java` 实体类
  - 创建 `HealthPackage.java` 实体类
  - 创建 `Reminder.java` 实体类
  - 创建 `Insurance.java` 实体类
- **Acceptance Criteria**: 实体类与数据库表对应正确

### [ ] Task 11: 创建所有Mapper接口
- **Priority**: P0
- **Depends On**: Task 6, Task 7, Task 8, Task 9, Task 10
- **Description**:
  - 创建所有实体对应的Mapper接口
  - 创建常用的查询方法（按宠物类型查科室、按科室查服务等）
- **Acceptance Criteria**: Mapper接口正确，SQL正确

## Phase 3: 后端服务层

### [ ] Task 12: 实现服务配置服务
- **Priority**: P0
- **Depends On**: Task 11
- **Description**:
  - 创建 `ServiceCategoryService.java`
  - 创建 `PetTypeService.java`
  - 创建 `DepartmentService.java`
  - 实现CRUD操作和查询方法
- **Acceptance Criteria**: 服务功能完整

### [ ] Task 13: 实现病历管理服务
- **Priority**: P0
- **Depends On**: Task 11
- **Description**:
  - 创建 `MedicalRecordService.java`
  - 实现病历创建、查询、更新
  - 实现SOAP病历功能
  - 实现模板病历功能
  - 实现附件管理
  - 实现病史时间轴
- **Acceptance Criteria**: 病历管理功能完整

### [ ] Task 14: 实现处方和检查服务
- **Priority**: P0
- **Depends On**: Task 11
- **Description**:
  - 创建 `PrescriptionService.java`
  - 创建 `ExaminationService.java`
  - 创建 `ReferralService.java`
  - 实现处方创建和管理
  - 实现检查管理和报告
  - 实现转诊管理
- **Acceptance Criteria**: 处方和检查功能完整

### [ ] Task 15: 实现收费和住院服务
- **Priority**: P0
- **Depends On**: Task 11
- **Description**:
  - 创建 `TreatmentOrderService.java`
  - 创建 `HospitalizationService.java`
  - 创建 `OperatingRoomScheduleService.java`
  - 实现治疗开单和费用计算
  - 实现住院管理
  - 实现手术室排期
- **Acceptance Criteria**: 收费和住院功能完整

### [ ] Task 16: 实现会员服务
- **Priority**: P1
- **Depends On**: Task 11
- **Description**:
  - 创建 `MembershipService.java`
  - 创建 `HealthPackageService.java`
  - 创建 `ReminderService.java`
  - 创建 `InsuranceService.java`
  - 实现会员管理
  - 实现健康套餐
  - 实现提醒功能
  - 实现保险对接
- **Acceptance Criteria**: 会员功能完整

## Phase 4: 后端API接口

### [ ] Task 17: 实现平台端配置API
- **Priority**: P0
- **Depends On**: Task 12
- **Description**:
  - POST/GET/PUT/DELETE `/api/admin/service-categories` - 服务类别管理
  - POST/GET/PUT/DELETE `/api/admin/pet-types` - 宠物类型管理
  - POST/GET/PUT/DELETE `/api/admin/departments` - 科室管理
  - GET `/api/admin/service-categories/tree` - 服务类别树
  - GET `/api/admin/departments/by-pet-type/{petTypeId}` - 按宠物类型查科室
- **Acceptance Criteria**: API接口正确

### [ ] Task 18: 实现商家端医疗API
- **Priority**: P0
- **Depends On**: Task 12, Task 13, Task 14, Task 15
- **Description**:
  - GET `/api/merchant/medical-records` - 查询病历列表
  - POST `/api/merchant/medical-records` - 创建病历
  - PUT `/api/merchant/medical-records/{id}` - 更新病历
  - POST `/api/merchant/prescriptions` - 创建处方
  - POST `/api/merchant/examinations` - 创建检查
  - GET `/api/merchant/hospitalizations` - 查询住院列表
  - POST `/api/merchant/operating-room-schedules` - 创建手术排期
- **Acceptance Criteria**: API接口正确

### [ ] Task 19: 实现用户端医疗API
- **Priority**: P0
- **Depends On**: Task 12, Task 13, Task 14, Task 16
- **Description**:
  - GET `/api/user/medical-records` - 查询宠物病历
  - GET `/api/user/pet-types` - 查询宠物类型
  - GET `/api/user/departments` - 查询科室
  - GET `/api/user/membership` - 查询会员信息
  - POST `/api/user/membership` - 购买会员
  - GET `/api/user/health-packages` - 查询健康套餐
  - POST `/api/user/reminders` - 设置提醒
- **Acceptance Criteria**: API接口正确

## Phase 5: 前端页面 - 平台端

### [ ] Task 20: 实现平台端服务配置页面
- **Priority**: P0
- **Depends On**: Task 17
- **Description**:
  - 创建 `views/admin/service-category/index.vue` - 服务类别管理
  - 创建 `views/admin/pet-type/index.vue` - 宠物类型管理
  - 创建 `views/admin/department/index.vue` - 科室管理
  - 实现树形结构展示服务类别
  - 实现宠物类型配置
  - 实现科室配置（关联宠物类型）
- **Acceptance Criteria**: 页面功能完整

## Phase 6: 前端页面 - 商家端

### [ ] Task 21: 实现商家端病历管理页面
- **Priority**: P0
- **Depends On**: Task 18
- **Description**:
  - 创建 `views/merchant/medical-record/index.vue` - 病历列表
  - 创建 `views/merchant/medical-record/edit.vue` - 病历编辑（SOAP格式）
  - 创建 `views/merchant/medical-record/detail.vue` - 病历详情（时间轴）
  - 实现病历模板选择
  - 实现附件上传
- **Acceptance Criteria**: 页面功能完整

### [ ] Task 22: 实现商家端处方和检查页面
- **Priority**: P0
- **Depends On**: Task 18
- **Description**:
  - 创建 `views/merchant/prescription/index.vue` - 处方管理
  - 创建 `views/merchant/examination/index.vue` - 检查管理
  - 创建 `views/merchant/referral/index.vue` - 转诊管理
  - 实现处方创建和药品选择
  - 实现检查结果录入
  - 实现检查报告打印
- **Acceptance Criteria**: 页面功能完整

### [ ] Task 23: 实现商家端收费和住院页面
- **Priority**: P0
- **Depends On**: Task 18
- **Description**:
  - 创建 `views/merchant/treatment-order/index.vue` - 治疗开单
  - 创建 `views/merchant/hospitalization/index.vue` - 住院管理
  - 创建 `views/merchant/operating-room/index.vue` - 手术室排期
  - 实现费用预估
  - 实现住院床位管理
  - 实现手术室排期日历
- **Acceptance Criteria**: 页面功能完整

## Phase 7: 前端页面 - 用户端

### [ ] Task 24: 实现用户端医疗预约页面
- **Priority**: P0
- **Depends On**: Task 19
- **Description**:
  - 修改 `views/user/appointment-confirm/index.vue` - 增加科室选择
  - 创建 `views/user/medical-record/index.vue` - 宠物病历查看
  - 实现按宠物类型选择科室
  - 实现医生选择
  - 实现病历查看
- **Acceptance Criteria**: 页面功能完整

### [ ] Task 25: 实现用户端会员和健康页面
- **Priority**: P1
- **Depends On**: Task 19
- **Description**:
  - 创建 `views/user/membership/index.vue` - 会员中心
  - 创建 `views/user/health-package/index.vue` - 健康套餐
  - 创建 `views/user/reminder/index.vue` - 提醒管理
  - 创建 `views/user/insurance/index.vue` - 保险管理
  - 创建 `views/user/health-guide/index.vue` - 健康指南
- **Acceptance Criteria**: 页面功能完整

## Phase 8: 测试和验证

### [ ] Task 26: 编写后端单元测试
- **Priority**: P0
- **Depends On**: Task 12, Task 13, Task 14, Task 15
- **Description**:
  - 编写服务配置相关测试
  - 编写病历管理相关测试
  - 编写处方和检查相关测试
  - 编写收费和住院相关测试
- **Acceptance Criteria**: 测试覆盖核心逻辑

### [ ] Task 27: 编写集成测试
- **Priority**: P0
- **Depends On**: Task 26
- **Description**:
  - 编写完整医疗流程测试
  - 编写配置化管理测试
  - 编写权限控制测试
- **Acceptance Criteria**: 测试覆盖完整流程

### [ ] Task 28: 运行所有测试验证
- **Priority**: P0
- **Depends On**: Task 26, Task 27
- **Description**:
  - 运行后端所有测试
  - 修复发现的问题
  - 确保测试通过率100%
- **Acceptance Criteria**: 所有测试通过

# Task Dependencies
- Task 6 depends on Task 1
- Task 7 depends on Task 2
- Task 8 depends on Task 3
- Task 9 depends on Task 4
- Task 10 depends on Task 5
- Task 11 depends on Task 6, Task 7, Task 8, Task 9, Task 10
- Task 12 depends on Task 11
- Task 13 depends on Task 11
- Task 14 depends on Task 11
- Task 15 depends on Task 11
- Task 16 depends on Task 11
- Task 17 depends on Task 12
- Task 18 depends on Task 12, Task 13, Task 14, Task 15
- Task 19 depends on Task 12, Task 13, Task 14, Task 16
- Task 20 depends on Task 17
- Task 21 depends on Task 18
- Task 22 depends on Task 18
- Task 23 depends on Task 18
- Task 24 depends on Task 19
- Task 25 depends on Task 19
- Task 26 depends on Task 12, Task 13, Task 14, Task 15
- Task 27 depends on Task 26
- Task 28 depends on Task 26, Task 27
