# 异常场景处理模块 - 数据库表结构说明文档

## 概述

本文档详细描述了宠物服务平台异常场景处理模块的数据库表结构设计。该模块用于统一管理和处理平台中发生的各类异常情况，包括订单异常、服务异常、商品异常和系统异常等。

## 数据库设计规范

- **字符集**: UTF-8 (utf8mb4)
- **存储引擎**: InnoDB
- **外键约束**: 启用
- **命名规范**: 蛇形命名法（snake_case）
- **时间字段**: DATETIME/TIMESTAMP
- **主键**: 自增 INT/BIGINT

## 表结构总览

| 序号 | 表名 | 中文名称 | 说明 |
|------|------|----------|------|
| 1 | `exception_record` | 异常主表 | 记录所有异常的基本信息 |
| 2 | `order_exception` | 订单异常表 | 记录订单相关异常 |
| 3 | `service_exception` | 服务异常表 | 记录服务相关异常 |
| 4 | `product_exception` | 商品异常表 | 记录商品相关异常 |
| 5 | `system_exception` | 系统异常表 | 记录系统相关异常 |
| 6 | `exception_rule` | 异常处理规则表 | 存储异常处理规则配置 |
| 7 | `exception_compensation` | 异常补偿表 | 记录异常补偿信息 |
| 8 | `exception_audit_log` | 异常审计日志表 | 记录所有异常处理操作 |

## 表关系图

```
exception_record (异常主表 - 核心表)
    ├─ order_exception (1:1 扩展 - 订单异常)
    ├─ service_exception (1:1 扩展 - 服务异常)
    ├─ product_exception (1:1 扩展 - 商品异常)
    ├─ system_exception (1:1 扩展 - 系统异常)
    ├─ exception_compensation (1:N - 补偿记录)
    └─ exception_audit_log (1:N - 审计日志)

exception_rule (独立配置表)
```

---

## 详细表结构

### 1. exception_record - 异常主表

**用途**: 记录所有异常的基本信息，是异常管理模块的核心表

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `exception_no` | VARCHAR(64) | NOT NULL, UNIQUE | - | 异常编号（唯一标识） |
| `exception_type` | VARCHAR(50) | NOT NULL | - | 异常类型：ORDER/SERVICE/PRODUCT/SYSTEM/OTHER |
| `exception_level` | ENUM | NOT NULL | 'ERROR' | 异常等级：INFO/WARNING/ERROR/CRITICAL |
| `title` | VARCHAR(255) | NOT NULL | - | 异常标题 |
| `description` | TEXT | - | NULL | 异常详细描述 |
| `error_code` | VARCHAR(50) | - | NULL | 错误代码 |
| `error_message` | TEXT | - | NULL | 错误消息 |
| `stack_trace` | TEXT | - | NULL | 堆栈跟踪信息 |
| `source_system` | VARCHAR(100) | - | NULL | 来源系统/模块 |
| `source_ip` | VARCHAR(50) | - | NULL | 来源 IP 地址 |
| `user_id` | INT | INDEX | NULL | 相关用户 ID |
| `merchant_id` | INT | INDEX | NULL | 相关商家 ID |
| `business_id` | VARCHAR(100) | INDEX | NULL | 关联业务 ID（订单 ID/服务 ID/商品 ID 等） |
| `status` | ENUM | NOT NULL | 'NEW' | 处理状态：NEW/PROCESSING/RESOLVED/CLOSED/ESCALATED |
| `is_auto_resolved` | TINYINT(1) | - | 0 | 是否自动解决：0-否，1-是 |
| `resolved_by` | INT | - | NULL | 解决人 ID（管理员 ID） |
| `resolved_at` | DATETIME | - | NULL | 解决时间 |
| `resolution_notes` | TEXT | - | NULL | 解决说明 |
| `occurred_at` | DATETIME | NOT NULL | - | 异常发生时间 |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**索引设计**:

