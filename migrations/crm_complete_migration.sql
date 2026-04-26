-- =====================================================
-- CRM 系统完整数据库迁移脚本（修复版）
-- 创建时间：2026-04-24
-- 说明：整合所有 CRM 迁移，修复外键和字符集问题
-- =====================================================

-- 使用数据库
USE cg;

-- 设置字符集
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- =====================================================
-- 1. 会员等级表 (先创建，因为其他表依赖它)
-- =====================================================
DROP TABLE IF EXISTS `crm_member_level`;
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
-- 2. 会员权益表
-- =====================================================
DROP TABLE IF EXISTS `crm_member_benefit`;
CREATE TABLE `crm_member_benefit` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `level_id` INT UNSIGNED NOT NULL COMMENT '会员等级 ID',
    `benefit_type` VARCHAR(50) DEFAULT NULL COMMENT '权益类型：discount/points/service/gift',
    `benefit_name` VARCHAR(100) NOT NULL COMMENT '权益名称',
    `benefit_value` VARCHAR(255) DEFAULT NULL COMMENT '权益值',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '权益描述',
    `sort_order` INT UNSIGNED DEFAULT 0 COMMENT '排序',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_benefit_level_id` (`level_id`),
    KEY `idx_benefit_type` (`benefit_type`),
    KEY `idx_benefit_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益表';

-- =====================================================
-- 3. 会员积分表
-- =====================================================
DROP TABLE IF EXISTS `crm_member_points`;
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
-- 4. 会员积分流水表
-- =====================================================
DROP TABLE IF EXISTS `crm_member_points_log`;
CREATE TABLE `crm_member_points_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `points_change` INT NOT NULL COMMENT '积分变化',
    `balance_after` INT UNSIGNED DEFAULT NULL COMMENT '变化后余额',
    `change_type` VARCHAR(50) DEFAULT NULL COMMENT '变化类型',
    `change_reason` VARCHAR(255) DEFAULT NULL COMMENT '变化原因',
    `reference_id` INT UNSIGNED DEFAULT NULL COMMENT '关联业务 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_points_log_user_id` (`user_id`),
    KEY `idx_points_log_type` (`change_type`),
    KEY `idx_points_log_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分流水表';

-- =====================================================
-- 5. 会员统计表
-- =====================================================
DROP TABLE IF EXISTS `crm_member_statistics`;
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

-- =====================================================
-- 6. 营销活动表
-- =====================================================
DROP TABLE IF EXISTS `crm_marketing_campaign`;
CREATE TABLE `crm_marketing_campaign` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `campaign_name` VARCHAR(200) NOT NULL COMMENT '活动名称',
    `campaign_type` VARCHAR(50) DEFAULT NULL COMMENT '活动类型',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '活动描述',
    `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
    `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
    `budget` DECIMAL(10,2) DEFAULT 0.00 COMMENT '预算',
    `rules` JSON DEFAULT NULL COMMENT '活动规则',
    `target_audience` VARCHAR(100) DEFAULT NULL COMMENT '目标受众',
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_campaign_type` (`campaign_type`),
    KEY `idx_campaign_status` (`status`),
    KEY `idx_campaign_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销活动表';

-- =====================================================
-- 7. 优惠券表
-- =====================================================
DROP TABLE IF EXISTS `crm_marketing_coupon`;
CREATE TABLE `crm_marketing_coupon` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `campaign_id` INT UNSIGNED DEFAULT NULL COMMENT '关联活动 ID',
    `coupon_name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
    `coupon_type` VARCHAR(50) DEFAULT NULL COMMENT '优惠券类型',
    `discount_value` DECIMAL(10,2) DEFAULT 0.00 COMMENT '优惠金额/折扣',
    `min_purchase` DECIMAL(10,2) DEFAULT 0.00 COMMENT '最低消费',
    `total_count` INT UNSIGNED DEFAULT 0 COMMENT '发放总数',
    `issued_count` INT UNSIGNED DEFAULT 0 COMMENT '已发放数量',
    `used_count` INT UNSIGNED DEFAULT 0 COMMENT '已使用数量',
    `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
    `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_coupon_campaign_id` (`campaign_id`),
    KEY `idx_coupon_type` (`coupon_type`),
    KEY `idx_coupon_status` (`status`),
    KEY `idx_coupon_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券表';

