-- =====================================================
-- 用户行为分析相关数据库表迁移脚本
-- 创建时间：2026-04-27
-- 说明：创建用户行为日志、会话、转化漏斗等表
-- 包含：user_behavior_log, user_session, conversion_funnel
-- =====================================================

USE cg;

-- =====================================================
-- 1. 用户行为日志表 (user_behavior_log)
-- 说明：记录用户点击、浏览、搜索等行为
-- =====================================================
DROP TABLE IF EXISTS `user_behavior_log`;
CREATE TABLE `user_behavior_log` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `session_id` VARCHAR(64) NOT NULL COMMENT '会话 ID',
    `behavior_type` VARCHAR(30) NOT NULL COMMENT '行为类型：click/view/search/scroll/submit/share/favorite/add_cart/remove_cart/purchase',
    `target_type` VARCHAR(30) DEFAULT NULL COMMENT '目标类型：product/service/merchant/page/element/banner/ad',
    `target_id` INT UNSIGNED DEFAULT NULL COMMENT '目标 ID',
    `page_url` VARCHAR(500) DEFAULT NULL COMMENT '页面 URL',
    `referrer_url` VARCHAR(500) DEFAULT NULL COMMENT '来源 URL',
    `element_id` VARCHAR(100) DEFAULT NULL COMMENT '触发元素 ID',
    `element_position` VARCHAR(50) DEFAULT NULL COMMENT '元素位置：top/center/bottom/sidebar/modal',
    `custom_properties` JSON DEFAULT NULL COMMENT '自定义属性 (JSON 格式)',
    `device_info` JSON DEFAULT NULL COMMENT '设备信息 (JSON 格式)：包含 device_type, browser, os, screen_resolution 等',
    `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址 (支持 IPv6)',
    `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理字符串',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) COMMENT '创建时间 (毫秒精度)',
    
    KEY `idx_behavior_user_id` (`user_id`),
    KEY `idx_behavior_session_id` (`session_id`),
    KEY `idx_behavior_type` (`behavior_type`),
    KEY `idx_behavior_target` (`target_type`, `target_id`),
    KEY `idx_behavior_created_at` (`created_at`),
    KEY `idx_behavior_user_type` (`user_id`, `behavior_type`),
    KEY `idx_behavior_session_type` (`session_id`, `behavior_type`),
    KEY `idx_behavior_type_time` (`behavior_type`, `created_at`),
    CONSTRAINT `fk_behavior_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为日志表';

-- =====================================================
-- 2. 用户会话表 (user_session)
-- 说明：记录用户会话信息
-- =====================================================
DROP TABLE IF EXISTS `user_session`;
CREATE TABLE `user_session` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID (NULL 表示匿名会话)',
    `session_id` VARCHAR(64) NOT NULL COMMENT '会话 ID',
    `device_type` VARCHAR(20) DEFAULT NULL COMMENT '设备类型：desktop/mobile/tablet/app',
    `browser` VARCHAR(50) DEFAULT NULL COMMENT '浏览器类型',
    `os` VARCHAR(50) DEFAULT NULL COMMENT '操作系统',
    `start_time` DATETIME NOT NULL COMMENT '会话开始时间',
    `end_time` DATETIME DEFAULT NULL COMMENT '会话结束时间',
    `duration` INT UNSIGNED DEFAULT NULL COMMENT '会话时长 (秒)',
    `page_views` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '页面浏览数',
    `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否活跃：0-已结束，1-活跃中',
    `entry_url` VARCHAR(500) DEFAULT NULL COMMENT '入口 URL',
    `exit_url` VARCHAR(500) DEFAULT NULL COMMENT '退出 URL',
    `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
    `country` VARCHAR(50) DEFAULT NULL COMMENT '国家',
    `province` VARCHAR(50) DEFAULT NULL COMMENT '省份',
    `city` VARCHAR(50) DEFAULT NULL COMMENT '城市',
    `utm_source` VARCHAR(100) DEFAULT NULL COMMENT '流量来源',
    `utm_medium` VARCHAR(100) DEFAULT NULL COMMENT '流量媒介',
    `utm_campaign` VARCHAR(100) DEFAULT NULL COMMENT '营销活动',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_session_id` (`session_id`),
    KEY `idx_session_user_id` (`user_id`),
    KEY `idx_session_start_time` (`start_time`),
    KEY `idx_session_end_time` (`end_time`),
    KEY `idx_session_is_active` (`is_active`),
    KEY `idx_session_device_type` (`device_type`),
    KEY `idx_session_user_start` (`user_id`, `start_time`),
    KEY `idx_session_utm_source` (`utm_source`),
    CONSTRAINT `fk_session_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会话表';

-- =====================================================
-- 3. 转化漏斗配置表 (conversion_funnel)
-- 说明：配置转化漏斗
-- =====================================================
DROP TABLE IF EXISTS `conversion_funnel`;
CREATE TABLE `conversion_funnel` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `funnel_name` VARCHAR(100) NOT NULL COMMENT '漏斗名称',
    `funnel_code` VARCHAR(50) NOT NULL COMMENT '漏斗代码',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '漏斗描述',
    `funnel_steps` JSON NOT NULL COMMENT '漏斗步骤配置 (JSON)：[{step:1,name:"浏览",event:"view"},{step:2,name:"加购",event:"add_cart"},...]',
    `target_type` VARCHAR(30) NOT NULL DEFAULT 'order' COMMENT '目标类型：order/service/registration/activation',
    `time_window` INT NOT NULL DEFAULT 7 COMMENT '时间窗口 (天)：用户完成漏斗的最大天数',
    `is_system` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否系统预置：0-否，1-是',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled/archived',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_funnel_code` (`funnel_code`),
    KEY `idx_funnel_name` (`funnel_name`),
    KEY `idx_funnel_status` (`status`),
    KEY `idx_funnel_target_type` (`target_type`),
    KEY `idx_funnel_is_system` (`is_system`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转化漏斗配置表';

-- =====================================================
-- 4. 转化漏斗统计表 (funnel_statistics)
-- 说明：存储漏斗转化统计数据
-- =====================================================
DROP TABLE IF EXISTS `funnel_statistics`;
CREATE TABLE `funnel_statistics` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `funnel_id` INT UNSIGNED NOT NULL COMMENT '漏斗 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `stat_type` VARCHAR(20) NOT NULL DEFAULT 'daily' COMMENT '统计类型：daily/weekly/monthly',
    `step_number` TINYINT UNSIGNED NOT NULL COMMENT '步骤编号',
    `step_name` VARCHAR(50) NOT NULL COMMENT '步骤名称',
    `user_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '到达该步骤的用户数',
    `conversion_rate` DECIMAL(8,4) NOT NULL DEFAULT 0.0000 COMMENT '该步骤转化率',
    `drop_off_rate` DECIMAL(8,4) NOT NULL DEFAULT 0.0000 COMMENT '该步骤流失率',
    `avg_time_to_step` INT UNSIGNED DEFAULT NULL COMMENT '到达该步骤的平均时间 (秒)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_funnel_stat` (`funnel_id`, `stat_date`, `stat_type`, `step_number`),
    KEY `idx_stat_funnel_id` (`funnel_id`),
    KEY `idx_stat_date` (`stat_date`),
    KEY `idx_stat_type` (`stat_type`),
    CONSTRAINT `fk_stat_funnel` FOREIGN KEY (`funnel_id`) REFERENCES `conversion_funnel`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转化漏斗统计表';

-- =====================================================
-- 5. 用户分群表补充字段 (user_segment)
-- 说明：如果 user_segment 表不存在则创建，存在则跳过
-- 注意：该表已在 V20260427__create_user_analytics_system.sql 中创建
-- 此处仅作为补充定义，实际执行时会跳过
-- =====================================================
CREATE TABLE IF NOT EXISTS `user_segment` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `segment_name` VARCHAR(100) NOT NULL COMMENT '分群名称',
    `segment_type` VARCHAR(30) NOT NULL DEFAULT 'static' COMMENT '分群类型：static/dynamic/realtime',
    `rule_config` JSON DEFAULT NULL COMMENT '规则配置 (JSON)：定义分群规则条件',
    `user_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '用户数量',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled/archived',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_segment_name` (`segment_name`),
    KEY `idx_segment_type` (`segment_type`),
    KEY `idx_segment_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户分群表';

-- =====================================================
-- 初始化数据
-- =====================================================

-- 插入系统预置转化漏斗
INSERT INTO `conversion_funnel` (`funnel_name`, `funnel_code`, `description`, `funnel_steps`, `target_type`, `time_window`, `is_system`, `status`) VALUES
('商品购买漏斗', 'product_purchase', '用户从浏览商品到完成购买的转化漏斗', 
 '[{"step":1,"name":"浏览商品","event":"view_product"},{"step":2,"name":"加入购物车","event":"add_cart"},{"step":3,"name":"提交订单","event":"submit_order"},{"step":4,"name":"完成支付","event":"pay_order"}]', 
 'order', 7, 1, 'enabled'),

('服务预约漏斗', 'service_booking', '用户从浏览服务到完成预约的转化漏斗', 
 '[{"step":1,"name":"浏览服务","event":"view_service"},{"step":2,"name":"选择时间","event":"select_time"},{"step":3,"name":"提交预约","event":"submit_booking"},{"step":4,"name":"完成支付","event":"pay_booking"}]', 
 'service', 7, 1, 'enabled'),

('用户注册漏斗', 'user_registration', '用户从访问到完成注册的转化漏斗', 
 '[{"step":1,"name":"访问注册页","event":"visit_register"},{"step":2,"name":"填写信息","event":"fill_form"},{"step":3,"name":"验证手机","event":"verify_phone"},{"step":4,"name":"注册成功","event":"register_success"}]', 
 'registration', 1, 1, 'enabled'),

('会员开通漏斗', 'membership_activation', '用户从浏览会员到开通的转化漏斗', 
 '[{"step":1,"name":"浏览会员页","event":"view_membership"},{"step":2,"name":"选择套餐","event":"select_plan"},{"step":3,"name":"确认支付","event":"confirm_pay"},{"step":4,"name":"开通成功","event":"activate_success"}]', 
 'activation', 3, 1, 'enabled');

-- =====================================================
-- 迁移完成
-- =====================================================
SELECT '用户行为分析相关表结构创建完成' AS '状态';
SELECT 
    'user_behavior_log' AS '表名', '用户行为日志表' AS '说明', '记录用户点击、浏览、搜索等行为' AS '用途'
UNION ALL
SELECT 'user_session', '用户会话表', '记录用户会话信息'
UNION ALL
SELECT 'conversion_funnel', '转化漏斗配置表', '配置转化漏斗'
UNION ALL
SELECT 'funnel_statistics', '转化漏斗统计表', '存储漏斗转化统计数据'
UNION ALL
SELECT 'user_segment', '用户分群表', '存储用户分群信息 (如已存在则跳过)';
