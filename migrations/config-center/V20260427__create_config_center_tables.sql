-- =====================================================
-- 配置中心模块数据库迁移脚本
-- 创建时间：2026-04-27
-- 说明：创建配置中心功能所需的 3 张表和相关索引
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 配置项表 (config_item)
-- =====================================================
DROP TABLE IF EXISTS `config_item`;
CREATE TABLE `config_item` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `config_key` VARCHAR(100) NOT NULL COMMENT '配置键（唯一标识）',
  `config_value` TEXT NOT NULL COMMENT '配置值',
  `config_type` ENUM('string', 'number', 'boolean', 'json', 'text') NOT NULL DEFAULT 'string' COMMENT '配置类型',
  `config_group` ENUM('basic', 'payment', 'notification', 'security', 'business', 'other') NOT NULL DEFAULT 'other' COMMENT '配置分组',
  `config_name` VARCHAR(100) NOT NULL COMMENT '配置名称',
  `config_description` VARCHAR(500) DEFAULT NULL COMMENT '配置描述',
  `default_value` TEXT COMMENT '默认值',
  `validation_rule` VARCHAR(500) DEFAULT NULL COMMENT '验证规则（正则表达式或 JSON Schema）',
  `is_public` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否公开 (0/1)',
  `is_editable` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否可编辑 (0/1)',
  `is_system` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否系统配置 (0/1)',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` INT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` INT DEFAULT NULL COMMENT '更新人 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`),
  KEY `idx_config_group` (`config_group`),
  KEY `idx_config_type` (`config_type`),
  KEY `idx_status` (`status`),
  KEY `idx_is_public` (`is_public`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_updated_by` (`updated_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配置项表';

-- =====================================================
-- 2. 配置历史表 (config_history)
-- =====================================================
DROP TABLE IF EXISTS `config_history`;
CREATE TABLE `config_history` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `config_id` INT NOT NULL COMMENT '配置项 ID',
  `config_key` VARCHAR(100) NOT NULL COMMENT '配置键（冗余字段，便于查询）',
  `old_value` TEXT COMMENT '旧值',
  `new_value` TEXT NOT NULL COMMENT '新值',
  `change_type` ENUM('create', 'update', 'delete', 'rollback') NOT NULL COMMENT '变更类型',
  `change_reason` VARCHAR(500) DEFAULT NULL COMMENT '变更原因',
  `change_source` ENUM('manual', 'import', 'api', 'system') NOT NULL DEFAULT 'manual' COMMENT '变更来源',
  `version` INT NOT NULL DEFAULT 1 COMMENT '版本号',
  `changed_by` INT NOT NULL COMMENT '变更人 ID',
  `changed_by_name` VARCHAR(100) DEFAULT NULL COMMENT '变更人姓名（冗余字段）',
  `changed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT '操作 IP',
  `user_agent` TEXT COMMENT '浏览器信息',
  `rollback_from_id` BIGINT DEFAULT NULL COMMENT '回滚来源历史记录 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_config_id` (`config_id`),
  KEY `idx_config_key` (`config_key`),
  KEY `idx_change_type` (`change_type`),
  KEY `idx_changed_by` (`changed_by`),
  KEY `idx_changed_at` (`changed_at`),
  KEY `idx_version` (`version`),
  KEY `idx_rollback_from_id` (`rollback_from_id`),
  CONSTRAINT `fk_history_config` FOREIGN KEY (`config_id`) REFERENCES `config_item` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配置历史表';

-- =====================================================
-- 3. 配置审核表 (config_audit)
-- =====================================================
DROP TABLE IF EXISTS `config_audit`;
CREATE TABLE `config_audit` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `config_id` INT NOT NULL COMMENT '配置项 ID',
  `config_key` VARCHAR(100) NOT NULL COMMENT '配置键（冗余字段）',
  `audit_type` ENUM('create', 'update', 'delete') NOT NULL COMMENT '审核类型',
  `old_value` TEXT COMMENT '旧值',
  `new_value` TEXT NOT NULL COMMENT '新值',
  `audit_reason` VARCHAR(500) DEFAULT NULL COMMENT '审核原因',
  `audit_status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
  `applicant_id` INT NOT NULL COMMENT '申请人 ID',
  `applicant_name` VARCHAR(100) DEFAULT NULL COMMENT '申请人姓名（冗余字段）',
  `applied_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `auditor_id` INT DEFAULT NULL COMMENT '审核人 ID',
  `auditor_name` VARCHAR(100) DEFAULT NULL COMMENT '审核人姓名（冗余字段）',
  `audited_at` TIMESTAMP DEFAULT NULL COMMENT '审核时间',
  `audit_comment` TEXT COMMENT '审核意见',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `priority` ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium' COMMENT '优先级',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT '操作 IP',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_config_id` (`config_id`),
  KEY `idx_config_key` (`config_key`),
  KEY `idx_audit_type` (`audit_type`),
  KEY `idx_audit_status` (`audit_status`),
  KEY `idx_applicant_id` (`applicant_id`),
  KEY `idx_auditor_id` (`auditor_id`),
  KEY `idx_applied_at` (`applied_at`),
  KEY `idx_audited_at` (`audited_at`),
  KEY `idx_priority` (`priority`),
  CONSTRAINT `fk_audit_config` FOREIGN KEY (`config_id`) REFERENCES `config_item` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配置审核表';

-- =====================================================
-- 4. 插入默认配置项数据
-- =====================================================

-- 基础配置
INSERT INTO `config_item` (`config_key`, `config_value`, `config_type`, `config_group`, `config_name`, `config_description`, `is_public`, `is_editable`, `is_system`, `sort_order`, `status`) VALUES
('system.name', '宠物服务平台', 'string', 'basic', '系统名称', '平台系统名称', 1, 1, 1, 1, 'active'),
('system.version', '1.0.0', 'string', 'basic', '系统版本', '系统版本号', 1, 0, 1, 2, 'active'),
('system.logo', '/images/logo.png', 'string', 'basic', '系统Logo', '平台Logo图片路径', 1, 1, 0, 3, 'active'),
('system.copyright', '© 2026 宠物服务平台', 'string', 'basic', '版权信息', '页脚版权信息', 1, 1, 0, 4, 'active'),
('system.icp', '京ICP备XXXXXXXX号', 'string', 'basic', 'ICP备案号', '网站ICP备案号', 1, 1, 0, 5, 'active');

-- 支付配置
INSERT INTO `config_item` (`config_key`, `config_value`, `config_type`, `config_group`, `config_name`, `config_description`, `is_public`, `is_editable`, `is_system`, `sort_order`, `status`) VALUES
('payment.wechat.enabled', 'true', 'boolean', 'payment', '微信支付开关', '是否启用微信支付', 0, 1, 0, 10, 'active'),
('payment.alipay.enabled', 'true', 'boolean', 'payment', '支付宝支付开关', '是否启用支付宝支付', 0, 1, 0, 11, 'active'),
('payment.bank.enabled', 'false', 'boolean', 'payment', '银行卡支付开关', '是否启用银行卡支付', 0, 1, 0, 12, 'active'),
('payment.timeout', '30', 'number', 'payment', '支付超时时间', '支付超时时间（分钟）', 0, 1, 0, 13, 'active'),
('payment.min_amount', '0.01', 'number', 'payment', '最小支付金额', '最小支付金额（元）', 0, 1, 0, 14, 'active'),
('payment.max_amount', '50000', 'number', 'payment', '最大支付金额', '最大支付金额（元）', 0, 1, 0, 15, 'active');

-- 通知配置
INSERT INTO `config_item` (`config_key`, `config_value`, `config_type`, `config_group`, `config_name`, `config_description`, `is_public`, `is_editable`, `is_system`, `sort_order`, `status`) VALUES
('notification.sms.enabled', 'true', 'boolean', 'notification', '短信通知开关', '是否启用短信通知', 0, 1, 0, 20, 'active'),
('notification.email.enabled', 'true', 'boolean', 'notification', '邮件通知开关', '是否启用邮件通知', 0, 1, 0, 21, 'active'),
('notification.push.enabled', 'true', 'boolean', 'notification', '推送通知开关', '是否启用推送通知', 0, 1, 0, 22, 'active'),
('notification.order.enabled', 'true', 'boolean', 'notification', '订单通知开关', '是否启用订单通知', 0, 1, 0, 23, 'active'),
('notification.appointment.enabled', 'true', 'boolean', 'notification', '预约通知开关', '是否启用预约通知', 0, 1, 0, 24, 'active');

-- 安全配置
INSERT INTO `config_item` (`config_key`, `config_value`, `config_type`, `config_group`, `config_name`, `config_description`, `is_public`, `is_editable`, `is_system`, `sort_order`, `status`) VALUES
('security.login.max_attempts', '5', 'number', 'security', '最大登录尝试次数', '最大登录尝试次数', 0, 1, 1, 30, 'active'),
('security.login.lock_duration', '30', 'number', 'security', '登录锁定时长', '登录锁定时长（分钟）', 0, 1, 1, 31, 'active'),
('security.password.min_length', '6', 'number', 'security', '密码最小长度', '密码最小长度', 0, 1, 1, 32, 'active'),
('security.password.require_special', 'false', 'boolean', 'security', '密码要求特殊字符', '密码是否要求包含特殊字符', 0, 1, 1, 33, 'active'),
('security.session.timeout', '7200', 'number', 'security', '会话超时时间', '会话超时时间（秒）', 0, 1, 1, 34, 'active'),
('security.token.expire', '604800', 'number', 'security', 'Token过期时间', 'Token过期时间（秒，7天）', 0, 1, 1, 35, 'active');

-- 业务配置
INSERT INTO `config_item` (`config_key`, `config_value`, `config_type`, `config_group`, `config_name`, `config_description`, `is_public`, `is_editable`, `is_system`, `sort_order`, `status`) VALUES
('business.order.auto_cancel', '30', 'number', 'business', '订单自动取消时间', '未支付订单自动取消时间（分钟）', 0, 1, 0, 40, 'active'),
('business.order.auto_confirm', '7', 'number', 'business', '订单自动确认时间', '已发货订单自动确认时间（天）', 0, 1, 0, 41, 'active'),
('business.appointment.advance_min', '60', 'number', 'business', '最小提前预约时间', '最小提前预约时间（分钟）', 0, 1, 0, 42, 'active'),
('business.appointment.advance_max', '30', 'number', 'business', '最大提前预约时间', '最大提前预约时间（天）', 0, 1, 0, 43, 'active'),
('business.refund.deadline', '7', 'number', 'business', '退款截止时间', '退款截止时间（天）', 0, 1, 0, 44, 'active'),
('business.commission.rate', '0.05', 'number', 'business', '平台佣金比例', '平台佣金比例（小数）', 0, 1, 0, 45, 'active');

-- =====================================================
-- 恢复外键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成
-- =====================================================
