-- =====================================================
-- CRM 系统数据库迁移修复脚本
-- 说明：修复外键约束问题，确保正确执行
-- =====================================================

-- 使用数据库
USE cg;

-- =====================================================
-- 1. 检查并创建 user 表（如果不存在）
-- =====================================================
DROP TABLE IF EXISTS `crm_customer`;
DROP TABLE IF EXISTS `crm_customer_tag`;
DROP TABLE IF EXISTS `crm_customer_tag_rel`;
DROP TABLE IF EXISTS `crm_follow_up`;
DROP TABLE IF EXISTS `crm_member_level`;
DROP TABLE IF EXISTS `crm_member_points`;
DROP TABLE IF EXISTS `crm_member_points_log`;
DROP TABLE IF EXISTS `crm_member_statistics`;
DROP TABLE IF EXISTS `crm_marketing_campaign`;
DROP TABLE IF EXISTS `crm_marketing_coupon`;
DROP TABLE IF EXISTS `crm_marketing_coupon_instance`;
DROP TABLE IF EXISTS `crm_marketing_statistics`;
DROP TABLE IF EXISTS `crm_reputation_review`;
DROP TABLE IF EXISTS `crm_reputation_statistics`;
DROP TABLE IF EXISTS `crm_reputation_incentive`;
DROP TABLE IF EXISTS `crm_customer_service_ticket`;
DROP TABLE IF EXISTS `crm_customer_service_agent`;
DROP TABLE IF EXISTS `crm_customer_service_script`;
DROP TABLE IF EXISTS `crm_customer_service_satisfaction`;
DROP TABLE IF EXISTS `crm_user_profile`;
DROP TABLE IF EXISTS `crm_user_tag`;
DROP TABLE IF EXISTS `crm_user_behavior`;
DROP TABLE IF EXISTS `crm_user_risk`;

-- =====================================================
-- 2. 客户表 (crm_customer) - 移除外键约束
-- =====================================================
CREATE TABLE `crm_customer` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '关联用户 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '客户名称',
    `phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
    `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    `gender` VARCHAR(10) DEFAULT NULL COMMENT '性别：male/female/unknown',
    `birthday` DATE DEFAULT NULL COMMENT '生日',
    `address` VARCHAR(255) DEFAULT NULL COMMENT '地址',
    `source` VARCHAR(50) DEFAULT NULL COMMENT '客户来源：web/app/referral/walk-in',
    `level_id` INT UNSIGNED DEFAULT NULL COMMENT '会员等级 ID',
    `total_consumption` DECIMAL(10,2) DEFAULT 0.00 COMMENT '累计消费金额',
    `last_visit_time` DATETIME DEFAULT NULL COMMENT '最后到店时间',
    `remark` TEXT DEFAULT NULL COMMENT '备注',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/potential/lost',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_customer_user_id` (`user_id`),
    KEY `idx_customer_name` (`name`),
    KEY `idx_customer_phone` (`phone`),
    KEY `idx_customer_email` (`email`),
    KEY `idx_customer_level_id` (`level_id`),
    KEY `idx_customer_status` (`status`),
    KEY `idx_customer_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户表';

-- =====================================================
-- 3. 客户标签表 (crm_customer_tag)
-- =====================================================
CREATE TABLE `crm_customer_tag` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(50) NOT NULL COMMENT '标签名称',
    `category` VARCHAR(50) DEFAULT NULL COMMENT '标签分类',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '标签描述',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_tag_name` (`name`),
    KEY `idx_tag_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户标签表';

-- =====================================================
-- 4. 客户标签关联表 (crm_customer_tag_rel)
-- =====================================================
CREATE TABLE `crm_customer_tag_rel` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `tag_id` INT UNSIGNED NOT NULL COMMENT '标签 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    UNIQUE KEY `uk_customer_tag` (`customer_id`, `tag_id`),
    KEY `idx_customer_tag_customer_id` (`customer_id`),
    KEY `idx_customer_tag_tag_id` (`tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户标签关联表';

