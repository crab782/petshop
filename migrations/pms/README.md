# PMS 系统数据库迁移说明

## 概述

本目录包含宠物服务平台商家 PMS（服务管理系统）的数据库迁移脚本。

## 文件列表

### 迁移脚本

1. **01_service_items.sql** - 服务项目管理模块（5 张表）
   - pms_service_item: 服务项目主表
   - pms_service_process: 服务流程配置表
   - pms_service_standard: 服务标准表
   - pms_service_package: 服务套餐表
   - pms_service_package_item: 套餐项目关联表

2. **02_appointments.sql** - 预约管理模块（4 张表）
   - pms_appointment: 预约主表
   - pms_appointment_queue: 预约排队表
   - pms_appointment_reminder: 预约提醒记录表
   - pms_appointment_exception: 预约异常记录表

3. **03_service_process.sql** - 服务过程管理模块（6 张表）
   - pms_service_record: 服务记录主表
   - pms_service_record_item: 服务记录明细表
   - pms_service_feedback: 服务反馈表
   - pms_service_quality_check: 服务质量检查表
   - pms_service_exception: 服务异常表
   - pms_service_improvement: 服务改进方案表

4. **04_technicians.sql** - 技师/兽医管理模块（7 张表）
   - pms_technician: 技师/兽医信息表
   - pms_technician_skill: 技师技能等级表
   - pms_technician_schedule: 技师排班表
   - pms_technician_leave: 技师请假表
   - pms_technician_training: 技师培训记录表
   - pms_technician_assessment: 技师考核记录表
   - pms_technician_commission: 技师佣金结算表

5. **05_reviews.sql** - 评价管理模块（2 张表）
   - pms_service_review: 服务评价表
   - pms_review_tag: 评价标签表

6. **99_init_data.sql** - 初始化数据脚本
   - 服务流程模板
   - 服务标准模板
   - 评价标签数据
   - 基础数据字典说明

## 执行顺序

请按照以下顺序执行迁移脚本：

```sql
-- 1. 创建服务项目管理表
source 01_service_items.sql;

-- 2. 创建预约管理表
source 02_appointments.sql;

-- 3. 创建服务过程管理表
source 03_service_process.sql;

-- 4. 创建技师管理表
source 04_technicians.sql;

-- 5. 创建评价管理表
source 05_reviews.sql;

-- 6. 插入初始化数据
source 99_init_data.sql;
```

**注意**: 由于 `pms_technician` 表在其他表中被外键引用，必须先执行 `04_technicians.sql` 中创建 `pms_technician` 表的部分。

推荐的一键执行脚本：

```bash
# Windows PowerShell
Get-ChildItem e:\g\petshop\migrations\pms\*.sql | Sort-Object Name | ForEach-Object {
    mysql -u root -p cg < $_.FullName
}

# 或者手动按顺序执行
mysql -u root -p cg < e:\g\petshop\migrations\pms\01_service_items.sql
mysql -u root -p cg < e:\g\petshop\migrations\pms\02_appointments.sql
mysql -u root -p cg < e:\g\petshop\migrations\pms\04_technicians.sql  # 先创建技师表
mysql -u root -p cg < e:\g\petshop\migrations\pms\03_service_process.sql
mysql -u root -p cg < e:\g\petshop\migrations\pms\05_reviews.sql
mysql -u root -p cg < e:\g\petshop\migrations\pms\99_init_data.sql
```

## 数据库配置

- **数据库**: cg
- **字符集**: UTF8MB4
- **引擎**: InnoDB
- **外键**: 已启用

## 表结构说明

### 命名规范

- 所有表名使用 `pms_` 前缀
- 主键统一为 `id` (INT, 自增)
- 商家 ID 统一为 `merchant_id` (INT)
- 创建时间统一为 `created_at` (TIMESTAMP)
- 更新时间统一为 `updated_at` (TIMESTAMP)

### 通用字段

每张表都包含以下字段：
- `id`: 主键 ID
- `merchant_id`: 商家 ID（外键关联 merchant 表）
- `created_at`: 创建时间
- `updated_at`: 更新时间

### 外键关系

