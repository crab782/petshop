-- =====================================================
-- 第三方服务市场数据库迁移脚本
-- Third-Party Service Marketplace Database Migration Script
-- 
-- 版本：1.0.0
-- 创建日期：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含服务商管理、硬件设备、SaaS集成等模块
-- =====================================================

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 开启事务
START TRANSACTION;

-- 设置字符集
SET NAMES utf8mb4;

-- =====================================================
-- 1. 服务商类型表 (provider_type)
-- 说明：定义服务商的类型分类
-- =====================================================
DROP TABLE IF EXISTS `provider_type`;
CREATE TABLE `provider_type` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `type_code` VARCHAR(50) NOT NULL COMMENT '类型代码：hardware/saas/payment/logistics/insurance',
    `type_name` VARCHAR(100) NOT NULL COMMENT '类型名称',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '类型描述',
    `icon_url` VARCHAR(255) DEFAULT NULL COMMENT '类型图标 URL',
    `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序序号',
    `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled-启用，disabled-禁用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_type_code` (`type_code`),
    KEY `idx_status` (`status`),
    KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务商类型表';

-- =====================================================
-- 2. 服务商表 (service_provider)
-- 说明：存储第三方服务商基本信息
-- =====================================================
DROP TABLE IF EXISTS `service_provider`;
CREATE TABLE `service_provider` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `provider_code` VARCHAR(50) NOT NULL COMMENT '服务商代码',
    `provider_name` VARCHAR(200) NOT NULL COMMENT '服务商名称',
    `provider_type_id` INT UNSIGNED NOT NULL COMMENT '服务商类型 ID',
    `contact_person` VARCHAR(100) NOT NULL COMMENT '联系人',
    `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
    `contact_email` VARCHAR(100) DEFAULT NULL COMMENT '联系邮箱',
    `address` VARCHAR(500) DEFAULT NULL COMMENT '服务商地址',
    `logo_url` VARCHAR(255) DEFAULT NULL COMMENT '服务商 Logo URL',
    `description` TEXT DEFAULT NULL COMMENT '服务商描述',
    `business_scope` VARCHAR(500) DEFAULT NULL COMMENT '经营范围',
    `api_endpoint` VARCHAR(255) DEFAULT NULL COMMENT 'API 接入地址',
    `api_key` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥（加密存储）',
    `api_secret` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥（加密存储）',
    `callback_url` VARCHAR(255) DEFAULT NULL COMMENT '回调地址',
    `integration_config` JSON DEFAULT NULL COMMENT '集成配置 JSON',
    `commission_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '佣金比例（百分比）',
    `settlement_cycle` ENUM('daily', 'weekly', 'monthly') NOT NULL DEFAULT 'monthly' COMMENT '结算周期',
    `status` ENUM('pending', 'approved', 'rejected', 'suspended', 'terminated') NOT NULL DEFAULT 'pending' COMMENT '状态：pending-待审核，approved-已通过，rejected-已拒绝，suspended-已暂停，terminated-已终止',
    `contract_start_date` DATE DEFAULT NULL COMMENT '合同开始日期',
    `contract_end_date` DATE DEFAULT NULL COMMENT '合同结束日期',
    `contract_file_url` VARCHAR(255) DEFAULT NULL COMMENT '合同文件 URL',
    `rating` DECIMAL(3,2) NOT NULL DEFAULT 0.00 COMMENT '服务商评分（0-5分）',
    `service_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '服务次数',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_provider_code` (`provider_code`),
    INDEX `idx_provider_type_id` (`provider_type_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_contact_phone` (`contact_phone`),
    INDEX `idx_rating` (`rating`),
    INDEX `idx_contract_end_date` (`contract_end_date`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_provider_type` FOREIGN KEY (`provider_type_id`) REFERENCES `provider_type` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务商表';

