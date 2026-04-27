-- ============================================================
-- 监控与告警系统 - 数据库迁移脚本
-- 创建日期：2026-04-27
-- 描述：创建监控指标、告警规则、告警日志、告警通知相关的所有表结构
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. 监控指标表（monitor_metric）- 记录系统监控指标数据
-- ============================================================
DROP TABLE IF EXISTS `monitor_metric`;
CREATE TABLE `monitor_metric` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `metric_name` VARCHAR(100) NOT NULL COMMENT '指标名称',
  `metric_type` ENUM('SYSTEM', 'BUSINESS', 'PERFORMANCE', 'ERROR', 'SECURITY', 'CUSTOM') NOT NULL COMMENT '指标类型',
  `metric_key` VARCHAR(100) NOT NULL COMMENT '指标键（唯一标识）',
  `metric_value` DECIMAL(20,6) NOT NULL COMMENT '指标值',
  `metric_unit` VARCHAR(50) COMMENT '指标单位：PERCENT/MS/COUNT/MB/GB/TPS/QPS',
  `source_system` VARCHAR(100) NOT NULL COMMENT '来源系统/模块',
  `source_ip` VARCHAR(50) COMMENT '来源 IP 地址',
  `source_host` VARCHAR(255) COMMENT '来源主机名',
  `tags` JSON COMMENT '标签（JSON 格式，用于分类和筛选）',
  `metadata` JSON COMMENT '元数据（JSON 格式，附加信息）',
  `collected_at` DATETIME NOT NULL COMMENT '采集时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_metric_type` (`metric_type`),
  INDEX `idx_metric_key` (`metric_key`),
  INDEX `idx_source_system` (`source_system`),
  INDEX `idx_collected_at` (`collected_at`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='监控指标表 - 记录系统监控指标数据';

-- ============================================================
-- 2. 告警规则表（alert_rule）- 定义告警触发规则
-- ============================================================
DROP TABLE IF EXISTS `alert_rule`;
CREATE TABLE `alert_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `rule_no` VARCHAR(64) UNIQUE NOT NULL COMMENT '规则编号（唯一标识）',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('THRESHOLD', 'COMPARISON', 'ANOMALY', 'TREND', 'COMPOSITE') NOT NULL COMMENT '规则类型',
  `metric_key` VARCHAR(100) NOT NULL COMMENT '关联的指标键',
  `condition_type` ENUM('GT', 'GTE', 'LT', 'LTE', 'EQ', 'NEQ', 'BETWEEN', 'OUTSIDE') NOT NULL COMMENT '条件类型',
  `condition_config` JSON NOT NULL COMMENT '条件配置（JSON 格式，包含阈值、持续时间等）',
  `severity` ENUM('INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL DEFAULT 'WARNING' COMMENT '严重程度',
  `priority` INT DEFAULT 0 COMMENT '优先级（数字越大优先级越高）',
  `notification_channels` JSON COMMENT '通知渠道（JSON 格式：EMAIL/SMS/WEBHOOK/IN_APP）',
  `notification_receivers` JSON COMMENT '通知接收人（JSON 格式，包含用户ID列表）',
  `notification_template` TEXT COMMENT '通知模板内容',
  `silence_period` INT DEFAULT 300 COMMENT '静默期（秒），防止重复告警',
  `auto_resolve` TINYINT(1) DEFAULT 0 COMMENT '是否自动解决：0-否，1-是',
  `auto_resolve_config` JSON COMMENT '自动解决配置（JSON 格式）',
  `is_enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-禁用，1-启用',
  `description` TEXT COMMENT '规则描述',
  `created_by` INT COMMENT '创建人 ID',
  `updated_by` INT COMMENT '更新人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_rule_no` (`rule_no`),
  INDEX `idx_rule_type` (`rule_type`),
  INDEX `idx_metric_key` (`metric_key`),
  INDEX `idx_severity` (`severity`),
  INDEX `idx_is_enabled` (`is_enabled`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='告警规则表 - 定义告警触发规则';

-- ============================================================
-- 3. 告警日志表（alert_log）- 记录告警事件
-- ============================================================
DROP TABLE IF EXISTS `alert_log`;
CREATE TABLE `alert_log` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `alert_no` VARCHAR(64) UNIQUE NOT NULL COMMENT '告警编号（唯一标识）',
  `rule_id` INT NOT NULL COMMENT '规则 ID（外键）',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称（冗余存储）',
  `metric_key` VARCHAR(100) NOT NULL COMMENT '指标键',
  `metric_value` DECIMAL(20,6) NOT NULL COMMENT '触发时的指标值',
  `threshold_value` DECIMAL(20,6) COMMENT '阈值',
  `alert_title` VARCHAR(255) NOT NULL COMMENT '告警标题',
  `alert_content` TEXT COMMENT '告警详细内容',
  `alert_source` VARCHAR(100) COMMENT '告警来源系统',
  `severity` ENUM('INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL COMMENT '严重程度',
  `status` ENUM('PENDING', 'PROCESSING', 'RESOLVED', 'CLOSED', 'IGNORED') NOT NULL DEFAULT 'PENDING' COMMENT '处理状态',
  `trigger_count` INT DEFAULT 1 COMMENT '触发次数',
  `first_triggered_at` DATETIME NOT NULL COMMENT '首次触发时间',
  `last_triggered_at` DATETIME NOT NULL COMMENT '最后触发时间',
  `resolved_at` DATETIME COMMENT '解决时间',
  `resolved_by` INT COMMENT '解决人 ID',
  `resolution_notes` TEXT COMMENT '解决说明',
  `acknowledged_at` DATETIME COMMENT '确认时间',
  `acknowledged_by` INT COMMENT '确认人 ID',
  `escalation_level` INT DEFAULT 0 COMMENT '升级级别：0-未升级，1-一级，2-二级，3-三级',
  `escalated_at` DATETIME COMMENT '升级时间',
  `related_business_id` VARCHAR(100) COMMENT '关联业务 ID',
  `tags` JSON COMMENT '标签（JSON 格式）',
  `metadata` JSON COMMENT '元数据（JSON 格式）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_alert_log_rule` FOREIGN KEY (`rule_id`) REFERENCES `alert_rule`(`id`) ON DELETE CASCADE,
  INDEX `idx_alert_no` (`alert_no`),
  INDEX `idx_rule_id` (`rule_id`),
  INDEX `idx_metric_key` (`metric_key`),
  INDEX `idx_severity` (`severity`),
  INDEX `idx_status` (`status`),
  INDEX `idx_first_triggered_at` (`first_triggered_at`),
  INDEX `idx_last_triggered_at` (`last_triggered_at`),
  INDEX `idx_resolved_at` (`resolved_at`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='告警日志表 - 记录告警事件';

-- ============================================================
-- 4. 告警通知表（alert_notification）- 记录告警通知发送记录
-- ============================================================
DROP TABLE IF EXISTS `alert_notification`;
CREATE TABLE `alert_notification` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `alert_log_id` BIGINT NOT NULL COMMENT '告警日志 ID（外键）',
  `notification_no` VARCHAR(64) UNIQUE COMMENT '通知编号（唯一标识）',
  `notification_type` ENUM('EMAIL', 'SMS', 'WEBHOOK', 'IN_APP', 'WECHAT', 'DINGTALK') NOT NULL COMMENT '通知类型',
  `receiver` VARCHAR(255) NOT NULL COMMENT '接收人（邮箱/手机号/用户ID）',
  `receiver_name` VARCHAR(100) COMMENT '接收人姓名',
  `receiver_type` ENUM('USER', 'MERCHANT', 'ADMIN', 'GROUP') NOT NULL COMMENT '接收人类型',
  `notification_status` ENUM('PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED') NOT NULL DEFAULT 'PENDING' COMMENT '通知状态',
  `notification_content` TEXT COMMENT '通知内容',
  `sent_at` DATETIME COMMENT '发送时间',
  `delivered_at` DATETIME COMMENT '送达时间',
  `read_at` DATETIME COMMENT '阅读时间',
  `failure_reason` TEXT COMMENT '失败原因',
  `retry_count` INT DEFAULT 0 COMMENT '重试次数',
  `max_retry_count` INT DEFAULT 3 COMMENT '最大重试次数',
  `next_retry_at` DATETIME COMMENT '下次重试时间',
  `external_id` VARCHAR(255) COMMENT '外部通知 ID（第三方平台返回）',
  `external_response` TEXT COMMENT '外部响应（JSON 格式）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  CONSTRAINT `fk_alert_notification_log` FOREIGN KEY (`alert_log_id`) REFERENCES `alert_log`(`id`) ON DELETE CASCADE,
  INDEX `idx_alert_log_id` (`alert_log_id`),
  INDEX `idx_notification_no` (`notification_no`),
  INDEX `idx_notification_type` (`notification_type`),
  INDEX `idx_receiver` (`receiver`),
  INDEX `idx_receiver_type` (`receiver_type`),
  INDEX `idx_notification_status` (`notification_status`),
  INDEX `idx_sent_at` (`sent_at`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='告警通知表 - 记录告警通知发送记录';

-- ============================================================
-- 5. 创建视图：活跃告警统计视图
-- ============================================================
DROP VIEW IF EXISTS `v_active_alert_statistics`;
CREATE VIEW `v_active_alert_statistics` AS
SELECT 
  DATE(first_triggered_at) AS alert_date,
  severity,
  COUNT(*) AS total_count,
  SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_count,
  SUM(CASE WHEN status = 'PROCESSING' THEN 1 ELSE 0 END) AS processing_count,
  SUM(CASE WHEN status = 'RESOLVED' THEN 1 ELSE 0 END) AS resolved_count,
  AVG(TIMESTAMPDIFF(MINUTE, first_triggered_at, COALESCE(resolved_at, NOW()))) AS avg_resolve_minutes
FROM alert_log
WHERE first_triggered_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(first_triggered_at), severity
ORDER BY alert_date DESC, severity;

-- ============================================================
-- 6. 创建存储过程：清理过期监控数据
-- ============================================================
DROP PROCEDURE IF EXISTS `sp_cleanup_monitor_metrics`;
DELIMITER //
CREATE PROCEDURE `sp_cleanup_monitor_metrics`(
  IN retention_days INT
)
BEGIN
  DECLARE cleanup_date DATETIME;
  SET cleanup_date = DATE_SUB(NOW(), INTERVAL retention_days DAY);
  
  DELETE FROM monitor_metric 
  WHERE collected_at < cleanup_date;
  
  SELECT ROW_COUNT() AS deleted_rows;
END //
DELIMITER ;

-- ============================================================
-- 7. 创建存储过程：自动关闭过期告警
-- ============================================================
DROP PROCEDURE IF EXISTS `sp_auto_close_expired_alerts`;
DELIMITER //
CREATE PROCEDURE `sp_auto_close_expired_alerts`(
  IN expire_hours INT
)
BEGIN
  UPDATE alert_log
  SET status = 'CLOSED',
      resolved_at = NOW(),
      resolution_notes = '系统自动关闭：超过指定时间未处理'
  WHERE status IN ('PENDING', 'PROCESSING')
    AND first_triggered_at < DATE_SUB(NOW(), INTERVAL expire_hours HOUR);
  
  SELECT ROW_COUNT() AS closed_count;
END //
DELIMITER ;

-- ============================================================
-- 8. 插入默认告警规则数据
-- ============================================================
INSERT INTO `alert_rule` (`rule_no`, `rule_name`, `rule_type`, `metric_key`, `condition_type`, `condition_config`, `severity`, `priority`, `notification_channels`, `notification_receivers`, `silence_period`, `description`, `is_enabled`) VALUES
('AR-20260427-001', 'CPU使用率过高告警', 'THRESHOLD', 'system.cpu.usage', 'GTE', '{"threshold": 80, "duration": 300}', 'WARNING', 5, '["EMAIL", "IN_APP"]', '["admin"]', 600, '当CPU使用率超过80%持续5分钟时触发告警', 1),
('AR-20260427-002', '内存使用率过高告警', 'THRESHOLD', 'system.memory.usage', 'GTE', '{"threshold": 85, "duration": 300}', 'WARNING', 5, '["EMAIL", "IN_APP"]', '["admin"]', 600, '当内存使用率超过85%持续5分钟时触发告警', 1),
('AR-20260427-003', '磁盘使用率过高告警', 'THRESHOLD', 'system.disk.usage', 'GTE', '{"threshold": 90, "duration": 0}', 'ERROR', 8, '["EMAIL", "SMS", "IN_APP"]', '["admin"]', 1800, '当磁盘使用率超过90%时立即触发告警', 1),
('AR-20260427-004', 'API响应时间过长告警', 'THRESHOLD', 'api.response.time', 'GTE', '{"threshold": 3000, "duration": 60}', 'WARNING', 4, '["EMAIL", "IN_APP"]', '["admin", "developer"]', 300, '当API响应时间超过3秒持续1分钟时触发告警', 1),
('AR-20260427-005', '错误率过高告警', 'THRESHOLD', 'api.error.rate', 'GTE', '{"threshold": 5, "duration": 300}', 'ERROR', 7, '["EMAIL", "SMS", "IN_APP"]', '["admin", "developer"]', 600, '当API错误率超过5%持续5分钟时触发告警', 1),
('AR-20260427-006', '订单支付失败率告警', 'THRESHOLD', 'business.order.payment_failure_rate', 'GTE', '{"threshold": 10, "duration": 600}', 'ERROR', 6, '["EMAIL", "IN_APP"]', '["admin", "finance"]', 900, '当订单支付失败率超过10%持续10分钟时触发告警', 1),
('AR-20260427-007', '数据库连接数过高告警', 'THRESHOLD', 'database.connections.active', 'GTE', '{"threshold": 80, "duration": 120}', 'WARNING', 6, '["EMAIL", "IN_APP"]', '["admin", "dba"]', 600, '当数据库活跃连接数超过80持续2分钟时触发告警', 1),
('AR-20260427-008', '服务异常告警', 'ANOMALY', 'service.exception.count', 'GTE', '{"threshold": 10, "duration": 300}', 'CRITICAL', 9, '["EMAIL", "SMS", "IN_APP", "DINGTALK"]', '["admin", "developer", "ops"]', 300, '当服务异常数量超过10次持续5分钟时触发告警', 1);

-- ============================================================
-- 9. 恢复外部键检查
-- ============================================================
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 10. 显示创建结果
-- ============================================================
SELECT '========================================' AS '';
SELECT '监控与告警系统表创建完成！' AS '状态';
SELECT '========================================' AS '';

SELECT 
  TABLE_NAME AS '表名',
  TABLE_COMMENT AS '表说明',
  TABLE_ROWS AS '记录数'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('monitor_metric', 'alert_rule', 'alert_log', 'alert_notification')
ORDER BY TABLE_NAME;