-- =====================================================
-- 5. 客户跟进表 (crm_follow_up)
-- =====================================================
CREATE TABLE `crm_follow_up` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `follow_up_time` DATETIME NOT NULL COMMENT '跟进时间',
    `follow_up_type` VARCHAR(50) DEFAULT NULL COMMENT '跟进方式：phone/wechat/email/visit',
    `follow_up_content` TEXT DEFAULT NULL COMMENT '跟进内容',
    `next_follow_up_time` DATETIME DEFAULT NULL COMMENT '下次跟进时间',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_follow_up_customer_id` (`customer_id`),
    KEY `idx_follow_up_time` (`follow_up_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户跟进记录表';

-- =====================================================
-- 6. 会员等级表 (crm_member_level)
-- =====================================================
CREATE TABLE `crm_member_level` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `level_name` VARCHAR(50) NOT NULL COMMENT '等级名称',
    `level_code` VARCHAR(20) NOT NULL COMMENT '等级代码：V1/V2/V3/V4/V5',
    `benefits` JSON DEFAULT NULL COMMENT '权益配置',
    `upgrade_condition` DECIMAL(10,2) DEFAULT 0.00 COMMENT '升级条件（消费金额）',
    `discount_rate` DECIMAL(3,2) DEFAULT 1.00 COMMENT '折扣率',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_level_code` (`level_code`),
    KEY `idx_level_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

-- =====================================================
-- 7. 会员积分表 (crm_member_points)
-- =====================================================
CREATE TABLE `crm_member_points` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `total_points` INT UNSIGNED DEFAULT 0 COMMENT '总积分',
    `available_points` INT UNSIGNED DEFAULT 0 COMMENT '可用积分',
    `used_points` INT UNSIGNED DEFAULT 0 COMMENT '已用积分',
    `frozen_points` INT UNSIGNED DEFAULT 0 COMMENT '冻结积分',
    `last_change_time` DATETIME DEFAULT NULL COMMENT '最后变更时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_points_user_id` (`user_id`),
    KEY `idx_points_total` (`total_points`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分表';

-- =====================================================
-- 8. 会员积分流水表 (crm_member_points_log)
-- =====================================================
CREATE TABLE `crm_member_points_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `points_change` INT NOT NULL COMMENT '积分变化（正数增加，负数减少）',
    `balance_after` INT UNSIGNED DEFAULT NULL COMMENT '变化后余额',
    `change_type` VARCHAR(50) DEFAULT NULL COMMENT '变化类型：earn/use/expire/adjust',
    `change_reason` VARCHAR(255) DEFAULT NULL COMMENT '变化原因',
    `reference_id` INT UNSIGNED DEFAULT NULL COMMENT '关联业务 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_points_log_user_id` (`user_id`),
    KEY `idx_points_log_type` (`change_type`),
    KEY `idx_points_log_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分流水表';

-- =====================================================
-- 9. 会员统计表 (crm_member_statistics)
-- =====================================================
CREATE TABLE `crm_member_statistics` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `total_members` INT UNSIGNED DEFAULT 0 COMMENT '总会员数',
    `active_members` INT UNSIGNED DEFAULT 0 COMMENT '活跃会员数',
    `new_members` INT UNSIGNED DEFAULT 0 COMMENT '新增会员数',
    `renewal_members` INT UNSIGNED DEFAULT 0 COMMENT '续费会员数',
    `level_distribution` JSON DEFAULT NULL COMMENT '等级分布',
    `total_consumption` DECIMAL(10,2) DEFAULT 0.00 COMMENT '总消费金额',
    `avg_consumption` DECIMAL(10,2) DEFAULT 0.00 COMMENT '平均消费金额',
    `total_points_earned` INT UNSIGNED DEFAULT 0 COMMENT '总获得积分',
    `total_points_used` INT UNSIGNED DEFAULT 0 COMMENT '总使用积分',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    UNIQUE KEY `uk_stat_date` (`stat_date`),
    KEY `idx_stat_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员统计表';

SELECT '完成 CRM 基础表创建' AS status;
