-- =====================================================
-- 第三方服务集成数据库迁移脚本
-- Third-Party Service Integration Database Migration
-- 
-- 版本：1.0.0
-- 创建日期：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含第三方服务提供商、服务集成配置、硬件设备等模块
-- =====================================================

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 开启事务
START TRANSACTION;

-- 设置字符集
SET NAMES utf8mb4;

-- =====================================================
-- 1. third_party_provider（第三方服务提供商表）
-- 说明：存储物流、SaaS、支付等服务商基本信息
-- =====================================================
DROP TABLE IF EXISTS `third_party_provider`;
CREATE TABLE `third_party_provider` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `provider_code` VARCHAR(50) NOT NULL COMMENT '服务商代码（唯一标识）',
    `provider_name` VARCHAR(200) NOT NULL COMMENT '服务商名称',
    `provider_type` ENUM('logistics', 'saas', 'payment', 'insurance', 'communication', 'analytics', 'hardware', 'other') NOT NULL COMMENT '服务商类型',
    `logo_url` VARCHAR(255) DEFAULT NULL COMMENT '服务商 Logo URL',
    `description` TEXT DEFAULT NULL COMMENT '服务商描述',
    `contact_person` VARCHAR(100) DEFAULT NULL COMMENT '联系人',
    `contact_phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
    `contact_email` VARCHAR(100) DEFAULT NULL COMMENT '联系邮箱',
    `address` VARCHAR(500) DEFAULT NULL COMMENT '服务商地址',
    `website_url` VARCHAR(255) DEFAULT NULL COMMENT '官方网站',
    `api_endpoint` VARCHAR(255) DEFAULT NULL COMMENT 'API 接入地址',
    `api_version` VARCHAR(20) DEFAULT NULL COMMENT 'API 版本',
    `auth_type` ENUM('api_key', 'oauth2', 'jwt', 'basic', 'custom', 'none') NOT NULL DEFAULT 'api_key' COMMENT '认证类型',
    `auth_config` JSON DEFAULT NULL COMMENT '认证配置 JSON（加密存储敏感信息）',
    `api_key` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥（加密存储）',
    `api_secret` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥（加密存储）',
    `callback_url` VARCHAR(255) DEFAULT NULL COMMENT '回调地址',
    `webhook_url` VARCHAR(255) DEFAULT NULL COMMENT 'Webhook URL',
    `webhook_secret` VARCHAR(255) DEFAULT NULL COMMENT 'Webhook 密钥（加密存储）',
    `request_timeout` INT UNSIGNED NOT NULL DEFAULT 30 COMMENT '请求超时时间（秒）',
    `retry_count` INT UNSIGNED NOT NULL DEFAULT 3 COMMENT '重试次数',
    `rate_limit` INT UNSIGNED DEFAULT NULL COMMENT '速率限制（次/分钟）',
    `commission_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '佣金比例（百分比）',
    `settlement_cycle` ENUM('daily', 'weekly', 'monthly', 'quarterly') NOT NULL DEFAULT 'monthly' COMMENT '结算周期',
    `contract_start_date` DATE DEFAULT NULL COMMENT '合同开始日期',
    `contract_end_date` DATE DEFAULT NULL COMMENT '合同结束日期',
    `contract_file_url` VARCHAR(255) DEFAULT NULL COMMENT '合同文件 URL',
    `rating` DECIMAL(3,2) NOT NULL DEFAULT 0.00 COMMENT '服务商评分（0-5分）',
    `service_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '服务调用次数',
    `success_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '成功调用次数',
    `error_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '错误调用次数',
    `avg_response_time` INT UNSIGNED DEFAULT NULL COMMENT '平均响应时间（毫秒）',
    `last_call_at` DATETIME DEFAULT NULL COMMENT '最后调用时间',
    `last_error_at` DATETIME DEFAULT NULL COMMENT '最后错误时间',
    `last_error_message` VARCHAR(500) DEFAULT NULL COMMENT '最后错误信息',
    `status` ENUM('pending', 'approved', 'rejected', 'suspended', 'terminated') NOT NULL DEFAULT 'pending' COMMENT '状态',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_provider_code` (`provider_code`),
    INDEX `idx_provider_type` (`provider_type`),
    INDEX `idx_status` (`status`),
    INDEX `idx_contact_phone` (`contact_phone`),
    INDEX `idx_rating` (`rating`),
    INDEX `idx_contract_end_date` (`contract_end_date`),
    INDEX `idx_last_call_at` (`last_call_at`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='第三方服务提供商表';

-- =====================================================
-- 2. service_integration（服务集成配置表）
-- 说明：存储各商家/用户的服务集成配置
-- =====================================================
DROP TABLE IF EXISTS `service_integration`;
CREATE TABLE `service_integration` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `integration_code` VARCHAR(100) NOT NULL COMMENT '集成代码（唯一标识）',
    `integration_name` VARCHAR(200) NOT NULL COMMENT '集成名称',
    `provider_id` BIGINT UNSIGNED NOT NULL COMMENT '服务商 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（商家专属集成）',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID（用户专属集成）',
    `integration_type` ENUM('payment', 'logistics', 'insurance', 'marketing', 'analytics', 'communication', 'hardware', 'other') NOT NULL COMMENT '集成类型',
    `scene_code` VARCHAR(50) DEFAULT NULL COMMENT '应用场景代码',
    `scene_name` VARCHAR(100) DEFAULT NULL COMMENT '应用场景名称',
    `api_endpoint` VARCHAR(255) DEFAULT NULL COMMENT '自定义 API 端点',
    `api_version` VARCHAR(20) DEFAULT NULL COMMENT 'API 版本',
    `auth_type` ENUM('api_key', 'oauth2', 'jwt', 'basic', 'custom', 'inherit') NOT NULL DEFAULT 'inherit' COMMENT '认证类型（inherit-继承服务商配置）',
    `auth_config` JSON DEFAULT NULL COMMENT '自定义认证配置 JSON（加密存储）',
    `api_key` VARCHAR(255) DEFAULT NULL COMMENT '自定义 API 密钥（加密存储）',
    `api_secret` VARCHAR(255) DEFAULT NULL COMMENT '自定义 API 密钥（加密存储）',
    `callback_url` VARCHAR(255) DEFAULT NULL COMMENT '自定义回调地址',
    `webhook_url` VARCHAR(255) DEFAULT NULL COMMENT '自定义 Webhook URL',
    `request_config` JSON DEFAULT NULL COMMENT '请求配置 JSON（超时、重试等）',
    `response_mapping` JSON DEFAULT NULL COMMENT '响应数据映射配置 JSON',
    `data_transform` JSON DEFAULT NULL COMMENT '数据转换规则 JSON',
    `sync_config` JSON DEFAULT NULL COMMENT '同步配置 JSON（同步频率、同步范围等）',
    `sync_frequency` ENUM('realtime', 'hourly', 'daily', 'weekly', 'manual') NOT NULL DEFAULT 'daily' COMMENT '同步频率',
    `last_sync_at` DATETIME DEFAULT NULL COMMENT '最后同步时间',
    `last_sync_status` ENUM('success', 'partial', 'failed', 'none') NOT NULL DEFAULT 'none' COMMENT '最后同步状态',
    `last_sync_count` INT UNSIGNED DEFAULT 0 COMMENT '最后同步数据量',
    `last_sync_message` VARCHAR(500) DEFAULT NULL COMMENT '最后同步消息',
    `call_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '调用次数',
    `success_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '成功次数',
    `error_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '错误次数',
    `avg_response_time` INT UNSIGNED DEFAULT NULL COMMENT '平均响应时间（毫秒）',
    `last_call_at` DATETIME DEFAULT NULL COMMENT '最后调用时间',
    `last_error_at` DATETIME DEFAULT NULL COMMENT '最后错误时间',
    `last_error_message` VARCHAR(500) DEFAULT NULL COMMENT '最后错误信息',
    `status` ENUM('inactive', 'active', 'error', 'deprecated') NOT NULL DEFAULT 'inactive' COMMENT '状态',
    `enabled_features` JSON DEFAULT NULL COMMENT '启用的功能列表 JSON',
    `feature_config` JSON DEFAULT NULL COMMENT '功能配置 JSON',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_integration_code` (`integration_code`),
    INDEX `idx_provider_id` (`provider_id`),
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_integration_type` (`integration_type`),
    INDEX `idx_scene_code` (`scene_code`),
    INDEX `idx_status` (`status`),
    INDEX `idx_sync_frequency` (`sync_frequency`),
    INDEX `idx_last_sync_at` (`last_sync_at`),
    INDEX `idx_last_call_at` (`last_call_at`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_integration_provider` FOREIGN KEY (`provider_id`) REFERENCES `third_party_provider` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_integration_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_integration_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务集成配置表';

-- =====================================================
-- 3. hardware_device（硬件设备表）
-- 说明：存储智能设备信息（POS、扫码枪、打印机、监控等）
-- =====================================================
DROP TABLE IF EXISTS `hardware_device`;
CREATE TABLE `hardware_device` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `device_code` VARCHAR(100) NOT NULL COMMENT '设备编号（唯一标识）',
    `device_name` VARCHAR(200) NOT NULL COMMENT '设备名称',
    `device_type` ENUM('pos', 'scanner', 'printer', 'camera', 'scale', 'monitor', 'sensor', 'smart_feeder', 'smart_collar', 'other') NOT NULL COMMENT '设备类型',
    `device_category` ENUM('business', 'pet', 'environment', 'other') NOT NULL DEFAULT 'business' COMMENT '设备分类',
    `provider_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '服务商 ID',
    `integration_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '集成配置 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（设备归属商家）',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID（设备归属用户）',
    `shop_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '店铺 ID',
    `model_number` VARCHAR(100) DEFAULT NULL COMMENT '设备型号',
    `serial_number` VARCHAR(100) DEFAULT NULL COMMENT '设备序列号',
    `mac_address` VARCHAR(50) DEFAULT NULL COMMENT 'MAC 地址',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `firmware_version` VARCHAR(50) DEFAULT NULL COMMENT '固件版本',
    `hardware_version` VARCHAR(50) DEFAULT NULL COMMENT '硬件版本',
    `purchase_date` DATE DEFAULT NULL COMMENT '购买日期',
    `purchase_price` DECIMAL(10,2) DEFAULT NULL COMMENT '购买价格',
    `warranty_end_date` DATE DEFAULT NULL COMMENT '保修截止日期',
    `install_date` DATE DEFAULT NULL COMMENT '安装日期',
    `install_location` VARCHAR(200) DEFAULT NULL COMMENT '安装位置',
    `last_maintenance_date` DATE DEFAULT NULL COMMENT '最后维护日期',
    `next_maintenance_date` DATE DEFAULT NULL COMMENT '下次维护日期',
    `device_config` JSON DEFAULT NULL COMMENT '设备配置 JSON',
    `data_config` JSON DEFAULT NULL COMMENT '数据接收配置 JSON',
    `data_endpoint` VARCHAR(255) DEFAULT NULL COMMENT '数据上报端点',
    `data_format` ENUM('json', 'xml', 'binary', 'custom') NOT NULL DEFAULT 'json' COMMENT '数据格式',
    `data_frequency` INT UNSIGNED DEFAULT NULL COMMENT '数据上报频率（秒）',
    `alert_config` JSON DEFAULT NULL COMMENT '告警配置 JSON',
    `last_heartbeat_at` DATETIME DEFAULT NULL COMMENT '最后心跳时间',
    `last_data_at` DATETIME DEFAULT NULL COMMENT '最后数据上报时间',
    `online_duration` BIGINT UNSIGNED DEFAULT 0 COMMENT '在线时长（秒）',
    `offline_duration` BIGINT UNSIGNED DEFAULT 0 COMMENT '离线时长（秒）',
    `data_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '数据上报次数',
    `alert_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '告警次数',
    `last_alert_at` DATETIME DEFAULT NULL COMMENT '最后告警时间',
    `last_alert_type` VARCHAR(50) DEFAULT NULL COMMENT '最后告警类型',
    `last_alert_message` VARCHAR(500) DEFAULT NULL COMMENT '最后告警信息',
    `status` ENUM('offline', 'online', 'maintenance', 'fault', 'retired') NOT NULL DEFAULT 'offline' COMMENT '状态',
    `bind_status` ENUM('unbound', 'bound', 'unbinding') NOT NULL DEFAULT 'unbound' COMMENT '绑定状态',
    `bind_at` DATETIME DEFAULT NULL COMMENT '绑定时间',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_device_code` (`device_code`),
    UNIQUE KEY `uk_serial_number` (`serial_number`),
    INDEX `idx_device_type` (`device_type`),
    INDEX `idx_device_category` (`device_category`),
    INDEX `idx_provider_id` (`provider_id`),
    INDEX `idx_integration_id` (`integration_id`),
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_shop_id` (`shop_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_bind_status` (`bind_status`),
    INDEX `idx_last_heartbeat_at` (`last_heartbeat_at`),
    INDEX `idx_warranty_end_date` (`warranty_end_date`),
    INDEX `idx_next_maintenance_date` (`next_maintenance_date`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_device_provider` FOREIGN KEY (`provider_id`) REFERENCES `third_party_provider` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_device_integration` FOREIGN KEY (`integration_id`) REFERENCES `service_integration` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_device_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_device_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='硬件设备表';

-- =====================================================
-- 4. device_data_log（设备数据日志表）
-- 说明：存储设备采集的数据日志
-- =====================================================
DROP TABLE IF EXISTS `device_data_log`;
CREATE TABLE `device_data_log` (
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
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_data_log_device` FOREIGN KEY (`device_id`) REFERENCES `hardware_device` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备数据日志表';

-- =====================================================
-- 5. device_alert（设备告警表）
-- 说明：存储设备告警记录
-- =====================================================
DROP TABLE IF EXISTS `device_alert`;
CREATE TABLE `device_alert` (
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
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_alert_device` FOREIGN KEY (`device_id`) REFERENCES `hardware_device` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备告警表';

-- =====================================================
-- 6. provider_api_log（服务商 API 调用日志表）
-- 说明：记录服务商 API 调用日志
-- =====================================================
DROP TABLE IF EXISTS `provider_api_log`;
CREATE TABLE `provider_api_log` (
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
    INDEX `idx_provider_created` (`provider_id`, `created_at`),
    CONSTRAINT `fk_api_log_provider` FOREIGN KEY (`provider_id`) REFERENCES `third_party_provider` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_api_log_integration` FOREIGN KEY (`integration_id`) REFERENCES `service_integration` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_api_log_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_api_log_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务商 API 调用日志表';

-- =====================================================
-- 7. provider_audit（服务商审核表）
-- 说明：记录服务商审核历史
-- =====================================================
DROP TABLE IF EXISTS `provider_audit`;
CREATE TABLE `provider_audit` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `provider_id` BIGINT UNSIGNED NOT NULL COMMENT '服务商 ID',
    `audit_type` ENUM('registration', 'renewal', 'change', 'suspension', 'termination') NOT NULL DEFAULT 'registration' COMMENT '审核类型',
    `audit_status` ENUM('pending', 'in_progress', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
    `auditor_id` INT UNSIGNED DEFAULT NULL COMMENT '审核员 ID（平台管理员）',
    `auditor_name` VARCHAR(100) DEFAULT NULL COMMENT '审核员姓名',
    `submit_data` JSON DEFAULT NULL COMMENT '提交审核数据 JSON',
    `audit_opinion` VARCHAR(1000) DEFAULT NULL COMMENT '审核意见',
    `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
    `submitted_at` DATETIME DEFAULT NULL COMMENT '提交时间',
    `audited_at` DATETIME DEFAULT NULL COMMENT '审核时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_provider_id` (`provider_id`),
    INDEX `idx_audit_type` (`audit_type`),
    INDEX `idx_audit_status` (`audit_status`),
    INDEX `idx_auditor_id` (`auditor_id`),
    INDEX `idx_submitted_at` (`submitted_at`),
    INDEX `idx_audited_at` (`audited_at`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_provider_audit` FOREIGN KEY (`provider_id`) REFERENCES `third_party_provider` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务商审核表';

-- =====================================================
-- 提交事务
-- =====================================================
COMMIT;

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成提示
-- =====================================================
SELECT '========================================' AS '';
SELECT '第三方服务集成数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建表：' AS '';
SELECT '1. third_party_provider (第三方服务提供商表)' AS '';
SELECT '2. service_integration (服务集成配置表)' AS '';
SELECT '3. hardware_device (硬件设备表)' AS '';
SELECT '4. device_data_log (设备数据日志表)' AS '';
SELECT '5. device_alert (设备告警表)' AS '';
SELECT '6. provider_api_log (服务商 API 调用日志表)' AS '';
SELECT '7. provider_audit (服务商审核表)' AS '';
SELECT '========================================' AS '';
