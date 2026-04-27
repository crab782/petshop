-- =====================================================
-- 系统配置相关数据库表迁移脚本
-- 创建时间：2026-04-27
-- 说明：创建配置中心、监控告警、灰度发布相关表结构
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 配置中心表 (config_center)
-- =====================================================
DROP TABLE IF EXISTS `config_center`;
CREATE TABLE `config_center` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `config_key` VARCHAR(100) NOT NULL COMMENT '配置键（唯一标识）',
  `config_value` TEXT NOT NULL COMMENT '配置值',
  `config_type` ENUM('string', 'number', 'boolean', 'json', 'text') NOT NULL DEFAULT 'string' COMMENT '配置类型',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '配置描述',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用：0-禁用，1-启用',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`),
  KEY `idx_config_type` (`config_type`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配置中心表 - 记录系统配置';

-- =====================================================
-- 2. 监控告警表 (monitoring_alert)
-- =====================================================
DROP TABLE IF EXISTS `monitoring_alert`;
CREATE TABLE `monitoring_alert` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `alert_type` ENUM('SYSTEM', 'BUSINESS', 'PERFORMANCE', 'ERROR', 'SECURITY', 'CUSTOM') NOT NULL COMMENT '告警类型',
  `alert_level` ENUM('INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL COMMENT '告警级别',
  `alert_message` TEXT NOT NULL COMMENT '告警消息',
  `alert_source` VARCHAR(100) NOT NULL COMMENT '告警来源系统/模块',
  `status` ENUM('PENDING', 'PROCESSING', 'RESOLVED', 'CLOSED', 'IGNORED') NOT NULL DEFAULT 'PENDING' COMMENT '处理状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_alert_type` (`alert_type`),
  KEY `idx_alert_level` (`alert_level`),
  KEY `idx_alert_source` (`alert_source`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='监控告警表 - 记录监控告警信息';

-- =====================================================
-- 3. 灰度发布表 (gray_release)
-- =====================================================
DROP TABLE IF EXISTS `gray_release`;
CREATE TABLE `gray_release` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `feature_name` VARCHAR(100) NOT NULL COMMENT '功能名称',
  `feature_key` VARCHAR(100) NOT NULL COMMENT '功能键（唯一标识）',
  `release_strategy` ENUM('percentage', 'whitelist', 'rule', 'mixed') NOT NULL DEFAULT 'percentage' COMMENT '发布策略：百分比/白名单/规则/混合',
  `whitelist` JSON DEFAULT NULL COMMENT '白名单（JSON 格式，包含用户ID列表）',
  `percentage` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '灰度百分比（0-100）',
  `status` ENUM('draft', 'running', 'paused', 'completed', 'rollback', 'failed') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_feature_key` (`feature_key`),
  KEY `idx_release_strategy` (`release_strategy`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='灰度发布表 - 记录灰度发布配置';

-- =====================================================
-- 4. 插入默认配置数据
-- =====================================================
INSERT INTO `config_center` (`config_key`, `config_value`, `config_type`, `description`, `is_active`) VALUES
('system.name', '宠物服务平台', 'string', '系统名称', 1),
('system.version', '1.0.0', 'string', '系统版本', 1),
('payment.timeout', '30', 'number', '支付超时时间（分钟）', 1),
('notification.sms.enabled', 'true', 'boolean', '是否启用短信通知', 1),
('notification.email.enabled', 'true', 'boolean', '是否启用邮件通知', 1),
('security.login.max_attempts', '5', 'number', '最大登录尝试次数', 1),
('business.order.auto_cancel', '30', 'number', '订单自动取消时间（分钟）', 1);

-- =====================================================
-- 5. 插入示例灰度发布配置
-- =====================================================
INSERT INTO `gray_release` (`feature_name`, `feature_key`, `release_strategy`, `whitelist`, `percentage`, `status`) VALUES
('新支付功能', 'new_payment_feature', 'percentage', NULL, 10.00, 'running'),
('商家端UI改版', 'merchant_ui_redesign', 'whitelist', '["1", "2", "3", "10", "20"]', 0.00, 'running'),
('推荐算法优化', 'recommendation_algorithm_v2', 'mixed', '["1", "5", "10"]', 20.00, 'running');

-- =====================================================
-- 恢复外键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成提示
-- =====================================================
SELECT '========================================' AS '';
SELECT '系统配置相关表创建完成！' AS '状态';
SELECT '========================================' AS '';

SELECT 
  TABLE_NAME AS '表名',
  TABLE_COMMENT AS '表说明',
  TABLE_ROWS AS '记录数'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('config_center', 'monitoring_alert', 'gray_release')
ORDER BY TABLE_NAME;
