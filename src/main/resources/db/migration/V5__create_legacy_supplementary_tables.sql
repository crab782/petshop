-- V5: 旧迁移脚本中定义的补充业务表（不包含已有实体类的表）
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `ab_test_statistics` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `test_id` INT NOT NULL COMMENT '关联 A/B 测试 ID',
  `group_id` INT NOT NULL COMMENT '关联分组 ID',
  `stat_date` DATE NOT NULL COMMENT '统计日期',
  `sample_count` INT NOT NULL DEFAULT 0 COMMENT '样本数量',
  `conversion_count` INT NOT NULL DEFAULT 0 COMMENT '转化数量',
  `conversion_rate` DECIMAL(10,4) DEFAULT 0.0000 COMMENT '转化率',
  `revenue_total` DECIMAL(15,2) DEFAULT 0.00 COMMENT '总收入',
  `revenue_avg` DECIMAL(15,2) DEFAULT 0.00 COMMENT '平均收入',
  `click_count` INT NOT NULL DEFAULT 0 COMMENT '点击次数',
  `click_rate` DECIMAL(10,4) DEFAULT 0.0000 COMMENT '点击率',
  `bounce_count` INT NOT NULL DEFAULT 0 COMMENT '跳出次数',
  `bounce_rate` DECIMAL(10,4) DEFAULT 0.0000 COMMENT '跳出率',
  `retention_count` INT NOT NULL DEFAULT 0 COMMENT '留存数量',
  `retention_rate` DECIMAL(10,4) DEFAULT 0.0000 COMMENT '留存率',
  `custom_metrics` JSON DEFAULT NULL COMMENT '自定义指标（JSON）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_test_group_date` (`test_id`, `group_id`, `stat_date`),
  INDEX `idx_test_id` (`test_id`),
  INDEX `idx_group_id` (`group_id`),
  INDEX `idx_stat_date` (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='A/B 测试统计汇总表';

CREATE TABLE IF NOT EXISTS `approval_step_record` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `workflow_id` BIGINT UNSIGNED NOT NULL COMMENT '审批流程 ID',
    `step_number` INT UNSIGNED NOT NULL COMMENT '步骤序号',
    `step_name` VARCHAR(100) NOT NULL COMMENT '步骤名称',
    `approver_id` BIGINT UNSIGNED NOT NULL COMMENT '审批人 ID',
    `approver_name` VARCHAR(100) DEFAULT NULL COMMENT '审批人名称',
    `action` ENUM('approve', 'reject', 'delegate', 'withdraw', 'transfer') NOT NULL COMMENT '操作类型',
    `comment` VARCHAR(1000) DEFAULT NULL COMMENT '审批意见',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `delegated_to` BIGINT UNSIGNED DEFAULT NULL COMMENT '委托给用户 ID',
    `transferred_to` BIGINT UNSIGNED DEFAULT NULL COMMENT '转交给用户 ID',
    `acted_at` DATETIME DEFAULT NULL COMMENT '操作时间',
    `due_at` DATETIME DEFAULT NULL COMMENT '截止时间',
    `status` ENUM('pending', 'approved', 'rejected', 'delegated', 'transferred', 'skipped') NOT NULL DEFAULT 'pending' COMMENT '步骤状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_workflow_id` (`workflow_id`),
    INDEX `idx_approver_id` (`approver_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_step_number` (`step_number`),
    INDEX `idx_acted_at` (`acted_at`),
    INDEX `idx_workflow_step` (`workflow_id`, `step_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批步骤记录表';

CREATE TABLE IF NOT EXISTS bi_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_date DATE NOT NULL,
    total_users INT DEFAULT 0,
    new_users INT DEFAULT 0,
    total_merchants INT DEFAULT 0,
    new_merchants INT DEFAULT 0,
    total_appointments INT DEFAULT 0,
    completed_appointments INT DEFAULT 0,
    cancelled_appointments INT DEFAULT 0,
    total_product_orders INT DEFAULT 0,
    completed_product_orders INT DEFAULT 0,
    cancelled_product_orders INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    appointment_revenue DECIMAL(15,2) DEFAULT 0.00,
    product_revenue DECIMAL(15,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_stat_date (stat_date),
    KEY idx_date_range (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 每日统计表';

CREATE TABLE IF NOT EXISTS bi_merchant_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    merchant_id INT NOT NULL,
    stat_date DATE NOT NULL,
    total_appointments INT DEFAULT 0,
    completed_appointments INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    total_product_orders INT DEFAULT 0,
    product_revenue DECIMAL(15,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_merchant_date (merchant_id, stat_date),
    KEY idx_merchant_date (merchant_id, stat_date),
    KEY idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 商家每日统计表';

CREATE TABLE IF NOT EXISTS bi_monthly_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_year INT NOT NULL,
    stat_month INT NOT NULL,
    total_users INT DEFAULT 0,
    new_users INT DEFAULT 0,
    total_merchants INT DEFAULT 0,
    new_merchants INT DEFAULT 0,
    total_appointments INT DEFAULT 0,
    completed_appointments INT DEFAULT 0,
    cancelled_appointments INT DEFAULT 0,
    total_product_orders INT DEFAULT 0,
    completed_product_orders INT DEFAULT 0,
    cancelled_product_orders INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    appointment_revenue DECIMAL(15,2) DEFAULT 0.00,
    product_revenue DECIMAL(15,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_stat_year_month (stat_year, stat_month),
    KEY idx_year_month (stat_year, stat_month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 每月统计表';

CREATE TABLE IF NOT EXISTS bi_product_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    merchant_id INT NOT NULL,
    stat_date DATE NOT NULL,
    total_sales INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_product_date (product_id, stat_date),
    KEY idx_product_date (product_id, stat_date),
    KEY idx_merchant_date (merchant_id, stat_date),
    KEY idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 商品每日统计表';

CREATE TABLE IF NOT EXISTS bi_service_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    service_id INT NOT NULL,
    merchant_id INT NOT NULL,
    stat_date DATE NOT NULL,
    total_bookings INT DEFAULT 0,
    completed_bookings INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_service_date (service_id, stat_date),
    KEY idx_service_date (service_id, stat_date),
    KEY idx_merchant_date (merchant_id, stat_date),
    KEY idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 服务每日统计表';

CREATE TABLE IF NOT EXISTS bi_user_behavior_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_date DATE NOT NULL,
    hour INT NOT NULL,
    active_users INT DEFAULT 0,
    new_appointments INT DEFAULT 0,
    new_orders INT DEFAULT 0,
    page_views INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_date_hour (stat_date, hour),
    KEY idx_date_hour (stat_date, hour)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 用户行为统计表';

CREATE TABLE IF NOT EXISTS `chatbot_intent_statistics` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `intent` VARCHAR(100) NOT NULL COMMENT '意图',
    `intent_category` VARCHAR(50) DEFAULT NULL COMMENT '意图分类',
    `total_count` INT NOT NULL DEFAULT 0 COMMENT '总次数',
    `escalated_count` INT NOT NULL DEFAULT 0 COMMENT '转人工次数',
    `helpful_count` INT NOT NULL DEFAULT 0 COMMENT '有帮助次数',
    `useless_count` INT NOT NULL DEFAULT 0 COMMENT '无帮助次数',
    `avg_confidence` DECIMAL(5,2) DEFAULT 0.00 COMMENT '平均置信度',
    `avg_response_time_ms` INT DEFAULT 0 COMMENT '平均响应时间(毫秒)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_date_intent` (`stat_date`, `intent`),
    KEY `idx_intent_stat_date` (`stat_date`),
    KEY `idx_intent_stat_intent` (`intent`),
    KEY `idx_intent_stat_category` (`intent_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='智能客服意图统计表';

CREATE TABLE IF NOT EXISTS `complaint_escalation_rule` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
    `complaint_type` VARCHAR(50) DEFAULT NULL COMMENT '投诉类型',
    `min_level` INT NOT NULL DEFAULT 1 COMMENT '最小升级级别',
    `max_level` INT NOT NULL DEFAULT 3 COMMENT '最大升级级别',
    `trigger_condition` TEXT DEFAULT NULL COMMENT '触发条件 (JSON)',
    `escalation_hours` INT NOT NULL DEFAULT 24 COMMENT '升级时限(小时)',
    `auto_escalate` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否自动升级：0=否 1=是',
    `notify_handlers` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否通知处理人：0=否 1=是',
    `notify_user` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否通知用户：0=否 1=是',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_escalation_rule_type` (`complaint_type`),
    KEY `idx_escalation_rule_status` (`status`),
    KEY `idx_escalation_rule_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投诉升级规则表';

CREATE TABLE IF NOT EXISTS `complaint_handle_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `complaint_id` INT UNSIGNED NOT NULL COMMENT '投诉 ID',
    `action` VARCHAR(50) NOT NULL COMMENT '操作类型：create/assign/process/resolve/close/reject/escalate',
    `from_status` VARCHAR(20) DEFAULT NULL COMMENT '原状态',
    `to_status` VARCHAR(20) DEFAULT NULL COMMENT '新状态',
    `handler_id` INT UNSIGNED DEFAULT NULL COMMENT '处理人 ID',
    `handler_type` VARCHAR(20) DEFAULT NULL COMMENT '处理人类型',
    `content` TEXT DEFAULT NULL COMMENT '操作内容',
    `attachments` TEXT DEFAULT NULL COMMENT '附件 URLs (JSON)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_handle_log_complaint_id` (`complaint_id`),
    KEY `idx_handle_log_action` (`action`),
    KEY `idx_handle_log_handler_id` (`handler_id`),
    KEY `idx_handle_log_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投诉处理记录表';

CREATE TABLE IF NOT EXISTS compliance_dashboard (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '看板 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  pet_registration_rate DECIMAL(5,2) COMMENT '宠物身份备案率（%）',
  pet_chip_rate DECIMAL(5,2) COMMENT '宠物芯片植入率（%）',
  pet_immunity_rate DECIMAL(5,2) COMMENT '宠物免疫接种率（%）',
  qualification_audit_rate DECIMAL(5,2) COMMENT '资质审核通过率（%）',
  tax_compliance_rate DECIMAL(5,2) COMMENT '税务合规率（%）',
  privacy_protection_index DECIMAL(5,2) COMMENT '隐私保护指数（%）',
  data_security_score DECIMAL(5,2) COMMENT '数据安全评分',
  overall_compliance_score DECIMAL(5,2) COMMENT '综合合规评分',
  statistics_date DATE NOT NULL COMMENT '统计日期',
  statistics_period ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly') DEFAULT 'monthly' COMMENT '统计周期',
  risk_count INT DEFAULT 0 COMMENT '风险预警数量',
  resolved_risk_count INT DEFAULT 0 COMMENT '已解决风险数量',
  complaint_count INT DEFAULT 0 COMMENT '投诉数量',
  violation_count INT DEFAULT 0 COMMENT '违规数量',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  UNIQUE KEY uk_merchant_date (merchant_id, statistics_date, statistics_period),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_statistics_date (statistics_date),
  INDEX idx_statistics_period (statistics_period),
  INDEX idx_overall_compliance_score (overall_compliance_score)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='合规看板表';

CREATE TABLE IF NOT EXISTS compliance_report (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '报告 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  report_type ENUM('monthly', 'quarterly', 'yearly', 'special') NOT NULL COMMENT '报告类型',
  report_period VARCHAR(20) NOT NULL COMMENT '报告期间（如 2026-01）',
  report_title VARCHAR(255) NOT NULL COMMENT '报告标题',
  report_data JSON COMMENT '报告数据（JSON 格式）',
  summary TEXT COMMENT '报告摘要',
  compliance_score DECIMAL(5,2) COMMENT '合规评分',
  risk_summary TEXT COMMENT '风险汇总',
  improvement_suggestions TEXT COMMENT '改进建议',
  generated_by INT COMMENT '生成人 ID',
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  is_submitted BOOLEAN DEFAULT FALSE COMMENT '是否已提交',
  submitted_at TIMESTAMP NULL COMMENT '提交时间',
  auditor_id INT COMMENT '审核人 ID',
  audit_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  audit_comment TEXT COMMENT '审核意见',
  audit_at TIMESTAMP NULL COMMENT '审核时间',
  file_url VARCHAR(255) COMMENT '报告文件 URL',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_report_type (report_type),
  INDEX idx_report_period (report_period),
  INDEX idx_generated_at (generated_at),
  INDEX idx_is_submitted (is_submitted),
  INDEX idx_audit_status (audit_status),
  INDEX idx_auditor_id (auditor_id)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='合规报告表';

CREATE TABLE IF NOT EXISTS `coupon_template` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
    `type` VARCHAR(20) NOT NULL COMMENT '优惠券类型：cash/discount/gift/points',
    `value` DECIMAL(10,2) NOT NULL COMMENT '优惠金额/折扣率',
    `min_purchase` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最低消费金额',
    `max_discount` DECIMAL(10,2) DEFAULT NULL COMMENT '最大折扣金额（折扣券适用）',
    `total_quantity` INT NOT NULL DEFAULT 0 COMMENT '发放总量',
    `issued_quantity` INT NOT NULL DEFAULT 0 COMMENT '已发放数量',
    `used_quantity` INT NOT NULL DEFAULT 0 COMMENT '已使用数量',
    `per_limit` INT NOT NULL DEFAULT 1 COMMENT '每人限领数量',
    `valid_type` VARCHAR(20) NOT NULL DEFAULT 'fixed' COMMENT '有效期类型：fixed/days',
    `valid_start` DATETIME DEFAULT NULL COMMENT '有效期开始时间',
    `valid_end` DATETIME DEFAULT NULL COMMENT '有效期结束时间',
    `valid_days` INT DEFAULT NULL COMMENT '有效天数（自领取日起）',
    `applicable_scope` VARCHAR(20) NOT NULL DEFAULT 'all' COMMENT '适用范围：all/merchant/product/category',
    `applicable_merchant_ids` TEXT DEFAULT NULL COMMENT '适用商家 ID 列表（JSON）',
    `applicable_product_ids` TEXT DEFAULT NULL COMMENT '适用商品 ID 列表（JSON）',
    `applicable_category_ids` TEXT DEFAULT NULL COMMENT '适用分类 ID 列表（JSON）',
    `applicable_service_ids` TEXT DEFAULT NULL COMMENT '适用服务 ID 列表（JSON）',
    `receive_channel` VARCHAR(50) DEFAULT 'all' COMMENT '领取渠道：all/app/web/activity',
    `activity_id` INT UNSIGNED DEFAULT NULL COMMENT '关联活动 ID',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '使用说明',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_template_type` (`type`),
    KEY `idx_template_status` (`status`),
    KEY `idx_template_valid_start` (`valid_start`),
    KEY `idx_template_valid_end` (`valid_end`),
    KEY `idx_template_applicable_scope` (`applicable_scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券模板表';

CREATE TABLE IF NOT EXISTS `customer_service_quick_reply` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `agent_id` INT UNSIGNED DEFAULT NULL COMMENT '客服坐席 ID (NULL表示公共)',
    `category` VARCHAR(50) DEFAULT NULL COMMENT '分类',
    `title` VARCHAR(100) NOT NULL COMMENT '标题',
    `content` TEXT NOT NULL COMMENT '内容',
    `use_count` INT NOT NULL DEFAULT 0 COMMENT '使用次数',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_quick_reply_agent_id` (`agent_id`),
    KEY `idx_quick_reply_category` (`category`),
    KEY `idx_quick_reply_status` (`status`),
    KEY `idx_quick_reply_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服快捷回复表';

CREATE TABLE IF NOT EXISTS `customer_service_session_rating` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `session_id` INT UNSIGNED NOT NULL COMMENT '会话 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '评价用户 ID',
    `agent_id` INT UNSIGNED DEFAULT NULL COMMENT '被评价客服 ID',
    `rating` INT NOT NULL COMMENT '评分 (1-5)',
    `satisfaction_rating` INT DEFAULT NULL COMMENT '满意度评分 (1-5)',
    `response_speed_rating` INT DEFAULT NULL COMMENT '响应速度评分 (1-5)',
    `service_attitude_rating` INT DEFAULT NULL COMMENT '服务态度评分 (1-5)',
    `professional_rating` INT DEFAULT NULL COMMENT '专业程度评分 (1-5)',
    `feedback` TEXT DEFAULT NULL COMMENT '用户反馈内容',
    `tags` VARCHAR(255) DEFAULT NULL COMMENT '评价标签 (JSON)',
    `is_anonymous` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否匿名：0=否 1=是',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    UNIQUE KEY `uk_session_rating` (`session_id`),
    KEY `idx_session_rating_user_id` (`user_id`),
    KEY `idx_session_rating_agent_id` (`agent_id`),
    KEY `idx_session_rating_rating` (`rating`),
    KEY `idx_session_rating_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服会话评价详情表';

CREATE TABLE IF NOT EXISTS `customer_service_statistics` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `agent_id` INT UNSIGNED NOT NULL COMMENT '客服坐席 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `total_sessions` INT NOT NULL DEFAULT 0 COMMENT '总会话数',
    `total_messages` INT NOT NULL DEFAULT 0 COMMENT '总消息数',
    `avg_response_time` INT DEFAULT 0 COMMENT '平均响应时间(秒)',
    `avg_session_duration` INT DEFAULT 0 COMMENT '平均会话时长(秒)',
    `satisfaction_rate` DECIMAL(5,2) DEFAULT 0.00 COMMENT '满意度',
    `avg_rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
    `complaint_count` INT NOT NULL DEFAULT 0 COMMENT '投诉数',
    `transfer_count` INT NOT NULL DEFAULT 0 COMMENT '转接数',
    `online_duration` INT DEFAULT 0 COMMENT '在线时长(秒)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_agent_date` (`agent_id`, `stat_date`),
    KEY `idx_statistics_agent_id` (`agent_id`),
    KEY `idx_statistics_date` (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服工作统计表';

CREATE TABLE IF NOT EXISTS data_access_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  user_id INT COMMENT '用户 ID',
  user_type ENUM('user', 'merchant', 'admin') COMMENT '用户类型',
  data_type ENUM('user_info', 'pet_info', 'order_info', 'payment_info', 'health_info', 'other') NOT NULL COMMENT '数据类型',
  data_id INT COMMENT '数据 ID',
  operation_type ENUM('view', 'export', 'modify', 'delete') NOT NULL COMMENT '操作类型',
  access_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '访问时间',
  ip_address VARCHAR(50) COMMENT 'IP 地址',
  user_agent TEXT COMMENT '用户代理',
  request_method VARCHAR(20) COMMENT '请求方法',
  request_url VARCHAR(255) COMMENT '请求 URL',
  access_result ENUM('success', 'failure') DEFAULT 'success' COMMENT '访问结果',
  failure_reason TEXT COMMENT '失败原因',
  session_id VARCHAR(100) COMMENT '会话 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_user_id (user_id),
  INDEX idx_user_type (user_type),
  INDEX idx_data_type (data_type),
  INDEX idx_data_id (data_id),
  INDEX idx_operation_type (operation_type),
  INDEX idx_access_time (access_time),
  INDEX idx_ip_address (ip_address),
  INDEX idx_access_result (access_result)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据访问日志表';

CREATE TABLE IF NOT EXISTS data_masking_rule (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '规则 ID',
  data_type ENUM('user_info', 'merchant_info', 'order_info', 'payment_info') NOT NULL COMMENT '数据类型',
  table_name VARCHAR(100) NOT NULL COMMENT '表名',
  field_name VARCHAR(100) NOT NULL COMMENT '字段名',
  masking_type ENUM('replace', 'hide', 'encrypt', 'hash') NOT NULL COMMENT '脱敏类型：replace-替换，hide-隐藏，encrypt-加密，hash-哈希',
  masking_rule TEXT COMMENT '脱敏规则（如手机号：138****1234）',
  mask_character VARCHAR(10) DEFAULT '*' COMMENT '掩码字符',
  show_prefix INT DEFAULT 3 COMMENT '显示前缀位数',
  show_suffix INT DEFAULT 4 COMMENT '显示后缀位数',
  encryption_algorithm VARCHAR(50) COMMENT '加密算法（如 AES-256）',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  priority INT DEFAULT 0 COMMENT '优先级（数值越大优先级越高）',
  description VARCHAR(255) COMMENT '规则描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_data_type (data_type),
  INDEX idx_table_name (table_name),
  INDEX idx_field_name (field_name),
  INDEX idx_masking_type (masking_type),
  INDEX idx_is_active (is_active),
  INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据脱敏规则表';

CREATE TABLE IF NOT EXISTS `device_alert` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `device_id` BIGINT UNSIGNED NOT NULL COMMENT '设备 ID',
    `alert_type` VARCHAR(50) NOT NULL COMMENT '告警类型：offline/fault/low_battery/abnormal_data/maintenance',
    `alert_level` ENUM('info', 'warning', 'error', 'critical') NOT NULL DEFAULT 'warning' COMMENT '告警级别',
    `alert_code` VARCHAR(50) DEFAULT NULL COMMENT '告警代码',
    `alert_title` VARCHAR(200) NOT NULL COMMENT '告警标题',
    `alert_message` VARCHAR(500) NOT NULL COMMENT '告警信息',
    `alert_data` JSON DEFAULT NULL COMMENT '告警数据 JSON',
    `trigger_value` DECIMAL(15,4) DEFAULT NULL COMMENT '触发值',
    `threshold_value` DECIMAL(15,4) DEFAULT NULL COMMENT '阈值',
    `triggered_at` DATETIME NOT NULL COMMENT '触发时间',
    `recovered_at` DATETIME DEFAULT NULL COMMENT '恢复时间',
    `acknowledged_at` DATETIME DEFAULT NULL COMMENT '确认时间',
    `acknowledged_by` INT UNSIGNED DEFAULT NULL COMMENT '确认人 ID',
    `acknowledge_note` VARCHAR(500) DEFAULT NULL COMMENT '确认备注',
    `resolved_at` DATETIME DEFAULT NULL COMMENT '解决时间',
    `resolved_by` INT UNSIGNED DEFAULT NULL COMMENT '解决人 ID',
    `resolve_note` VARCHAR(500) DEFAULT NULL COMMENT '解决备注',
    `status` ENUM('active', 'acknowledged', 'resolved', 'ignored') NOT NULL DEFAULT 'active' COMMENT '状态',
    `notification_sent` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已发送通知',
    `notification_at` DATETIME DEFAULT NULL COMMENT '通知发送时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_device_id` (`device_id`),
    INDEX `idx_alert_type` (`alert_type`),
    INDEX `idx_alert_level` (`alert_level`),
    INDEX `idx_status` (`status`),
    INDEX `idx_triggered_at` (`triggered_at`),
    INDEX `idx_device_status` (`device_id`, `status`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备告警表';

CREATE TABLE IF NOT EXISTS `device_data_log` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `device_id` BIGINT UNSIGNED NOT NULL COMMENT '设备 ID',
    `data_type` VARCHAR(50) NOT NULL COMMENT '数据类型：transaction/status/monitoring/alert/sensor',
    `data_content` JSON NOT NULL COMMENT '数据内容 JSON',
    `data_value` DECIMAL(15,4) DEFAULT NULL COMMENT '数据数值（用于统计）',
    `unit` VARCHAR(20) DEFAULT NULL COMMENT '数据单位',
    `raw_data` TEXT DEFAULT NULL COMMENT '原始数据',
    `collected_at` DATETIME NOT NULL COMMENT '采集时间',
    `processed_at` DATETIME DEFAULT NULL COMMENT '处理时间',
    `process_status` ENUM('pending', 'processed', 'failed', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
    `process_result` VARCHAR(500) DEFAULT NULL COMMENT '处理结果',
    `error_message` VARCHAR(500) DEFAULT NULL COMMENT '错误信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    INDEX `idx_device_id` (`device_id`),
    INDEX `idx_data_type` (`data_type`),
    INDEX `idx_collected_at` (`collected_at`),
    INDEX `idx_process_status` (`process_status`),
    INDEX `idx_device_collected` (`device_id`, `collected_at`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备数据日志表';

CREATE TABLE IF NOT EXISTS `exception_compensation` (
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
  UNIQUE INDEX `uk_compensation_no` (`compensation_no`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_compensation_type` (`compensation_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_is_used` (`is_used`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='异常补偿表 - 记录异常补偿信息';

CREATE TABLE IF NOT EXISTS `funnel_statistics` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `funnel_id` INT UNSIGNED NOT NULL COMMENT '漏斗 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `stat_type` VARCHAR(20) NOT NULL DEFAULT 'daily' COMMENT '统计类型：daily/weekly/monthly',
    `step_number` TINYINT UNSIGNED NOT NULL COMMENT '步骤编号',
    `step_name` VARCHAR(50) NOT NULL COMMENT '步骤名称',
    `user_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '到达该步骤的用户数',
    `conversion_rate` DECIMAL(8,4) NOT NULL DEFAULT 0.0000 COMMENT '该步骤转化率',
    `drop_off_rate` DECIMAL(8,4) NOT NULL DEFAULT 0.0000 COMMENT '该步骤流失率',
    `avg_time_to_step` INT UNSIGNED DEFAULT NULL COMMENT '到达该步骤的平均时间 (秒)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_funnel_stat` (`funnel_id`, `stat_date`, `stat_type`, `step_number`),
    KEY `idx_stat_funnel_id` (`funnel_id`),
    KEY `idx_stat_date` (`stat_date`),
    KEY `idx_stat_type` (`stat_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转化漏斗统计表';

CREATE TABLE IF NOT EXISTS `gray_release_log` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `release_id` INT NOT NULL COMMENT '关联灰度发布 ID',
  `action_type` ENUM('create', 'start', 'pause', 'resume', 'complete', 'rollback', 'update_percentage', 'update_config') NOT NULL COMMENT '操作类型',
  `action_description` VARCHAR(500) DEFAULT NULL COMMENT '操作描述',
  `old_value` JSON DEFAULT NULL COMMENT '旧值（JSON）',
  `new_value` JSON DEFAULT NULL COMMENT '新值（JSON）',
  `operator_id` INT DEFAULT NULL COMMENT '操作人 ID',
  `operator_type` ENUM('admin', 'system') DEFAULT 'admin' COMMENT '操作人类型',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_release_id` (`release_id`),
  INDEX `idx_action_type` (`action_type`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='灰度发布日志表';

CREATE TABLE IF NOT EXISTS `group_buy_activity` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_no` VARCHAR(50) NOT NULL COMMENT '活动编号',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（NULL 表示平台活动）',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `group_size` INT NOT NULL COMMENT '成团人数',
    `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `max_groups` INT DEFAULT NULL COMMENT '最大成团数',
    `created_groups` INT NOT NULL DEFAULT 0 COMMENT '已成团数',
    `max_join_per_user` INT NOT NULL DEFAULT 1 COMMENT '每人最多参与次数',
    `virtual_groups` INT NOT NULL DEFAULT 0 COMMENT '虚拟成团数（用于冷启动）',
    `auto_join` TINYINT(1) DEFAULT 0 COMMENT '是否自动拼团：0-否，1-是',
    `auto_refund` TINYINT(1) DEFAULT 1 COMMENT '失败是否自动退款：0-否，1-是',
    `refund_hours` INT DEFAULT 24 COMMENT '失败退款时间（小时）',
    `group_valid_hours` INT DEFAULT 24 COMMENT '拼团有效时间（小时）',
    `share_title` VARCHAR(100) DEFAULT NULL COMMENT '分享标题',
    `share_description` VARCHAR(255) DEFAULT NULL COMMENT '分享描述',
    `share_image` VARCHAR(255) DEFAULT NULL COMMENT '分享图片 URL',
    `activity_start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `activity_end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/ongoing/ended/cancelled',
    `description` TEXT DEFAULT NULL COMMENT '活动说明',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图片',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_activity_no` (`activity_no`),
    KEY `idx_group_buy_merchant_id` (`merchant_id`),
    KEY `idx_group_buy_product_id` (`product_id`),
    KEY `idx_group_buy_service_id` (`service_id`),
    KEY `idx_group_buy_status` (`status`),
    KEY `idx_group_buy_time` (`activity_start_time`, `activity_end_time`),
    KEY `idx_group_buy_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团活动表';

CREATE TABLE IF NOT EXISTS `group_buy_member` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `group_no` VARCHAR(50) NOT NULL COMMENT '拼团编号',
    `order_id` INT UNSIGNED NOT NULL COMMENT '拼团订单 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `is_leader` TINYINT(1) DEFAULT 0 COMMENT '是否团长：0-否，1-是',
    `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
    
    UNIQUE KEY `uk_group_member` (`group_no`, `user_id`),
    KEY `idx_group_member_group_no` (`group_no`),
    KEY `idx_group_member_order_id` (`order_id`),
    KEY `idx_group_member_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团成员表';

CREATE TABLE IF NOT EXISTS `group_buy_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_id` INT UNSIGNED NOT NULL COMMENT '拼团活动 ID',
    `group_no` VARCHAR(50) NOT NULL COMMENT '拼团编号',
    `order_no` VARCHAR(50) NOT NULL COMMENT '订单编号',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
    `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
    `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    `is_leader` TINYINT(1) DEFAULT 0 COMMENT '是否团长：0-否，1-是',
    `group_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '拼团状态：pending/success/failed',
    `order_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '订单状态：pending/paid/completed/cancelled/refunded',
    `group_success_time` DATETIME DEFAULT NULL COMMENT '成团成功时间',
    `group_fail_time` DATETIME DEFAULT NULL COMMENT '拼团失败时间',
    `refund_time` DATETIME DEFAULT NULL COMMENT '退款时间',
    `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_group_order_activity_id` (`activity_id`),
    KEY `idx_group_order_group_no` (`group_no`),
    KEY `idx_group_order_user_id` (`user_id`),
    KEY `idx_group_order_merchant_id` (`merchant_id`),
    KEY `idx_group_order_group_status` (`group_status`),
    KEY `idx_group_order_order_status` (`order_status`),
    KEY `idx_group_order_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团订单表';

CREATE TABLE IF NOT EXISTS `knowledge_article_collection` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '收藏 ID',
  `article_id` INT NOT NULL COMMENT '文章 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `user_name` VARCHAR(50) COMMENT '用户姓名',
  `collection_folder` VARCHAR(100) COMMENT '收藏夹名称',
  `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '是否已删除（软删除）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_article_user` (`article_id`, `user_id`),
  KEY `idx_article_id` (`article_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_collection_folder` (`collection_folder`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章收藏表';

CREATE TABLE IF NOT EXISTS `knowledge_article_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  `article_id` INT NOT NULL COMMENT '文章 ID',
  `article_no` VARCHAR(50) COMMENT '文章编号（冗余字段）',
  `log_type` VARCHAR(50) NOT NULL COMMENT '日志类型（create-创建，edit-编辑，publish-发布，archive-归档，delete-删除，view-浏览，like-点赞，collect-收藏，comment-评论，download-下载，share-分享，rate-评分）',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `operator_name` VARCHAR(50) NOT NULL COMMENT '操作人姓名',
  `operator_department` VARCHAR(100) COMMENT '操作人部门',
  `action` VARCHAR(50) COMMENT '操作动作',
  `old_value` TEXT COMMENT '旧值（JSON 格式）',
  `new_value` TEXT COMMENT '新值（JSON 格式）',
  `content` TEXT COMMENT '日志内容',
  `rating` INT COMMENT '评分（1-5 分）',
  `comment` VARCHAR(1000) COMMENT '评论内容',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `device_info` VARCHAR(200) COMMENT '设备信息',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY `idx_article_id` (`article_id`),
  KEY `idx_article_no` (`article_no`),
  KEY `idx_log_type` (`log_type`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章操作日志表';

CREATE TABLE IF NOT EXISTS `knowledge_article_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '关联 ID',
  `article_id` INT NOT NULL COMMENT '文章 ID',
  `tag_id` INT NOT NULL COMMENT '标签 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_article_tag` (`article_id`, `tag_id`),
  KEY `idx_article_id` (`article_id`),
  KEY `idx_tag_id` (`tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章标签关联表';

CREATE TABLE IF NOT EXISTS `knowledge_comment` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `article_id` BIGINT UNSIGNED NOT NULL COMMENT '文章 ID',
    `user_id` BIGINT UNSIGNED NOT NULL COMMENT '评论人 ID',
    `user_name` VARCHAR(100) DEFAULT NULL COMMENT '评论人名称',
    `content` VARCHAR(1000) NOT NULL COMMENT '评论内容',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父评论 ID（用于回复）',
    `like_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞次数',
    `is_edited` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已编辑',
    `edited_at` DATETIME DEFAULT NULL COMMENT '编辑时间',
    `status` ENUM('normal', 'hidden', 'deleted') NOT NULL DEFAULT 'normal' COMMENT '评论状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_article_id` (`article_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库评论表';

CREATE TABLE IF NOT EXISTS `live_activity` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_no` VARCHAR(50) NOT NULL COMMENT '活动编号',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（NULL 表示平台活动）',
    `anchor_id` INT UNSIGNED DEFAULT NULL COMMENT '主播 ID',
    `anchor_name` VARCHAR(50) DEFAULT NULL COMMENT '主播名称',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图片',
    `stream_url` VARCHAR(255) DEFAULT NULL COMMENT '直播流地址',
    `push_url` VARCHAR(255) DEFAULT NULL COMMENT '推流地址',
    `live_start_time` DATETIME NOT NULL COMMENT '直播开始时间',
    `live_end_time` DATETIME DEFAULT NULL COMMENT '直播结束时间',
    `activity_start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `activity_end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/live/ended/cancelled',
    `viewer_count` INT NOT NULL DEFAULT 0 COMMENT '观看人数',
    `like_count` INT NOT NULL DEFAULT 0 COMMENT '点赞数',
    `product_ids` TEXT DEFAULT NULL COMMENT '关联商品 ID 列表（JSON）',
    `service_ids` TEXT DEFAULT NULL COMMENT '关联服务 ID 列表（JSON）',
    `coupon_ids` TEXT DEFAULT NULL COMMENT '关联优惠券 ID 列表（JSON）',
    `description` TEXT DEFAULT NULL COMMENT '活动说明',
    `share_title` VARCHAR(100) DEFAULT NULL COMMENT '分享标题',
    `share_description` VARCHAR(255) DEFAULT NULL COMMENT '分享描述',
    `share_image` VARCHAR(255) DEFAULT NULL COMMENT '分享图片 URL',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_activity_no` (`activity_no`),
    KEY `idx_live_merchant_id` (`merchant_id`),
    KEY `idx_live_anchor_id` (`anchor_id`),
    KEY `idx_live_status` (`status`),
    KEY `idx_live_time` (`live_start_time`, `live_end_time`),
    KEY `idx_live_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='直播活动表';

CREATE TABLE IF NOT EXISTS `live_product` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `live_id` INT UNSIGNED NOT NULL COMMENT '直播活动 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `live_price` DECIMAL(10,2) DEFAULT NULL COMMENT '直播价格',
    `original_price` DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
    `stock` INT DEFAULT NULL COMMENT '直播库存',
    `sold_quantity` INT NOT NULL DEFAULT 0 COMMENT '已售数量',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_live_product_live_id` (`live_id`),
    KEY `idx_live_product_product_id` (`product_id`),
    KEY `idx_live_product_service_id` (`service_id`),
    KEY `idx_live_product_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='直播商品表';

CREATE TABLE IF NOT EXISTS `member_benefit` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `benefit_name` VARCHAR(100) NOT NULL COMMENT '权益名称',
    `benefit_code` VARCHAR(50) NOT NULL COMMENT '权益代码',
    `benefit_type` VARCHAR(50) NOT NULL COMMENT '权益类型：discount/coupon/points/service/gift',
    `benefit_value` DECIMAL(10,2) DEFAULT NULL COMMENT '权益值',
    `benefit_icon` VARCHAR(255) DEFAULT NULL COMMENT '权益图标',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '权益描述',
    `applicable_levels` TEXT DEFAULT NULL COMMENT '适用等级 ID 列表（JSON）',
    `usage_limit` INT DEFAULT NULL COMMENT '使用次数限制',
    `valid_days` INT DEFAULT NULL COMMENT '有效天数',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_benefit_code` (`benefit_code`),
    KEY `idx_member_benefit_type` (`benefit_type`),
    KEY `idx_member_benefit_sort` (`sort`),
    KEY `idx_member_benefit_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益表';

CREATE TABLE IF NOT EXISTS `member_benefit_record` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_member_id` INT UNSIGNED NOT NULL COMMENT '用户会员 ID',
    `benefit_id` INT UNSIGNED NOT NULL COMMENT '权益 ID',
    `benefit_name` VARCHAR(100) NOT NULL COMMENT '权益名称',
    `benefit_type` VARCHAR(50) NOT NULL COMMENT '权益类型',
    `benefit_value` DECIMAL(10,2) DEFAULT NULL COMMENT '权益值',
    `use_time` DATETIME NOT NULL COMMENT '使用时间',
    `order_id` INT UNSIGNED DEFAULT NULL COMMENT '关联订单 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'used' COMMENT '状态：used/cancelled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_benefit_record_user_member_id` (`user_member_id`),
    KEY `idx_benefit_record_benefit_id` (`benefit_id`),
    KEY `idx_benefit_record_use_time` (`use_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益记录表';

CREATE TABLE IF NOT EXISTS `member_level` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `level_name` VARCHAR(50) NOT NULL COMMENT '等级名称',
    `level_code` VARCHAR(20) NOT NULL COMMENT '等级代码：V1/V2/V3/V4/V5',
    `level_icon` VARCHAR(255) DEFAULT NULL COMMENT '等级图标',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '等级描述',
    `min_points` INT NOT NULL DEFAULT 0 COMMENT '升级所需积分',
    `min_consumption` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '升级所需消费金额',
    `discount_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '折扣率（0.85=85折）',
    `points_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '积分倍数（1.5=1.5倍积分）',
    `upgrade_reward_points` INT DEFAULT 0 COMMENT '升级奖励积分',
    `upgrade_reward_coupon_id` INT UNSIGNED DEFAULT NULL COMMENT '升级奖励优惠券 ID',
    `birthday_bonus` DECIMAL(10,2) DEFAULT 0.00 COMMENT '生日礼金',
    `birthday_points` INT DEFAULT 0 COMMENT '生日积分',
    `monthly_coupon_ids` TEXT DEFAULT NULL COMMENT '每月优惠券 ID 列表（JSON）',
    `exclusive_services` TEXT DEFAULT NULL COMMENT '专属服务（JSON）',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_level_code` (`level_code`),
    KEY `idx_member_level_sort` (`sort`),
    KEY `idx_member_level_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

CREATE TABLE IF NOT EXISTS `member_points_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_member_id` INT UNSIGNED NOT NULL COMMENT '用户会员 ID',
    `change_type` VARCHAR(50) NOT NULL COMMENT '变动类型：earn/use/adjust/expire/refund',
    `change_amount` INT NOT NULL COMMENT '变动积分（正数增加，负数减少）',
    `balance_before` INT NOT NULL COMMENT '变动前积分',
    `balance_after` INT NOT NULL COMMENT '变动后积分',
    `source_type` VARCHAR(50) DEFAULT NULL COMMENT '来源类型：consumption/activity/refund/manual/signin',
    `source_id` INT UNSIGNED DEFAULT NULL COMMENT '来源 ID',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '变动说明',
    `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_points_log_user_member_id` (`user_member_id`),
    KEY `idx_points_log_change_type` (`change_type`),
    KEY `idx_points_log_source` (`source_type`, `source_id`),
    KEY `idx_points_log_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分流水表';

CREATE TABLE IF NOT EXISTS `merchant_qualification_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '审核历史 ID',
  `qualification_id` INT NOT NULL COMMENT '资质 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `audit_result` VARCHAR(20) NOT NULL COMMENT '审核结果：approved（通过）/ rejected（拒绝）',
  `audit_opinion` TEXT COMMENT '审核意见',
  `rejection_reason` VARCHAR(255) COMMENT '拒绝原因',
  `auditor_id` INT NOT NULL COMMENT '审核人 ID',
  `auditor_name` VARCHAR(50) COMMENT '审核人姓名',
  `audit_time` DATETIME NOT NULL COMMENT '审核时间',
  `before_image_urls` TEXT COMMENT '审核前图片 URL',
  `after_image_urls` TEXT COMMENT '审核后图片 URL',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `remark` VARCHAR(255) COMMENT '备注',
  
  INDEX `idx_qualification_id` (`qualification_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_audit_time` (`audit_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户资质审核历史表';

CREATE TABLE IF NOT EXISTS merchant_region_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '配置 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  default_language VARCHAR(10) COMMENT '默认语言',
  default_currency VARCHAR(10) COMMENT '默认货币',
  supported_languages TEXT COMMENT '支持的语言（JSON 数组）',
  supported_currencies TEXT COMMENT '支持的货币（JSON 数组）',
  payment_methods TEXT COMMENT '支持的支付方式（JSON 数组）',
  shipping_methods TEXT COMMENT '支持的配送方式（JSON 数组）',
  tax_registration_number VARCHAR(100) COMMENT '税务登记号',
  business_license VARCHAR(100) COMMENT '营业执照号',
  local_contact_name VARCHAR(100) COMMENT '本地联系人',
  local_contact_phone VARCHAR(50) COMMENT '本地联系电话',
  local_contact_email VARCHAR(100) COMMENT '本地联系邮箱',
  local_address TEXT COMMENT '本地地址',
  compliance_status ENUM('pending', 'approved', 'rejected', 'suspended') DEFAULT 'pending' COMMENT '合规状态',
  compliance_notes TEXT COMMENT '合规备注',
  approved_at TIMESTAMP NULL COMMENT '批准时间',
  approved_by INT COMMENT '批准人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_merchant_region (merchant_id, region_code),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_region_code (region_code),
  INDEX idx_is_active (is_active),
  INDEX idx_compliance_status (compliance_status),
  INDEX idx_created_at (created_at)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家地域配置表';

CREATE TABLE IF NOT EXISTS `merchant_tier_history` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '历史记录 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `old_tier_id` INT COMMENT '原分层 ID',
  `new_tier_id` INT NOT NULL COMMENT '新分层 ID',
  `change_type` VARCHAR(50) NOT NULL COMMENT '变更类型：upgrade（升级）/ downgrade（降级）/ initial（初始）',
  `change_reason` VARCHAR(255) COMMENT '变更原因',
  `changed_by` INT COMMENT '操作人 ID（系统自动则为 NULL）',
  `changed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  `remark` VARCHAR(255) COMMENT '备注',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_changed_at` (`changed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户分层历史记录表';

CREATE TABLE IF NOT EXISTS `oa_meeting_attendee` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '参会 ID',
  `meeting_id` INT NOT NULL COMMENT '会议 ID',
  `attendee_id` INT NOT NULL COMMENT '参会人员 ID',
  `attendee_name` VARCHAR(50) NOT NULL COMMENT '参会人员姓名',
  `attendee_department` VARCHAR(100) COMMENT '参会人员部门',
  `attendee_type` ENUM('required', 'optional', 'cc') DEFAULT 'required' COMMENT '参会类型（required-必须，optional-可选，cc-抄送）',
  `attendee_status` ENUM('pending', 'accepted', 'rejected', 'tentative') DEFAULT 'pending' COMMENT '参会状态',
  `reply_time` DATETIME COMMENT '回复时间',
  `signin_status` ENUM('not_signed', 'signed') DEFAULT 'not_signed' COMMENT '签到状态',
  `signin_time` DATETIME COMMENT '签到时间',
  `signin_ip` VARCHAR(50) COMMENT '签到 IP 地址',
  `feedback` VARCHAR(500) COMMENT '参会反馈',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_meeting_attendee` (`meeting_id`, `attendee_id`),
  KEY `idx_meeting_id` (`meeting_id`),
  KEY `idx_attendee_id` (`attendee_id`),
  KEY `idx_attendee_status` (`attendee_status`),
  KEY `idx_signin_status` (`signin_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议参会人员表';

CREATE TABLE IF NOT EXISTS `order_exception` (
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
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_order_type` (`order_type`),
  INDEX `idx_exception_scenario` (`exception_scenario`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_is_urgent` (`is_urgent`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单异常表 - 记录订单相关异常';

CREATE TABLE IF NOT EXISTS privacy_policy (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '政策 ID',
  version VARCHAR(20) NOT NULL COMMENT '版本号（如 v1.0.0）',
  title VARCHAR(255) NOT NULL COMMENT '政策标题',
  content TEXT NOT NULL COMMENT '政策内容',
  summary TEXT COMMENT '政策摘要',
  effective_date DATE NOT NULL COMMENT '生效日期',
  is_current BOOLEAN DEFAULT FALSE COMMENT '是否当前有效版本',
  previous_version_id INT COMMENT '上一版本 ID',
  change_log TEXT COMMENT '变更日志',
  created_by INT COMMENT '创建人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_version (version),
  INDEX idx_effective_date (effective_date),
  INDEX idx_is_current (is_current),
  INDEX idx_created_at (created_at)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='隐私政策表';

CREATE TABLE IF NOT EXISTS `product_exception` (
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
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_exception_scenario` (`exception_scenario`),
  INDEX `idx_return_status` (`return_status`),
  INDEX `idx_batch_number` (`batch_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品异常表 - 记录商品相关异常';

CREATE TABLE IF NOT EXISTS `product_review_helpful` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `review_id` INT NOT NULL COMMENT '评价 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `is_helpful` TINYINT(1) NOT NULL COMMENT '是否有用 (1-有用，0-无用)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_review_user` (`review_id`, `user_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价有用性记录表';

CREATE TABLE IF NOT EXISTS `product_review_tag_relation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `review_id` INT NOT NULL COMMENT '评价 ID',
  `tag_id` INT NOT NULL COMMENT '标签 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_review_tag` (`review_id`, `tag_id`),
  KEY `idx_tag_id` (`tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价标签关联表';

CREATE TABLE IF NOT EXISTS `provider_api_log` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `provider_id` BIGINT UNSIGNED NOT NULL COMMENT '服务商 ID',
    `integration_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '集成配置 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `request_id` VARCHAR(50) DEFAULT NULL COMMENT '请求 ID（唯一标识）',
    `api_name` VARCHAR(100) NOT NULL COMMENT 'API 名称',
    `api_endpoint` VARCHAR(255) NOT NULL COMMENT 'API 端点',
    `http_method` ENUM('GET', 'POST', 'PUT', 'DELETE', 'PATCH') NOT NULL COMMENT 'HTTP 方法',
    `request_headers` JSON DEFAULT NULL COMMENT '请求头 JSON',
    `request_body` TEXT DEFAULT NULL COMMENT '请求体',
    `response_status` INT DEFAULT NULL COMMENT 'HTTP 响应状态码',
    `response_headers` JSON DEFAULT NULL COMMENT '响应头 JSON',
    `response_body` TEXT DEFAULT NULL COMMENT '响应体',
    `response_time` INT UNSIGNED DEFAULT NULL COMMENT '响应时间（毫秒）',
    `is_success` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否成功',
    `error_code` VARCHAR(50) DEFAULT NULL COMMENT '错误代码',
    `error_message` VARCHAR(500) DEFAULT NULL COMMENT '错误信息',
    `retry_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '重试次数',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT '客户端 IP',
    `user_agent` VARCHAR(255) DEFAULT NULL COMMENT '用户代理',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    INDEX `idx_provider_id` (`provider_id`),
    INDEX `idx_integration_id` (`integration_id`),
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_request_id` (`request_id`),
    INDEX `idx_api_name` (`api_name`),
    INDEX `idx_is_success` (`is_success`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_provider_created` (`provider_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务商 API 调用日志表';

CREATE TABLE IF NOT EXISTS qualification (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '资质 ID',
  merchant_id INT COMMENT '商家 ID',
  user_id INT COMMENT '用户 ID',
  type ENUM('shop', 'vet', 'supplier', 'live') NOT NULL COMMENT '资质类型：shop-店铺，vet-兽医，supplier-供应商，live-活体',
  name VARCHAR(255) NOT NULL COMMENT '资质名称',
  license_number VARCHAR(100) NOT NULL COMMENT '证照编号',
  legal_person VARCHAR(100) COMMENT '法人/负责人',
  registered_address VARCHAR(255) COMMENT '注册地址',
  business_scope TEXT COMMENT '经营范围',
  registered_capital DECIMAL(12,2) COMMENT '注册资本（万元）',
  issue_date DATE COMMENT '发证日期',
  expiry_date DATE COMMENT '到期日期',
  issuing_authority VARCHAR(255) COMMENT '发证机关',
  status ENUM('pending', 'initial_audit', 'review', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  audit_reject_reason TEXT COMMENT '驳回原因',
  certificates TEXT COMMENT '资质附件（多张图片 URL，逗号分隔）',
  remark TEXT COMMENT '备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_user_id (user_id),
  INDEX idx_type (type),
  INDEX idx_license_number (license_number),
  INDEX idx_status (status),
  INDEX idx_expiry_date (expiry_date),
  INDEX idx_created_at (created_at)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质表';

CREATE TABLE IF NOT EXISTS qualification_audit (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '审核 ID',
  qualification_id INT NOT NULL COMMENT '资质 ID',
  auditor_id INT NOT NULL COMMENT '审核人 ID（平台管理员）',
  auditor_name VARCHAR(100) COMMENT '审核人姓名',
  audit_stage ENUM('initial', 'review') NOT NULL COMMENT '审核阶段：initial-初审，review-复审',
  audit_result ENUM('approved', 'rejected') NOT NULL COMMENT '审核结果',
  audit_comment TEXT COMMENT '审核意见',
  audit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '审核时间',
  next_auditor_id INT COMMENT '下一审核人 ID（复审时使用）',
  rejection_reason TEXT COMMENT '驳回原因',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_qualification_id (qualification_id),
  INDEX idx_auditor_id (auditor_id),
  INDEX idx_audit_stage (audit_stage),
  INDEX idx_audit_result (audit_result),
  INDEX idx_audit_date (audit_date),
  INDEX idx_next_auditor_id (next_auditor_id)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质审核表';

CREATE TABLE IF NOT EXISTS qualification_log (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  qualification_id INT NOT NULL COMMENT '资质 ID',
  operator_id INT NOT NULL COMMENT '操作人 ID',
  operator_name VARCHAR(100) COMMENT '操作人姓名',
  operation_type ENUM('create', 'submit', 'modify', 'audit', 'approve', 'reject', 'renew', 'cancel') NOT NULL COMMENT '操作类型',
  operation_detail TEXT COMMENT '操作详情',
  operation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  ip_address VARCHAR(50) COMMENT '操作 IP',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_qualification_id (qualification_id),
  INDEX idx_operator_id (operator_id),
  INDEX idx_operation_type (operation_type),
  INDEX idx_operation_date (operation_date)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质日志表';

CREATE TABLE IF NOT EXISTS `recommendation_metrics` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `strategy_id` INT UNSIGNED NOT NULL COMMENT '策略 ID',
    `scene_code` VARCHAR(50) NOT NULL COMMENT '场景代码',
    `metric_date` DATE NOT NULL COMMENT '统计日期',
    `metric_hour` TINYINT DEFAULT NULL COMMENT '统计小时 (0-23，小时级统计时使用)',
    `metric_type` VARCHAR(30) NOT NULL COMMENT '指标类型：daily/hourly',
    `exposure_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '曝光次数',
    `click_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点击次数',
    `conversion_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '转化次数',
    `conversion_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT '转化金额',
    `unique_users` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '独立用户数',
    `avg_position` DECIMAL(6,2) DEFAULT NULL COMMENT '平均点击位置',
    `ctr` DECIMAL(8,6) DEFAULT 0.000000 COMMENT '点击率 (CTR)',
    `cvr` DECIMAL(8,6) DEFAULT 0.000000 COMMENT '转化率 (CVR)',
    `gmv` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT 'GMV',
    `roi` DECIMAL(10,4) DEFAULT NULL COMMENT 'ROI',
    `ab_group` VARCHAR(20) DEFAULT NULL COMMENT 'A/B 测试分组',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_strategy_scene_date` (`strategy_id`, `scene_code`, `metric_date`, `metric_hour`, `metric_type`, `ab_group`),
    KEY `idx_metrics_strategy_id` (`strategy_id`),
    KEY `idx_metrics_scene_code` (`scene_code`),
    KEY `idx_metrics_date` (`metric_date`),
    KEY `idx_metrics_type` (`metric_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐效果统计表';

CREATE TABLE IF NOT EXISTS `refund_config` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '配置 ID',
  `config_key` VARCHAR(50) NOT NULL COMMENT '配置键',
  `config_value` TEXT NOT NULL COMMENT '配置值 (JSON 格式)',
  `description` VARCHAR(200) COMMENT '配置描述',
  `enabled` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款配置表';

CREATE TABLE IF NOT EXISTS `refund_evidence` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '证据 ID',
  `refund_id` INT NOT NULL COMMENT '退款申请 ID',
  `evidence_type` VARCHAR(20) NOT NULL COMMENT '证据类型 (IMAGE/VIDEO/DOCUMENT/MESSAGE)',
  `evidence_url` VARCHAR(500) NOT NULL COMMENT '证据 URL',
  `description` VARCHAR(500) COMMENT '证据描述',
  `submitted_by` INT NOT NULL COMMENT '提交人 ID',
  `submitted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
  PRIMARY KEY (`id`),
  KEY `idx_refund_id` (`refund_id`),
  KEY `idx_evidence_type` (`evidence_type`),
  KEY `idx_submitted_by` (`submitted_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款证据表';

CREATE TABLE IF NOT EXISTS region_shipping_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '配置 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  shipping_method VARCHAR(50) NOT NULL COMMENT '配送方式（如 standard, express, same_day）',
  shipping_name VARCHAR(100) NOT NULL COMMENT '配送方式名称',
  shipping_type ENUM('standard', 'express', 'same_day', 'next_day', 'scheduled', 'pickup') NOT NULL COMMENT '配送类型',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  is_default BOOLEAN DEFAULT FALSE COMMENT '是否默认配送方式',
  base_fee DECIMAL(10,2) COMMENT '基础运费',
  free_threshold DECIMAL(10,2) COMMENT '免运费门槛',
  weight_rate DECIMAL(10,4) COMMENT '重量费率（元/kg）',
  volume_rate DECIMAL(10,4) COMMENT '体积费率（元/m³）',
  min_days INT COMMENT '最小配送天数',
  max_days INT COMMENT '最大配送天数',
  cutoff_time TIME COMMENT '截单时间',
  supported_areas TEXT COMMENT '支持配送区域（JSON 数组）',
  excluded_areas TEXT COMMENT '不支持配送区域（JSON 数组）',
  description TEXT COMMENT '配送方式描述',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_region_shipping (region_code, shipping_method),
  INDEX idx_region_code (region_code),
  INDEX idx_shipping_method (shipping_method),
  INDEX idx_is_active (is_active),
  INDEX idx_is_default (is_default),
  INDEX idx_sort_order (sort_order)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地区配送配置表';

CREATE TABLE IF NOT EXISTS region_tax_rule (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '税务规则 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  tax_type ENUM('vat', 'gst', 'sales_tax', 'service_tax', 'import_tax', 'other') NOT NULL COMMENT '税种',
  tax_name VARCHAR(100) NOT NULL COMMENT '税种名称',
  tax_code VARCHAR(50) COMMENT '税种代码',
  tax_rate DECIMAL(5,2) NOT NULL COMMENT '税率（%）',
  is_compound BOOLEAN DEFAULT FALSE COMMENT '是否复合税',
  compound_base_tax_id INT COMMENT '复合税基础税 ID',
  min_taxable_amount DECIMAL(10,2) COMMENT '最小应税金额',
  max_taxable_amount DECIMAL(10,2) COMMENT '最大应税金额',
  exemption_threshold DECIMAL(10,2) COMMENT '免税门槛',
  is_reverse_charge BOOLEAN DEFAULT FALSE COMMENT '是否反向征收',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  effective_date DATE COMMENT '生效日期',
  expiry_date DATE COMMENT '失效日期',
  applicable_categories TEXT COMMENT '适用商品分类（JSON 数组）',
  exempt_categories TEXT COMMENT '免税商品分类（JSON 数组）',
  description TEXT COMMENT '税务规则描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_region_code (region_code),
  INDEX idx_tax_type (tax_type),
  INDEX idx_tax_code (tax_code),
  INDEX idx_is_active (is_active),
  INDEX idx_effective_date (effective_date),
  INDEX idx_created_at (created_at)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地区税务规则表';

CREATE TABLE IF NOT EXISTS `seckill_activity` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_no` VARCHAR(50) NOT NULL COMMENT '活动编号',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（NULL 表示平台活动）',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `seckill_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `total_quantity` INT NOT NULL COMMENT '秒杀总数量',
    `sold_quantity` INT NOT NULL DEFAULT 0 COMMENT '已售数量',
    `limit_per_user` INT NOT NULL DEFAULT 1 COMMENT '每人限购数量',
    `seckill_start_time` DATETIME NOT NULL COMMENT '秒杀开始时间',
    `seckill_end_time` DATETIME NOT NULL COMMENT '秒杀结束时间',
    `activity_start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `activity_end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/ongoing/ended/cancelled',
    `anti_bot_enabled` TINYINT(1) DEFAULT 0 COMMENT '是否启用防刷：0-否，1-是',
    `captcha_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要验证码：0-否，1-是',
    `purchase_limit` INT DEFAULT NULL COMMENT '购买限制（分钟内）',
    `purchase_limit_count` INT DEFAULT NULL COMMENT '购买限制数量',
    `description` TEXT DEFAULT NULL COMMENT '活动说明',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图片',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_activity_no` (`activity_no`),
    KEY `idx_seckill_merchant_id` (`merchant_id`),
    KEY `idx_seckill_product_id` (`product_id`),
    KEY `idx_seckill_service_id` (`service_id`),
    KEY `idx_seckill_status` (`status`),
    KEY `idx_seckill_time` (`seckill_start_time`, `seckill_end_time`),
    KEY `idx_seckill_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='秒杀活动表';

CREATE TABLE IF NOT EXISTS `seckill_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `seckill_id` INT UNSIGNED NOT NULL COMMENT '秒杀活动 ID',
    `order_no` VARCHAR(50) NOT NULL COMMENT '订单编号',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
    `seckill_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
    `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/paid/completed/cancelled/refunded',
    `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
    `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
    `cancelled_at` DATETIME DEFAULT NULL COMMENT '取消时间',
    `refund_at` DATETIME DEFAULT NULL COMMENT '退款时间',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `user_agent` VARCHAR(255) DEFAULT NULL COMMENT '用户代理',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_seckill_order_seckill_id` (`seckill_id`),
    KEY `idx_seckill_order_user_id` (`user_id`),
    KEY `idx_seckill_order_merchant_id` (`merchant_id`),
    KEY `idx_seckill_order_status` (`status`),
    KEY `idx_seckill_order_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='秒杀订单表';

CREATE TABLE IF NOT EXISTS `service_exception` (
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
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_exception_scenario` (`exception_scenario`),
  INDEX `idx_scheduled_time` (`scheduled_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务异常表 - 记录服务相关异常';

CREATE TABLE IF NOT EXISTS `system_exception` (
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
  INDEX `idx_system_module` (`system_module`),
  INDEX `idx_exception_category` (`exception_category`),
  INDEX `idx_server_name` (`server_name`),
  INDEX `idx_is_recurring` (`is_recurring`),
  INDEX `idx_first_occurrence` (`first_occurrence`),
  INDEX `idx_last_occurrence` (`last_occurrence`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统异常表 - 记录系统相关异常';

CREATE TABLE IF NOT EXISTS tax_declaration (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '申报 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  tax_type ENUM('vat', 'income_tax', 'service_tax', 'other') NOT NULL COMMENT '税种：vat-增值税，income_tax-所得税，service_tax-营业税',
  declaration_period VARCHAR(20) NOT NULL COMMENT '申报期间（如 2026-01）',
  declaration_amount DECIMAL(12,2) COMMENT '申报金额',
  tax_amount DECIMAL(12,2) COMMENT '税额',
  tax_rate DECIMAL(5,4) COMMENT '税率',
  taxable_income DECIMAL(12,2) COMMENT '应纳税所得额',
  deduction_amount DECIMAL(12,2) COMMENT '减免金额',
  actual_tax DECIMAL(12,2) COMMENT '实缴税额',
  status ENUM('draft', 'submitted', 'audited', 'paid', 'overdue') DEFAULT 'draft' COMMENT '申报状态',
  declaration_date DATE COMMENT '申报日期',
  deadline DATE COMMENT '截止日期',
  payment_date DATE COMMENT '缴纳日期',
  payment_voucher VARCHAR(255) COMMENT '缴款凭证 URL',
  auditor_id INT COMMENT '审核人 ID',
  audit_date DATE COMMENT '审核日期',
  audit_comment TEXT COMMENT '审核意见',
  remark TEXT COMMENT '备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_tax_type (tax_type),
  INDEX idx_declaration_period (declaration_period),
  INDEX idx_status (status),
  INDEX idx_declaration_date (declaration_date),
  INDEX idx_deadline (deadline),
  INDEX idx_auditor_id (auditor_id)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务申报表';

CREATE TABLE IF NOT EXISTS tax_policy (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '政策 ID',
  title VARCHAR(255) NOT NULL COMMENT '政策标题',
  content TEXT NOT NULL COMMENT '政策内容',
  policy_number VARCHAR(100) COMMENT '政策文号',
  issue_department VARCHAR(255) COMMENT '发布部门',
  issue_date DATE COMMENT '发布日期',
  effective_date DATE COMMENT '生效日期',
  expiry_date DATE COMMENT '失效日期',
  policy_type ENUM('national', 'local', 'industry') COMMENT '政策类型',
  applicable_scope TEXT COMMENT '适用范围',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否有效',
  attachment_url VARCHAR(255) COMMENT '附件 URL',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_policy_number (policy_number),
  INDEX idx_issue_date (issue_date),
  INDEX idx_effective_date (effective_date),
  INDEX idx_policy_type (policy_type),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务政策表';

CREATE TABLE IF NOT EXISTS tax_reminder (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '提醒 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  tax_type ENUM('vat', 'income_tax', 'service_tax', 'other') NOT NULL COMMENT '税种',
  declaration_period VARCHAR(20) NOT NULL COMMENT '申报期间',
  reminder_date DATE NOT NULL COMMENT '提醒日期',
  reminder_method ENUM('email', 'system', 'sms') COMMENT '提醒方式',
  reminder_content TEXT COMMENT '提醒内容',
  is_sent BOOLEAN DEFAULT FALSE COMMENT '是否已发送',
  sent_date TIMESTAMP NULL COMMENT '发送时间',
  is_read BOOLEAN DEFAULT FALSE COMMENT '是否已读',
  read_date TIMESTAMP NULL COMMENT '阅读时间',
  is_completed BOOLEAN DEFAULT FALSE COMMENT '是否已完成申报',
  completed_date DATE NULL COMMENT '完成申报日期',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_tax_type (tax_type),
  INDEX idx_reminder_date (reminder_date),
  INDEX idx_is_sent (is_sent),
  INDEX idx_is_read (is_read),
  INDEX idx_is_completed (is_completed)
  
  -- 外键约束
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务提醒表';

CREATE TABLE IF NOT EXISTS `ticket_comment` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `ticket_id` BIGINT UNSIGNED NOT NULL COMMENT '工单 ID',
    `user_id` BIGINT UNSIGNED NOT NULL COMMENT '评论人 ID',
    `user_name` VARCHAR(100) DEFAULT NULL COMMENT '评论人名称',
    `content` TEXT NOT NULL COMMENT '评论内容',
    `comment_type` ENUM('public', 'internal', 'system') NOT NULL DEFAULT 'public' COMMENT '评论类型',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父评论 ID（用于回复）',
    `is_edited` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已编辑',
    `edited_at` DATETIME DEFAULT NULL COMMENT '编辑时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_ticket_id` (`ticket_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_comment_type` (`comment_type`),
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单评论表';

CREATE TABLE IF NOT EXISTS `ticket_history` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `ticket_id` BIGINT UNSIGNED NOT NULL COMMENT '工单 ID',
    `operator_id` BIGINT UNSIGNED NOT NULL COMMENT '操作人 ID',
    `operator_name` VARCHAR(100) DEFAULT NULL COMMENT '操作人名称',
    `action` VARCHAR(50) NOT NULL COMMENT '操作类型',
    `field_name` VARCHAR(100) DEFAULT NULL COMMENT '变更字段名',
    `old_value` TEXT DEFAULT NULL COMMENT '旧值',
    `new_value` TEXT DEFAULT NULL COMMENT '新值',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    INDEX `idx_ticket_id` (`ticket_id`),
    INDEX `idx_operator_id` (`operator_id`),
    INDEX `idx_action` (`action`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单历史记录表';

CREATE TABLE IF NOT EXISTS `user_behavior_feature` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `feature_type` VARCHAR(50) NOT NULL COMMENT '特征类型：preference/behavior_pattern/consumption/social/engagement',
    `feature_name` VARCHAR(100) NOT NULL COMMENT '特征名称',
    `feature_value` DECIMAL(15,6) DEFAULT NULL COMMENT '特征值 (数值型)',
    `feature_value_str` VARCHAR(500) DEFAULT NULL COMMENT '特征值 (字符串型)',
    `feature_value_json` JSON DEFAULT NULL COMMENT '特征值 (JSON 型)',
    `feature_weight` DECIMAL(5,4) DEFAULT 1.0000 COMMENT '特征权重',
    `time_window` VARCHAR(20) DEFAULT 'all_time' COMMENT '时间窗口：1d/7d/30d/90d/180d/365d/all_time',
    `last_updated_at` DATETIME NOT NULL COMMENT '最后更新时间',
    `data_version` INT NOT NULL DEFAULT 1 COMMENT '数据版本',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_user_feature` (`user_id`, `feature_type`, `feature_name`, `time_window`),
    KEY `idx_feature_user_id` (`user_id`),
    KEY `idx_feature_type` (`feature_type`),
    KEY `idx_feature_name` (`feature_name`),
    KEY `idx_feature_time_window` (`time_window`),
    KEY `idx_feature_last_updated` (`last_updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为特征表';

CREATE TABLE IF NOT EXISTS `user_coupon` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `coupon_id` INT UNSIGNED NOT NULL COMMENT '优惠券 ID',
    `template_id` INT UNSIGNED NOT NULL COMMENT '优惠券模板 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'unused' COMMENT '状态：unused/used/expired',
    `receive_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '领取时间',
    `used_time` DATETIME DEFAULT NULL COMMENT '使用时间',
    `used_order_id` INT UNSIGNED DEFAULT NULL COMMENT '使用订单 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_user_coupon` (`user_id`, `coupon_id`),
    KEY `idx_user_coupon_user_id` (`user_id`),
    KEY `idx_user_coupon_coupon_id` (`coupon_id`),
    KEY `idx_user_coupon_template_id` (`template_id`),
    KEY `idx_user_coupon_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户优惠券表';

CREATE TABLE IF NOT EXISTS `user_member` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `level_id` INT UNSIGNED DEFAULT NULL COMMENT '会员等级 ID',
    `member_no` VARCHAR(50) DEFAULT NULL COMMENT '会员编号',
    `points` INT NOT NULL DEFAULT 0 COMMENT '当前积分',
    `total_points` INT NOT NULL DEFAULT 0 COMMENT '累计积分',
    `used_points` INT NOT NULL DEFAULT 0 COMMENT '已使用积分',
    `expiring_points` INT NOT NULL DEFAULT 0 COMMENT '即将过期积分',
    `balance` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '账户余额',
    `total_consumption` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '累计消费金额',
    `consumption_count` INT NOT NULL DEFAULT 0 COMMENT '消费次数',
    `last_consumption_time` DATETIME DEFAULT NULL COMMENT '最后消费时间',
    `growth_value` INT NOT NULL DEFAULT 0 COMMENT '成长值',
    `upgrade_time` DATETIME DEFAULT NULL COMMENT '升级时间',
    `expiry_date` DATE DEFAULT NULL COMMENT '会员到期日期',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/frozen/expired',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_user_member_user_id` (`user_id`),
    UNIQUE KEY `uk_user_member_no` (`member_no`),
    KEY `idx_user_member_level_id` (`level_id`),
    KEY `idx_user_member_points` (`points`),
    KEY `idx_user_member_status` (`status`),
    KEY `idx_user_member_expiry_date` (`expiry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会员表';

CREATE TABLE IF NOT EXISTS `user_segment_relation` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `segment_id` INT UNSIGNED NOT NULL COMMENT '分群 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `match_score` DECIMAL(5,2) DEFAULT 100.00 COMMENT '匹配分数 (0-100)',
    `matched_rules` TEXT DEFAULT NULL COMMENT '匹配的规则 ID 列表 (JSON)',
    `joined_at` DATETIME NOT NULL COMMENT '加入分群时间',
    `expires_at` DATETIME DEFAULT NULL COMMENT '过期时间 (动态分群)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_segment_user` (`segment_id`, `user_id`),
    KEY `idx_relation_segment_id` (`segment_id`),
    KEY `idx_relation_user_id` (`user_id`),
    KEY `idx_relation_joined_at` (`joined_at`),
    KEY `idx_relation_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户分群关系表';

CREATE TABLE IF NOT EXISTS wf_process_statistics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    process_definition_key VARCHAR(100) NOT NULL COMMENT '流程定义Key',
    process_instance_id VARCHAR(64) COMMENT '流程实例ID',
    total_duration BIGINT COMMENT '总耗时(毫秒)',
    avg_task_duration BIGINT COMMENT '平均任务耗时(毫秒)',
    task_count INT COMMENT '任务总数',
    completed_task_count INT COMMENT '已完成任务数',
    bottleneck_node VARCHAR(200) COMMENT '瓶颈节点',
    bottleneck_duration BIGINT COMMENT '瓶颈节点耗时(毫秒)',
    statistics_date DATE COMMENT '统计日期',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_process_definition_key (process_definition_key),
    INDEX idx_statistics_date (statistics_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程效率统计表';

CREATE TABLE IF NOT EXISTS wf_process_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    template_code VARCHAR(100) NOT NULL UNIQUE COMMENT '模板编码',
    template_name VARCHAR(200) NOT NULL COMMENT '模板名称',
    category VARCHAR(50) COMMENT '模板分类',
    description TEXT COMMENT '模板描述',
    bpmn_xml LONGTEXT COMMENT 'BPMN XML内容',
    form_config TEXT COMMENT '表单配置JSON',
    status VARCHAR(20) DEFAULT 'DRAFT' COMMENT '状态：DRAFT-草稿，PUBLISHED-已发布',
    version INT DEFAULT 1 COMMENT '版本号',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted BOOLEAN DEFAULT FALSE COMMENT '是否删除',
    INDEX idx_template_code (template_code),
    INDEX idx_category (category),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程模板表';

SET FOREIGN_KEY_CHECKS = 1;