| 索引名 | 字段 | 类型 | 说明 |
|--------|------|------|------|
| `PRIMARY` | `id` | PRIMARY | 主键索引 |
| `idx_exception_type` | `exception_type` | NORMAL | 异常类型查询 |
| `idx_exception_level` | `exception_level` | NORMAL | 异常等级查询 |
| `idx_status` | `status` | NORMAL | 处理状态查询 |
| `idx_occurred_at` | `occurred_at` | NORMAL | 时间范围查询 |
| `idx_user_id` | `user_id` | NORMAL | 用户关联查询 |
| `idx_merchant_id` | `merchant_id` | NORMAL | 商家关联查询 |
| `idx_business_id` | `business_id` | NORMAL | 业务 ID 查询 |
| `idx_exception_no` | `exception_no` | NORMAL | 异常编号查询 |
| `idx_created_at` | `created_at` | NORMAL | 创建时间查询 |

**示例数据**:

```sql
INSERT INTO exception_record VALUES 
(1, 'EXC20260426001', 'ORDER', 'ERROR', '订单支付失败', '用户在支付订单时遇到错误', 'PAY001', '支付网关超时', '...', 'payment-service', '192.168.1.100', 1001, 501, 'ORD20260426001', 'PROCESSING', 0, NULL, NULL, NULL, '2026-04-26 10:30:00', NOW(), NOW());
```

---

### 2. order_exception - 订单异常表

**用途**: 记录订单相关异常的详细信息

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `exception_record_id` | INT | FK, NOT NULL | - | 异常主表 ID（外键） |
| `order_type` | ENUM | NOT NULL | - | 订单类型：APPOINTMENT/PRODUCT |
| `order_id` | INT | NOT NULL, INDEX | - | 订单 ID |
| `order_no` | VARCHAR(64) | NOT NULL, INDEX | - | 订单编号 |
| `user_id` | INT | NOT NULL, INDEX | - | 用户 ID |
| `merchant_id` | INT | NOT NULL, INDEX | - | 商家 ID |
| `exception_scenario` | VARCHAR(100) | NOT NULL | - | 异常场景：PAYMENT_FAILED/ORDER_CANCELLED/REFUND_REQUEST/DELIVERY_ISSUE/SERVICE_ISSUE/OTHER |
| `order_amount` | DECIMAL(10,2) | - | NULL | 订单金额 |
| `payment_status` | VARCHAR(50) | - | NULL | 支付状态 |
| `payment_method` | VARCHAR(50) | - | NULL | 支付方式 |
| `original_status` | VARCHAR(50) | - | NULL | 原始订单状态 |
| `current_status` | VARCHAR(50) | - | NULL | 当前订单状态 |
| `affected_items` | TEXT | - | NULL | 受影响的商品/服务列表（JSON 格式） |
| `customer_complaint` | TEXT | - | NULL | 客户投诉内容 |
| `expected_solution` | VARCHAR(255) | - | NULL | 期望解决方案 |
| `actual_solution` | TEXT | - | NULL | 实际解决方案 |
| `compensation_amount` | DECIMAL(10,2) | - | 0 | 补偿金额 |
| `compensation_type` | VARCHAR(50) | - | NULL | 补偿类型：REFUND/COUPON/POINTS/NONE |
| `is_urgent` | TINYINT(1) | - | 0 | 是否紧急：0-否，1-是 |
| `escalation_level` | INT | - | 0 | 升级级别：0-未升级，1-一级，2-二级，3-三级 |
| `handled_by` | INT | - | NULL | 处理人 ID |
| `handled_at` | DATETIME | - | NULL | 处理时间 |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**外键约束**:

```sql
CONSTRAINT `fk_order_exception_record` 
  FOREIGN KEY (`exception_record_id`) 
  REFERENCES `exception_record`(`id`) 
  ON DELETE CASCADE
```

**索引设计**:

