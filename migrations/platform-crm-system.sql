-- =====================================================
-- CRM 系统数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：包含用户管理、会员管理、营销管理、客户服务、口碑管理模块
-- =====================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 用户管理相关表
-- =====================================================

-- 1.1 用户画像表
CREATE TABLE IF NOT EXISTS `crm_user_profile` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `basic_info` JSON COMMENT '基本信息（JSON 格式）',
    `tags` JSON COMMENT '用户标签（JSON 数组）',
    `preferences` JSON COMMENT '偏好设置（JSON 格式）',
    `activity_score` INT DEFAULT 0 COMMENT '活跃度评分（0-100）',
    `last_active_time` DATETIME COMMENT '最后活跃时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_id` (`user_id`),
    KEY `idx_activity_score` (`activity_score`),
    KEY `idx_last_active_time` (`last_active_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户画像表';

-- 1.2 用户标签表
CREATE TABLE IF NOT EXISTS `crm_user_tag` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `tag_code` VARCHAR(50) NOT NULL COMMENT '标签编码',
    `tag_name` VARCHAR(100) NOT NULL COMMENT '标签名称',
    `tag_category` VARCHAR(50) COMMENT '标签分类',
    `tag_description` VARCHAR(500) COMMENT '标签描述',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_tag_code` (`tag_code`),
    KEY `idx_tag_category` (`tag_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户标签表';

-- 1.3 用户行为表
CREATE TABLE IF NOT EXISTS `crm_user_behavior` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `behavior_type` VARCHAR(50) NOT NULL COMMENT '行为类型（login/view/purchase/share 等）',
    `behavior_data` JSON COMMENT '行为数据（JSON 格式）',
    `behavior_time` DATETIME NOT NULL COMMENT '行为时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_behavior_type` (`behavior_type`),
    KEY `idx_behavior_time` (`behavior_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为表';

-- 1.4 用户风险表
CREATE TABLE IF NOT EXISTS `crm_user_risk` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `risk_type` VARCHAR(50) NOT NULL COMMENT '风险类型（fraud/abuse/complaint 等）',
    `risk_level` VARCHAR(20) NOT NULL COMMENT '风险等级（low/medium/high/critical）',
    `risk_reason` VARCHAR(1000) COMMENT '风险原因',
    `is_frozen` TINYINT(1) DEFAULT 0 COMMENT '是否冻结（0-否，1-是）',
    `frozen_reason` VARCHAR(500) COMMENT '冻结原因',
    `frozen_time` DATETIME COMMENT '冻结时间',
    `unfrozen_time` DATETIME COMMENT '解冻时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_risk_type` (`risk_type`),
    KEY `idx_risk_level` (`risk_level`),
    KEY `idx_is_frozen` (`is_frozen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户风险表';

-- =====================================================
-- 2. 会员管理相关表
-- =====================================================

-- 2.1 会员等级表
CREATE TABLE IF NOT EXISTS `crm_member_level` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `level_code` VARCHAR(50) NOT NULL COMMENT '等级编码',
    `level_name` VARCHAR(100) NOT NULL COMMENT '等级名称',
    `level_icon` VARCHAR(255) COMMENT '等级图标 URL',
    `benefits` JSON COMMENT '权益列表（JSON 数组）',
    `upgrade_condition` JSON COMMENT '升级条件（JSON 格式）',
    `discount_rate` DECIMAL(5,4) DEFAULT 1.0000 COMMENT '折扣率（0-1）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_level_code` (`level_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

-- 2.2 会员权益表
CREATE TABLE IF NOT EXISTS `crm_member_benefit` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `level_id` BIGINT NOT NULL COMMENT '会员等级 ID',
    `benefit_type` VARCHAR(50) NOT NULL COMMENT '权益类型（discount/coupon/service/gift 等）',
    `benefit_name` VARCHAR(100) NOT NULL COMMENT '权益名称',
    `benefit_value` JSON COMMENT '权益值（JSON 格式）',
    `benefit_description` VARCHAR(500) COMMENT '权益描述',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_level_id` (`level_id`),
    KEY `idx_benefit_type` (`benefit_type`),
    CONSTRAINT `fk_crm_member_benefit_level` FOREIGN KEY (`level_id`) REFERENCES `crm_member_level` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益表';

-- 2.3 会员积分表
CREATE TABLE IF NOT EXISTS `crm_member_points` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `points_balance` BIGINT DEFAULT 0 COMMENT '积分余额',
    `points_history` JSON COMMENT '积分历史（JSON 数组）',
    `total_earned` BIGINT DEFAULT 0 COMMENT '累计获得积分',
    `total_used` BIGINT DEFAULT 0 COMMENT '累计使用积分',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_id` (`user_id`),
    KEY `idx_points_balance` (`points_balance`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分表';

-- 2.4 会员统计表
CREATE TABLE IF NOT EXISTS `crm_member_statistics` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `total_orders` INT DEFAULT 0 COMMENT '总订单数',
    `total_amount` DECIMAL(15,2) DEFAULT 0.00 COMMENT '总消费金额',
    `renewal_count` INT DEFAULT 0 COMMENT '续费次数',
    `last_renewal_time` DATETIME COMMENT '最后续费时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_id` (`user_id`),
    KEY `idx_total_orders` (`total_orders`),
    KEY `idx_total_amount` (`total_amount`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员统计表';

-- =====================================================
-- 3. 营销管理相关表
-- =====================================================

-- 3.1 营销活动表
CREATE TABLE IF NOT EXISTS `crm_marketing_campaign` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `campaign_name` VARCHAR(200) NOT NULL COMMENT '活动名称',
    `campaign_type` VARCHAR(50) NOT NULL COMMENT '活动类型（discount/coupon/groupbuy/seckill 等）',
    `description` VARCHAR(1000) COMMENT '活动描述',
    `start_time` DATETIME NOT NULL COMMENT '开始时间',
    `end_time` DATETIME NOT NULL COMMENT '结束时间',
    `budget` DECIMAL(15,2) COMMENT '预算',
    `rules` JSON COMMENT '活动规则（JSON 格式）',
    `target_audience` JSON COMMENT '目标受众（JSON 格式）',
    `status` VARCHAR(20) DEFAULT 'draft' COMMENT '状态（draft/active/paused/completed）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_campaign_type` (`campaign_type`),
    KEY `idx_status` (`status`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_end_time` (`end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销活动表';

-- 3.2 优惠券表
CREATE TABLE IF NOT EXISTS `crm_marketing_coupon` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `campaign_id` BIGINT COMMENT '关联活动 ID',
    `coupon_name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
    `coupon_type` VARCHAR(50) NOT NULL COMMENT '优惠券类型（discount/cash/gift 等）',
    `discount_value` DECIMAL(15,2) NOT NULL COMMENT '优惠金额/折扣率',
    `min_purchase` DECIMAL(15,2) DEFAULT 0.00 COMMENT '最低消费金额',
    `total_count` INT DEFAULT 0 COMMENT '发放总量',
    `issued_count` INT DEFAULT 0 COMMENT '已发放数量',
    `used_count` INT DEFAULT 0 COMMENT '已使用数量',
    `start_time` DATETIME NOT NULL COMMENT '开始时间',
    `end_time` DATETIME NOT NULL COMMENT '结束时间',
    `coupon_rules` JSON COMMENT '优惠券规则（JSON 格式）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_campaign_id` (`campaign_id`),
    KEY `idx_coupon_type` (`coupon_type`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_end_time` (`end_time`),
    CONSTRAINT `fk_crm_marketing_coupon_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `crm_marketing_campaign` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券表';

-- 3.3 营销活动记录表
CREATE TABLE IF NOT EXISTS `crm_marketing_activity` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `activity_type` VARCHAR(50) NOT NULL COMMENT '活动类型',
    `campaign_id` BIGINT NOT NULL COMMENT '关联活动 ID',
    `activity_name` VARCHAR(200) NOT NULL COMMENT '活动名称',
    `activity_rules` JSON COMMENT '活动规则（JSON 格式）',
    `participation_count` INT DEFAULT 0 COMMENT '参与人数',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_activity_type` (`activity_type`),
    KEY `idx_campaign_id` (`campaign_id`),
    CONSTRAINT `fk_crm_marketing_activity_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `crm_marketing_campaign` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销活动记录表';

-- 3.4 营销统计表
CREATE TABLE IF NOT EXISTS `crm_marketing_statistics` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `campaign_id` BIGINT NOT NULL COMMENT '活动 ID',
    `participation_count` INT DEFAULT 0 COMMENT '参与人数',
    `conversion_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '转化率（0-1）',
    `roi` DECIMAL(10,4) DEFAULT 0.0000 COMMENT '投资回报率',
    `order_count` INT DEFAULT 0 COMMENT '订单数量',
    `total_amount` DECIMAL(15,2) DEFAULT 0.00 COMMENT '总金额',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_campaign_id` (`campaign_id`),
    KEY `idx_participation_count` (`participation_count`),
    KEY `idx_conversion_rate` (`conversion_rate`),
    CONSTRAINT `fk_crm_marketing_statistics_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `crm_marketing_campaign` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销统计表';

-- =====================================================
-- 4. 客户服务相关表
-- =====================================================

-- 4.1 客服工单表
CREATE TABLE IF NOT EXISTS `crm_customer_service_ticket` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `ticket_type` VARCHAR(50) NOT NULL COMMENT '工单类型（complaint/consultation/suggestion 等）',
    `ticket_content` TEXT NOT NULL COMMENT '工单内容',
    `ticket_status` VARCHAR(20) DEFAULT 'pending' COMMENT '工单状态（pending/processing/resolved/closed）',
    `assigned_agent_id` BIGINT COMMENT '分配客服 ID',
    `response_time` DATETIME COMMENT '响应时间',
    `resolution_time` DATETIME COMMENT '解决时间',
    `satisfaction_score` INT COMMENT '满意度评分（1-5）',
    `priority_level` VARCHAR(20) DEFAULT 'normal' COMMENT '优先级（low/normal/high/urgent）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_ticket_type` (`ticket_type`),
    KEY `idx_ticket_status` (`ticket_status`),
    KEY `idx_assigned_agent_id` (`assigned_agent_id`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服工单表';

-- 4.2 客服表
CREATE TABLE IF NOT EXISTS `crm_customer_service_agent` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `agent_name` VARCHAR(100) NOT NULL COMMENT '客服姓名',
    `agent_code` VARCHAR(50) NOT NULL COMMENT '客服工号',
    `total_tickets` INT DEFAULT 0 COMMENT '总工单数',
    `resolved_tickets` INT DEFAULT 0 COMMENT '已解决工单数',
    `avg_response_time` INT DEFAULT 0 COMMENT '平均响应时间（秒）',
    `satisfaction_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '满意度比率',
    `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态（active/inactive/on_leave）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_agent_code` (`agent_code`),
    KEY `idx_status` (`status`),
    KEY `idx_satisfaction_rate` (`satisfaction_rate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服表';

-- 4.3 客服话术表
CREATE TABLE IF NOT EXISTS `crm_customer_service_script` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `script_category` VARCHAR(50) NOT NULL COMMENT '话术分类',
    `script_title` VARCHAR(200) NOT NULL COMMENT '话术标题',
    `script_content` TEXT NOT NULL COMMENT '话术内容',
    `usage_count` INT DEFAULT 0 COMMENT '使用次数',
    `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用（0-否，1-是）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_script_category` (`script_category`),
    KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服话术表';

-- 4.4 满意度评价表
CREATE TABLE IF NOT EXISTS `crm_customer_service_satisfaction` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `ticket_id` BIGINT NOT NULL COMMENT '工单 ID',
    `agent_id` BIGINT NOT NULL COMMENT '客服 ID',
    `satisfaction_score` INT NOT NULL COMMENT '满意度评分（1-5）',
    `feedback` VARCHAR(1000) COMMENT '反馈意见',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_ticket_id` (`ticket_id`),
    KEY `idx_agent_id` (`agent_id`),
    KEY `idx_satisfaction_score` (`satisfaction_score`),
    CONSTRAINT `fk_crm_satisfaction_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `crm_customer_service_ticket` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_crm_satisfaction_agent` FOREIGN KEY (`agent_id`) REFERENCES `crm_customer_service_agent` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='满意度评价表';

-- =====================================================
-- 5. 口碑管理相关表
-- =====================================================

-- 5.1 口碑评价表
CREATE TABLE IF NOT EXISTS `crm_reputation_review` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `user_id` BIGINT NOT NULL COMMENT '用户 ID',
    `review_type` VARCHAR(50) NOT NULL COMMENT '评价类型（product/service/merchant）',
    `review_target_id` BIGINT NOT NULL COMMENT '评价对象 ID',
    `review_content` TEXT COMMENT '评价内容',
    `review_rating` INT COMMENT '评分（1-5）',
    `review_images` JSON COMMENT '评价图片（JSON 数组）',
    `is_verified` TINYINT(1) DEFAULT 0 COMMENT '是否已验证（0-否，1-是）',
    `is_incentivized` TINYINT(1) DEFAULT 0 COMMENT '是否激励评价（0-否，1-是）',
    `helpful_count` INT DEFAULT 0 COMMENT '有用次数',
    `reply_content` TEXT COMMENT '商家回复',
    `reply_time` DATETIME COMMENT '回复时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_review_type` (`review_type`),
    KEY `idx_review_target_id` (`review_target_id`),
    KEY `idx_review_rating` (`review_rating`),
    KEY `idx_is_verified` (`is_verified`),
    KEY `idx_is_incentivized` (`is_incentivized`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='口碑评价表';

-- 5.2 口碑统计表
CREATE TABLE IF NOT EXISTS `crm_reputation_statistics` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `target_type` VARCHAR(50) NOT NULL COMMENT '对象类型（product/service/merchant）',
    `target_id` BIGINT NOT NULL COMMENT '对象 ID',
    `positive_count` INT DEFAULT 0 COMMENT '正面评价数',
    `negative_count` INT DEFAULT 0 COMMENT '负面评价数',
    `neutral_count` INT DEFAULT 0 COMMENT '中性评价数',
    `avg_rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
    `trend_data` JSON COMMENT '趋势数据（JSON 格式）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_target_type_target_id` (`target_type`, `target_id`),
    KEY `idx_target_type` (`target_type`),
    KEY `idx_avg_rating` (`avg_rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='口碑统计表';

-- 5.3 好评激励表
CREATE TABLE IF NOT EXISTS `crm_reputation_incentive` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
    `incentive_type` VARCHAR(50) NOT NULL COMMENT '激励类型（points/coupon/gift 等）',
    `incentive_name` VARCHAR(100) NOT NULL COMMENT '激励名称',
    `incentive_rule` JSON COMMENT '激励规则（JSON 格式）',
    `reward_type` VARCHAR(50) NOT NULL COMMENT '奖励类型',
    `reward_value` VARCHAR(500) COMMENT '奖励值',
    `total_count` INT DEFAULT 0 COMMENT '总数量',
    `used_count` INT DEFAULT 0 COMMENT '已使用数量',
    `start_time` DATETIME NOT NULL COMMENT '开始时间',
    `end_time` DATETIME NOT NULL COMMENT '结束时间',
    `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态（active/inactive/expired）',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_incentive_type` (`incentive_type`),
    KEY `idx_status` (`status`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_end_time` (`end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='好评激励表';

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 数据初始化（可选）
-- =====================================================

-- 初始化会员等级数据
INSERT INTO `crm_member_level` (`level_code`, `level_name`, `level_icon`, `benefits`, `upgrade_condition`, `discount_rate`) VALUES
('BRONZE', '青铜会员', '/images/bronze.png', '["95 折优惠", "生日祝福"]', '{"total_orders": 0, "total_amount": 0}', 0.9500),
('SILVER', '白银会员', '/images/silver.png', '["90 折优惠", "生日礼物", "专属客服"]', '{"total_orders": 5, "total_amount": 500}', 0.9000),
('GOLD', '黄金会员', '/images/gold.png', '["85 折优惠", "生日大礼包", "专属客服", "优先发货"]', '{"total_orders": 20, "total_amount": 2000}', 0.8500),
('PLATINUM', '铂金会员', '/images/platinum.png', '["80 折优惠", "至尊生日礼遇", "VIP 专线", "免费上门", "专属顾问"]', '{"total_orders": 50, "total_amount": 5000}', 0.8000);

-- 初始化用户标签数据
INSERT INTO `crm_user_tag` (`tag_code`, `tag_name`, `tag_category`, `tag_description`) VALUES
('NEW_USER', '新用户', 'user_lifecycle', '注册时间在 30 天内的用户'),
('ACTIVE_USER', '活跃用户', 'user_lifecycle', '近 7 天有活跃行为的用户'),
('SLEEP_USER', '沉睡用户', 'user_lifecycle', '超过 30 天未活跃的用户'),
('HIGH_VALUE', '高价值用户', 'user_value', '累计消费金额前 20% 的用户'),
('POTENTIAL_USER', '潜力用户', 'user_value', '有较高转化潜力的用户'),
('PET_LOVER', '宠物爱好者', 'user_interest', '对宠物相关服务感兴趣的用户'),
('PRICE_SENSITIVE', '价格敏感', 'user_behavior', '对价格敏感，偏好优惠活动的用户'),
('QUALITY_FOCUSED', '品质导向', 'user_behavior', '注重服务品质，偏好高端服务的用户');

-- =====================================================
-- 迁移完成
-- =====================================================
