-- ============================================================
-- 内容与交易风控增强模块数据库迁移脚本
-- 创建时间：2026-04-26
-- 描述：补充图片 AI 审核、价格监控、风控规则引擎等表结构
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 一、图片 AI 审核模块（2 张表）
-- ============================================================

-- 1. 图片 AI 审核记录表
CREATE TABLE IF NOT EXISTS `risk_image_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `image_url` VARCHAR(500) NOT NULL COMMENT '图片 URL',
  `image_type` ENUM('product', 'service', 'pet', 'review', 'avatar', 'merchant_logo') NOT NULL COMMENT '图片类型',
  `entity_id` INT DEFAULT NULL COMMENT '关联实体 ID（商品 ID/服务 ID 等）',
  `upload_user_id` INT DEFAULT NULL COMMENT '上传用户 ID',
  `audit_source` ENUM('ai', 'manual', 'ai_then_manual') NOT NULL DEFAULT 'ai' COMMENT '审核来源',
  `ai_service` VARCHAR(50) DEFAULT NULL COMMENT 'AI 服务商（aliyun/baidu/tencent）',
  `audit_result` ENUM('pass', 'fail', 'reviewing') NOT NULL DEFAULT 'reviewing' COMMENT '审核结果',
  `violation_types` JSON DEFAULT NULL COMMENT '违规类型列表（JSON）：abuse（虐待）/dirty_environment（脏乱）/illegal（违禁）',
  `ai_confidence_score` DECIMAL(5,2) DEFAULT 0.00 COMMENT 'AI 置信度（0-100）',
  `ai_labels` JSON DEFAULT NULL COMMENT 'AI 识别标签（JSON）',
  `manual_reviewer_id` INT DEFAULT NULL COMMENT '人工复审人 ID',
  `manual_review_opinion` VARCHAR(500) DEFAULT NULL COMMENT '人工复审意见',
  `manual_review_at` TIMESTAMP NULL DEFAULT NULL COMMENT '人工复审时间',
  `blacklisted` BOOLEAN DEFAULT FALSE COMMENT '是否列入黑名单',
  `blacklist_reason` VARCHAR(500) DEFAULT NULL COMMENT '黑名单原因',
  `status` ENUM('pending', 'passed', 'rejected', 'appealed') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_image_url` (`image_url`(255)),
  INDEX `idx_image_type` (`image_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_upload_user_id` (`upload_user_id`),
  INDEX `idx_audit_result` (`audit_result`),
  INDEX `idx_blacklisted` (`blacklisted`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图片 AI 审核记录表';

-- 2. 图片审核黑名单表
CREATE TABLE IF NOT EXISTS `risk_image_blacklist` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `image_hash` VARCHAR(64) NOT NULL COMMENT '图片哈希值（MD5/SHA256）',
  `image_url` VARCHAR(500) DEFAULT NULL COMMENT '图片 URL',
  `blacklist_type` ENUM('abuse', 'dirty_environment', 'illegal', 'fake', 'other') NOT NULL COMMENT '黑名单类型',
  `reason` VARCHAR(500) NOT NULL COMMENT '拉黑原因',
  `entity_type` ENUM('user', 'merchant', 'product', 'service') NOT NULL COMMENT '实体类型',
  `entity_id` INT NOT NULL COMMENT '实体 ID',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `expires_at` TIMESTAMP NULL DEFAULT NULL COMMENT '过期时间（NULL 为永久）',
  `status` ENUM('active', 'expired', 'removed') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_image_hash` (`image_hash`),
  INDEX `idx_blacklist_type` (`blacklist_type`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图片审核黑名单表';

-- ============================================================
-- 二、价格监控模块（2 张表）
-- ============================================================

-- 3. 商品价格基准库表
CREATE TABLE IF NOT EXISTS `risk_price_baseline` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `product_type` VARCHAR(100) NOT NULL COMMENT '商品类型（如：活体宠物/宠物食品/宠物用品）',
  `category_id` INT DEFAULT NULL COMMENT '分类 ID',
  `product_name` VARCHAR(200) DEFAULT NULL COMMENT '商品名称（用于模糊匹配）',
  `baseline_type` ENUM('average', 'median', 'min', 'max') NOT NULL DEFAULT 'average' COMMENT '基准类型',
  `baseline_price` DECIMAL(10,2) NOT NULL COMMENT '基准价格',
  `min_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最低价格',
  `max_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最高价格',
  `sample_size` INT DEFAULT 0 COMMENT '样本数量',
  `data_source` ENUM('platform', 'market', 'mixed') NOT NULL DEFAULT 'platform' COMMENT '数据来源',
  `update_frequency` ENUM('daily', 'weekly', 'monthly') NOT NULL DEFAULT 'weekly' COMMENT '更新频率',
  `last_updated_at` TIMESTAMP NULL DEFAULT NULL COMMENT '最后更新时间',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_product_type` (`product_type`),
  INDEX `idx_category_id` (`category_id`),
  INDEX `idx_baseline_type` (`baseline_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品价格基准库表';

-- 4. 价格监控记录表
CREATE TABLE IF NOT EXISTS `risk_price_monitor` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `product_name` VARCHAR(200) NOT NULL COMMENT '商品名称',
  `current_price` DECIMAL(10,2) NOT NULL COMMENT '当前价格',
  `baseline_price` DECIMAL(10,2) DEFAULT NULL COMMENT '基准价格',
  `price_deviation` DECIMAL(10,2) DEFAULT NULL COMMENT '价格偏差率（%）',
  `abnormal_type` ENUM('too_low', 'too_high', 'price_fraud', 'flash_sale') NOT NULL COMMENT '异常类型',
  `abnormal_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '异常级别',
  `trigger_rule` VARCHAR(100) NOT NULL COMMENT '触发规则',
  `auto_blocked` BOOLEAN DEFAULT FALSE COMMENT '是否自动拦截',
  `block_reason` VARCHAR(500) DEFAULT NULL COMMENT '拦截原因',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `handle_opinion` VARCHAR(500) DEFAULT NULL COMMENT '处理意见',
  `handle_result` ENUM('approved', 'adjusted', 'removed', 'ignored') DEFAULT NULL COMMENT '处理结果',
  `handled_at` TIMESTAMP NULL DEFAULT NULL COMMENT '处理时间',
  `status` ENUM('pending', 'processing', 'resolved', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_abnormal_type` (`abnormal_type`),
  INDEX `idx_abnormal_level` (`abnormal_level`),
  INDEX `idx_auto_blocked` (`auto_blocked`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='价格监控记录表';

-- ============================================================
-- 三、风控规则引擎模块（2 张表）
-- ============================================================

-- 5. 风控规则配置表
CREATE TABLE IF NOT EXISTS `risk_rule_config` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `rule_code` VARCHAR(50) NOT NULL COMMENT '规则编码（唯一）',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('sensitive_word', 'image_audit', 'brush_order', 'price_monitor', 'custom') NOT NULL COMMENT '规则类型',
  `rule_description` VARCHAR(500) DEFAULT NULL COMMENT '规则描述',
  `rule_expression` JSON NOT NULL COMMENT '规则表达式（JSON）',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级（数字越大优先级越高）',
  `threshold_value` DECIMAL(20,4) DEFAULT NULL COMMENT '阈值',
  `action_type` ENUM('block', 'alert', 'review', 'ignore') NOT NULL DEFAULT 'alert' COMMENT '动作类型',
  `enabled` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
  `version` INT NOT NULL DEFAULT 1 COMMENT '版本号',
  `effective_at` TIMESTAMP NULL DEFAULT NULL COMMENT '生效时间',
  `expires_at` TIMESTAMP NULL DEFAULT NULL COMMENT '过期时间',
  `created_by` INT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` INT DEFAULT NULL COMMENT '更新人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_rule_code` (`rule_code`),
  INDEX `idx_rule_type` (`rule_type`),
  INDEX `idx_enabled` (`enabled`),
  INDEX `idx_priority` (`priority`),
  INDEX `idx_version` (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='风控规则配置表';

-- 6. 风控规则命中日志表
CREATE TABLE IF NOT EXISTS `risk_rule_hit_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `rule_id` INT NOT NULL COMMENT '规则 ID',
  `rule_code` VARCHAR(50) NOT NULL COMMENT '规则编码',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `entity_type` ENUM('user', 'merchant', 'product', 'service', 'order', 'content') NOT NULL COMMENT '实体类型',
  `entity_id` INT NOT NULL COMMENT '实体 ID',
  `user_id` INT DEFAULT NULL COMMENT '用户 ID',
  `merchant_id` INT DEFAULT NULL COMMENT '商家 ID',
  `hit_value` DECIMAL(20,4) DEFAULT NULL COMMENT '命中值',
  `threshold_value` DECIMAL(20,4) DEFAULT NULL COMMENT '阈值',
  `action_taken` ENUM('blocked', 'alerted', 'review', 'ignored') NOT NULL COMMENT '执行动作',
  `hit_context` JSON DEFAULT NULL COMMENT '命中上下文（JSON）',
  `hit_time` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '命中时间',
  INDEX `idx_rule_id` (`rule_id`),
  INDEX `idx_rule_code` (`rule_code`),
  INDEX `idx_entity_type` (`entity_type`),
  INDEX `idx_entity_id` (`entity_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_hit_time` (`hit_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='风控规则命中日志表';

-- ============================================================
-- 四、刷单识别增强模块（1 张表）
-- ============================================================

-- 7. 刷单风险用户表
CREATE TABLE IF NOT EXISTS `risk_brush_user` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `ip_address` VARCHAR(45) NOT NULL COMMENT 'IP 地址',
  `device_id` VARCHAR(128) DEFAULT NULL COMMENT '设备 ID',
  `risk_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '风险评分（0-100）',
  `risk_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '风险等级',
  `detection_count` INT NOT NULL DEFAULT 1 COMMENT '被检测次数',
  `related_user_ids` JSON DEFAULT NULL COMMENT '关联用户 ID 列表（JSON）',
  `related_order_ids` JSON DEFAULT NULL COMMENT '关联订单 ID 列表（JSON）',
  `pattern_type` ENUM('ip_clustering', 'device_clustering', 'frequency_abnormal', 'pattern_abnormal') NOT NULL COMMENT '模式类型',
  `pattern_description` TEXT COMMENT '模式描述',
  `blacklisted` BOOLEAN DEFAULT FALSE COMMENT '是否列入黑名单',
  `blacklisted_at` TIMESTAMP NULL DEFAULT NULL COMMENT '拉黑时间',
  `blacklist_reason` VARCHAR(500) DEFAULT NULL COMMENT '拉黑原因',
  `status` ENUM('pending', 'confirmed', 'false_positive', 'appealed') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `handle_opinion` VARCHAR(500) DEFAULT NULL COMMENT '处理意见',
  `handled_at` TIMESTAMP NULL DEFAULT NULL COMMENT '处理时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_ip_address` (`ip_address`),
  INDEX `idx_device_id` (`device_id`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_blacklisted` (`blacklisted`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='刷单风险用户表';

-- ============================================================
-- 五、基础数据插入
-- ============================================================

-- 插入价格基准库示例数据
INSERT INTO `risk_price_baseline` (`product_type`, `category_id`, `baseline_type`, `baseline_price`, `min_price`, `max_price`, `sample_size`, `data_source`, `update_frequency`, `status`) VALUES
('活体宠物 - 猫', 1, 'average', 1500.00, 500.00, 5000.00, 100, 'platform', 'weekly', 'active'),
('活体宠物 - 狗', 1, 'average', 1200.00, 300.00, 8000.00, 150, 'platform', 'weekly', 'active'),
('活体宠物 - 仓鼠', 1, 'average', 50.00, 20.00, 150.00, 50, 'platform', 'weekly', 'active'),
('活体宠物 - 兔子', 1, 'average', 80.00, 30.00, 300.00, 40, 'platform', 'weekly', 'active'),
('宠物食品 - 猫粮', 2, 'average', 120.00, 30.00, 500.00, 200, 'platform', 'daily', 'active'),
('宠物食品 - 狗粮', 2, 'average', 100.00, 25.00, 450.00, 180, 'platform', 'daily', 'active'),
('宠物用品 - 猫砂', 3, 'average', 35.00, 10.00, 100.00, 120, 'platform', 'daily', 'active'),
('宠物用品 - 玩具', 3, 'average', 25.00, 5.00, 200.00, 300, 'platform', 'weekly', 'active');

-- 插入风控规则配置示例数据
INSERT INTO `risk_rule_config` (`rule_code`, `rule_name`, `rule_type`, `rule_description`, `rule_expression`, `priority`, `threshold_value`, `action_type`, `enabled`, `version`) VALUES
-- 敏感词规则
('SW_001', '敏感词 - 出售活体', 'sensitive_word', '检测并替换"出售"等违禁词为"领养"', '{"operator": "contains", "field": "content", "keywords": ["出售", "买卖", "售卖"], "replacement": "领养/转让"}', 100, NULL, 'block', TRUE, 1),
('SW_002', '敏感词 - 辱骂类', 'sensitive_word', '检测辱骂性语言', '{"operator": "contains", "field": "content", "keywords": ["傻逼", "SB", "脑残"], "action": "reject"}', 90, NULL, 'block', TRUE, 1),
-- 价格监控规则
('PM_001', '异常低价 - 活体宠物', 'price_monitor', '检测活体宠物价格低于基准价 50%', '{"operator": "less_than", "field": "price", "baseline_field": "baseline_price", "ratio": 0.5}', 80, 50.00, 'block', TRUE, 1),
('PM_002', '1 元秒杀拦截', 'price_monitor', '拦截 1 元活体秒杀', '{"operator": "equals", "field": "price", "value": 1.00, "product_type": "live_pet"}', 95, 1.00, 'block', TRUE, 1),
('PM_003', '价格欺诈 - 过高价格', 'price_monitor', '检测价格高于基准价 200%', '{"operator": "greater_than", "field": "price", "baseline_field": "baseline_price", "ratio": 3.0}', 70, 200.00, 'alert', TRUE, 1),
-- 刷单识别规则
('BO_001', '同一 IP 多账号下单', 'brush_order', '检测同一 IP 地址多个账号下单', '{"operator": "count_group_by", "field": "user_id", "group_by": "ip_address", "time_window": 3600}', 85, 5.00, 'review', TRUE, 1),
('BO_002', '异常下单频率', 'brush_order', '检测短时间大量下单', '{"operator": "count", "field": "order_id", "time_window": 300, "user_field": "user_id"}', 80, 10.00, 'block', TRUE, 1),
('BO_003', '同一设备多账号', 'brush_order', '检测同一设备 ID 多个账号', '{"operator": "count_group_by", "field": "user_id", "group_by": "device_id", "time_window": 86400}', 75, 3.00, 'review', TRUE, 1),
-- 图片审核规则
('IA_001', '图片 - 虐待动物', 'image_audit', 'AI 检测虐待动物图片', '{"operator": "ai_detect", "labels": ["abuse", "violence", "animal_abuse"], "confidence": 0.8}', 90, 80.00, 'block', TRUE, 1),
('IA_002', '图片 - 脏乱环境', 'image_audit', 'AI 检测脏乱环境', '{"operator": "ai_detect", "labels": ["dirty", "messy", "unsanitary"], "confidence": 0.7}', 85, 70.00, 'review', TRUE, 1);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 执行成功提示
-- ============================================================
SELECT '✓ 内容与交易风控增强模块数据库迁移执行成功！' AS `status`,
       '共创建 7 张新表：图片 AI 审核 2 张 + 价格监控 2 张 + 风控规则 2 张 + 刷单识别 1 张' AS `description`,
       '已插入价格基准库示例数据 8 条' AS `price_baselines`,
       '已插入风控规则配置示例数据 9 条' AS `risk_rules`;