| 索引名 | 字段 | 说明 |
|--------|------|------|
| `PRIMARY` | `id` | 主键索引 |
| `idx_order_id` | `order_id` | 订单 ID 查询 |
| `idx_order_no` | `order_no` | 订单编号查询 |
| `idx_order_type` | `order_type` | 订单类型查询 |
| `idx_exception_scenario` | `exception_scenario` | 异常场景查询 |
| `idx_user_id` | `user_id` | 用户查询 |
| `idx_merchant_id` | `merchant_id` | 商家查询 |
| `idx_is_urgent` | `is_urgent` | 紧急程度查询 |

---

### 3. service_exception - 服务异常表

**用途**: 记录服务相关异常的详细信息

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `exception_record_id` | INT | FK, NOT NULL | - | 异常主表 ID |
| `service_id` | INT | NOT NULL, INDEX | - | 服务 ID |
| `service_name` | VARCHAR(100) | NOT NULL | - | 服务名称 |
| `merchant_id` | INT | NOT NULL, INDEX | - | 商家 ID |
| `user_id` | INT | INDEX | NULL | 用户 ID |
| `appointment_id` | INT | INDEX | NULL | 预约 ID |
| `exception_scenario` | VARCHAR(100) | NOT NULL | - | 异常场景：SERVICE_UNAVAILABLE/QUALITY_ISSUE/PRICE_DISCREPANCY/SCHEDULE_CONFLICT/STAFF_ISSUE/OTHER |
| `service_price` | DECIMAL(10,2) | - | NULL | 服务价格 |
| `service_duration` | INT | - | NULL | 服务时长（分钟） |
| `scheduled_time` | DATETIME | INDEX | NULL | 预约时间 |
| `actual_service_time` | DATETIME | - | NULL | 实际服务时间 |
| `service_status` | VARCHAR(50) | - | NULL | 服务状态 |
| `issue_description` | TEXT | - | NULL | 问题描述 |
| `affected_pets` | TEXT | - | NULL | 受影响的宠物信息（JSON 格式） |
| `service_provider` | VARCHAR(100) | - | NULL | 服务提供者 |
| `customer_feedback` | TEXT | - | NULL | 客户反馈 |
| `quality_rating` | INT | - | NULL | 质量评分（1-5） |
| `rebooking_required` | TINYINT(1) | - | 0 | 是否需要重新预约 |
| `refund_required` | TINYINT(1) | - | 0 | 是否需要退款 |
| `refund_amount` | DECIMAL(10,2) | - | 0 | 退款金额 |
| `follow_up_required` | TINYINT(1) | - | 0 | 是否需要跟进 |
| `follow_up_notes` | TEXT | - | NULL | 跟进说明 |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**外键约束**:

```sql
CONSTRAINT `fk_service_exception_record` 
  FOREIGN KEY (`exception_record_id`) 
  REFERENCES `exception_record`(`id`) 
  ON DELETE CASCADE
```

---

### 4. product_exception - 商品异常表

**用途**: 记录商品相关异常的详细信息

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `exception_record_id` | INT | FK, NOT NULL | - | 异常主表 ID |
| `product_id` | INT | NOT NULL, INDEX | - | 商品 ID |
| `product_name` | VARCHAR(100) | NOT NULL | - | 商品名称 |
| `merchant_id` | INT | NOT NULL, INDEX | - | 商家 ID |
| `order_id` | INT | INDEX | NULL | 订单 ID |
| `exception_scenario` | VARCHAR(100) | NOT NULL | - | 异常场景：STOCK_OUT/QUALITY_ISSUE/WRONG_ITEM/DAMAGED_ITEM/DELIVERY_DELAY/PRICE_ERROR/OTHER |
| `product_price` | DECIMAL(10,2) | - | NULL | 商品价格 |
| `product_quantity` | INT | - | NULL | 商品数量 |
| `stock_quantity` | INT | - | NULL | 库存数量 |
| `batch_number` | VARCHAR(100) | INDEX | NULL | 批次号 |
| `expiry_date` | DATE | - | NULL | 有效期 |
| `supplier_info` | VARCHAR(255) | - | NULL | 供应商信息 |
| `warehouse_location` | VARCHAR(100) | - | NULL | 仓库位置 |
| `issue_description` | TEXT | - | NULL | 问题描述 |
| `issue_images` | TEXT | - | NULL | 问题图片（JSON 数组） |
| `return_required` | TINYINT(1) | - | 0 | 是否需要退货 |
| `return_status` | VARCHAR(50) | INDEX | NULL | 退货状态 |
| `return_tracking_no` | VARCHAR(100) | - | NULL | 退货物流单号 |
| `replacement_required` | TINYINT(1) | - | 0 | 是否需要换货 |
| `replacement_product_id` | INT | - | NULL | 替换商品 ID |
| `refund_amount` | DECIMAL(10,2) | - | 0 | 退款金额 |
| `quality_check_status` | VARCHAR(50) | - | NULL | 质检状态 |
| `quality_check_notes` | TEXT | - | NULL | 质检说明 |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**外键约束**:

