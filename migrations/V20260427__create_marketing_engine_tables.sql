-- =====================================================
-- 平台级营销引擎数据库迁移脚本
-- 创建时间：2026-04-27
-- 说明：包含优惠券、秒杀、拼团、直播、会员等营销功能表
-- =====================================================

USE cg;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 优惠券模板表 (coupon_template)
-- 说明：平台级优惠券模板定义
-- =====================================================
DROP TABLE IF EXISTS `coupon_template`;
CREATE TABLE `coupon_template` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
    `type` VARCHAR(20) NOT NULL COMMENT '优惠券类型：cash/discount/gift/points',
    `value` DECIMAL(10,2) NOT NULL COMMENT '优惠金额/折扣率',
    `min_purchase` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最低消费金额',
    `max_discount` DECIMAL(10,2) DEFAULT NULL COMMENT '最大折扣金额（折扣券适用）',
    `total_quantity` INT NOT NULL DEFAULT 0 COMMENT '发放总量',
    `issued_quantity` INT NOT NULL DEFAULT 0 COMMENT '已发放数量',
    `used_quantity` INT NOT NULL DEFAULT 0 COMMENT '已使用数量',
    `per_limit` INT NOT NULL DEFAULT 1 COMMENT '每人限领数量',
    `valid_type` VARCHAR(20) NOT NULL DEFAULT 'fixed' COMMENT '有效期类型：fixed/days',
    `valid_start` DATETIME DEFAULT NULL COMMENT '有效期开始时间',
    `valid_end` DATETIME DEFAULT NULL COMMENT '有效期结束时间',
    `valid_days` INT DEFAULT NULL COMMENT '有效天数（自领取日起）',
    `applicable_scope` VARCHAR(20) NOT NULL DEFAULT 'all' COMMENT '适用范围：all/merchant/product/category',
    `applicable_merchant_ids` TEXT DEFAULT NULL COMMENT '适用商家 ID 列表（JSON）',
    `applicable_product_ids` TEXT DEFAULT NULL COMMENT '适用商品 ID 列表（JSON）',
    `applicable_category_ids` TEXT DEFAULT NULL COMMENT '适用分类 ID 列表（JSON）',
    `applicable_service_ids` TEXT DEFAULT NULL COMMENT '适用服务 ID 列表（JSON）',
    `receive_channel` VARCHAR(50) DEFAULT 'all' COMMENT '领取渠道：all/app/web/activity',
    `activity_id` INT UNSIGNED DEFAULT NULL COMMENT '关联活动 ID',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '使用说明',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_template_type` (`type`),
    KEY `idx_template_status` (`status`),
    KEY `idx_template_valid_start` (`valid_start`),
    KEY `idx_template_valid_end` (`valid_end`),
    KEY `idx_template_applicable_scope` (`applicable_scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券模板表';

-- =====================================================
-- 2. 优惠券表 (coupon)
-- 说明：平台发放的优惠券实例
-- =====================================================
DROP TABLE IF EXISTS `coupon`;
CREATE TABLE `coupon` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `template_id` INT UNSIGNED NOT NULL COMMENT '优惠券模板 ID',
    `coupon_code` VARCHAR(50) NOT NULL COMMENT '优惠券码',
    `batch_no` VARCHAR(50) DEFAULT NULL COMMENT '批次号',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '领取用户 ID',
    `source_type` VARCHAR(50) DEFAULT 'receive' COMMENT '来源类型：receive/activity/gift/system',
    `source_id` INT UNSIGNED DEFAULT NULL COMMENT '来源 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'unused' COMMENT '状态：unused/used/expired/frozen',
    `valid_start` DATETIME NOT NULL COMMENT '有效期开始',
    `valid_end` DATETIME NOT NULL COMMENT '有效期结束',
    `used_time` DATETIME DEFAULT NULL COMMENT '使用时间',
    `used_order_id` INT UNSIGNED DEFAULT NULL COMMENT '使用订单 ID',
    `used_order_type` VARCHAR(20) DEFAULT NULL COMMENT '订单类型：product/service',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '使用商家 ID',
    `discount_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '实际优惠金额',
    `receive_time` DATETIME DEFAULT NULL COMMENT '领取时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_coupon_code` (`coupon_code`),
    KEY `idx_coupon_template_id` (`template_id`),
    KEY `idx_coupon_user_id` (`user_id`),
    KEY `idx_coupon_status` (`status`),
    KEY `idx_coupon_valid_end` (`valid_end`),
    KEY `idx_coupon_batch_no` (`batch_no`),
    KEY `idx_coupon_source` (`source_type`, `source_id`),
    CONSTRAINT `fk_coupon_template` FOREIGN KEY (`template_id`) REFERENCES `coupon_template`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券表';