```
pms_service_item
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── service_process_id -> pms_service_process(id) ON DELETE SET NULL
└── standard_id -> pms_service_standard(id) ON DELETE SET NULL

pms_service_process
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── service_item_id -> pms_service_item(id) ON DELETE CASCADE

pms_service_standard
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── service_item_id -> pms_service_item(id) ON DELETE CASCADE

pms_service_package
└── merchant_id -> merchant(id) ON DELETE CASCADE

pms_service_package_item
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── package_id -> pms_service_package(id) ON DELETE CASCADE
└── service_item_id -> pms_service_item(id) ON DELETE CASCADE

pms_appointment
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── user_id -> user(id) ON DELETE RESTRICT
├── pet_id -> pet(id) ON DELETE SET NULL
├── service_item_id -> pms_service_item(id) ON DELETE RESTRICT
└── technician_id -> pms_technician(id) ON DELETE SET NULL

pms_appointment_queue
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── appointment_id -> pms_appointment(id) ON DELETE CASCADE

pms_appointment_reminder
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── appointment_id -> pms_appointment(id) ON DELETE CASCADE

pms_appointment_exception
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── appointment_id -> pms_appointment(id) ON DELETE CASCADE

pms_service_record
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── appointment_id -> pms_appointment(id) ON DELETE CASCADE
├── user_id -> user(id) ON DELETE RESTRICT
├── pet_id -> pet(id) ON DELETE RESTRICT
├── technician_id -> pms_technician(id) ON DELETE RESTRICT
└── service_item_id -> pms_service_item(id) ON DELETE RESTRICT

pms_service_record_item
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── record_id -> pms_service_record(id) ON DELETE CASCADE
├── service_item_id -> pms_service_item(id) ON DELETE RESTRICT
└── technician_id -> pms_technician(id) ON DELETE SET NULL

pms_service_feedback
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── record_id -> pms_service_record(id) ON DELETE SET NULL
├── user_id -> user(id) ON DELETE RESTRICT
└── appointment_id -> pms_appointment(id) ON DELETE SET NULL

pms_service_quality_check
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── record_id -> pms_service_record(id) ON DELETE CASCADE
└── inspector_id -> pms_technician(id) ON DELETE RESTRICT

pms_service_exception
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── record_id -> pms_service_record(id) ON DELETE SET NULL
└── appointment_id -> pms_appointment(id) ON DELETE SET NULL

pms_service_improvement
└── merchant_id -> merchant(id) ON DELETE CASCADE

pms_technician
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── user_id -> user(id) ON DELETE SET NULL

pms_technician_skill
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── technician_id -> pms_technician(id) ON DELETE CASCADE

pms_technician_schedule
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── technician_id -> pms_technician(id) ON DELETE CASCADE

pms_technician_leave
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── technician_id -> pms_technician(id) ON DELETE CASCADE

pms_technician_training
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── technician_id -> pms_technician(id) ON DELETE CASCADE

pms_technician_assessment
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── technician_id -> pms_technician(id) ON DELETE CASCADE

pms_technician_commission
├── merchant_id -> merchant(id) ON DELETE CASCADE
└── technician_id -> pms_technician(id) ON DELETE CASCADE

pms_service_review
├── merchant_id -> merchant(id) ON DELETE CASCADE
├── user_id -> user(id) ON DELETE RESTRICT
├── appointment_id -> pms_appointment(id) ON DELETE CASCADE
├── record_id -> pms_service_record(id) ON DELETE SET NULL
├── service_item_id -> pms_service_item(id) ON DELETE RESTRICT
└── technician_id -> pms_technician(id) ON DELETE SET NULL

pms_review_tag
└── merchant_id -> merchant(id) ON DELETE CASCADE
```

## 数据字典

### 服务类型 (type)
- medical: 医疗服务
- grooming: 美容服务
- bathing: 洗浴服务
- boarding: 寄养服务
- training: 训练服务
- vaccination: 疫苗接种
- checkup: 体检服务
- surgery: 手术服务
- beauty: 美体服务
- others: 其他服务

### 预约状态 (status)
- pending: 待确认
- confirmed: 已确认
- in_progress: 服务中
- completed: 已完成
- cancelled: 已取消
- no_show: 未到店

### 技师类型 (technician_type)
- veterinarian: 兽医
- groomer: 美容师
- bather: 洗浴师
- nurse: 助理护士

### 技师级别 (level)
- junior: 初级
- intermediate: 中级
- senior: 高级
- expert: 专家

### 工作状态 (work_status)
- active: 在职
- on_leave: 休假中
- resigned: 已离职

### 反馈类型 (feedback_type)
- complaint: 投诉
- suggestion: 建议
- praise: 表扬

### 异常严重程度 (severity_level)
- low: 低
- medium: 中
- high: 高
- critical: 严重

### 绩效等级 (performance_level)
- S: 优秀（90-100 分）
- A: 良好（80-89 分）
- B: 合格（70-79 分）
- C: 需改进（60-69 分）
- D: 不合格（60 分以下）

## 索引设计

### 索引原则
1. 所有外键字段都建立了索引
2. 常用查询字段建立了索引
3. 状态字段建立了索引
4. 时间字段建立了索引
5. 唯一字段建立了唯一索引

### 主要索引
- `idx_merchant_id`: 商家 ID 索引（所有表）
- `idx_status`: 状态索引
- `idx_created_at`: 创建时间索引
- `idx_appointment_date`: 预约日期索引
- `idx_work_date`: 工作日期索引
- `uk_appointment_no`: 预约单号唯一索引
- `uk_record_no`: 服务记录号唯一索引
- `uk_employee_no`: 员工编号唯一索引

## 注意事项

1. **外键约束**: 删除商家时会级联删除所有相关数据
2. **RESTRICT 约束**: 删除用户、宠物、服务项目时会检查是否有引用
3. **JSON 字段**: MySQL 5.7+ 支持 JSON 类型
4. **字符集**: 使用 UTF8MB4 支持 emoji 等特殊字符
5. **时区**: 时间字段使用时区无关的 TIMESTAMP 类型

## 维护建议

1. 定期清理已完成的历史数据
2. 对大表进行分区（如按日期）
3. 定期分析和优化表
4. 监控慢查询日志
5. 定期备份数据库

## 版本历史

- v1.0 (2026-04-26): 初始版本，创建 24 张表
