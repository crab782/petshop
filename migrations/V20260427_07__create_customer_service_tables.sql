-- =====================================================
-- 客服系统补充表迁移脚本
-- 创建时间：2026-04-27
-- 说明：补充客服会话、智能客服日志、投诉升级相关字段和表
-- =====================================================

USE cg;

-- =====================================================
-- 1. 客服会话表补充字段 (customer_service_session)
-- 说明：添加满意度评分等字段
-- =====================================================

-- 检查并添加 satisfaction_rating 字段（如果不存在）
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'customer_service_session' 
    AND COLUMN_NAME = 'satisfaction_rating');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `customer_service_session` ADD COLUMN `satisfaction_rating` INT DEFAULT NULL COMMENT ''满意度评分 (1-5)'' AFTER `rating`',
    'SELECT ''Column satisfaction_rating already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 start_time 别名字段（兼容性）
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'customer_service_session' 
    AND COLUMN_NAME = 'start_time');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `customer_service_session` ADD COLUMN `start_time` DATETIME GENERATED ALWAYS AS (`started_at`) VIRTUAL COMMENT ''会话开始时间（started_at 别名）''',
    'SELECT ''Column start_time already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 end_time 别名字段（兼容性）
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'customer_service_session' 
    AND COLUMN_NAME = 'end_time');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `customer_service_session` ADD COLUMN `end_time` DATETIME GENERATED ALWAYS AS (`ended_at`) VIRTUAL COMMENT ''会话结束时间（ended_at 别名）''',
    'SELECT ''Column end_time already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 2. 智能客服日志表 (chatbot_log)
-- 说明：记录智能客服对话日志，用于分析和优化
-- =====================================================
DROP TABLE IF EXISTS `chatbot_log`;
CREATE TABLE `chatbot_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `session_id` VARCHAR(50) DEFAULT NULL COMMENT '会话 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `user_question` TEXT NOT NULL COMMENT '用户问题',
    `intent_detected` VARCHAR(100) DEFAULT NULL COMMENT '检测到的意图',
    `intent_category` VARCHAR(50) DEFAULT NULL COMMENT '意图分类：inquiry/complaint/booking/payment/refund/other',
    `response_given` TEXT DEFAULT NULL COMMENT '系统回复内容',
    `response_type` VARCHAR(20) NOT NULL DEFAULT 'text' COMMENT '回复类型：text/image/link/rich/transfer',
    `confidence_score` DECIMAL(5,2) DEFAULT NULL COMMENT '置信度分数 (0-100)',
    `matched_knowledge_id` INT UNSIGNED DEFAULT NULL COMMENT '匹配的知识库 ID',
    `escalated` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否转人工：0=否 1=是',
    `escalation_reason` VARCHAR(255) DEFAULT NULL COMMENT '转人工原因',
    `escalated_to_agent_id` INT UNSIGNED DEFAULT NULL COMMENT '转接客服 ID',
    `user_feedback` VARCHAR(20) DEFAULT NULL COMMENT '用户反馈：helpful/useless/none',
    `response_time_ms` INT DEFAULT NULL COMMENT '响应时间(毫秒)',
    `source` VARCHAR(20) NOT NULL DEFAULT 'web' COMMENT '来源：web/app/wechat/miniprogram',
    `extra_data` TEXT DEFAULT NULL COMMENT '额外数据 (JSON)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_chatbot_log_session_id` (`session_id`),
    KEY `idx_chatbot_log_user_id` (`user_id`),
    KEY `idx_chatbot_log_merchant_id` (`merchant_id`),
    KEY `idx_chatbot_log_intent` (`intent_detected`),
    KEY `idx_chatbot_log_intent_category` (`intent_category`),
    KEY `idx_chatbot_log_escalated` (`escalated`),
    KEY `idx_chatbot_log_confidence` (`confidence_score`),
    KEY `idx_chatbot_log_created_at` (`created_at`),
    KEY `idx_chatbot_log_source` (`source`),
    CONSTRAINT `fk_chatbot_log_knowledge` FOREIGN KEY (`matched_knowledge_id`) REFERENCES `chatbot_knowledge`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_chatbot_log_agent` FOREIGN KEY (`escalated_to_agent_id`) REFERENCES `customer_service_agent`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='智能客服日志表';

-- =====================================================
-- 3. 投诉升级表补充字段 (complaint_escalation)
-- 说明：添加用户ID、投诉类型、状态等字段
-- =====================================================

-- 添加 user_id 字段
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'user_id');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `user_id` INT UNSIGNED DEFAULT NULL COMMENT ''投诉用户 ID'' AFTER `complaint_id`',
    'SELECT ''Column user_id already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 complaint_type 字段
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'complaint_type');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `complaint_type` VARCHAR(50) DEFAULT NULL COMMENT ''投诉类型：service/product/price/attitude/other'' AFTER `user_id`',
    'SELECT ''Column complaint_type already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 original_ticket_id 字段
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'original_ticket_id');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `original_ticket_id` INT UNSIGNED DEFAULT NULL COMMENT ''原始工单 ID'' AFTER `complaint_type`',
    'SELECT ''Column original_ticket_id already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 escalation_level 字段
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'escalation_level');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `escalation_level` INT NOT NULL DEFAULT 1 COMMENT ''升级级别：1=普通 2=中级 3=高级'' AFTER `original_ticket_id`',
    'SELECT ''Column escalation_level already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 escalation_reason 字段（如果 reason 不存在）
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'escalation_reason');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `escalation_reason` VARCHAR(255) DEFAULT NULL COMMENT ''升级原因'' AFTER `reason`',
    'SELECT ''Column escalation_reason already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 status 字段
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'status');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `status` VARCHAR(20) NOT NULL DEFAULT ''pending'' COMMENT ''状态：pending/processing/resolved/closed'' AFTER `operator_type`',
    'SELECT ''Column status already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加 updated_at 字段
SET @exist_col := (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND COLUMN_NAME = 'updated_at');

SET @sql := IF(@exist_col = 0, 
    'ALTER TABLE `complaint_escalation` ADD COLUMN `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT ''更新时间'' AFTER `created_at`',
    'SELECT ''Column updated_at already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加新索引
