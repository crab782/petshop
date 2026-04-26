-- =====================================================
-- CRM 系统数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：创建 CRM 核心表结构
-- =====================================================

-- 使用数据库
USE cg;

-- =====================================================
-- 1. 客户表 (crm_customer)
-- 说明：存储客户基本信息
-- =====================================================
DROP TABLE IF EXISTS `crm_customer`;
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
    KEY `idx_customer_created_at` (`created_at`),
    CONSTRAINT `fk_customer_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户表';

-- =====================================================
-- 2. 客户标签表 (crm_customer_tag)
-- 说明：定义客户标签
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_tag`;
CREATE TABLE `crm_customer_tag` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(50) NOT NULL COMMENT '标签名称',
    `color` VARCHAR(20) DEFAULT '#1890ff' COMMENT '标签颜色',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '标签描述',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_tag_name` (`name`),
    KEY `idx_tag_sort` (`sort`),
    KEY `idx_tag_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户标签表';

-- =====================================================
-- 3. 客户标签关系表 (crm_customer_tag_relation)
-- 说明：客户与标签的关联关系
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_tag_relation`;
CREATE TABLE `crm_customer_tag_relation` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `tag_id` INT UNSIGNED NOT NULL COMMENT '标签 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    UNIQUE KEY `uk_customer_tag` (`customer_id`, `tag_id`),
    KEY `idx_relation_customer_id` (`customer_id`),
    KEY `idx_relation_tag_id` (`tag_id`),
    CONSTRAINT `fk_relation_customer` FOREIGN KEY (`customer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_relation_tag` FOREIGN KEY (`tag_id`) REFERENCES `crm_customer_tag`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户标签关系表';

-- =====================================================
-- 4. 客户跟进记录表 (crm_customer_followup)
-- 说明：记录客户跟进情况
-- =====================================================
DROP TABLE IF EXISTS `crm_customer_followup`;
CREATE TABLE `crm_customer_followup` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家 ID',
    `followup_type` VARCHAR(50) NOT NULL COMMENT '跟进类型：phone_call/visit/wechat/sms/email',
    `content` TEXT NOT NULL COMMENT '跟进内容',
    `next_followup_time` DATETIME DEFAULT NULL COMMENT '下次跟进时间',
    `next_followup_plan` VARCHAR(255) DEFAULT NULL COMMENT '下次跟进计划',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_followup_customer_id` (`customer_id`),
    KEY `idx_followup_merchant_id` (`merchant_id`),
    KEY `idx_followup_type` (`followup_type`),
    KEY `idx_followup_created_at` (`created_at`),
    CONSTRAINT `fk_followup_customer` FOREIGN KEY (`customer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_followup_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户跟进记录表';

-- =====================================================
-- 5. 会员等级表 (crm_member_level)
-- 说明：定义会员等级及权益
-- =====================================================
DROP TABLE IF EXISTS `crm_member_level`;
CREATE TABLE `crm_member_level` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(50) NOT NULL COMMENT '等级名称',
    `level_code` VARCHAR(20) NOT NULL COMMENT '等级代码：V1/V2/V3 等',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '等级描述',
    `min_consumption` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最低消费金额',
    `min_points` INT NOT NULL DEFAULT 0 COMMENT '最低积分',
    `discount_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '折扣率：0.85=85 折',
    `points_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '积分倍数：1.5=1.5 倍积分',
    `privileges` TEXT DEFAULT NULL COMMENT '权益说明 (JSON 格式)',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_level_code` (`level_code`),
    KEY `idx_level_sort` (`sort`),
    KEY `idx_level_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

-- =====================================================
-- 6. 会员表 (crm_member)
-- 说明：会员详细信息
-- =====================================================
DROP TABLE IF EXISTS `crm_member`;
CREATE TABLE `crm_member` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `level_id` INT UNSIGNED DEFAULT NULL COMMENT '会员等级 ID',
    `card_number` VARCHAR(50) DEFAULT NULL COMMENT '会员卡号',
    `points` INT NOT NULL DEFAULT 0 COMMENT '当前积分',
    `total_points` INT NOT NULL DEFAULT 0 COMMENT '累计积分',
    `used_points` INT NOT NULL DEFAULT 0 COMMENT '已使用积分',
    `balance` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '账户余额',
    `total_consumption` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '累计消费金额',
    `consumption_count` INT NOT NULL DEFAULT 0 COMMENT '消费次数',
    `last_consumption_time` DATETIME DEFAULT NULL COMMENT '最后消费时间',
    `expiry_date` DATE DEFAULT NULL COMMENT '会员到期日期',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/frozen/expired',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_member_customer_id` (`customer_id`),
    UNIQUE KEY `uk_member_card_number` (`card_number`),
    KEY `idx_member_level_id` (`level_id`),
    KEY `idx_member_points` (`points`),
    KEY `idx_member_status` (`status`),
    CONSTRAINT `fk_member_customer` FOREIGN KEY (`customer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_member_level` FOREIGN KEY (`level_id`) REFERENCES `crm_member_level`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员表';

-- =====================================================
-- 7. 会员积分流水表 (crm_member_points_log)
-- 说明：记录会员积分变动
-- =====================================================
DROP TABLE IF EXISTS `crm_member_points_log`;
CREATE TABLE `crm_member_points_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `member_id` INT UNSIGNED NOT NULL COMMENT '会员 ID',
    `change_type` VARCHAR(50) NOT NULL COMMENT '变动类型：earn/use/adjust/expire',
    `change_amount` INT NOT NULL COMMENT '变动积分',
    `balance_after` INT NOT NULL COMMENT '变动后积分余额',
    `source_type` VARCHAR(50) DEFAULT NULL COMMENT '来源类型：consumption/activity/refund/manual',
    `source_id` INT UNSIGNED DEFAULT NULL COMMENT '来源 ID(订单 ID 等)',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '变动说明',
    `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_points_log_member_id` (`member_id`),
    KEY `idx_points_log_change_type` (`change_type`),
    KEY `idx_points_log_created_at` (`created_at`),
    CONSTRAINT `fk_points_log_member` FOREIGN KEY (`member_id`) REFERENCES `crm_member`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分流水表';

-- =====================================================
-- 8. 营销活动表 (crm_marketing_campaign)
-- 说明：营销活动信息
-- =====================================================
DROP TABLE IF EXISTS `crm_marketing_campaign`;
CREATE TABLE `crm_marketing_campaign` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `type` VARCHAR(50) NOT NULL COMMENT '活动类型：discount/coupon/points/gift',
    `description` TEXT DEFAULT NULL COMMENT '活动描述',
    `start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `budget` DECIMAL(10,2) DEFAULT NULL COMMENT '活动预算',
    `actual_cost` DECIMAL(10,2) DEFAULT 0.00 COMMENT '实际花费',
    `target_audience` VARCHAR(50) DEFAULT 'all' COMMENT '目标受众：all/member/vip/new',
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态：draft/active/paused/completed',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_campaign_type` (`type`),
    KEY `idx_campaign_status` (`status`),
    KEY `idx_campaign_start_time` (`start_time`),
    KEY `idx_campaign_end_time` (`end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销活动表';

-- =====================================================
-- 9. 优惠券模板表 (crm_coupon)
-- 说明：优惠券模板定义
-- =====================================================
DROP TABLE IF EXISTS `crm_coupon`;
CREATE TABLE `crm_coupon` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
    `type` VARCHAR(50) NOT NULL COMMENT '优惠券类型：discount/cash/points',
    `value` DECIMAL(10,2) NOT NULL COMMENT '优惠金额/折扣率',
    `min_purchase` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最低消费金额',
    `max_discount` DECIMAL(10,2) DEFAULT NULL COMMENT '最大折扣金额 (折扣券适用)',
    `total_quantity` INT NOT NULL DEFAULT 0 COMMENT '发放总量',
    `issued_quantity` INT NOT NULL DEFAULT 0 COMMENT '已发放数量',
    `per_limit` INT NOT NULL DEFAULT 1 COMMENT '每人限领数量',
    `valid_type` VARCHAR(20) NOT NULL DEFAULT 'fixed' COMMENT '有效期类型：fixed/days',
    `valid_start` DATETIME DEFAULT NULL COMMENT '有效期开始时间',
    `valid_end` DATETIME DEFAULT NULL COMMENT '有效期结束时间',
    `valid_days` INT DEFAULT NULL COMMENT '有效天数 (自领取日起)',
    `applicable_services` TEXT DEFAULT NULL COMMENT '适用服务 (JSON)',
    `applicable_products` TEXT DEFAULT NULL COMMENT '适用商品 (JSON)',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '使用说明',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_coupon_type` (`type`),
    KEY `idx_coupon_status` (`status`),
    KEY `idx_coupon_valid_start` (`valid_start`),
    KEY `idx_coupon_valid_end` (`valid_end`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券模板表';

-- =====================================================
-- 10. 优惠券实例表 (crm_coupon_instance)
-- 说明：用户领取的优惠券
-- =====================================================
DROP TABLE IF EXISTS `crm_coupon_instance`;
CREATE TABLE `crm_coupon_instance` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `coupon_id` INT UNSIGNED NOT NULL COMMENT '优惠券模板 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `coupon_code` VARCHAR(50) NOT NULL COMMENT '优惠券码',
    `status` VARCHAR(20) NOT NULL DEFAULT 'unused' COMMENT '状态：unused/used/expired',
    `valid_start` DATETIME NOT NULL COMMENT '有效期开始',
    `valid_end` DATETIME NOT NULL COMMENT '有效期结束',
    `used_time` DATETIME DEFAULT NULL COMMENT '使用时间',
    `used_order_id` INT UNSIGNED DEFAULT NULL COMMENT '使用订单 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_coupon_code` (`coupon_code`),
    KEY `idx_instance_coupon_id` (`coupon_id`),
    KEY `idx_instance_customer_id` (`customer_id`),
    KEY `idx_instance_status` (`status`),
    KEY `idx_instance_valid_end` (`valid_end`),
    CONSTRAINT `fk_instance_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `crm_coupon`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_instance_customer` FOREIGN KEY (`customer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券实例表';

-- =====================================================
-- 11. 服务请求表 (crm_service_request)
-- 说明：客户服务请求/投诉建议
-- =====================================================
DROP TABLE IF EXISTS `crm_service_request`;
CREATE TABLE `crm_service_request` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家 ID',
    `request_type` VARCHAR(50) NOT NULL COMMENT '请求类型：complaint/suggestion/inquiry/after_sales',
    `title` VARCHAR(255) NOT NULL COMMENT '请求标题',
    `content` TEXT NOT NULL COMMENT '请求内容',
    `priority` VARCHAR(20) NOT NULL DEFAULT 'normal' COMMENT '优先级：low/normal/high/urgent',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/processing/resolved/closed',
    `handler_id` INT UNSIGNED DEFAULT NULL COMMENT '处理人 ID',
    `handle_result` TEXT DEFAULT NULL COMMENT '处理结果',
    `handle_time` DATETIME DEFAULT NULL COMMENT '处理时间',
    `satisfaction` INT DEFAULT NULL COMMENT '满意度评分 (1-5)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_request_customer_id` (`customer_id`),
    KEY `idx_request_merchant_id` (`merchant_id`),
    KEY `idx_request_type` (`request_type`),
    KEY `idx_request_status` (`status`),
    KEY `idx_request_priority` (`priority`),
    KEY `idx_request_created_at` (`created_at`),
    CONSTRAINT `fk_request_customer` FOREIGN KEY (`customer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_request_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务请求表';

-- =====================================================
-- 12. 满意度调查表 (crm_satisfaction_survey)
-- 说明：满意度调查问卷模板
-- =====================================================
DROP TABLE IF EXISTS `crm_satisfaction_survey`;
CREATE TABLE `crm_satisfaction_survey` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '调查名称',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '调查描述',
    `survey_type` VARCHAR(50) NOT NULL DEFAULT 'service' COMMENT '调查类型：service/product/overall',
    `questions` TEXT NOT NULL COMMENT '调查问题 (JSON 格式)',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_survey_type` (`survey_type`),
    KEY `idx_survey_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='满意度调查表';

-- =====================================================
-- 13. 调查回复表 (crm_survey_response)
-- 说明：客户对调查的回复
-- =====================================================
DROP TABLE IF EXISTS `crm_survey_response`;
CREATE TABLE `crm_survey_response` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `survey_id` INT UNSIGNED NOT NULL COMMENT '调查 ID',
    `customer_id` INT UNSIGNED NOT NULL COMMENT '客户 ID',
    `appointment_id` INT UNSIGNED DEFAULT NULL COMMENT '预约 ID',
    `order_id` INT UNSIGNED DEFAULT NULL COMMENT '订单 ID',
    `answers` TEXT NOT NULL COMMENT '回答内容 (JSON 格式)',
    `overall_score` DECIMAL(3,2) DEFAULT NULL COMMENT '总体评分',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_response_survey_id` (`survey_id`),
    KEY `idx_response_customer_id` (`customer_id`),
    KEY `idx_response_appointment_id` (`appointment_id`),
    KEY `idx_response_order_id` (`order_id`),
    KEY `idx_response_created_at` (`created_at`),
    CONSTRAINT `fk_response_survey` FOREIGN KEY (`survey_id`) REFERENCES `crm_satisfaction_survey`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_response_customer` FOREIGN KEY (`customer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_response_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointment`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_response_order` FOREIGN KEY (`order_id`) REFERENCES `product_order`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='调查回复表';

-- =====================================================
-- 14. 客户推荐表 (crm_referral)
-- 说明：客户推荐关系记录
-- =====================================================
DROP TABLE IF EXISTS `crm_referral`;
CREATE TABLE `crm_referral` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `referrer_id` INT UNSIGNED NOT NULL COMMENT '推荐人客户 ID',
    `referred_id` INT UNSIGNED NOT NULL COMMENT '被推荐人客户 ID',
    `referrer_reward` DECIMAL(10,2) DEFAULT 0.00 COMMENT '推荐人奖励',
    `referred_reward` DECIMAL(10,2) DEFAULT 0.00 COMMENT '被推荐人奖励',
    `reward_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '奖励状态：pending/paid',
    `reward_time` DATETIME DEFAULT NULL COMMENT '奖励发放时间',
    `remark` VARCHAR(255) DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_referral_referrer_id` (`referrer_id`),
    KEY `idx_referral_referred_id` (`referred_id`),
    KEY `idx_referral_reward_status` (`reward_status`),
    CONSTRAINT `fk_referral_referrer` FOREIGN KEY (`referrer_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_referral_referred` FOREIGN KEY (`referred_id`) REFERENCES `crm_customer`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户推荐表';

-- =====================================================
-- 迁移完成
-- =====================================================