```sql
CONSTRAINT `fk_product_exception_record` 
  FOREIGN KEY (`exception_record_id`) 
  REFERENCES `exception_record`(`id`) 
  ON DELETE CASCADE
```

---

### 5. system_exception - 系统异常表

**用途**: 记录系统相关异常的详细信息

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `exception_record_id` | INT | FK, NOT NULL | - | 异常主表 ID |
| `system_module` | VARCHAR(100) | NOT NULL, INDEX | - | 系统模块：AUTH/PAYMENT/NOTIFICATION/DATABASE/CACHE/API/FILE/OTHER |
| `exception_category` | VARCHAR(50) | NOT NULL, INDEX | - | 异常分类：CODE_ERROR/CONFIG_ERROR/NETWORK_ERROR/DATABASE_ERROR/SECURITY_ISSUE/PERFORMANCE_ISSUE/OTHER |
| `server_name` | VARCHAR(100) | INDEX | NULL | 服务器名称 |
| `server_ip` | VARCHAR(50) | - | NULL | 服务器 IP |
| `service_url` | VARCHAR(500) | - | NULL | 服务 URL |
| `request_method` | VARCHAR(20) | - | NULL | 请求方法 |
| `request_params` | TEXT | - | NULL | 请求参数（JSON 格式） |
| `response_code` | INT | - | NULL | 响应代码 |
| `response_body` | TEXT | - | NULL | 响应体 |
| `execution_time` | INT | - | NULL | 执行时间（毫秒） |
| `memory_usage` | INT | - | NULL | 内存使用（MB） |
| `cpu_usage` | DECIMAL(5,2) | - | NULL | CPU 使用率 |
| `thread_count` | INT | - | NULL | 线程数 |
| `database_connection` | VARCHAR(100) | - | NULL | 数据库连接 |
| `error_frequency` | INT | - | 1 | 错误发生次数 |
| `first_occurrence` | DATETIME | INDEX | NULL | 首次发生时间 |
| `last_occurrence` | DATETIME | INDEX | NULL | 最后发生时间 |
| `is_recurring` | TINYINT(1) | INDEX | 0 | 是否重复发生 |
| `auto_restart_required` | TINYINT(1) | - | 0 | 是否需要自动重启 |
| `notification_sent` | TINYINT(1) | - | 0 | 是否已发送通知 |
| `notification_recipients` | TEXT | - | NULL | 通知接收人（JSON 数组） |
| `resolution_steps` | TEXT | - | NULL | 解决步骤 |
| `root_cause` | TEXT | - | NULL | 根本原因 |
| `preventive_measures` | TEXT | - | NULL | 预防措施 |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**外键约束**:

```sql
CONSTRAINT `fk_system_exception_record` 
  FOREIGN KEY (`exception_record_id`) 
  REFERENCES `exception_record`(`id`) 
  ON DELETE CASCADE
```

---

### 6. exception_rule - 异常处理规则表