-- =====================================================
-- 8. 优惠券实例表（用户领取的优惠券）
-- =====================================================
DROP TABLE IF EXISTS `crm_marketing_coupon_instance`;
CREATE TABLE `crm_marketing_coupon_instance` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `coupon_id` INT UNSIGNED NOT NULL COMMENT '优惠券 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'unused' COMMENT '状态',
    `used_time` DATETIME DEFAULT NULL COMMENT '使用时间',
    `order_id` INT UNSIGNED DEFAULT NULL COMMENT '使用订单 ID',
    `valid_from` DATETIME DEFAULT NULL COMMENT '有效期开始',
    `valid_to` DATETIME DEFAULT NULL COMMENT '有效期结束',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_instance_coupon_id` (`coupon_id`),
    KEY `idx_instance_user_id` (`user_id`),
    KEY `idx_instance_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券实例表';

-- =====================================================
-- 9. 营销统计表
-- =====================================================
DROP TABLE IF EXISTS `crm_marketing_statistics`;
CREATE TABLE `crm_marketing_statistics` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `campaign_id` INT UNSIGNED NOT NULL COMMENT '活动 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `participation_count` INT UNSIGNED DEFAULT 0 COMMENT '参与人数',
    `conversion_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '转化率',
    `roi` DECIMAL(5,2) DEFAULT 0.00 COMMENT '投资回报率',
    `order_count` INT UNSIGNED DEFAULT 0 COMMENT '订单数',
    `total_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '总金额',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_stat_campaign_id` (`campaign_id`),
    KEY `idx_stat_date` (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销统计表';

-- =====================================================
-- 10. 口碑评价表
-- =====================================================
DROP TABLE IF EXISTS `crm_reputation_review`;
CREATE TABLE `crm_reputation_review` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `review_type` VARCHAR(50) DEFAULT NULL COMMENT '评价类型',
    `review_target_id` INT UNSIGNED DEFAULT NULL COMMENT '评价目标 ID',
    `review_content` TEXT DEFAULT NULL COMMENT '评价内容',
    `review_rating` TINYINT UNSIGNED DEFAULT 5 COMMENT '评分 1-5',
    `is_verified` TINYINT(1) DEFAULT 0 COMMENT '是否审核通过',
    `is_incentivized` TINYINT(1) DEFAULT 0 COMMENT '是否已激励',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_review_user_id` (`user_id`),
    KEY `idx_review_type` (`review_type`),
    KEY `idx_review_rating` (`review_rating`),
    KEY `idx_review_verified` (`is_verified`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='口碑评价表';

-- =====================================================
-- 11. 口碑统计表
-- =====================================================
DROP TABLE IF EXISTS `crm_reputation_statistics`;
CREATE TABLE `crm_reputation_statistics` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `target_type` VARCHAR(50) NOT NULL COMMENT '目标类型',
    `target_id` INT UNSIGNED NOT NULL COMMENT '目标 ID',
    `positive_count` INT UNSIGNED DEFAULT 0 COMMENT '好评数',
    `negative_count` INT UNSIGNED DEFAULT 0 COMMENT '差评数',
    `neutral_count` INT UNSIGNED DEFAULT 0 COMMENT '中评数',
    `avg_rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
    `trend_data` JSON DEFAULT NULL COMMENT '趋势数据',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_stat_target` (`target_type`, `target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='口碑统计表';

-- =====================================================
-- 12. 好评激励表
-- =====================================================
DROP TABLE IF EXISTS `crm_reputation_incentive`;
CREATE TABLE `crm_reputation_incentive` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `incentive_type` VARCHAR(50) DEFAULT NULL COMMENT '激励类型',
    `incentive_name` VARCHAR(100) NOT NULL COMMENT '激励名称',
    `incentive_rule` JSON DEFAULT NULL COMMENT '激励规则',
    `reward_type` VARCHAR(50) DEFAULT NULL COMMENT '奖励类型',
    `reward_value` VARCHAR(100) DEFAULT NULL COMMENT '奖励值',
    `total_count` INT UNSIGNED DEFAULT 0 COMMENT '总次数',
    `used_count` INT UNSIGNED DEFAULT 0 COMMENT '已使用次数',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_incentive_type` (`incentive_type`),
    KEY `idx_incentive_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='好评激励表';

-- =====================================================
-- 13. 客服工单表
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_service_ticket`;
CREATE TABLE `crm_customer_service_ticket` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `ticket_type` VARCHAR(50) DEFAULT NULL COMMENT '工单类型',
    `ticket_content` TEXT DEFAULT NULL COMMENT '工单内容',
    `ticket_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '工单状态',
    `assigned_agent_id` INT UNSIGNED DEFAULT NULL COMMENT '分配客服 ID',
    `response_time` DATETIME DEFAULT NULL COMMENT '响应时间',
    `resolution_time` DATETIME DEFAULT NULL COMMENT '解决时间',
    `satisfaction_score` TINYINT UNSIGNED DEFAULT NULL COMMENT '满意度评分',
    `priority` VARCHAR(20) DEFAULT 'normal' COMMENT '优先级',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_ticket_user_id` (`user_id`),
    KEY `idx_ticket_status` (`ticket_status`),
    KEY `idx_ticket_agent_id` (`assigned_agent_id`),
    KEY `idx_ticket_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服工单表';

-- =====================================================
-- 14. 客服表
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_service_agent`;
CREATE TABLE `crm_customer_service_agent` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `agent_name` VARCHAR(100) NOT NULL COMMENT '客服姓名',
    `agent_code` VARCHAR(50) NOT NULL COMMENT '客服工号',
    `total_tickets` INT UNSIGNED DEFAULT 0 COMMENT '总工单数',
    `resolved_tickets` INT UNSIGNED DEFAULT 0 COMMENT '已解决工单数',
    `avg_response_time` INT UNSIGNED DEFAULT 0 COMMENT '平均响应时间 (秒)',
    `satisfaction_rate` DECIMAL(5,2) DEFAULT 0.00 COMMENT '满意度',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_agent_code` (`agent_code`),
    KEY `idx_agent_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服表';

-- =====================================================
-- 15. 客服话术表
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_service_script`;
CREATE TABLE `crm_customer_service_script` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `script_category` VARCHAR(50) DEFAULT NULL COMMENT '话术分类',
    `script_title` VARCHAR(200) NOT NULL COMMENT '话术标题',
    `script_content` TEXT DEFAULT NULL COMMENT '话术内容',
    `usage_count` INT UNSIGNED DEFAULT 0 COMMENT '使用次数',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_script_category` (`script_category`),
    KEY `idx_script_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服话术表';

-- =====================================================
-- 16. 客服满意度表
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_service_satisfaction`;
CREATE TABLE `crm_customer_service_satisfaction` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `ticket_id` INT UNSIGNED NOT NULL COMMENT '工单 ID',
    `agent_id` INT UNSIGNED DEFAULT NULL COMMENT '客服 ID',
    `satisfaction_score` TINYINT UNSIGNED NOT NULL COMMENT '满意度评分 1-5',
    `feedback` TEXT DEFAULT NULL COMMENT '反馈内容',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_satisfaction_ticket_id` (`ticket_id`),
    KEY `idx_satisfaction_agent_id` (`agent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服满意度表';

SELECT '✅ CRM 系统所有表创建成功！' AS status;
