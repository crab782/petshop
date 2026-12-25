-- =====================================================
-- 安全审计模块数据库迁移脚本
-- 版本号：V20260426
-- 创建时间：2026-04-26
-- 说明：添加安全审计功能所需的 6 张表和相关索引
-- =====================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 操作日志表
-- =====================================================
CREATE TABLE IF NOT EXISTS `audit_operation_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `operator_name` VARCHAR(100) NOT NULL COMMENT '操作人姓名',
  `operation_type` VARCHAR(50) NOT NULL COMMENT '操作类型：CREATE/UPDATE/DELETE/QUERY',
  `operation_module` VARCHAR(100) NOT NULL COMMENT '操作模块：USER/MERCHANT/PRODUCT/ORDER/QUALIFICATION 等',
  `operation_target_id` INT COMMENT '操作目标 ID',
  `operation_target_name` VARCHAR(255) COMMENT '操作目标名称',
  `operation_description` VARCHAR(500) COMMENT '操作描述',
  `request_url` VARCHAR(500) COMMENT '请求 URL',
  `request_method` VARCHAR(20) COMMENT '请求方法',
  `request_params` TEXT COMMENT '请求参数 JSON',
  `response_code` INT COMMENT '响应状态码',
  `before_data` TEXT COMMENT '修改前数据 JSON',
  `after_data` TEXT COMMENT '修改后数据 JSON',
  `diff_data` TEXT COMMENT '差异数据 JSON',
  `ip_address` VARCHAR(50) COMMENT '操作 IP',
  `ip_location` VARCHAR(255) COMMENT 'IP 所在地',
  `user_agent` TEXT COMMENT '浏览器信息',
  `session_id` VARCHAR(255) COMMENT '会话 ID',
  `execution_time` INT COMMENT '执行时间 (ms)',
  `status` ENUM('SUCCESS', 'FAILURE') DEFAULT 'SUCCESS' COMMENT '操作状态',
  `error_message` TEXT COMMENT '错误信息',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_operation_type` (`operation_type`),
  KEY `idx_operation_module` (`operation_module`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- =====================================================
-- 2. 登录日志表
-- =====================================================
CREATE TABLE IF NOT EXISTS `audit_login_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `username` VARCHAR(100) NOT NULL COMMENT '用户名',
  `user_type` ENUM('USER', 'MERCHANT', 'ADMIN') NOT NULL COMMENT '用户类型',
  `login_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
  `login_ip` VARCHAR(50) COMMENT '登录 IP',
  `login_location` VARCHAR(255) COMMENT '登录地点',
  `login_result` ENUM('SUCCESS', 'FAILURE') NOT NULL COMMENT '登录结果',
  `failure_reason` VARCHAR(255) COMMENT '失败原因',
  `device_type` ENUM('PC', 'MOBILE', 'TABLET', 'OTHER') COMMENT '设备类型',
  `device_info` TEXT COMMENT '设备信息',
  `browser_info` TEXT COMMENT '浏览器信息',
  `os_info` TEXT COMMENT '操作系统信息',
  `session_id` VARCHAR(255) COMMENT '会话 ID',
  `is_abnormal` BOOLEAN DEFAULT FALSE COMMENT '是否异常登录',
  `abnormal_type` VARCHAR(100) COMMENT '异常类型：REMOTE_LOGIN/NEW_DEVICE/FREQUENT_FAILURE',
  `is_first_login` BOOLEAN DEFAULT FALSE COMMENT '是否首次登录',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_login_time` (`login_time`),
  KEY `idx_login_result` (`login_result`),
  KEY `idx_is_abnormal` (`is_abnormal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录日志表';

-- =====================================================
-- 3. API 调用日志表
-- =====================================================
CREATE TABLE IF NOT EXISTS `audit_api_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `request_id` VARCHAR(100) UNIQUE NOT NULL COMMENT '请求 ID',
  `request_url` VARCHAR(500) NOT NULL COMMENT '请求 URL',
  `request_method` VARCHAR(20) NOT NULL COMMENT '请求方法',
  `request_params` TEXT COMMENT '请求参数 JSON',
  `request_headers` TEXT COMMENT '请求头 JSON',
  `response_code` INT COMMENT '响应状态码',
  `response_body` TEXT COMMENT '响应体 JSON(脱敏)',
  `user_id` INT COMMENT '用户 ID',
  `user_type` ENUM('USER', 'MERCHANT', 'ADMIN') COMMENT '用户类型',
  `ip_address` VARCHAR(50) COMMENT '请求 IP',
  `ip_location` VARCHAR(255) COMMENT 'IP 所在地',
  `user_agent` TEXT COMMENT 'User-Agent',
  `execution_time` INT COMMENT '执行时间 (ms)',
  `request_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '请求时间',
  `is_blocked` BOOLEAN DEFAULT FALSE COMMENT '是否被拦截',
  `block_reason` VARCHAR(255) COMMENT '拦截原因',
  `is_crawler` BOOLEAN DEFAULT FALSE COMMENT '是否爬虫',
  `crawler_type` VARCHAR(100) COMMENT '爬虫类型',
  `rate_limit_key` VARCHAR(255) COMMENT '限流键',
  `rate_limit_count` INT COMMENT '限流计数',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_request_url` (`request_url`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_request_time` (`request_time`),
  KEY `idx_is_blocked` (`is_blocked`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API 调用日志表';

-- =====================================================
-- 4. 安全告警表
-- =====================================================
CREATE TABLE IF NOT EXISTS `audit_security_alert` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `alert_type` VARCHAR(100) NOT NULL COMMENT '告警类型：REMOTE_LOGIN/CRAWLER/BRUSH_ATTACK/ABNORMAL_OPERATION',
  `alert_level` ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL COMMENT '告警级别',
  `alert_title` VARCHAR(255) NOT NULL COMMENT '告警标题',
  `alert_content` TEXT COMMENT '告警内容',
  `alert_source` VARCHAR(255) COMMENT '告警来源',
  `related_user_id` INT COMMENT '关联用户 ID',
  `related_ip` VARCHAR(50) COMMENT '关联 IP',
  `related_request_id` VARCHAR(100) COMMENT '关联请求 ID',
  `evidence_data` TEXT COMMENT '证据数据 JSON',
  `notification_sent` BOOLEAN DEFAULT FALSE COMMENT '通知已发送',
  `notification_time` TIMESTAMP COMMENT '通知时间',
  `notification_methods` TEXT COMMENT '通知方式 JSON：["SMS","EMAIL","站内信"]',
  `status` ENUM('PENDING', 'PROCESSING', 'RESOLVED', 'IGNORED', 'FALSE_ALARM') DEFAULT 'PENDING' COMMENT '处理状态',
  `handler_id` INT COMMENT '处理人 ID',
  `handler_name` VARCHAR(100) COMMENT '处理人姓名',
  `handle_result` TEXT COMMENT '处理结果',
  `handled_at` TIMESTAMP COMMENT '处理时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_alert_type` (`alert_type`),
  KEY `idx_alert_level` (`alert_level`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='安全告警表';

-- =====================================================
-- 5. IP 黑名单表
-- =====================================================
CREATE TABLE IF NOT EXISTS `audit_ip_blacklist` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `ip_address` VARCHAR(50) NOT NULL COMMENT 'IP 地址',
  `ip_range` VARCHAR(100) COMMENT 'IP 段 (CIDR 格式)',
  `block_type` ENUM('PERMANENT', 'TEMPORARY') NOT NULL COMMENT '封禁类型',
  `block_reason` VARCHAR(500) COMMENT '封禁原因',
  `block_level` ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL COMMENT '封禁级别',
  `related_event` VARCHAR(255) COMMENT '关联事件',
  `evidence_data` TEXT COMMENT '证据数据 JSON',
  `enabled` BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  `expire_at` TIMESTAMP COMMENT '过期时间',
  `hit_count` INT DEFAULT 0 COMMENT '命中次数',
  `operator_id` INT COMMENT '操作人 ID',
  `operator_name` VARCHAR(100) COMMENT '操作人姓名',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ip_address` (`ip_address`),
  KEY `idx_enabled` (`enabled`),
  KEY `idx_expire_at` (`expire_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='IP 黑名单表';

-- =====================================================
-- 6. 限流配置表
-- =====================================================
CREATE TABLE IF NOT EXISTS `audit_rate_limit_config` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(255) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('IP', 'USER', 'API') NOT NULL COMMENT '规则类型',
  `api_pattern` VARCHAR(500) COMMENT 'API 路径模式 (支持通配符)',
  `limit_key` VARCHAR(255) NOT NULL COMMENT '限流键 (如：ip, user_id, api)',
  `limit_window` INT NOT NULL COMMENT '时间窗口 (秒)',
  `limit_count` INT NOT NULL COMMENT '限制次数',
  `limit_action` ENUM('BLOCK', 'WARN', 'CAPTCHA') NOT NULL COMMENT '超限动作',
  `block_duration` INT COMMENT '封禁时长 (秒)',
  `enabled` BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  `priority` INT DEFAULT 0 COMMENT '优先级',
  `description` VARCHAR(500) COMMENT '规则描述',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='限流配置表';

-- =====================================================
-- 7. 修改现有表 - 添加最后登录相关字段
-- =====================================================

-- user 表
ALTER TABLE `user` 
ADD COLUMN IF NOT EXISTS `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录 IP' AFTER `updated_at`,
ADD COLUMN IF NOT EXISTS `last_login_time` TIMESTAMP DEFAULT NULL COMMENT '最后登录时间' AFTER `last_login_ip`,
ADD COLUMN IF NOT EXISTS `last_login_location` VARCHAR(255) DEFAULT NULL COMMENT '最后登录地点' AFTER `last_login_time`;

-- merchant 表
ALTER TABLE `merchant` 
ADD COLUMN IF NOT EXISTS `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录 IP' AFTER `updated_at`,
ADD COLUMN IF NOT EXISTS `last_login_time` TIMESTAMP DEFAULT NULL COMMENT '最后登录时间' AFTER `last_login_ip`,
ADD COLUMN IF NOT EXISTS `last_login_location` VARCHAR(255) DEFAULT NULL COMMENT '最后登录地点' AFTER `last_login_time`;

-- admin 表
ALTER TABLE `admin` 
ADD COLUMN IF NOT EXISTS `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录 IP' AFTER `updated_at`,
ADD COLUMN IF NOT EXISTS `last_login_time` TIMESTAMP DEFAULT NULL COMMENT '最后登录时间' AFTER `last_login_ip`,
ADD COLUMN IF NOT EXISTS `last_login_location` VARCHAR(255) DEFAULT NULL COMMENT '最后登录地点' AFTER `last_login_time`;

-- =====================================================
-- 8. 插入默认限流配置
-- =====================================================
INSERT INTO `audit_rate_limit_config` (`rule_name`, `rule_type`, `api_pattern`, `limit_key`, `limit_window`, `limit_count`, `limit_action`, `block_duration`, `enabled`, `priority`, `description`) VALUES
('IP 级别通用限流', 'IP', '/api/**', 'ip', 60, 1000, 'BLOCK', 1800, TRUE, 1, '所有 IP 在 1 分钟内最多请求 1000 次，超限封禁 30 分钟'),
('用户级别接口限流', 'USER', '/api/**', 'user_id', 60, 500, 'WARN', 0, TRUE, 2, '单个用户在 1 分钟内最多请求 500 次，超限警告'),
('登录接口限流', 'IP', '/api/auth/login', 'ip', 300, 10, 'BLOCK', 3600, TRUE, 3, '同一 IP 在 5 分钟内最多尝试登录 10 次，超限封禁 1 小时'),
('短信发送限流', 'IP', '/api/**/sms/**', 'ip', 3600, 5, 'BLOCK', 7200, TRUE, 4, '同一 IP 在 1 小时内最多发送 5 条短信，超限封禁 2 小时'),
('防爬虫限流', 'IP', '/api/**', 'ip', 10, 100, 'BLOCK', 1800, TRUE, 5, '同一 IP 在 10 秒内请求超过 100 次视为爬虫，封禁 30 分钟')
ON DUPLICATE KEY UPDATE `rule_name` = VALUES(`rule_name`);

-- =====================================================
-- 恢复外键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成
-- =====================================================