**用途**: 存储异常处理规则配置，支持自动化异常处理

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `rule_name` | VARCHAR(100) | NOT NULL | - | 规则名称 |
| `rule_code` | VARCHAR(50) | NOT NULL, UNIQUE | - | 规则代码（唯一标识） |
| `rule_type` | VARCHAR(50) | NOT NULL | - | 规则类型：AUTO_ASSIGN/ESCALATION/NOTIFICATION/COMPENSATION/RESOLUTION |
| `exception_type` | VARCHAR(50) | INDEX | NULL | 适用异常类型 |
| `exception_level` | VARCHAR(50) | INDEX | NULL | 适用异常等级 |
| `exception_scenario` | VARCHAR(100) | - | NULL | 适用异常场景 |
| `priority` | INT | INDEX | 0 | 优先级：数字越大优先级越高 |
| `condition_expression` | TEXT | - | NULL | 条件表达式（支持 SpEL 等） |
| `action_type` | VARCHAR(50) | NOT NULL | - | 动作类型：ASSIGN_USER/SEND_EMAIL/SEND_SMS/CREATE_TICKET/AUTO_REFUND/ESCALATE |
| `action_config` | TEXT | - | NULL | 动作配置（JSON 格式） |
| `executor_type` | VARCHAR(50) | - | NULL | 执行者类型：SYSTEM/ROLE/USER |
| `executor_id` | INT | - | NULL | 执行者 ID |
| `timeout_minutes` | INT | - | NULL | 超时时间（分钟） |
| `retry_count` | INT | - | 0 | 重试次数 |
| `retry_interval` | INT | - | 0 | 重试间隔（秒） |
| `is_active` | TINYINT(1) | INDEX | 1 | 是否启用 |
| `is_auto_execute` | TINYINT(1) | - | 0 | 是否自动执行 |
| `description` | TEXT | - | NULL | 规则描述 |
| `example_case` | TEXT | - | NULL | 示例案例 |
| `created_by` | INT | - | NULL | 创建人 ID |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**索引设计**:

| 索引名 | 字段 | 说明 |
|--------|------|------|
| `PRIMARY` | `id` | 主键索引 |
| `uk_rule_code` | `rule_code` | 唯一索引 |
| `idx_rule_type` | `rule_type` | 规则类型查询 |
| `idx_exception_type` | `exception_type` | 异常类型查询 |
| `idx_exception_level` | `exception_level` | 异常等级查询 |
| `idx_is_active` | `is_active` | 启用状态查询 |
| `idx_priority` | `priority` | 优先级排序 |

---

### 7. exception_compensation - 异常补偿表

**用途**: 记录异常补偿信息，包括退款、优惠券、积分等

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | INT | PK, AI | - | 主键 ID |
| `exception_record_id` | INT | FK, NOT NULL | - | 异常主表 ID |
| `compensation_no` | VARCHAR(64) | NOT NULL, UNIQUE | - | 补偿编号 |
| `user_id` | INT | NOT NULL, INDEX | - | 用户 ID |
| `order_id` | INT | INDEX | NULL | 关联订单 ID |
| `compensation_type` | ENUM | NOT NULL | - | 补偿类型：REFUND/COUPON/POINTS/DISCOUNT/FREE_SERVICE/OTHER |
| `compensation_amount` | DECIMAL(10,2) | - | 0 | 补偿金额 |
| `coupon_id` | INT | - | NULL | 优惠券 ID |
| `coupon_code` | VARCHAR(50) | - | NULL | 优惠券代码 |
| `points_amount` | INT | - | 0 | 积分数量 |
| `discount_rate` | DECIMAL(5,2) | - | 0 | 折扣率 |
| `free_service_id` | INT | - | NULL | 免费服务 ID |
| `compensation_reason` | VARCHAR(255) | NOT NULL | - | 补偿原因 |
| `compensation_description` | TEXT | - | NULL | 补偿描述 |
| `status` | ENUM | NOT NULL | 'PENDING' | 补偿状态：PENDING/APPROVED/REJECTED/PROCESSING/COMPLETED/CANCELLED |
| `approved_by` | INT | - | NULL | 审批人 ID |
| `approved_at` | DATETIME | - | NULL | 审批时间 |
| `approval_notes` | TEXT | - | NULL | 审批说明 |
| `processed_by` | INT | - | NULL | 处理人 ID |
| `processed_at` | DATETIME | - | NULL | 处理时间 |
| `process_notes` | TEXT | - | NULL | 处理说明 |
| `expiry_date` | DATE | - | NULL | 有效期 |
| `is_used` | TINYINT(1) | INDEX | 0 | 是否已使用 |
| `used_at` | DATETIME | - | NULL | 使用时间 |
| `remark` | TEXT | - | NULL | 备注 |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 更新时间 |

