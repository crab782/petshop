-- ============================================================
-- 灰度发布与A/B测试系统数据库迁移脚本
-- 创建时间：2026-04-27
-- 描述：创建灰度发布、灰度规则、白名单、A/B测试相关表结构
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 一、灰度发布模块（3 张表）
-- ============================================================

-- 1. 灰度发布表
CREATE TABLE IF NOT EXISTS `gray_release` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `release_code` VARCHAR(50) NOT NULL COMMENT '发布编码（唯一标识）',
  `release_name` VARCHAR(100) NOT NULL COMMENT '发布名称',
  `description` TEXT COMMENT '发布描述',
  `release_type` ENUM('feature_toggle', 'canary', 'blue_green') NOT NULL COMMENT '发布类型：功能开关/金丝雀发布/蓝绿部署',
  `target_type` ENUM('user', 'merchant', 'service', 'product', 'page') NOT NULL COMMENT '目标类型',
  `target_id` INT DEFAULT NULL COMMENT '目标 ID（如服务 ID、商品 ID）',
  `strategy_type` ENUM('percentage', 'whitelist', 'rule', 'mixed') NOT NULL DEFAULT 'percentage' COMMENT '策略类型：百分比/白名单/规则/混合',
  `percentage` DECIMAL(5,2) DEFAULT 0.00 COMMENT '灰度百分比（0-100）',
  `current_percentage` DECIMAL(5,2) DEFAULT 0.00 COMMENT '当前实际百分比',
  `increment_step` DECIMAL(5,2) DEFAULT NULL COMMENT '百分比递增步长',
  `increment_interval` INT DEFAULT NULL COMMENT '百分比递增间隔（分钟）',
  `status` ENUM('draft', 'running', 'paused', 'completed', 'rollback', 'failed') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `start_time` TIMESTAMP NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` TIMESTAMP NULL DEFAULT NULL COMMENT '结束时间',
  `rollback_version` VARCHAR(50) DEFAULT NULL COMMENT '回滚版本号',
  `rollback_reason` VARCHAR(500) DEFAULT NULL COMMENT '回滚原因',
  `monitor_metrics` JSON DEFAULT NULL COMMENT '监控指标配置（JSON）',
  `alert_threshold` JSON DEFAULT NULL COMMENT '告警阈值配置（JSON）',
  `auto_rollback` BOOLEAN DEFAULT FALSE COMMENT '是否自动回滚',
  `created_by` INT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` INT DEFAULT NULL COMMENT '更新人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_release_code` (`release_code`),
  INDEX `idx_release_type` (`release_type`),
  INDEX `idx_target_type` (`target_type`),
  INDEX `idx_target_id` (`target_id`),
  INDEX `idx_strategy_type` (`strategy_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_start_time` (`start_time`),
  INDEX `idx_end_time` (`end_time`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='灰度发布表';

-- 2. 灰度规则表
CREATE TABLE IF NOT EXISTS `gray_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `release_id` INT NOT NULL COMMENT '关联灰度发布 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('user_id', 'user_tag', 'region', 'device', 'platform', 'ip', 'custom') NOT NULL COMMENT '规则类型',
  `rule_key` VARCHAR(100) NOT NULL COMMENT '规则键（字段名）',
  `rule_value` TEXT NOT NULL COMMENT '规则值（支持多个值，逗号分隔）',
  `operator` ENUM('equals', 'not_equals', 'contains', 'not_contains', 'in', 'not_in', 'gt', 'gte', 'lt', 'lte', 'regex') NOT NULL COMMENT '操作符',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级（数字越大优先级越高）',
  `match_logic` ENUM('and', 'or') DEFAULT 'and' COMMENT '多规则匹配逻辑',
  `enabled` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '规则描述',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_release_id` (`release_id`),
  INDEX `idx_rule_type` (`rule_type`),
  INDEX `idx_enabled` (`enabled`),
  INDEX `idx_priority` (`priority`),
  CONSTRAINT `fk_gray_rule_release` FOREIGN KEY (`release_id`) REFERENCES `gray_release` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='灰度规则表';

-- 3. 灰度白名单表
CREATE TABLE IF NOT EXISTS `gray_whitelist` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `release_id` INT NOT NULL COMMENT '关联灰度发布 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `user_type` ENUM('user', 'merchant', 'admin') NOT NULL COMMENT '用户类型',
  `user_identifier` VARCHAR(100) DEFAULT NULL COMMENT '用户标识（用户名/手机号/邮箱）',
  `reason` VARCHAR(500) DEFAULT NULL COMMENT '加入白名单原因',
  `added_by` INT DEFAULT NULL COMMENT '添加人 ID',
  `expires_at` TIMESTAMP NULL DEFAULT NULL COMMENT '过期时间（NULL 为永久）',
  `status` ENUM('active', 'expired', 'disabled') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_release_user` (`release_id`, `user_id`, `user_type`),
  INDEX `idx_release_id` (`release_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_user_type` (`user_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_expires_at` (`expires_at`),
  CONSTRAINT `fk_gray_whitelist_release` FOREIGN KEY (`release_id`) REFERENCES `gray_release` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='灰度白名单表';

-- ============================================================
-- 二、A/B 测试模块（3 张表）
-- ============================================================

-- 4. A/B 测试表
CREATE TABLE IF NOT EXISTS `ab_test` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `test_code` VARCHAR(50) NOT NULL COMMENT '测试编码（唯一标识）',
  `test_name` VARCHAR(100) NOT NULL COMMENT '测试名称',
  `description` TEXT COMMENT '测试描述',
  `test_type` ENUM('ui', 'function', 'algorithm', 'content', 'pricing') NOT NULL COMMENT '测试类型：UI/功能/算法/内容/定价',
  `target_type` ENUM('user', 'merchant', 'service', 'product', 'page') NOT NULL COMMENT '目标类型',
  `target_id` INT DEFAULT NULL COMMENT '目标 ID',
  `target_url` VARCHAR(500) DEFAULT NULL COMMENT '目标 URL',
  `traffic_allocation` DECIMAL(5,2) NOT NULL DEFAULT 100.00 COMMENT '流量分配比例（0-100）',
  `sample_size` INT DEFAULT NULL COMMENT '样本量目标',
  `confidence_level` DECIMAL(5,2) DEFAULT 95.00 COMMENT '置信水平（%）',
  `minimum_detectable_effect` DECIMAL(10,4) DEFAULT NULL COMMENT '最小可检测效应',
  `start_time` TIMESTAMP NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` TIMESTAMP NULL DEFAULT NULL COMMENT '结束时间',
  `status` ENUM('draft', 'running', 'paused', 'completed', 'stopped') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `winning_group_id` INT DEFAULT NULL COMMENT '获胜分组 ID',
  `winning_reason` VARCHAR(500) DEFAULT NULL COMMENT '获胜原因',
  `created_by` INT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` INT DEFAULT NULL COMMENT '更新人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_test_code` (`test_code`),
  INDEX `idx_test_type` (`test_type`),
  INDEX `idx_target_type` (`target_type`),
  INDEX `idx_target_id` (`target_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_start_time` (`start_time`),
  INDEX `idx_end_time` (`end_time`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='A/B 测试表';

-- 5. A/B 测试分组表
CREATE TABLE IF NOT EXISTS `ab_test_group` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `test_id` INT NOT NULL COMMENT '关联 A/B 测试 ID',
  `group_code` VARCHAR(50) NOT NULL COMMENT '分组编码',
  `group_name` VARCHAR(100) NOT NULL COMMENT '分组名称',
  `group_type` ENUM('control', 'experiment') NOT NULL COMMENT '分组类型：对照组/实验组',
  `traffic_percentage` DECIMAL(5,2) NOT NULL COMMENT '流量百分比',
  `config` JSON DEFAULT NULL COMMENT '配置信息（JSON）',
  `variant_content` JSON DEFAULT NULL COMMENT '变体内容（JSON）',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '分组描述',
  `is_winner` BOOLEAN DEFAULT FALSE COMMENT '是否获胜组',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_test_group_code` (`test_id`, `group_code`),
  INDEX `idx_test_id` (`test_id`),
  INDEX `idx_group_type` (`group_type`),
  INDEX `idx_is_winner` (`is_winner`),
  CONSTRAINT `fk_ab_test_group_test` FOREIGN KEY (`test_id`) REFERENCES `ab_test` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='A/B 测试分组表';

-- 6. A/B 测试结果表
CREATE TABLE IF NOT EXISTS `ab_test_result` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `test_id` INT NOT NULL COMMENT '关联 A/B 测试 ID',
  `group_id` INT NOT NULL COMMENT '关联分组 ID',
  `user_id` INT DEFAULT NULL COMMENT '用户 ID',
  `user_type` ENUM('user', 'merchant', 'admin') DEFAULT 'user' COMMENT '用户类型',
  `session_id` VARCHAR(100) DEFAULT NULL COMMENT '会话 ID',
  `metric_type` ENUM('conversion', 'click', 'view', 'purchase', 'revenue', 'retention', 'bounce', 'custom') NOT NULL COMMENT '指标类型',
  `metric_name` VARCHAR(100) DEFAULT NULL COMMENT '指标名称',
  `metric_value` DECIMAL(20,4) NOT NULL COMMENT '指标值',
  `metric_data` JSON DEFAULT NULL COMMENT '指标详细数据（JSON）',
  `device_type` VARCHAR(50) DEFAULT NULL COMMENT '设备类型',
  `platform` VARCHAR(50) DEFAULT NULL COMMENT '平台',
  `browser` VARCHAR(50) DEFAULT NULL COMMENT '浏览器',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
  `recorded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_test_id` (`test_id`),
  INDEX `idx_group_id` (`group_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_session_id` (`session_id`),
  INDEX `idx_metric_type` (`metric_type`),
  INDEX `idx_recorded_at` (`recorded_at`),
  INDEX `idx_test_group_user` (`test_id`, `group_id`, `user_id`),
  CONSTRAINT `fk_ab_test_result_test` FOREIGN KEY (`test_id`) REFERENCES `ab_test` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ab_test_result_group` FOREIGN KEY (`group_id`) REFERENCES `ab_test_group` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='A/B 测试结果表';

-- ============================================================
-- 三、灰度发布日志表（补充）
-- ============================================================

-- 7. 灰度发布日志表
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
  INDEX `idx_created_at` (`created_at`),
  CONSTRAINT `fk_gray_release_log_release` FOREIGN KEY (`release_id`) REFERENCES `gray_release` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='灰度发布日志表';

-- 8. A/B 测试统计汇总表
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
  INDEX `idx_stat_date` (`stat_date`),
  CONSTRAINT `fk_ab_test_statistics_test` FOREIGN KEY (`test_id`) REFERENCES `ab_test` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ab_test_statistics_group` FOREIGN KEY (`group_id`) REFERENCES `ab_test_group` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='A/B 测试统计汇总表';

-- ============================================================
-- 四、基础数据插入
-- ============================================================

-- 插入示例灰度发布配置
INSERT INTO `gray_release` (`release_code`, `release_name`, `description`, `release_type`, `target_type`, `target_id`, `strategy_type`, `percentage`, `current_percentage`, `increment_step`, `increment_interval`, `status`, `monitor_metrics`, `alert_threshold`, `auto_rollback`, `created_by`) VALUES
('GR_20260427001', '新支付功能灰度发布', '逐步上线新的支付功能模块', 'canary', 'service', 1, 'percentage', 10.00, 5.00, 5.00, 60, 'running', '{"metrics": ["conversion_rate", "error_rate", "response_time"]}', '{"error_rate": 5.0, "response_time": 3000}', TRUE, 1),
('GR_20260427002', '商家端UI改版', '商家端首页UI改版灰度', 'feature_toggle', 'page', NULL, 'whitelist', 0.00, 0.00, NULL, NULL, 'draft', '{"metrics": ["user_retention", "click_rate"]}', '{"bounce_rate": 60.0}', FALSE, 1),
('GR_20260427003', '推荐算法优化', '新的推荐算法灰度测试', 'canary', 'service', 2, 'mixed', 20.00, 10.00, 10.00, 120, 'running', '{"metrics": ["click_rate", "conversion_rate", "user_satisfaction"]}', '{"click_rate_drop": 10.0}', TRUE, 1);

-- 插入示例灰度规则
INSERT INTO `gray_rule` (`release_id`, `rule_name`, `rule_type`, `rule_key`, `rule_value`, `operator`, `priority`, `enabled`, `description`) VALUES
(1, 'VIP用户优先', 'user_tag', 'member_level', 'gold,platinum,diamond', 'in', 100, TRUE, 'VIP用户优先体验新功能'),
(1, '北京地区用户', 'region', 'city', '北京', 'equals', 90, TRUE, '北京地区用户优先'),
(3, '活跃用户', 'user_tag', 'activity_level', 'high', 'equals', 100, TRUE, '高活跃度用户优先'),
(3, '移动端用户', 'platform', 'device_type', 'mobile', 'equals', 80, TRUE, '移动端用户优先');

-- 插入示例A/B测试
INSERT INTO `ab_test` (`test_code`, `test_name`, `description`, `test_type`, `target_type`, `target_id`, `traffic_allocation`, `sample_size`, `confidence_level`, `minimum_detectable_effect`, `status`, `created_by`) VALUES
('AB_20260427001', '商品详情页UI优化测试', '测试不同商品详情页布局对转化率的影响', 'ui', 'page', NULL, 100.00, 10000, 95.00, 5.0000, 'running', 1),
('AB_20260427002', '定价策略测试', '测试不同定价策略对销售额的影响', 'pricing', 'product', NULL, 80.00, 5000, 95.00, 10.0000, 'draft', 1),
('AB_20260427003', '推荐算法对比测试', '对比新旧推荐算法的效果', 'algorithm', 'service', 2, 100.00, 20000, 95.00, 3.0000, 'running', 1);

-- 插入示例A/B测试分组
INSERT INTO `ab_test_group` (`test_id`, `group_code`, `group_name`, `group_type`, `traffic_percentage`, `config`, `variant_content`, `description`) VALUES
(1, 'CONTROL', '对照组', 'control', 50.00, '{"layout": "original"}', '{"show_related": true, "show_reviews": true}', '原始商品详情页布局'),
(1, 'EXPERIMENT_A', '实验组A', 'experiment', 50.00, '{"layout": "new_layout_a"}', '{"show_related": false, "show_reviews": true, "sticky_buy_button": true}', '新布局：隐藏相关推荐，固定购买按钮'),
(2, 'CONTROL', '对照组', 'control', 50.00, '{"discount": 0}', '{"price_display": "original"}', '原价显示'),
(2, 'EXPERIMENT_A', '实验组A', 'experiment', 25.00, '{"discount": 10}', '{"price_display": "discount_10"}', '9折优惠'),
(2, 'EXPERIMENT_B', '实验组B', 'experiment', 25.00, '{"discount": 15}', '{"price_display": "discount_15"}', '85折优惠'),
(3, 'CONTROL', '对照组', 'control', 50.00, '{"algorithm": "old"}', '{"version": "v1.0"}', '旧推荐算法'),
(3, 'EXPERIMENT_A', '实验组A', 'experiment', 50.00, '{"algorithm": "new"}', '{"version": "v2.0", "features": ["collaborative_filtering", "content_based"]}', '新推荐算法');

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 执行成功提示
-- ============================================================
SELECT '✓ 灰度发布与A/B测试系统数据库迁移执行成功！' AS `status`,
       '共创建 8 张新表：灰度发布 3 张 + A/B测试 3 张 + 日志统计 2 张' AS `description`,
       '已插入灰度发布示例数据 3 条' AS `gray_release_samples`,
       '已插入灰度规则示例数据 4 条' AS `gray_rule_samples`,
       '已插入A/B测试示例数据 3 条' AS `ab_test_samples`,
       '已插入A/B测试分组示例数据 6 条' AS `ab_test_group_samples`;