-- =====================================================
-- 3. 服务商审核表 (provider_audit)
-- 说明：记录服务商审核历史
-- =====================================================
DROP TABLE IF EXISTS `provider_audit`;
CREATE TABLE `provider_audit` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `provider_id` BIGINT UNSIGNED NOT NULL COMMENT '服务商 ID',
    `audit_type` ENUM('registration', 'renewal', 'change', 'suspension', 'termination') NOT NULL DEFAULT 'registration' COMMENT '审核类型：registration-入驻审核，renewal-续约审核，change-变更审核，suspension-暂停审核，termination-终止审核',
    `audit_status` ENUM('pending', 'in_progress', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
    `auditor_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '审核员 ID（平台管理员）',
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
    CONSTRAINT `fk_provider_audit` FOREIGN KEY (`provider_id`) REFERENCES `service_provider` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务商审核表';

-- =====================================================
-- 4. 硬件设备表 (hardware_device)
-- 说明：管理接入平台的硬件设备
-- =====================================================
DROP TABLE IF EXISTS `hardware_device`;
CREATE TABLE `hardware_device` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `device_code` VARCHAR(100) NOT NULL COMMENT '设备编号',
    `device_name` VARCHAR(200) NOT NULL COMMENT '设备名称',
    `device_type` ENUM('pos', 'scanner', 'printer', 'camera', 'scale', 'monitor', 'sensor', 'other') NOT NULL COMMENT '设备类型',
    `provider_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '服务商 ID',
    `merchant_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '商家 ID（设备归属）',
    `shop_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '店铺 ID',
    `model_number` VARCHAR(100) DEFAULT NULL COMMENT '设备型号',
    `serial_number` VARCHAR(100) DEFAULT NULL COMMENT '设备序列号',
    `mac_address` VARCHAR(50) DEFAULT NULL COMMENT 'MAC 地址',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `firmware_version` VARCHAR(50) DEFAULT NULL COMMENT '固件版本',
    `purchase_date` DATE DEFAULT NULL COMMENT '购买日期',
    `warranty_end_date` DATE DEFAULT NULL COMMENT '保修截止日期',
    `install_date` DATE DEFAULT NULL COMMENT '安装日期',
    `last_maintenance_date` DATE DEFAULT NULL COMMENT '最后维护日期',
    `next_maintenance_date` DATE DEFAULT NULL COMMENT '下次维护日期',
    `device_config` JSON DEFAULT NULL COMMENT '设备配置 JSON',
    `location` VARCHAR(200) DEFAULT NULL COMMENT '设备位置',
    `status` ENUM('offline', 'online', 'maintenance', 'fault', 'retired') NOT NULL DEFAULT 'offline' COMMENT '状态：offline-离线，online-在线，maintenance-维护中，fault-故障，retired-已退役',
    `last_heartbeat_at` DATETIME DEFAULT NULL COMMENT '最后心跳时间',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_device_code` (`device_code`),
    UNIQUE KEY `uk_serial_number` (`serial_number`),
    INDEX `idx_device_type` (`device_type`),
    INDEX `idx_provider_id` (`provider_id`),
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_shop_id` (`shop_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_last_heartbeat_at` (`last_heartbeat_at`),
    INDEX `idx_warranty_end_date` (`warranty_end_date`),
    CONSTRAINT `fk_device_provider` FOREIGN KEY (`provider_id`) REFERENCES `service_provider` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='硬件设备表';

-- =====================================================
-- 5. 设备数据表 (device_data)
-- 说明：存储设备采集的数据
-- =====================================================
DROP TABLE IF EXISTS `device_data`;
CREATE TABLE `device_data` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `device_id` BIGINT UNSIGNED NOT NULL COMMENT '设备 ID',
    `data_type` VARCHAR(50) NOT NULL COMMENT '数据类型：transaction/status/monitoring/alert',
    `data_content` JSON NOT NULL COMMENT '数据内容 JSON',
    `data_value` DECIMAL(15,4) DEFAULT NULL COMMENT '数据数值（用于统计）',
    `unit` VARCHAR(20) DEFAULT NULL COMMENT '数据单位',
    `collected_at` DATETIME NOT NULL COMMENT '采集时间',
    `processed_at` DATETIME DEFAULT NULL COMMENT '处理时间',
    `process_status` ENUM('pending', 'processed', 'failed') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
    `error_message` VARCHAR(500) DEFAULT NULL COMMENT '错误信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_device_id` (`device_id`),
    INDEX `idx_data_type` (`data_type`),
    INDEX `idx_collected_at` (`collected_at`),
    INDEX `idx_process_status` (`process_status`),
    INDEX `idx_device_collected` (`device_id`, `collected_at`),
    CONSTRAINT `fk_device_data` FOREIGN KEY (`device_id`) REFERENCES `hardware_device` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备数据表';

-- =====================================================
-- 6. SaaS 集成表 (saas_integration)
-- 说明：管理 SaaS 服务集成
-- =====================================================
DROP TABLE IF EXISTS `saas_integration`;
CREATE TABLE `saas_integration` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `integration_code` VARCHAR(100) NOT NULL COMMENT '集成代码',
    `integration_name` VARCHAR(200) NOT NULL COMMENT '集成名称',
    `provider_id` BIGINT UNSIGNED NOT NULL COMMENT '服务商 ID',
    `merchant_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '商家 ID（如为商家专属集成）',
    `integration_type` ENUM('payment', 'logistics', 'insurance', 'marketing', 'analytics', 'communication', 'other') NOT NULL COMMENT '集成类型',
    `api_version` VARCHAR(20) DEFAULT NULL COMMENT 'API 版本',
    `endpoint_url` VARCHAR(255) NOT NULL COMMENT '端点 URL',
    `auth_type` ENUM('api_key', 'oauth2', 'jwt', 'basic', 'custom') NOT NULL COMMENT '认证类型',
    `auth_config` JSON DEFAULT NULL COMMENT '认证配置 JSON（加密存储）',
    `request_config` JSON DEFAULT NULL COMMENT '请求配置 JSON',
    `response_mapping` JSON DEFAULT NULL COMMENT '响应映射 JSON',
    `webhook_url` VARCHAR(255) DEFAULT NULL COMMENT 'Webhook URL',
    `webhook_secret` VARCHAR(255) DEFAULT NULL COMMENT 'Webhook 密钥（加密存储）',
    `timeout_seconds` INT UNSIGNED NOT NULL DEFAULT 30 COMMENT '超时时间（秒）',
    `retry_count` INT UNSIGNED NOT NULL DEFAULT 3 COMMENT '重试次数',
    `rate_limit` INT UNSIGNED DEFAULT NULL COMMENT '速率限制（次/分钟）',
    `status` ENUM('inactive', 'active', 'error', 'deprecated') NOT NULL DEFAULT 'inactive' COMMENT '状态：inactive-未激活，active-已激活，error-错误，deprecated-已废弃',
    `last_sync_at` DATETIME DEFAULT NULL COMMENT '最后同步时间',
    `sync_frequency` ENUM('realtime', 'hourly', 'daily', 'weekly', 'manual') NOT NULL DEFAULT 'daily' COMMENT '同步频率',
    `error_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '错误计数',
    `last_error_at` DATETIME DEFAULT NULL COMMENT '最后错误时间',
    `last_error_message` VARCHAR(500) DEFAULT NULL COMMENT '最后错误信息',
    `success_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '成功计数',
    `avg_response_time` INT UNSIGNED DEFAULT NULL COMMENT '平均响应时间（毫秒）',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_integration_code` (`integration_code`),
    INDEX `idx_provider_id` (`provider_id`),
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_integration_type` (`integration_type`),
    INDEX `idx_status` (`status`),
    INDEX `idx_last_sync_at` (`last_sync_at`),
    INDEX `idx_sync_frequency` (`sync_frequency`),
    CONSTRAINT `fk_saas_provider` FOREIGN KEY (`provider_id`) REFERENCES `service_provider` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='SaaS集成表';

-- =====================================================
-- 7. 初始化服务商类型数据
-- =====================================================
INSERT INTO `provider_type` (`type_code`, `type_name`, `description`, `sort_order`, `status`) VALUES
('hardware', '硬件设备', '提供 POS 机、扫码枪、打印机、监控设备等硬件服务', 1, 'enabled'),
('saas', 'SaaS 服务', '提供软件即服务，如营销工具、数据分析等', 2, 'enabled'),
('payment', '支付服务', '提供第三方支付服务，如微信支付、支付宝等', 3, 'enabled'),
('logistics', '物流服务', '提供物流配送服务', 4, 'enabled'),
('insurance', '保险服务', '提供宠物保险服务', 5, 'enabled'),
('communication', '通信服务', '提供短信、邮件、推送等通信服务', 6, 'enabled'),
('analytics', '数据分析', '提供数据分析和 BI 服务', 7, 'enabled'),
('other', '其他服务', '其他类型的服务', 99, 'enabled');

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
SELECT '第三方服务市场数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建表：' AS '';
SELECT '1. provider_type (服务商类型表)' AS '';
SELECT '2. service_provider (服务商表)' AS '';
SELECT '3. provider_audit (服务商审核表)' AS '';
SELECT '4. hardware_device (硬件设备表)' AS '';
SELECT '5. device_data (设备数据表)' AS '';
SELECT '6. saas_integration (SaaS集成表)' AS '';
SELECT '========================================' AS '';