SET @exist_idx := (SELECT COUNT(*) FROM information_schema.STATISTICS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND INDEX_NAME = 'idx_escalation_user_id');

SET @sql := IF(@exist_idx = 0, 
    'ALTER TABLE `complaint_escalation` ADD KEY `idx_escalation_user_id` (`user_id`)',
    'SELECT ''Index idx_escalation_user_id already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @exist_idx := (SELECT COUNT(*) FROM information_schema.STATISTICS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND INDEX_NAME = 'idx_escalation_complaint_type');

SET @sql := IF(@exist_idx = 0, 
    'ALTER TABLE `complaint_escalation` ADD KEY `idx_escalation_complaint_type` (`complaint_type`)',
    'SELECT ''Index idx_escalation_complaint_type already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @exist_idx := (SELECT COUNT(*) FROM information_schema.STATISTICS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND INDEX_NAME = 'idx_escalation_status');

SET @sql := IF(@exist_idx = 0, 
    'ALTER TABLE `complaint_escalation` ADD KEY `idx_escalation_status` (`status`)',
    'SELECT ''Index idx_escalation_status already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @exist_idx := (SELECT COUNT(*) FROM information_schema.STATISTICS 
    WHERE TABLE_SCHEMA = 'cg' 
    AND TABLE_NAME = 'complaint_escalation' 
    AND INDEX_NAME = 'idx_escalation_level');

SET @sql := IF(@exist_idx = 0, 
    'ALTER TABLE `complaint_escalation` ADD KEY `idx_escalation_level` (`escalation_level`)',
    'SELECT ''Index idx_escalation_level already exists''');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 4. 客服会话评价详情表 (customer_service_session_rating)
-- 说明：记录会话评价的详细信息
-- =====================================================
DROP TABLE IF EXISTS `customer_service_session_rating`;
CREATE TABLE `customer_service_session_rating` (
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
    KEY `idx_session_rating_created_at` (`created_at`),
    CONSTRAINT `fk_session_rating_session` FOREIGN KEY (`session_id`) REFERENCES `customer_service_session`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_session_rating_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_session_rating_agent` FOREIGN KEY (`agent_id`) REFERENCES `customer_service_agent`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服会话评价详情表';

-- =====================================================
-- 5. 智能客服意图统计表 (chatbot_intent_statistics)
-- 说明：统计智能客服意图识别情况
-- =====================================================
DROP TABLE IF EXISTS `chatbot_intent_statistics`;
CREATE TABLE `chatbot_intent_statistics` (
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

-- =====================================================
-- 6. 投诉升级规则表 (complaint_escalation_rule)
-- 说明：配置投诉升级规则
-- =====================================================
DROP TABLE IF EXISTS `complaint_escalation_rule`;
CREATE TABLE `complaint_escalation_rule` (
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

-- =====================================================
-- 初始化数据
-- =====================================================

-- 插入默认升级规则
INSERT INTO `complaint_escalation_rule` (`rule_name`, `complaint_type`, `min_level`, `max_level`, `escalation_hours`, `auto_escalate`, `status`, `sort`) VALUES
('普通投诉升级规则', NULL, 1, 2, 48, 1, 'enabled', 1),
('服务投诉升级规则', 'service', 1, 3, 24, 1, 'enabled', 2),
('产品质量投诉升级规则', 'product', 1, 3, 24, 1, 'enabled', 3),
('价格投诉升级规则', 'price', 1, 2, 48, 1, 'enabled', 4),
('态度投诉升级规则', 'attitude', 1, 3, 12, 1, 'enabled', 5);

-- =====================================================
-- 迁移完成
-- =====================================================