-- =====================================================
-- 3. 用户优惠券表 (user_coupon)
-- 说明：用户领取的优惠券记录
-- =====================================================
DROP TABLE IF EXISTS `user_coupon`;
CREATE TABLE `user_coupon` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `coupon_id` INT UNSIGNED NOT NULL COMMENT '优惠券 ID',
    `template_id` INT UNSIGNED NOT NULL COMMENT '优惠券模板 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'unused' COMMENT '状态：unused/used/expired',
    `receive_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '领取时间',
    `used_time` DATETIME DEFAULT NULL COMMENT '使用时间',
    `used_order_id` INT UNSIGNED DEFAULT NULL COMMENT '使用订单 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_user_coupon` (`user_id`, `coupon_id`),
    KEY `idx_user_coupon_user_id` (`user_id`),
    KEY `idx_user_coupon_coupon_id` (`coupon_id`),
    KEY `idx_user_coupon_template_id` (`template_id`),
    KEY `idx_user_coupon_status` (`status`),
    CONSTRAINT `fk_user_coupon_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_user_coupon_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupon`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_user_coupon_template` FOREIGN KEY (`template_id`) REFERENCES `coupon_template`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户优惠券表';

-- =====================================================
-- 4. 秒杀活动表 (seckill_activity)
-- 说明：平台级秒杀活动
-- =====================================================
DROP TABLE IF EXISTS `seckill_activity`;
CREATE TABLE `seckill_activity` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_no` VARCHAR(50) NOT NULL COMMENT '活动编号',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（NULL 表示平台活动）',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `seckill_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `total_quantity` INT NOT NULL COMMENT '秒杀总数量',
    `sold_quantity` INT NOT NULL DEFAULT 0 COMMENT '已售数量',
    `limit_per_user` INT NOT NULL DEFAULT 1 COMMENT '每人限购数量',
    `seckill_start_time` DATETIME NOT NULL COMMENT '秒杀开始时间',
    `seckill_end_time` DATETIME NOT NULL COMMENT '秒杀结束时间',
    `activity_start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `activity_end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/ongoing/ended/cancelled',
    `anti_bot_enabled` TINYINT(1) DEFAULT 0 COMMENT '是否启用防刷：0-否，1-是',
    `captcha_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要验证码：0-否，1-是',
    `purchase_limit` INT DEFAULT NULL COMMENT '购买限制（分钟内）',
    `purchase_limit_count` INT DEFAULT NULL COMMENT '购买限制数量',
    `description` TEXT DEFAULT NULL COMMENT '活动说明',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图片',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_activity_no` (`activity_no`),
    KEY `idx_seckill_merchant_id` (`merchant_id`),
    KEY `idx_seckill_product_id` (`product_id`),
    KEY `idx_seckill_service_id` (`service_id`),
    KEY `idx_seckill_status` (`status`),
    KEY `idx_seckill_time` (`seckill_start_time`, `seckill_end_time`),
    KEY `idx_seckill_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='秒杀活动表';

-- =====================================================
-- 5. 秒杀订单表 (seckill_order)
-- 说明：秒杀订单记录
-- =====================================================
DROP TABLE IF EXISTS `seckill_order`;
CREATE TABLE `seckill_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `seckill_id` INT UNSIGNED NOT NULL COMMENT '秒杀活动 ID',
    `order_no` VARCHAR(50) NOT NULL COMMENT '订单编号',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
    `seckill_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
    `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/paid/completed/cancelled/refunded',
    `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
    `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
    `cancelled_at` DATETIME DEFAULT NULL COMMENT '取消时间',
    `refund_at` DATETIME DEFAULT NULL COMMENT '退款时间',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `user_agent` VARCHAR(255) DEFAULT NULL COMMENT '用户代理',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_seckill_order_seckill_id` (`seckill_id`),
    KEY `idx_seckill_order_user_id` (`user_id`),
    KEY `idx_seckill_order_merchant_id` (`merchant_id`),
    KEY `idx_seckill_order_status` (`status`),
    KEY `idx_seckill_order_created_at` (`created_at`),
    CONSTRAINT `fk_seckill_order_seckill` FOREIGN KEY (`seckill_id`) REFERENCES `seckill_activity`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='秒杀订单表';

-- =====================================================
-- 6. 拼团活动表 (group_buy_activity)
-- 说明：平台级拼团活动
-- =====================================================
DROP TABLE IF EXISTS `group_buy_activity`;
CREATE TABLE `group_buy_activity` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_no` VARCHAR(50) NOT NULL COMMENT '活动编号',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（NULL 表示平台活动）',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `group_size` INT NOT NULL COMMENT '成团人数',
    `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `max_groups` INT DEFAULT NULL COMMENT '最大成团数',
    `created_groups` INT NOT NULL DEFAULT 0 COMMENT '已成团数',
    `max_join_per_user` INT NOT NULL DEFAULT 1 COMMENT '每人最多参与次数',
    `virtual_groups` INT NOT NULL DEFAULT 0 COMMENT '虚拟成团数（用于冷启动）',
    `auto_join` TINYINT(1) DEFAULT 0 COMMENT '是否自动拼团：0-否，1-是',
    `auto_refund` TINYINT(1) DEFAULT 1 COMMENT '失败是否自动退款：0-否，1-是',
    `refund_hours` INT DEFAULT 24 COMMENT '失败退款时间（小时）',
    `group_valid_hours` INT DEFAULT 24 COMMENT '拼团有效时间（小时）',
    `share_title` VARCHAR(100) DEFAULT NULL COMMENT '分享标题',
    `share_description` VARCHAR(255) DEFAULT NULL COMMENT '分享描述',
    `share_image` VARCHAR(255) DEFAULT NULL COMMENT '分享图片 URL',
    `activity_start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `activity_end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/ongoing/ended/cancelled',
    `description` TEXT DEFAULT NULL COMMENT '活动说明',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图片',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_activity_no` (`activity_no`),
    KEY `idx_group_buy_merchant_id` (`merchant_id`),
    KEY `idx_group_buy_product_id` (`product_id`),
    KEY `idx_group_buy_service_id` (`service_id`),
    KEY `idx_group_buy_status` (`status`),
    KEY `idx_group_buy_time` (`activity_start_time`, `activity_end_time`),
    KEY `idx_group_buy_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团活动表';

-- =====================================================
-- 7. 拼团订单表 (group_buy_order)
-- 说明：拼团订单记录
-- =====================================================
DROP TABLE IF EXISTS `group_buy_order`;
CREATE TABLE `group_buy_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_id` INT UNSIGNED NOT NULL COMMENT '拼团活动 ID',
    `group_no` VARCHAR(50) NOT NULL COMMENT '拼团编号',
    `order_no` VARCHAR(50) NOT NULL COMMENT '订单编号',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
    `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
    `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    `is_leader` TINYINT(1) DEFAULT 0 COMMENT '是否团长：0-否，1-是',
    `group_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '拼团状态：pending/success/failed',
    `order_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '订单状态：pending/paid/completed/cancelled/refunded',
    `group_success_time` DATETIME DEFAULT NULL COMMENT '成团成功时间',
    `group_fail_time` DATETIME DEFAULT NULL COMMENT '拼团失败时间',
    `refund_time` DATETIME DEFAULT NULL COMMENT '退款时间',
    `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_group_order_activity_id` (`activity_id`),
    KEY `idx_group_order_group_no` (`group_no`),
    KEY `idx_group_order_user_id` (`user_id`),
    KEY `idx_group_order_merchant_id` (`merchant_id`),
    KEY `idx_group_order_group_status` (`group_status`),
    KEY `idx_group_order_order_status` (`order_status`),
    KEY `idx_group_order_created_at` (`created_at`),
    CONSTRAINT `fk_group_order_activity` FOREIGN KEY (`activity_id`) REFERENCES `group_buy_activity`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团订单表';

-- =====================================================
-- 8. 拼团成员表 (group_buy_member)
-- 说明：拼团成员记录
-- =====================================================
DROP TABLE IF EXISTS `group_buy_member`;
CREATE TABLE `group_buy_member` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `group_no` VARCHAR(50) NOT NULL COMMENT '拼团编号',
    `order_id` INT UNSIGNED NOT NULL COMMENT '拼团订单 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `is_leader` TINYINT(1) DEFAULT 0 COMMENT '是否团长：0-否，1-是',
    `joined_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
    
    UNIQUE KEY `uk_group_member` (`group_no`, `user_id`),
    KEY `idx_group_member_group_no` (`group_no`),
    KEY `idx_group_member_order_id` (`order_id`),
    KEY `idx_group_member_user_id` (`user_id`),
    CONSTRAINT `fk_group_member_order` FOREIGN KEY (`order_id`) REFERENCES `group_buy_order`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团成员表';

