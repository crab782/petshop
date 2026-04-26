-- ============================================================
-- 异常场景处理模块 - 数据库迁移脚本
-- 创建日期：2026-04-26
-- 描述：创建异常管理相关的所有表结构
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. 异常主表（exception_record）- 记录所有异常的基本信息
-- ============================================================
DROP TABLE IF EXISTS `exception_record`;
CREATE TABLE `exception_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `exception_no` VARCHAR(64) NOT NULL COMMENT '异常编号（唯一标识）',
  `exception_type` VARCHAR(50) NOT NULL COMMENT '异常类型：ORDER/SERVICE/PRODUCT/SYSTEM/OTHER',
  `exception_level` ENUM('INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL DEFAULT 'ERROR' COMMENT '异常等级',
  `title` VARCHAR(255) NOT NULL COMMENT '异常标题',
  `description` TEXT COMMENT '异常详细描述',
  `error_code` VARCHAR(50) COMMENT '错误代码',
  `error_message` TEXT COMMENT '错误消息',
  `stack_trace` TEXT COMMENT '堆栈跟踪信息',
  `source_system` VARCHAR(100) COMMENT '来源系统/模块',
  `source_ip` VARCHAR(50) COMMENT '来源 IP 地址',
  `user_id` INT COMMENT '相关用户 ID',
  `merchant_id` INT COMMENT '相关商家 ID',
  `business_id` VARCHAR(100) COMMENT '关联业务 ID（订单 ID/服务 ID/商品 ID 等）',
  `status` ENUM('NEW', 'PROCESSING', 'RESOLVED', 'CLOSED', 'ESCALATED') NOT NULL DEFAULT 'NEW' COMMENT '处理状态',
  `is_auto_resolved` TINYINT(1) DEFAULT 0 COMMENT '是否自动解决：0-否，1-是',
  `resolved_by` INT COMMENT '解决人 ID（管理员 ID）',
  `resolved_at` DATETIME COMMENT '解决时间',
  `resolution_notes` TEXT COMMENT '解决说明',
  `occurred_at` DATETIME NOT NULL COMMENT '异常发生时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_exception_type` (`exception_type`),
  INDEX `idx_exception_level` (`exception_level`),
  INDEX `idx_status` (`status`),
  INDEX `idx_occurred_at` (`occurred_at`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_business_id` (`business_id`),
  INDEX `idx_exception_no` (`exception_no`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='异常主表 - 记录所有异常的基本信息';

-- ============================================================
-- 2. 订单异常表（order_exception）- 记录订单相关异常
-- ============================================================
DROP TABLE IF EXISTS `order_exception`;
CREATE TABLE `order_exception` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `exception_record_id` INT NOT NULL COMMENT '异常主表 ID（外键）',
  `order_type` ENUM('APPOINTMENT', 'PRODUCT') NOT NULL COMMENT '订单类型：APPOINTMENT-预约订单/PRODUCT-商品订单',
  `order_id` INT NOT NULL COMMENT '订单 ID',
  `order_no` VARCHAR(64) NOT NULL COMMENT '订单编号',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `exception_scenario` VARCHAR(100) NOT NULL COMMENT '异常场景：PAYMENT_FAILED/ORDER_CANCELLED/REFUND_REQUEST/DELIVERY_ISSUE/SERVICE_ISSUE/OTHER',
  `order_amount` DECIMAL(10,2) COMMENT '订单金额',
  `payment_status` VARCHAR(50) COMMENT '支付状态',
  `payment_method` VARCHAR(50) COMMENT '支付方式',
  `original_status` VARCHAR(50) COMMENT '原始订单状态',
  `current_status` VARCHAR(50) COMMENT '当前订单状态',
  `affected_items` TEXT COMMENT '受影响的商品/服务列表（JSON 格式）',
  `customer_complaint` TEXT COMMENT '客户投诉内容',
  `expected_solution` VARCHAR(255) COMMENT '期望解决方案',
  `actual_solution` TEXT COMMENT '实际解决方案',
  `compensation_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '补偿金额',
  `compensation_type` VARCHAR(50) COMMENT '补偿类型：REFUND/COUPON/POINTS/NONE',
  `is_urgent` TINYINT(1) DEFAULT 0 COMMENT '是否紧急：0-否，1-是',
  `escalation_level` INT DEFAULT 0 COMMENT '升级级别：0-未升级，1-一级，2-二级，3-三级',
  `handled_by` INT COMMENT '处理人 ID',
  `handled_at` DATETIME COMMENT '处理时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_order_exception_record` FOREIGN KEY (`exception_record_id`) REFERENCES `exception_record`(`id`) ON DELETE CASCADE,
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_order_type` (`order_type`),
  INDEX `idx_exception_scenario` (`exception_scenario`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_is_urgent` (`is_urgent`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单异常表 - 记录订单相关异常';

-- ============================================================
-- 3. 服务异常表（service_exception）- 记录服务相关异常
-- ============================================================
DROP TABLE IF EXISTS `service_exception`;
CREATE TABLE `service_exception` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `exception_record_id` INT NOT NULL COMMENT '异常主表 ID（外键）',
  `service_id` INT NOT NULL COMMENT '服务 ID',
  `service_name` VARCHAR(100) NOT NULL COMMENT '服务名称',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `user_id` INT COMMENT '用户 ID',
  `appointment_id` INT COMMENT '预约 ID',
  `exception_scenario` VARCHAR(100) NOT NULL COMMENT '异常场景：SERVICE_UNAVAILABLE/QUALITY_ISSUE/PRICE_DISCREPANCY/SCHEDULE_CONFLICT/STAFF_ISSUE/OTHER',
  `service_price` DECIMAL(10,2) COMMENT '服务价格',
  `service_duration` INT COMMENT '服务时长（分钟）',
  `scheduled_time` DATETIME COMMENT '预约时间',
  `actual_service_time` DATETIME COMMENT '实际服务时间',
  `service_status` VARCHAR(50) COMMENT '服务状态',
  `issue_description` TEXT COMMENT '问题描述',
  `affected_pets` TEXT COMMENT '受影响的宠物信息（JSON 格式）',
  `service_provider` VARCHAR(100) COMMENT '服务提供者',
  `customer_feedback` TEXT COMMENT '客户反馈',
  `quality_rating` INT COMMENT '质量评分（1-5）',
  `rebooking_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要重新预约：0-否，1-是',
  `refund_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要退款：0-否，1-是',
  `refund_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '退款金额',
  `follow_up_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要跟进：0-否，1-是',
  `follow_up_notes` TEXT COMMENT '跟进说明',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_service_exception_record` FOREIGN KEY (`exception_record_id`) REFERENCES `exception_record`(`id`) ON DELETE CASCADE,
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_exception_scenario` (`exception_scenario`),
  INDEX `idx_scheduled_time` (`scheduled_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务异常表 - 记录服务相关异常';

-- ============================================================
-- 4. 商品异常表（product_exception）- 记录商品相关异常
-- ============================================================
DROP TABLE IF EXISTS `product_exception`;
CREATE TABLE `product_exception` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `exception_record_id` INT NOT NULL COMMENT '异常主表 ID（外键）',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `product_name` VARCHAR(100) NOT NULL COMMENT '商品名称',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `order_id` INT COMMENT '订单 ID',
  `exception_scenario` VARCHAR(100) NOT NULL COMMENT '异常场景：STOCK_OUT/QUALITY_ISSUE/WRONG_ITEM/DAMAGED_ITEM/DELIVERY_DELAY/PRICE_ERROR/OTHER',
  `product_price` DECIMAL(10,2) COMMENT '商品价格',
  `product_quantity` INT COMMENT '商品数量',
  `stock_quantity` INT COMMENT '库存数量',
  `batch_number` VARCHAR(100) COMMENT '批次号',
  `expiry_date` DATE COMMENT '有效期',
  `supplier_info` VARCHAR(255) COMMENT '供应商信息',
  `warehouse_location` VARCHAR(100) COMMENT '仓库位置',
  `issue_description` TEXT COMMENT '问题描述',
  `issue_images` TEXT COMMENT '问题图片（JSON 数组）',
  `return_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要退货：0-否，1-是',
  `return_status` VARCHAR(50) COMMENT '退货状态',
  `return_tracking_no` VARCHAR(100) COMMENT '退货物流单号',
  `replacement_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要换货：0-否，1-是',
  `replacement_product_id` INT COMMENT '替换商品 ID',
  `refund_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '退款金额',
  `quality_check_status` VARCHAR(50) COMMENT '质检状态',
  `quality_check_notes` TEXT COMMENT '质检说明',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_product_exception_record` FOREIGN KEY (`exception_record_id`) REFERENCES `exception_record`(`id`) ON DELETE CASCADE,
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_exception_scenario` (`exception_scenario`),
  INDEX `idx_return_status` (`return_status`),
  INDEX `idx_batch_number` (`batch_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品异常表 - 记录商品相关异常';

-- ============================================================
-- 5. 系统异常表（system_exception）- 记录系统相关异常
-- ============================================================
DROP TABLE IF EXISTS `system_exception`;
CREATE TABLE `system_exception` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `exception_record_id` INT NOT NULL COMMENT '异常主表 ID（外键）',
  `system_module` VARCHAR(100) NOT NULL COMMENT '系统模块：AUTH/PAYMENT/NOTIFICATION/DATABASE/CACHE/API/FILE/OTHER',
  `exception_category` VARCHAR(50) NOT NULL COMMENT '异常分类：CODE_ERROR/CONFIG_ERROR/NETWORK_ERROR/DATABASE_ERROR/SECURITY_ISSUE/PERFORMANCE_ISSUE/OTHER',
  `server_name` VARCHAR(100) COMMENT '服务器名称',
  `server_ip` VARCHAR(50) COMMENT '服务器 IP',
  `service_url` VARCHAR(500) COMMENT '服务 URL',
  `request_method` VARCHAR(20) COMMENT '请求方法：GET/POST/PUT/DELETE',
  `request_params` TEXT COMMENT '请求参数（JSON 格式）',
  `response_code` INT COMMENT '响应代码',
  `response_body` TEXT COMMENT '响应体',
  `execution_time` INT COMMENT '执行时间（毫秒）',
  `memory_usage` INT COMMENT '内存使用（MB）',
  `cpu_usage` DECIMAL(5,2) COMMENT 'CPU 使用率',
  `thread_count` INT COMMENT '线程数',
  `database_connection` VARCHAR(100) COMMENT '数据库连接',
  `error_frequency` INT DEFAULT 1 COMMENT '错误发生次数',
  `first_occurrence` DATETIME COMMENT '首次发生时间',
  `last_occurrence` DATETIME COMMENT '最后发生时间',
  `is_recurring` TINYINT(1) DEFAULT 0 COMMENT '是否重复发生：0-否，1-是',
  `auto_restart_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要自动重启：0-否，1-是',
  `notification_sent` TINYINT(1) DEFAULT 0 COMMENT '是否已发送通知：0-否，1-是',
  `notification_recipients` TEXT COMMENT '通知接收人（JSON 数组）',
  `resolution_steps` TEXT COMMENT '解决步骤',
  `root_cause` TEXT COMMENT '根本原因',
  `preventive_measures` TEXT COMMENT '预防措施',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_system_exception_record` FOREIGN KEY (`exception_record_id`) REFERENCES `exception_record`(`id`) ON DELETE CASCADE,
  INDEX `idx_system_module` (`system_module`),
  INDEX `idx_exception_category` (`exception_category`),
  INDEX `idx_server_name` (`server_name`),
  INDEX `idx_is_recurring` (`is_recurring`),
  INDEX `idx_first_occurrence` (`first_occurrence`),
  INDEX `idx_last_occurrence` (`last_occurrence`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统异常表 - 记录系统相关异常';

-- ============================================================
-- 6. 异常处理规则表（exception_rule）- 存储异常处理规则配置
-- ============================================================
DROP TABLE IF EXISTS `exception_rule`;
CREATE TABLE `exception_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_code` VARCHAR(50) NOT NULL COMMENT '规则代码（唯一标识）',
  `rule_type` VARCHAR(50) NOT NULL COMMENT '规则类型：AUTO_ASSIGN/ESCALATION/NOTIFICATION/COMPENSATION/RESOLUTION',
  `exception_type` VARCHAR(50) COMMENT '适用异常类型：ORDER/SERVICE/PRODUCT/SYSTEM/ALL',
  `exception_level` VARCHAR(50) COMMENT '适用异常等级：INFO/WARNING/ERROR/CRITICAL/ALL',
  `exception_scenario` VARCHAR(100) COMMENT '适用异常场景',
  `priority` INT DEFAULT 0 COMMENT '优先级：数字越大优先级越高',
  `condition_expression` TEXT COMMENT '条件表达式（支持 SpEL 等）',
  `action_type` VARCHAR(50) NOT NULL COMMENT '动作类型：ASSIGN_USER/SEND_EMAIL/SEND_SMS/CREATE_TICKET/AUTO_REFUND/ESCALATE',
  `action_config` TEXT COMMENT '动作配置（JSON 格式）',
  `executor_type` VARCHAR(50) COMMENT '执行者类型：SYSTEM/ROLE/USER',
  `executor_id` INT COMMENT '执行者 ID（角色 ID 或用户 ID）',
  `timeout_minutes` INT COMMENT '超时时间（分钟）',
  `retry_count` INT DEFAULT 0 COMMENT '重试次数',
  `retry_interval` INT DEFAULT 0 COMMENT '重试间隔（秒）',
  `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-否，1-是',
  `is_auto_execute` TINYINT(1) DEFAULT 0 COMMENT '是否自动执行：0-否，1-是',
  `description` TEXT COMMENT '规则描述',
  `example_case` TEXT COMMENT '示例案例',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE INDEX `uk_rule_code` (`rule_code`),
  INDEX `idx_rule_type` (`rule_type`),
  INDEX `idx_exception_type` (`exception_type`),
  INDEX `idx_exception_level` (`exception_level`),
  INDEX `idx_is_active` (`is_active`),
  INDEX `idx_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='异常处理规则表 - 存储异常处理规则配置';

-- ============================================================
-- 7. 异常补偿表（exception_compensation）- 记录异常补偿信息
-- ============================================================
DROP TABLE IF EXISTS `exception_compensation`;
CREATE TABLE `exception_compensation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `exception_record_id` INT NOT NULL COMMENT '异常主表 ID（外键）',
  `compensation_no` VARCHAR(64) NOT NULL COMMENT '补偿编号',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `order_id` INT COMMENT '关联订单 ID',
  `compensation_type` ENUM('REFUND', 'COUPON', 'POINTS', 'DISCOUNT', 'FREE_SERVICE', 'OTHER') NOT NULL COMMENT '补偿类型',
  `compensation_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '补偿金额',
  `coupon_id` INT COMMENT '优惠券 ID',
  `coupon_code` VARCHAR(50) COMMENT '优惠券代码',
  `points_amount` INT DEFAULT 0 COMMENT '积分数量',
  `discount_rate` DECIMAL(5,2) DEFAULT 0 COMMENT '折扣率',
  `free_service_id` INT COMMENT '免费服务 ID',
  `compensation_reason` VARCHAR(255) NOT NULL COMMENT '补偿原因',
  `compensation_description` TEXT COMMENT '补偿描述',
  `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'PROCESSING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING' COMMENT '补偿状态',
  `approved_by` INT COMMENT '审批人 ID',
  `approved_at` DATETIME COMMENT '审批时间',
  `approval_notes` TEXT COMMENT '审批说明',
  `processed_by` INT COMMENT '处理人 ID',
  `processed_at` DATETIME COMMENT '处理时间',
  `process_notes` TEXT COMMENT '处理说明',
  `expiry_date` DATE COMMENT '有效期',
  `is_used` TINYINT(1) DEFAULT 0 COMMENT '是否已使用：0-否，1-是',
  `used_at` DATETIME COMMENT '使用时间',
  `remark` TEXT COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_compensation_exception_record` FOREIGN KEY (`exception_record_id`) REFERENCES `exception_record`(`id`) ON DELETE CASCADE,
  UNIQUE INDEX `uk_compensation_no` (`compensation_no`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_compensation_type` (`compensation_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_is_used` (`is_used`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='异常补偿表 - 记录异常补偿信息';

-- ============================================================
-- 8. 异常审计日志表（exception_audit_log）- 记录所有异常处理操作
-- ============================================================
DROP TABLE IF EXISTS `exception_audit_log`;
CREATE TABLE `exception_audit_log` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `log_no` VARCHAR(64) NOT NULL COMMENT '日志编号',
  `exception_record_id` INT NOT NULL COMMENT '异常主表 ID（外键）',
  `exception_no` VARCHAR(64) NOT NULL COMMENT '异常编号',
  `operation_type` ENUM('CREATE', 'UPDATE', 'DELETE', 'ASSIGN', 'ESCALATE', 'RESOLVE', 'CLOSE', 'REOPEN', 'COMMENT', 'OTHER') NOT NULL COMMENT '操作类型',
  `operator_id` INT COMMENT '操作人 ID',
  `operator_type` ENUM('USER', 'MERCHANT', 'ADMIN', 'SYSTEM') NOT NULL COMMENT '操作人类型',
  `operator_name` VARCHAR(100) COMMENT '操作人名称',
  `operator_ip` VARCHAR(50) COMMENT '操作人 IP',
  `operation_module` VARCHAR(100) COMMENT '操作模块',
  `operation_description` VARCHAR(500) COMMENT '操作描述',
  `before_data` TEXT COMMENT '操作前数据（JSON 格式）',
  `after_data` TEXT COMMENT '操作后数据（JSON 格式）',
  `change_fields` TEXT COMMENT '变更字段（JSON 格式）',
  `remark` TEXT COMMENT '备注',
  `attachment_urls` TEXT COMMENT '附件 URL（JSON 数组）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  CONSTRAINT `fk_audit_exception_record` FOREIGN KEY (`exception_record_id`) REFERENCES `exception_record`(`id`) ON DELETE CASCADE,
  UNIQUE INDEX `uk_log_no` (`log_no`),
  INDEX `idx_exception_no` (`exception_no`),
  INDEX `idx_operation_type` (`operation_type`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_operator_type` (`operator_type`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='异常审计日志表 - 记录所有异常处理操作';

-- ============================================================
-- 恢复外键约束检查
-- ============================================================
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 初始化数据 - 异常处理规则示例
-- ============================================================

-- 插入示例异常处理规则
INSERT INTO `exception_rule` (`rule_name`, `rule_code`, `rule_type`, `exception_type`, `exception_level`, `priority`, `action_type`, `action_config`, `is_active`, `is_auto_execute`, `description`) VALUES
('订单支付失败自动通知', 'ORDER_PAYMENT_NOTIFY', 'NOTIFICATION', 'ORDER', 'ERROR', 100, 'SEND_EMAIL', '{"template": "payment_failed", "recipients": ["user", "merchant"]}', 1, 1, '订单支付失败时自动发送邮件通知用户和商家'),
('严重系统异常自动升级', 'SYSTEM_CRITICAL_ESCALATE', 'ESCALATION', 'SYSTEM', 'CRITICAL', 90, 'ESCALATE', '{"escalation_level": 2, "notify_admin": true}', 1, 1, '严重系统异常自动升级到二级处理'),
('商品缺货自动补偿', 'PRODUCT_STOCK_COMPENSATE', 'COMPENSATION', 'PRODUCT', 'WARNING', 80, 'AUTO_REFUND', '{"refund_type": "full", "coupon_amount": 10}', 1, 1, '商品缺货时自动退款并发放优惠券'),
('服务异常自动分配', 'SERVICE_AUTO_ASSIGN', 'AUTO_ASSIGN', 'SERVICE', 'ERROR', 70, 'ASSIGN_USER', '{"role_id": 3, "round_robin": true}', 1, 1, '服务异常自动分配给客服人员处理'),
('重复异常自动告警', 'RECURRING_EXCEPTION_ALERT', 'NOTIFICATION', 'ALL', 'ALL', 60, 'SEND_SMS', '{"recipients": ["admin"], "threshold": 3}', 1, 1, '同一异常重复发生时发送短信告警');

-- ============================================================
-- 视图 - 异常统计视图
-- ============================================================

-- 异常类型统计视图
CREATE OR REPLACE VIEW `v_exception_type_stats` AS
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

-- 每日异常统计视图
CREATE OR REPLACE VIEW `v_daily_exception_stats` AS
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

-- ============================================================
-- 存储过程 - 异常清理
-- ============================================================

DELIMITER $$

-- 清理已过期的异常记录（保留最近 90 天）
CREATE PROCEDURE `sp_cleanup_old_exceptions`(IN days_to_keep INT)
BEGIN
  DELETE FROM exception_record 
  WHERE occurred_at < DATE_SUB(NOW(), INTERVAL days_to_keep DAY)
    AND status IN ('RESOLVED', 'CLOSED');
END$$

-- 自动分配异常给处理人
CREATE PROCEDURE `sp_auto_assign_exception`(IN p_exception_record_id INT, IN p_handler_id INT)
BEGIN
  UPDATE exception_record 
  SET status = 'PROCESSING',
      resolved_by = p_handler_id,
      updated_at = NOW()
  WHERE id = p_exception_record_id 
    AND status = 'NEW';
    
  INSERT INTO exception_audit_log (log_no, exception_record_id, exception_no, operation_type, operator_id, operator_type, operation_description, created_at)
  VALUES (CONCAT('LOG_', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'), '_', p_exception_record_id), 
          p_exception_record_id, 
          (SELECT exception_no FROM exception_record WHERE id = p_exception_record_id),
          'ASSIGN', 
          p_handler_id, 
          'ADMIN', 
          CONCAT('异常自动分配给处理人 ID:', p_handler_id),
          NOW());
END$$

DELIMITER ;