**外键约束**:

```sql
CONSTRAINT `fk_compensation_exception_record` 
  FOREIGN KEY (`exception_record_id`) 
  REFERENCES `exception_record`(`id`) 
  ON DELETE CASCADE
```

---

### 8. exception_audit_log - 异常审计日志表

**用途**: 记录所有异常处理操作，用于审计和追溯

**字段说明**:

| 字段名 | 类型 | 约束 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `id` | BIGINT | PK, AI | - | 主键 ID |
| `log_no` | VARCHAR(64) | NOT NULL, UNIQUE | - | 日志编号 |
| `exception_record_id` | INT | FK, NOT NULL | - | 异常主表 ID |
| `exception_no` | VARCHAR(64) | NOT NULL, INDEX | - | 异常编号 |
| `operation_type` | ENUM | NOT NULL | - | 操作类型：CREATE/UPDATE/DELETE/ASSIGN/ESCALATE/RESOLVE/CLOSE/REOPEN/COMMENT/OTHER |
| `operator_id` | INT | INDEX | NULL | 操作人 ID |
| `operator_type` | ENUM | NOT NULL | - | 操作人类型：USER/MERCHANT/ADMIN/SYSTEM |
| `operator_name` | VARCHAR(100) | - | NULL | 操作人名称 |
| `operator_ip` | VARCHAR(50) | - | NULL | 操作人 IP |
| `operation_module` | VARCHAR(100) | - | NULL | 操作模块 |
| `operation_description` | VARCHAR(500) | - | NULL | 操作描述 |
| `before_data` | TEXT | - | NULL | 操作前数据（JSON 格式） |
| `after_data` | TEXT | - | NULL | 操作后数据（JSON 格式） |
| `change_fields` | TEXT | - | NULL | 变更字段（JSON 格式） |
| `remark` | TEXT | - | NULL | 备注 |
| `attachment_urls` | TEXT | - | NULL | 附件 URL（JSON 数组） |
| `created_at` | TIMESTAMP | - | CURRENT_TIMESTAMP | 创建时间 |

**外键约束**:

```sql
CONSTRAINT `fk_audit_exception_record` 
  FOREIGN KEY (`exception_record_id`) 
  REFERENCES `exception_record`(`id`) 
  ON DELETE CASCADE
```

---

## 视图设计

### v_exception_type_stats - 异常类型统计视图

**用途**: 按异常类型、等级、状态统计异常数量

```sql
CREATE OR REPLACE VIEW v_exception_type_stats AS
SELECT 
  exception_type,
  exception_level,
  status,
  COUNT(*) AS total_count,
  SUM(CASE WHEN status = 'NEW' THEN 1 ELSE 0 END) AS new_count,
  SUM(CASE WHEN status = 'PROCESSING' THEN 1 ELSE 0 END) AS processing_count,
  SUM(CASE WHEN status = 'RESOLVED' THEN 1 ELSE 0 END) AS resolved_count,
  SUM(CASE WHEN status = 'CLOSED' THEN 1 ELSE 0 END) AS closed_count,
  SUM(CASE WHEN status = 'ESCALATED' THEN 1 ELSE 0 END) AS escalated_count,
  DATE(MIN(occurred_at)) AS first_occurrence,
  DATE(MAX(occurred_at)) AS last_occurrence
FROM exception_record
GROUP BY exception_type, exception_level, status;
```

