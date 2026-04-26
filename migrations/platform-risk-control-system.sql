-- ============================================================
-- 平台风控系统数据库迁移脚本
-- 创建时间：2026-04-26
-- 描述：包含交易风控、内容风控、资质风控、数据风控、安全风控五大模块
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 一、交易风控模块（4 张表）
-- ============================================================

-- 1. 交易风险记录表
CREATE TABLE IF NOT EXISTS `risk_transaction_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `transaction_id` VARCHAR(64) NOT NULL COMMENT '交易 ID',
  `user_id` INT DEFAULT NULL COMMENT '用户 ID',
  `merchant_id` INT DEFAULT NULL COMMENT '商家 ID',
  `risk_type` VARCHAR(50) NOT NULL COMMENT '风险类型：fraud/洗钱/套现/异常交易',
  `risk_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '风险等级',
  `risk_score` DECIMAL(5,2) DEFAULT 0.00 COMMENT '风险评分（0-100）',
  `description` TEXT COMMENT '风险描述',
  `evidence` JSON DEFAULT NULL COMMENT '证据数据（JSON 格式）',
  `status` ENUM('pending', 'processing', 'resolved', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID（管理员）',
  `handle_result` TEXT COMMENT '处理结果',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_transaction_id` (`transaction_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='交易风险记录表';

-- 2. 刷单检测记录表
CREATE TABLE IF NOT EXISTS `risk_brush_order_detection` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `order_id` VARCHAR(64) NOT NULL COMMENT '订单 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `device_id` VARCHAR(128) DEFAULT NULL COMMENT '设备 ID',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
  `detection_type` ENUM('frequency', 'pattern', 'device', 'ip', 'behavior') NOT NULL COMMENT '检测类型',
  `confidence_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '置信度（0-100）',
  `related_orders` JSON DEFAULT NULL COMMENT '关联订单列表（JSON）',
  `pattern_description` TEXT COMMENT '模式描述',
  `status` ENUM('pending', 'confirmed', 'false_positive', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_device_id` (`device_id`),
  INDEX `idx_ip_address` (`ip_address`),
  INDEX `idx_detection_type` (`detection_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='刷单检测记录表';

-- 3. 恶意订单记录表
CREATE TABLE IF NOT EXISTS `risk_malicious_order` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `order_id` VARCHAR(64) NOT NULL COMMENT '订单 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `behavior_type` ENUM('frequent_cancel', 'malicious_complaint', 'chargeback', 'abnormal_refund', 'threat') NOT NULL COMMENT '行为类型',
  `frequency` INT DEFAULT 1 COMMENT '行为频次',
  `blacklisted` BOOLEAN DEFAULT FALSE COMMENT '是否列入黑名单',
  `reason` TEXT COMMENT '原因',
  `evidence` JSON DEFAULT NULL COMMENT '证据',
  `status` ENUM('pending', 'confirmed', 'rejected', 'appealed') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_behavior_type` (`behavior_type`),
  INDEX `idx_blacklisted` (`blacklisted`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='恶意订单记录表';

-- 4. 交易预警记录表
CREATE TABLE IF NOT EXISTS `risk_transaction_warning` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `transaction_id` VARCHAR(64) DEFAULT NULL COMMENT '交易 ID',
  `warning_type` ENUM('amount', 'frequency', 'time', 'location', 'behavior') NOT NULL COMMENT '预警类型',
  `warning_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '预警级别',
  `trigger_rule` VARCHAR(100) NOT NULL COMMENT '触发规则',
  `trigger_value` DECIMAL(20,2) DEFAULT NULL COMMENT '触发值',
  `threshold` DECIMAL(20,2) DEFAULT NULL COMMENT '阈值',
  `status` ENUM('active', 'handled', 'expired', 'cancelled') NOT NULL DEFAULT 'active' COMMENT '状态',
  `notified` BOOLEAN DEFAULT FALSE COMMENT '是否已通知',
  `notified_at` TIMESTAMP NULL DEFAULT NULL COMMENT '通知时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_transaction_id` (`transaction_id`),
  INDEX `idx_warning_type` (`warning_type`),
  INDEX `idx_warning_level` (`warning_level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='交易预警记录表';

-- ============================================================
-- 二、内容风控模块（4 张表）
-- ============================================================

-- 5. 内容审核记录表
CREATE TABLE IF NOT EXISTS `risk_content_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `content_type` ENUM('review', 'comment', 'product_desc', 'service_desc', 'avatar', 'nickname', 'announcement') NOT NULL COMMENT '内容类型',
  `content_id` INT NOT NULL COMMENT '内容 ID',
  `user_id` INT DEFAULT NULL COMMENT '用户 ID',
  `merchant_id` INT DEFAULT NULL COMMENT '商家 ID',
  `content_text` TEXT COMMENT '文本内容',
  `content_images` JSON DEFAULT NULL COMMENT '图片列表（JSON）',
  `audit_status` ENUM('pending', 'approved', 'rejected', 'reviewing') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `sensitive_words` JSON DEFAULT NULL COMMENT '敏感词列表（JSON）',
  `auditor_id` INT DEFAULT NULL COMMENT '审核人 ID',
  `audited_at` TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_content_type` (`content_type`),
  INDEX `idx_content_id` (`content_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_auditor_id` (`auditor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='内容审核记录表';

-- 6. 敏感词库表
CREATE TABLE IF NOT EXISTS `risk_sensitive_word` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `word` VARCHAR(100) NOT NULL COMMENT '敏感词',
  `category` ENUM('politics', 'pornography', 'violence', 'fraud', 'advertisement', 'abuse', 'politics_name', 'other') NOT NULL DEFAULT 'other' COMMENT '敏感词分类',
  `level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '敏感级别',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_word` (`word`),
  INDEX `idx_category` (`category`),
  INDEX `idx_level` (`level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='敏感词库表';

-- 7. 内容举报记录表
CREATE TABLE IF NOT EXISTS `risk_content_report` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `content_type` ENUM('review', 'comment', 'product', 'service', 'user', 'merchant') NOT NULL COMMENT '内容类型',
  `content_id` INT NOT NULL COMMENT '内容 ID',
  `reporter_id` INT NOT NULL COMMENT '举报人 ID',
  `report_reason` VARCHAR(500) NOT NULL COMMENT '举报原因',
  `report_type` ENUM('illegal', 'fraud', 'pornography', 'violence', 'spam', 'harassment', 'infringement', 'other') NOT NULL COMMENT '举报类型',
  `evidence` JSON DEFAULT NULL COMMENT '证据',
  `status` ENUM('pending', 'processing', 'validated', 'invalid', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `handle_result` TEXT COMMENT '处理结果',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_content_type` (`content_type`),
  INDEX `idx_content_id` (`content_id`),
  INDEX `idx_reporter_id` (`reporter_id`),
  INDEX `idx_report_type` (`report_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='内容举报记录表';

-- 8. 内容审核日志表
CREATE TABLE IF NOT EXISTS `risk_audit_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `content_type` VARCHAR(50) NOT NULL COMMENT '内容类型',
  `content_id` INT NOT NULL COMMENT '内容 ID',
  `action` ENUM('submit', 'approve', 'reject', 'ignore', 'escalate', 'revert') NOT NULL COMMENT '操作类型',
  `operator_id` INT DEFAULT NULL COMMENT '操作人 ID',
  `operator_type` ENUM('user', 'merchant', 'admin', 'system') NOT NULL DEFAULT 'system' COMMENT '操作人类型',
  `reason` VARCHAR(500) DEFAULT NULL COMMENT '操作原因',
  `details` JSON DEFAULT NULL COMMENT '操作详情（JSON）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_content_type` (`content_type`),
  INDEX `idx_content_id` (`content_id`),
  INDEX `idx_action` (`action`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='内容审核日志表';

-- ============================================================
-- 三、资质风控模块（4 张表）
-- ============================================================

-- 9. 资质记录表
CREATE TABLE IF NOT EXISTS `risk_qualification_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `entity_type` ENUM('merchant', 'product', 'service') NOT NULL COMMENT '实体类型',
  `entity_id` INT NOT NULL COMMENT '实体 ID',
  `qualification_type` ENUM('business_license', 'health_certificate', 'professional_cert', 'brand_auth', 'quality_cert', 'other') NOT NULL COMMENT '资质类型',
  `qualification_name` VARCHAR(200) NOT NULL COMMENT '资质名称',
  `qualification_number` VARCHAR(100) DEFAULT NULL COMMENT '资质编号',
  `issuer` VARCHAR(200) DEFAULT NULL COMMENT '发证机构',
  `issue_date` DATE DEFAULT NULL COMMENT '发证日期',
  `expiry_date` DATE DEFAULT NULL COMMENT '到期日期',
  `images` JSON DEFAULT NULL COMMENT '资质图片（JSON）',
  `status` ENUM('pending', 'approved', 'rejected', 'expired', 'revoked') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `verified` BOOLEAN DEFAULT FALSE COMMENT '是否已验证',
  `verified_at` TIMESTAMP NULL DEFAULT NULL COMMENT '验证时间',
  `verified_by` INT DEFAULT NULL COMMENT '验证人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_qualification_type` (`qualification_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_expiry_date` (`expiry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质记录表';

-- 10. 资质审核记录表
CREATE TABLE IF NOT EXISTS `risk_qualification_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `qualification_id` INT NOT NULL COMMENT '资质 ID',
  `audit_type` ENUM('initial', 'renewal', 'change', 'revocation') NOT NULL DEFAULT 'initial' COMMENT '审核类型',
  `audit_status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
  `audit_opinion` TEXT COMMENT '审核意见',
  `auditor_id` INT DEFAULT NULL COMMENT '审核人 ID',
  `audited_at` TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
  `rejection_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_qualification_id` (`qualification_id`),
  INDEX `idx_audit_type` (`audit_type`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_auditor_id` (`auditor_id`),
  CONSTRAINT `fk_qualification_audit` FOREIGN KEY (`qualification_id`) REFERENCES `risk_qualification_record` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质审核记录表';

-- 11. 资质到期提醒表
CREATE TABLE IF NOT EXISTS `risk_qualification_expiry` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `qualification_id` INT NOT NULL COMMENT '资质 ID',
  `entity_type` ENUM('merchant', 'product', 'service') NOT NULL COMMENT '实体类型',
  `entity_id` INT NOT NULL COMMENT '实体 ID',
  `expiry_date` DATE NOT NULL COMMENT '到期日期',
  `reminder_days` INT NOT NULL DEFAULT 30 COMMENT '提前提醒天数',
  `reminder_sent` BOOLEAN DEFAULT FALSE COMMENT '是否已发送提醒',
  `reminder_sent_at` TIMESTAMP NULL DEFAULT NULL COMMENT '提醒发送时间',
  `status` ENUM('pending', 'sent', 'renewed', 'expired', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_qualification_id` (`qualification_id`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_expiry_date` (`expiry_date`),
  INDEX `idx_status` (`status`),
  CONSTRAINT `fk_qualification_expiry` FOREIGN KEY (`qualification_id`) REFERENCES `risk_qualification_record` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质到期提醒表';

-- 12. 虚假资质记录表
CREATE TABLE IF NOT EXISTS `risk_fake_qualification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `qualification_id` INT DEFAULT NULL COMMENT '资质 ID',
  `entity_type` ENUM('merchant', 'product', 'service') NOT NULL COMMENT '实体类型',
  `entity_id` INT NOT NULL COMMENT '实体 ID',
  `fake_type` ENUM('forged', 'altered', 'expired', 'revoked', 'mismatched') NOT NULL COMMENT '造假类型',
  `detection_method` ENUM('manual', 'ocr', 'ai', 'verification', 'report') NOT NULL COMMENT '检测方法',
  `confidence_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '置信度（0-100）',
  `evidence` JSON DEFAULT NULL COMMENT '证据',
  `penalty_type` ENUM('warning', 'fine', 'suspension', 'ban', 'legal') DEFAULT NULL COMMENT '处罚类型',
  `penalty_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '处罚金额',
  `status` ENUM('pending', 'confirmed', 'appealed', 'resolved') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_qualification_id` (`qualification_id`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_fake_type` (`fake_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='虚假资质记录表';

-- ============================================================
-- 四、数据风控模块（4 张表）
-- ============================================================

-- 13. 数据访问日志表
CREATE TABLE IF NOT EXISTS `risk_data_access_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `entity_type` VARCHAR(50) NOT NULL COMMENT '实体类型',
  `entity_id` INT DEFAULT NULL COMMENT '实体 ID',
  `action` ENUM('view', 'export', 'download', 'modify', 'delete', 'batch') NOT NULL COMMENT '操作类型',
  `data_type` VARCHAR(50) DEFAULT NULL COMMENT '数据类型',
  `data_count` INT DEFAULT 1 COMMENT '数据条数',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
  `access_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '访问时间',
  `risk_level` ENUM('low', 'medium', 'high', 'critical') DEFAULT 'low' COMMENT '风险等级',
  `is_anomaly` BOOLEAN DEFAULT FALSE COMMENT '是否异常',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_action` (`action`),
  INDEX `idx_access_time` (`access_time`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_is_anomaly` (`is_anomaly`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据访问日志表';

-- 14. 数据异常记录表
CREATE TABLE IF NOT EXISTS `risk_data_anomaly` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `anomaly_type` ENUM('volume', 'frequency', 'pattern', 'time', 'source', 'integrity') NOT NULL COMMENT '异常类型',
  `data_type` VARCHAR(50) NOT NULL COMMENT '数据类型',
  `entity_id` INT DEFAULT NULL COMMENT '实体 ID',
  `anomaly_description` TEXT NOT NULL COMMENT '异常描述',
  `baseline_value` DECIMAL(20,4) DEFAULT NULL COMMENT '基准值',
  `actual_value` DECIMAL(20,4) DEFAULT NULL COMMENT '实际值',
  `deviation` DECIMAL(10,4) DEFAULT NULL COMMENT '偏差率（%）',
  `risk_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '风险等级',
  `status` ENUM('pending', 'investigating', 'resolved', 'false_positive') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_anomaly_type` (`anomaly_type`),
  INDEX `idx_data_type` (`data_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据异常记录表';

-- 15. 数据导出审计表
CREATE TABLE IF NOT EXISTS `risk_data_export_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `export_type` ENUM('user_data', 'order_data', 'financial_data', 'analytics', 'backup') NOT NULL COMMENT '导出类型',
  `data_scope` JSON DEFAULT NULL COMMENT '数据范围（JSON）',
  `record_count` INT DEFAULT 0 COMMENT '记录条数',
  `file_size` BIGINT DEFAULT 0 COMMENT '文件大小（字节）',
  `export_reason` VARCHAR(500) DEFAULT NULL COMMENT '导出原因',
  `approval_status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending' COMMENT '审批状态',
  `approver_id` INT DEFAULT NULL COMMENT '审批人 ID',
  `downloaded` BOOLEAN DEFAULT FALSE COMMENT '是否已下载',
  `downloaded_at` TIMESTAMP NULL DEFAULT NULL COMMENT '下载时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_export_type` (`export_type`),
  INDEX `idx_approval_status` (`approval_status`),
  INDEX `idx_approver_id` (`approver_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据导出审计表';

-- 16. 数据合规检查表
CREATE TABLE IF NOT EXISTS `risk_data_compliance_check` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `check_type` ENUM('privacy', 'security', 'retention', 'access', 'transfer') NOT NULL COMMENT '检查类型',
  `entity_type` VARCHAR(50) NOT NULL COMMENT '实体类型',
  `entity_id` INT NOT NULL COMMENT '实体 ID',
  `check_items` JSON DEFAULT NULL COMMENT '检查项列表（JSON）',
  `check_result` ENUM('pass', 'fail', 'warning') NOT NULL DEFAULT 'pass' COMMENT '检查结果',
  `violations` JSON DEFAULT NULL COMMENT '违规项（JSON）',
  `risk_level` ENUM('low', 'medium', 'high', 'critical') DEFAULT 'low' COMMENT '风险等级',
  `status` ENUM('pending', 'rectifying', 'rectified', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `rectification_deadline` DATE DEFAULT NULL COMMENT '整改截止日期',
  `rectified` BOOLEAN DEFAULT FALSE COMMENT '是否已整改',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_check_type` (`check_type`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_check_result` (`check_result`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据合规检查表';

-- ============================================================
-- 五、安全风控模块（4 张表）
-- ============================================================

-- 17. 安全事件记录表
CREATE TABLE IF NOT EXISTS `risk_security_event` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `event_type` ENUM('unauthorized_access', 'data_leak', 'malware', 'ddos', 'intrusion', 'privilege_escalation', 'config_change') NOT NULL COMMENT '事件类型',
  `event_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '事件级别',
  `source_ip` VARCHAR(45) DEFAULT NULL COMMENT '来源 IP',
  `target_url` VARCHAR(500) DEFAULT NULL COMMENT '目标 URL',
  `user_id` INT DEFAULT NULL COMMENT '关联用户 ID',
  `session_id` VARCHAR(128) DEFAULT NULL COMMENT '会话 ID',
  `description` TEXT NOT NULL COMMENT '事件描述',
  `evidence` JSON DEFAULT NULL COMMENT '证据',
  `status` ENUM('pending', 'investigating', 'contained', 'resolved', 'closed') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_event_type` (`event_type`),
  INDEX `idx_event_level` (`event_level`),
  INDEX `idx_source_ip` (`source_ip`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='安全事件记录表';

-- 18. 登录记录表
CREATE TABLE IF NOT EXISTS `risk_login_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `entity_type` ENUM('user', 'merchant', 'admin') NOT NULL DEFAULT 'user' COMMENT '实体类型',
  `login_type` ENUM('password', 'sms', 'email', 'oauth', 'token') NOT NULL DEFAULT 'password' COMMENT '登录方式',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
  `location` VARCHAR(200) DEFAULT NULL COMMENT '地理位置',
  `device_info` VARCHAR(500) DEFAULT NULL COMMENT '设备信息',
  `browser` VARCHAR(200) DEFAULT NULL COMMENT '浏览器信息',
  `login_status` ENUM('success', 'failed', 'blocked') NOT NULL DEFAULT 'success' COMMENT '登录状态',
  `failure_reason` VARCHAR(200) DEFAULT NULL COMMENT '失败原因',
  `is_risky` BOOLEAN DEFAULT FALSE COMMENT '是否高风险',
  `risk_score` DECIMAL(5,2) DEFAULT 0.00 COMMENT '风险评分',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_login_type` (`login_type`),
  INDEX `idx_ip_address` (`ip_address`),
  INDEX `idx_login_status` (`login_status`),
  INDEX `idx_is_risky` (`is_risky`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='登录记录表';

-- 19. 攻击事件记录表
CREATE TABLE IF NOT EXISTS `risk_attack_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `attack_type` ENUM('sql_injection', 'xss', 'csrf', 'rce', 'path_traversal', 'brute_force', 'scanner', 'exploit') NOT NULL COMMENT '攻击类型',
  `attack_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '攻击级别',
  `source_ip` VARCHAR(45) NOT NULL COMMENT '攻击源 IP',
  `target_url` VARCHAR(500) NOT NULL COMMENT '目标 URL',
  `attack_payload` TEXT COMMENT '攻击载荷',
  `defense_action` ENUM('blocked', 'logged', 'redirected', 'rate_limited') NOT NULL DEFAULT 'blocked' COMMENT '防御动作',
  `success` BOOLEAN DEFAULT FALSE COMMENT '是否成功',
  `evidence` JSON DEFAULT NULL COMMENT '证据',
  `status` ENUM('new', 'analyzing', 'mitigated', 'resolved') NOT NULL DEFAULT 'new' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_attack_type` (`attack_type`),
  INDEX `idx_attack_level` (`attack_level`),
  INDEX `idx_source_ip` (`source_ip`),
  INDEX `idx_target_url` (`target_url`),
  INDEX `idx_success` (`success`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='攻击事件记录表';

-- 20. 安全漏洞记录表
CREATE TABLE IF NOT EXISTS `risk_vulnerability_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `vulnerability_type` ENUM('sql_injection', 'xss', 'csrf', 'ssrf', 'rce', 'auth_bypass', 'info_disclosure', 'misconfiguration') NOT NULL COMMENT '漏洞类型',
  `severity` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '严重程度',
  `affected_system` VARCHAR(200) NOT NULL COMMENT '受影响系统',
  `description` TEXT NOT NULL COMMENT '漏洞描述',
  `cve_number` VARCHAR(50) DEFAULT NULL COMMENT 'CVE 编号',
  `patch_available` BOOLEAN DEFAULT FALSE COMMENT '是否有补丁',
  `patch_applied` BOOLEAN DEFAULT FALSE COMMENT '是否已应用补丁',
  `discovered_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发现时间',
  `patched_at` TIMESTAMP NULL DEFAULT NULL COMMENT '修复时间',
  `status` ENUM('open', 'in_progress', 'resolved', 'wont_fix', 'deferred') NOT NULL DEFAULT 'open' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_vulnerability_type` (`vulnerability_type`),
  INDEX `idx_severity` (`severity`),
  INDEX `idx_status` (`status`),
  INDEX `idx_discovered_at` (`discovered_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='安全漏洞记录表';

-- ============================================================
-- 基础数据插入
-- ============================================================

-- 插入敏感词库数据（50+ 个敏感词）
INSERT INTO `risk_sensitive_word` (`word`, `category`, `level`, `status`) VALUES
-- 政治类
('国家领导人', 'politics', 'critical', 'enabled'),
('政府机关', 'politics', 'high', 'enabled'),
('政治敏感', 'politics', 'high', 'enabled'),
('违禁政治', 'politics', 'critical', 'enabled'),
('非法组织', 'politics', 'critical', 'enabled'),
('邪教', 'politics', 'critical', 'enabled'),
('分裂国家', 'politics', 'critical', 'enabled'),
('颠覆政权', 'politics', 'critical', 'enabled'),
-- 色情类
('色情', 'pornography', 'high', 'enabled'),
('淫秽', 'pornography', 'high', 'enabled'),
('裸聊', 'pornography', 'high', 'enabled'),
('成人视频', 'pornography', 'medium', 'enabled'),
('色情网站', 'pornography', 'high', 'enabled'),
('性服务', 'pornography', 'critical', 'enabled'),
('约炮', 'pornography', 'medium', 'enabled'),
('一夜情', 'pornography', 'medium', 'enabled'),
-- 暴力类
('暴力', 'violence', 'high', 'enabled'),
('恐怖', 'violence', 'high', 'enabled'),
('杀人', 'violence', 'critical', 'enabled'),
('爆炸', 'violence', 'critical', 'enabled'),
('凶杀', 'violence', 'high', 'enabled'),
('血腥', 'violence', 'high', 'enabled'),
('斗殴', 'violence', 'medium', 'enabled'),
('虐待', 'violence', 'high', 'enabled'),
-- 诈骗类
('诈骗', 'fraud', 'critical', 'enabled'),
('传销', 'fraud', 'critical', 'enabled'),
('非法集资', 'fraud', 'critical', 'enabled'),
('网络赌博', 'fraud', 'critical', 'enabled'),
('假冒', 'fraud', 'high', 'enabled'),
('钓鱼网站', 'fraud', 'high', 'enabled'),
('虚假投资', 'fraud', 'critical', 'enabled'),
('刷单', 'fraud', 'high', 'enabled'),
('套现', 'fraud', 'high', 'enabled'),
('洗钱', 'fraud', 'critical', 'enabled'),
-- 广告类
('微商', 'advertisement', 'low', 'enabled'),
('代理', 'advertisement', 'low', 'enabled'),
('加盟', 'advertisement', 'low', 'enabled'),
('直销', 'advertisement', 'low', 'enabled'),
('推广', 'advertisement', 'low', 'enabled'),
('营销', 'advertisement', 'low', 'enabled'),
('优惠券', 'advertisement', 'low', 'enabled'),
('折扣', 'advertisement', 'low', 'enabled'),
-- 辱骂类
('傻逼', 'abuse', 'medium', 'enabled'),
('SB', 'abuse', 'medium', 'enabled'),
('脑残', 'abuse', 'medium', 'enabled'),
('智障', 'abuse', 'medium', 'enabled'),
('废物', 'abuse', 'medium', 'enabled'),
('垃圾', 'abuse', 'low', 'enabled'),
('混蛋', 'abuse', 'medium', 'enabled'),
('去死', 'abuse', 'high', 'enabled'),
('滚蛋', 'abuse', 'low', 'enabled'),
('他妈的', 'abuse', 'medium', 'enabled'),
-- 其他类
('枪支', 'other', 'high', 'enabled'),
('弹药', 'other', 'high', 'enabled'),
('毒品', 'other', 'critical', 'enabled'),
('违禁品', 'other', 'high', 'enabled'),
('黑市', 'other', 'high', 'enabled'),
('走私', 'other', 'high', 'enabled'),
('假币', 'other', 'critical', 'enabled'),
('假证', 'other', 'critical', 'enabled'),
('黑客', 'other', 'medium', 'enabled'),
('破解', 'other', 'medium', 'enabled'),
('外挂', 'other', 'medium', 'enabled'),
('私服', 'other', 'medium', 'enabled'),
('翻墙', 'other', 'high', 'enabled'),
('VPN', 'other', 'medium', 'enabled');

-- 插入风控规则配置数据
INSERT INTO `risk_transaction_warning` (`warning_type`, `warning_level`, `trigger_rule`, `trigger_value`, `threshold`, `status`) VALUES
('amount', 'high', 'single_transaction_amount', 10000.00, 10000.00, 'active'),
('frequency', 'medium', 'daily_transaction_count', 10.00, 10.00, 'active'),
('frequency', 'high', 'hourly_transaction_count', 5.00, 5.00, 'active'),
('time', 'medium', 'night_transaction', 1.00, 1.00, 'active'),
('location', 'medium', 'abnormal_location', 1.00, 1.00, 'active'),
('behavior', 'high', 'frequent_cancel', 3.00, 3.00, 'active');

-- 插入预警级别配置说明数据
INSERT INTO `risk_data_anomaly` (`anomaly_type`, `data_type`, `anomaly_description`, `baseline_value`, `actual_value`, `deviation`, `risk_level`, `status`) VALUES
('volume', 'transaction', '单日交易量异常 - 低风险阈值', 100.0000, 150.0000, 50.0000, 'low', 'resolved'),
('volume', 'transaction', '单日交易量异常 - 中风险阈值', 100.0000, 200.0000, 100.0000, 'medium', 'resolved'),
('volume', 'transaction', '单日交易量异常 - 高风险阈值', 100.0000, 500.0000, 400.0000, 'high', 'resolved'),
('volume', 'transaction', '单日交易量异常 - 严重风险阈值', 100.0000, 1000.0000, 900.0000, 'critical', 'resolved'),
('frequency', 'login', '登录频率异常 - 中风险', 5.0000, 10.0000, 100.0000, 'medium', 'resolved'),
('frequency', 'login', '登录频率异常 - 高风险', 5.0000, 20.0000, 300.0000, 'high', 'resolved'),
('pattern', 'order', '订单模式异常 - 刷单嫌疑', 0.0000, 0.0000, 0.0000, 'high', 'resolved'),
('time', 'access', '访问时间异常 - 深夜访问', 0.0000, 0.0000, 0.0000, 'low', 'resolved');

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 执行成功提示
-- ============================================================
SELECT '✓ 平台风控系统数据库迁移执行成功！' AS `status`,
       '共创建 20 张表：交易风控 4 张 + 内容风控 4 张 + 资质风控 4 张 + 数据风控 4 张 + 安全风控 4 张' AS `description`,
       '已插入敏感词库数据 50+ 条' AS `sensitive_words`,
       '已插入风控规则配置数据' AS `risk_rules`,
       '已插入预警级别配置数据' AS `warning_levels`;