-- =====================================================
-- 9. 直播活动表 (live_activity)
-- 说明：平台直播活动
-- =====================================================
DROP TABLE IF EXISTS `live_activity`;
CREATE TABLE `live_activity` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_no` VARCHAR(50) NOT NULL COMMENT '活动编号',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（NULL 表示平台活动）',
    `anchor_id` INT UNSIGNED DEFAULT NULL COMMENT '主播 ID',
    `anchor_name` VARCHAR(50) DEFAULT NULL COMMENT '主播名称',
    `cover_image` VARCHAR(255) DEFAULT NULL COMMENT '封面图片',
    `stream_url` VARCHAR(255) DEFAULT NULL COMMENT '直播流地址',
    `push_url` VARCHAR(255) DEFAULT NULL COMMENT '推流地址',
    `live_start_time` DATETIME NOT NULL COMMENT '直播开始时间',
    `live_end_time` DATETIME DEFAULT NULL COMMENT '直播结束时间',
    `activity_start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `activity_end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/live/ended/cancelled',
    `viewer_count` INT NOT NULL DEFAULT 0 COMMENT '观看人数',
    `like_count` INT NOT NULL DEFAULT 0 COMMENT '点赞数',
    `product_ids` TEXT DEFAULT NULL COMMENT '关联商品 ID 列表（JSON）',
    `service_ids` TEXT DEFAULT NULL COMMENT '关联服务 ID 列表（JSON）',
    `coupon_ids` TEXT DEFAULT NULL COMMENT '关联优惠券 ID 列表（JSON）',
    `description` TEXT DEFAULT NULL COMMENT '活动说明',
    `share_title` VARCHAR(100) DEFAULT NULL COMMENT '分享标题',
    `share_description` VARCHAR(255) DEFAULT NULL COMMENT '分享描述',
    `share_image` VARCHAR(255) DEFAULT NULL COMMENT '分享图片 URL',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_activity_no` (`activity_no`),
    KEY `idx_live_merchant_id` (`merchant_id`),
    KEY `idx_live_anchor_id` (`anchor_id`),
    KEY `idx_live_status` (`status`),
    KEY `idx_live_time` (`live_start_time`, `live_end_time`),
    KEY `idx_live_sort` (`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='直播活动表';

-- =====================================================
-- 10. 直播商品表 (live_product)
-- 说明：直播关联商品
-- =====================================================
DROP TABLE IF EXISTS `live_product`;
CREATE TABLE `live_product` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `live_id` INT UNSIGNED NOT NULL COMMENT '直播活动 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `live_price` DECIMAL(10,2) DEFAULT NULL COMMENT '直播价格',
    `original_price` DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
    `stock` INT DEFAULT NULL COMMENT '直播库存',
    `sold_quantity` INT NOT NULL DEFAULT 0 COMMENT '已售数量',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_live_product_live_id` (`live_id`),
    KEY `idx_live_product_product_id` (`product_id`),
    KEY `idx_live_product_service_id` (`service_id`),
    KEY `idx_live_product_sort` (`sort`),
    CONSTRAINT `fk_live_product_live` FOREIGN KEY (`live_id`) REFERENCES `live_activity`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='直播商品表';

-- =====================================================
-- 11. 会员等级表 (member_level)
-- 说明：平台会员等级定义
-- =====================================================
DROP TABLE IF EXISTS `member_level`;
CREATE TABLE `member_level` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `level_name` VARCHAR(50) NOT NULL COMMENT '等级名称',
    `level_code` VARCHAR(20) NOT NULL COMMENT '等级代码：V1/V2/V3/V4/V5',
    `level_icon` VARCHAR(255) DEFAULT NULL COMMENT '等级图标',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '等级描述',
    `min_points` INT NOT NULL DEFAULT 0 COMMENT '升级所需积分',
    `min_consumption` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '升级所需消费金额',
    `discount_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '折扣率（0.85=85折）',
    `points_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00 COMMENT '积分倍数（1.5=1.5倍积分）',
    `upgrade_reward_points` INT DEFAULT 0 COMMENT '升级奖励积分',
    `upgrade_reward_coupon_id` INT UNSIGNED DEFAULT NULL COMMENT '升级奖励优惠券 ID',
    `birthday_bonus` DECIMAL(10,2) DEFAULT 0.00 COMMENT '生日礼金',
    `birthday_points` INT DEFAULT 0 COMMENT '生日积分',
    `monthly_coupon_ids` TEXT DEFAULT NULL COMMENT '每月优惠券 ID 列表（JSON）',
    `exclusive_services` TEXT DEFAULT NULL COMMENT '专属服务（JSON）',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_level_code` (`level_code`),
    KEY `idx_member_level_sort` (`sort`),
    KEY `idx_member_level_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

-- =====================================================
-- 12. 会员权益表 (member_benefit)
-- 说明：会员权益定义
-- =====================================================
DROP TABLE IF EXISTS `member_benefit`;
CREATE TABLE `member_benefit` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `benefit_name` VARCHAR(100) NOT NULL COMMENT '权益名称',
    `benefit_code` VARCHAR(50) NOT NULL COMMENT '权益代码',
    `benefit_type` VARCHAR(50) NOT NULL COMMENT '权益类型：discount/coupon/points/service/gift',
    `benefit_value` DECIMAL(10,2) DEFAULT NULL COMMENT '权益值',
    `benefit_icon` VARCHAR(255) DEFAULT NULL COMMENT '权益图标',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '权益描述',
    `applicable_levels` TEXT DEFAULT NULL COMMENT '适用等级 ID 列表（JSON）',
    `usage_limit` INT DEFAULT NULL COMMENT '使用次数限制',
    `valid_days` INT DEFAULT NULL COMMENT '有效天数',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_benefit_code` (`benefit_code`),
    KEY `idx_member_benefit_type` (`benefit_type`),
    KEY `idx_member_benefit_sort` (`sort`),
    KEY `idx_member_benefit_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益表';

-- =====================================================
-- 13. 用户会员表 (user_member)
-- 说明：用户会员信息
-- =====================================================
DROP TABLE IF EXISTS `user_member`;
CREATE TABLE `user_member` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `level_id` INT UNSIGNED DEFAULT NULL COMMENT '会员等级 ID',
    `member_no` VARCHAR(50) DEFAULT NULL COMMENT '会员编号',
    `points` INT NOT NULL DEFAULT 0 COMMENT '当前积分',
    `total_points` INT NOT NULL DEFAULT 0 COMMENT '累计积分',
    `used_points` INT NOT NULL DEFAULT 0 COMMENT '已使用积分',
    `expiring_points` INT NOT NULL DEFAULT 0 COMMENT '即将过期积分',
    `balance` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '账户余额',
    `total_consumption` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '累计消费金额',
    `consumption_count` INT NOT NULL DEFAULT 0 COMMENT '消费次数',
    `last_consumption_time` DATETIME DEFAULT NULL COMMENT '最后消费时间',
    `growth_value` INT NOT NULL DEFAULT 0 COMMENT '成长值',
    `upgrade_time` DATETIME DEFAULT NULL COMMENT '升级时间',
    `expiry_date` DATE DEFAULT NULL COMMENT '会员到期日期',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/frozen/expired',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_user_member_user_id` (`user_id`),
    UNIQUE KEY `uk_user_member_no` (`member_no`),
    KEY `idx_user_member_level_id` (`level_id`),
    KEY `idx_user_member_points` (`points`),
    KEY `idx_user_member_status` (`status`),
    KEY `idx_user_member_expiry_date` (`expiry_date`),
    CONSTRAINT `fk_user_member_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_user_member_level` FOREIGN KEY (`level_id`) REFERENCES `member_level`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会员表';

-- =====================================================
-- 14. 会员积分流水表 (member_points_log)
-- 说明：会员积分变动记录
-- =====================================================
DROP TABLE IF EXISTS `member_points_log`;
CREATE TABLE `member_points_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_member_id` INT UNSIGNED NOT NULL COMMENT '用户会员 ID',
    `change_type` VARCHAR(50) NOT NULL COMMENT '变动类型：earn/use/adjust/expire/refund',
    `change_amount` INT NOT NULL COMMENT '变动积分（正数增加，负数减少）',
    `balance_before` INT NOT NULL COMMENT '变动前积分',
    `balance_after` INT NOT NULL COMMENT '变动后积分',
    `source_type` VARCHAR(50) DEFAULT NULL COMMENT '来源类型：consumption/activity/refund/manual/signin',
    `source_id` INT UNSIGNED DEFAULT NULL COMMENT '来源 ID',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '变动说明',
    `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_points_log_user_member_id` (`user_member_id`),
    KEY `idx_points_log_change_type` (`change_type`),
    KEY `idx_points_log_source` (`source_type`, `source_id`),
    KEY `idx_points_log_created_at` (`created_at`),
    CONSTRAINT `fk_points_log_user_member` FOREIGN KEY (`user_member_id`) REFERENCES `user_member`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分流水表';

-- =====================================================
-- 15. 会员权益记录表 (member_benefit_record)
-- 说明：会员权益使用记录
-- =====================================================
DROP TABLE IF EXISTS `member_benefit_record`;
CREATE TABLE `member_benefit_record` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_member_id` INT UNSIGNED NOT NULL COMMENT '用户会员 ID',
    `benefit_id` INT UNSIGNED NOT NULL COMMENT '权益 ID',
    `benefit_name` VARCHAR(100) NOT NULL COMMENT '权益名称',
    `benefit_type` VARCHAR(50) NOT NULL COMMENT '权益类型',
    `benefit_value` DECIMAL(10,2) DEFAULT NULL COMMENT '权益值',
    `use_time` DATETIME NOT NULL COMMENT '使用时间',
    `order_id` INT UNSIGNED DEFAULT NULL COMMENT '关联订单 ID',
    `status` VARCHAR(20) NOT NULL DEFAULT 'used' COMMENT '状态：used/cancelled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_benefit_record_user_member_id` (`user_member_id`),
    KEY `idx_benefit_record_benefit_id` (`benefit_id`),
    KEY `idx_benefit_record_use_time` (`use_time`),
    CONSTRAINT `fk_benefit_record_user_member` FOREIGN KEY (`user_member_id`) REFERENCES `user_member`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_benefit_record_benefit` FOREIGN KEY (`benefit_id`) REFERENCES `member_benefit`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益记录表';

-- =====================================================
-- 恢复外部键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 初始化数据
-- =====================================================

-- 初始化会员等级
INSERT INTO `member_level` (`level_name`, `level_code`, `description`, `min_points`, `min_consumption`, `discount_rate`, `points_rate`, `upgrade_reward_points`, `birthday_bonus`, `birthday_points`, `sort`, `status`) VALUES
('普通会员', 'V1', '注册即享，基础会员权益', 0, 0.00, 1.00, 1.00, 0, 0.00, 0, 1, 'enabled'),
('银卡会员', 'V2', '累计消费满500元或积分达到1000', 1000, 500.00, 0.95, 1.20, 100, 10.00, 50, 2, 'enabled'),
('金卡会员', 'V3', '累计消费满2000元或积分达到5000', 5000, 2000.00, 0.90, 1.50, 300, 20.00, 100, 3, 'enabled'),
('白金会员', 'V4', '累计消费满5000元或积分达到15000', 15000, 5000.00, 0.85, 2.00, 500, 50.00, 200, 4, 'enabled'),
('钻石会员', 'V5', '累计消费满10000元或积分达到30000', 30000, 10000.00, 0.80, 2.50, 1000, 100.00, 500, 5, 'enabled');

-- 初始化会员权益
INSERT INTO `member_benefit` (`benefit_name`, `benefit_code`, `benefit_type`, `benefit_value`, `description`, `applicable_levels`, `usage_limit`, `valid_days`, `sort`, `status`) VALUES
('会员折扣', 'MEMBER_DISCOUNT', 'discount', NULL, '享受会员专属折扣', '[1,2,3,4,5]', NULL, NULL, 1, 'enabled'),
('积分加速', 'POINTS_BOOST', 'points', NULL, '消费获得额外积分', '[2,3,4,5]', NULL, NULL, 2, 'enabled'),
('生日礼金', 'BIRTHDAY_BONUS', 'gift', NULL, '生日当月获得礼金', '[2,3,4,5]', 1, 30, 3, 'enabled'),
('专属客服', 'EXCLUSIVE_SERVICE', 'service', NULL, '一对一专属客服服务', '[3,4,5]', NULL, NULL, 4, 'enabled'),
('免费洗护', 'FREE_GROOMING', 'service', NULL, '每月免费洗护服务', '[4,5]', 1, 30, 5, 'enabled'),
('优先预约', 'PRIORITY_BOOKING', 'service', NULL, '服务优先预约权', '[3,4,5]', NULL, NULL, 6, 'enabled'),
('会员专享券', 'MEMBER_COUPON', 'coupon', NULL, '每月发放会员专享优惠券', '[2,3,4,5]', NULL, 30, 7, 'enabled'),
('积分兑换', 'POINTS_EXCHANGE', 'points', NULL, '积分兑换商品或服务', '[1,2,3,4,5]', NULL, NULL, 8, 'enabled');

-- =====================================================
-- 迁移完成
-- =====================================================
SELECT '========================================' AS '';
SELECT '平台级营销引擎数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';

-- 显示创建的表
SELECT '表名' AS 'table_name', '记录数' AS 'row_count' FROM dual WHERE 1=0
UNION ALL
SELECT 'coupon_template', CAST(COUNT(*) AS CHAR) FROM coupon_template
UNION ALL
SELECT 'coupon', CAST(COUNT(*) AS CHAR) FROM coupon
UNION ALL
SELECT 'user_coupon', CAST(COUNT(*) AS CHAR) FROM user_coupon
UNION ALL
SELECT 'seckill_activity', CAST(COUNT(*) AS CHAR) FROM seckill_activity
UNION ALL
SELECT 'seckill_order', CAST(COUNT(*) AS CHAR) FROM seckill_order
UNION ALL
SELECT 'group_buy_activity', CAST(COUNT(*) AS CHAR) FROM group_buy_activity
UNION ALL
SELECT 'group_buy_order', CAST(COUNT(*) AS CHAR) FROM group_buy_order
UNION ALL
SELECT 'group_buy_member', CAST(COUNT(*) AS CHAR) FROM group_buy_member
UNION ALL
SELECT 'live_activity', CAST(COUNT(*) AS CHAR) FROM live_activity
UNION ALL
SELECT 'live_product', CAST(COUNT(*) AS CHAR) FROM live_product
UNION ALL
SELECT 'member_level', CAST(COUNT(*) AS CHAR) FROM member_level
UNION ALL
SELECT 'member_benefit', CAST(COUNT(*) AS CHAR) FROM member_benefit
UNION ALL
SELECT 'user_member', CAST(COUNT(*) AS CHAR) FROM user_member
UNION ALL
SELECT 'member_points_log', CAST(COUNT(*) AS CHAR) FROM member_points_log
UNION ALL
SELECT 'member_benefit_record', CAST(COUNT(*) AS CHAR) FROM member_benefit_record;