### v_daily_exception_stats - 每日异常统计视图

**用途**: 按日期统计异常发生和解决情况

```sql
CREATE OR REPLACE VIEW v_daily_exception_stats AS
SELECT 
  DATE(occurred_at) AS occurrence_date,
  exception_type,
  COUNT(*) AS total_count,
  SUM(CASE WHEN exception_level = 'CRITICAL' THEN 1 ELSE 0 END) AS critical_count,
  SUM(CASE WHEN exception_level = 'ERROR' THEN 1 ELSE 0 END) AS error_count,
  SUM(CASE WHEN exception_level = 'WARNING' THEN 1 ELSE 0 END) AS warning_count,
  SUM(CASE WHEN exception_level = 'INFO' THEN 1 ELSE 0 END) AS info_count,
  AVG(TIMESTAMPDIFF(MINUTE, occurred_at, resolved_at)) AS avg_resolution_time
FROM exception_record
WHERE resolved_at IS NOT NULL
GROUP BY DATE(occurred_at), exception_type
ORDER BY occurrence_date DESC;
```

---

## 存储过程

### sp_cleanup_old_exceptions - 清理过期异常记录

**用途**: 定期清理已过期的异常记录

```sql
CREATE PROCEDURE sp_cleanup_old_exceptions(IN days_to_keep INT)
BEGIN
  DELETE FROM exception_record 
  WHERE occurred_at < DATE_SUB(NOW(), INTERVAL days_to_keep DAY)
    AND status IN ('RESOLVED', 'CLOSED');
END
```

**调用示例**:

```sql
CALL sp_cleanup_old_exceptions(90);  -- 清理 90 天前的已解决异常
```

### sp_auto_assign_exception - 自动分配异常

**用途**: 自动分配异常给处理人

```sql
CREATE PROCEDURE sp_auto_assign_exception(IN p_exception_record_id INT, IN p_handler_id INT)
BEGIN
  UPDATE exception_record 
  SET status = 'PROCESSING',
      resolved_by = p_handler_id,
      updated_at = NOW()
  WHERE id = p_exception_record_id 
    AND status = 'NEW';
    
  INSERT INTO exception_audit_log (...) VALUES (...);
END
```

---

## 异常等级说明

| 等级 | 说明 | 响应时间 | 处理要求 |
|------|------|----------|----------|
| **INFO** | 信息级异常，不影响业务 | 24 小时内 | 记录即可，无需立即处理 |
| **WARNING** | 警告级异常，可能影响体验 | 4 小时内 | 需要关注并处理 |
| **ERROR** | 错误级异常，影响部分功能 | 1 小时内 | 需要立即处理 |
| **CRITICAL** | 严重级异常，系统瘫痪 | 15 分钟内 | 需要紧急处理，自动升级 |

---

## 异常状态流转

```
NEW (新建)
  ↓
PROCESSING (处理中)
  ↓
  ├─ RESOLVED (已解决) → CLOSED (已关闭)
  ├─ ESCALATED (已升级) → PROCESSING
  └─ REOPEN (重新打开) → PROCESSING
```

---

## 使用场景示例

### 1. 订单支付失败

```sql
-- 1. 创建异常主记录
INSERT INTO exception_record (exception_no, exception_type, exception_level, title, description, error_code, user_id, merchant_id, business_id, status, occurred_at)
VALUES ('EXC20260426001', 'ORDER', 'ERROR', '订单支付失败', '用户在支付订单时遇到错误', 'PAY001', 1001, 501, 'ORD20260426001', 'NEW', NOW());

-- 2. 创建订单异常详情
INSERT INTO order_exception (exception_record_id, order_type, order_id, order_no, user_id, merchant_id, exception_scenario, order_amount, payment_status)
VALUES (LAST_INSERT_ID(), 'APPOINTMENT', 10001, 'ORD20260426001', 1001, 501, 'PAYMENT_FAILED', 299.00, 'FAILED');

-- 3. 记录审计日志
INSERT INTO exception_audit_log (log_no, exception_record_id, exception_no, operation_type, operator_type, operation_description, created_at)
VALUES ('LOG001', 1, 'EXC20260426001', 'CREATE', 'SYSTEM', '系统自动创建异常记录', NOW());
```

### 2. 商品缺货处理

```sql
-- 1. 创建异常主记录
INSERT INTO exception_record (exception_no, exception_type, exception_level, title, description, user_id, merchant_id, business_id, status, occurred_at)
VALUES ('EXC20260426002', 'PRODUCT', 'WARNING', '商品库存不足', '用户下单时商品库存不足', 1002, 502, 'PROD20260426001', 'NEW', NOW());

-- 2. 创建商品异常详情
INSERT INTO product_exception (exception_record_id, product_id, product_name, merchant_id, order_id, exception_scenario, stock_quantity, return_required)
VALUES (LAST_INSERT_ID(), 2001, '宠物狗粮', 502, 10002, 'STOCK_OUT', 0, 0);

-- 3. 创建补偿记录
INSERT INTO exception_compensation (exception_record_id, compensation_no, user_id, compensation_type, compensation_amount, compensation_reason, status)
VALUES (1, 'COMP20260426001', 1002, 'COUPON', 0, '商品缺货补偿 10 元优惠券', 'PENDING');
```

### 3. 系统异常告警

```sql
-- 1. 创建异常主记录
INSERT INTO exception_record (exception_no, exception_type, exception_level, title, description, source_system, status, occurred_at)
VALUES ('EXC20260426003', 'SYSTEM', 'CRITICAL', '支付服务不可用', '支付服务连续请求失败', 'payment-service', 'ESCALATED', NOW());

-- 2. 创建系统异常详情
INSERT INTO system_exception (exception_record_id, system_module, exception_category, server_name, server_ip, error_frequency, is_recurring, notification_sent)
VALUES (LAST_INSERT_ID(), 'PAYMENT', 'NETWORK_ERROR', 'server-01', '192.168.1.100', 5, 1, 1);
```

---

## 性能优化建议

### 1. 索引优化

- 所有查询频繁的字段都建立了索引
- 外键字段建立索引提高关联查询性能
- 组合查询可考虑创建复合索引

### 2. 分区策略

对于数据量大的表（如 `exception_audit_log`），建议按时间进行分区：

```sql
ALTER TABLE exception_audit_log 
PARTITION BY RANGE (YEAR(created_at)) (
  PARTITION p2025 VALUES LESS THAN (2026),
  PARTITION p2026 VALUES LESS THAN (2027),
  PARTITION p2027 VALUES LESS THAN (2028)
);
```

### 3. 数据归档

定期归档历史数据：

```sql
-- 创建归档表
CREATE TABLE exception_record_archive LIKE exception_record;

-- 迁移历史数据
INSERT INTO exception_record_archive 
SELECT * FROM exception_record 
WHERE occurred_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
```

---

## 安全建议

1. **访问控制**: 限制对异常表的访问权限
2. **数据脱敏**: 敏感信息（如用户手机号）需要脱敏存储
3. **审计日志**: 所有操作必须记录到审计日志表
4. **定期备份**: 每天备份异常数据
5. **监控告警**: 对 CRITICAL 级别异常设置实时告警

---

## 总结

本数据库设计方案提供了完整的异常场景处理模块的表结构，具有以下特点：

1. **规范化设计**: 符合第三范式，减少数据冗余
2. **可扩展性**: 支持多种异常类型，易于扩展
3. **高性能**: 合理的索引设计，支持高效查询
4. **可追溯性**: 完整的审计日志，便于问题追溯
5. **自动化**: 支持规则引擎，实现自动化处理
6. **可维护性**: 清晰的表结构，便于后期维护

通过本模块，可以实现对平台各类异常的统一管理、快速响应和高效处理，提升平台的稳定性和用户体验。
