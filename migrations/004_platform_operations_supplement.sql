-- =====================================================
-- 平台端核心运营功能数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：创建平台运营相关的核心表结构
-- 包含：推广渠道、拼团活动、秒杀活动、分销管理、
--       隐私配置、合规政策、资质审核、服务纠纷、满意度调查
-- =====================================================

-- 使用数据库
USE cg;

-- =====================================================
-- 1. 推广渠道表 (platform_marketing_channel)
-- 说明：记录和管理各种推广渠道信息
-- =====================================================
DROP TABLE IF EXISTS `platform_marketing_channel`;
CREATE TABLE `platform_marketing_channel` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `channel_name` VARCHAR(100) NOT NULL COMMENT '渠道名称',
    `channel_code` VARCHAR(50) NOT NULL COMMENT '渠道代码：wechat/alipay/douyin/xiaohongshu/baidu',
    `channel_type` VARCHAR(50) NOT NULL COMMENT '渠道类型：social/search/display/affiliate/offline',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '渠道描述',
    `icon` VARCHAR(255) DEFAULT NULL COMMENT '渠道图标 URL',
    `contact_person` VARCHAR(50) DEFAULT NULL COMMENT '联系人',
    `contact_phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
    `contact_email` VARCHAR(100) DEFAULT NULL COMMENT '联系邮箱',
    `cooperation_type` VARCHAR(50) DEFAULT 'cps' COMMENT '合作方式：cps/cpa/cpm/cpt',
    `commission_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '佣金比例：0.15=15%',
    `min_settlement_amount` DECIMAL(10,2) DEFAULT 100.00 COMMENT '最低结算金额',
    `settlement_cycle` VARCHAR(20) DEFAULT 'monthly' COMMENT '结算周期：daily/weekly/monthly',
    `tracking_code` VARCHAR(100) DEFAULT NULL COMMENT '追踪代码',
    `tracking_url` VARCHAR(500) DEFAULT NULL COMMENT '追踪链接',
    `api_key` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥',
    `api_secret` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥（加密存储）',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive/suspended',
    `start_date` DATE DEFAULT NULL COMMENT '合作开始日期',
    `end_date` DATE DEFAULT NULL COMMENT '合作结束日期',
    `total_clicks` INT UNSIGNED DEFAULT 0 COMMENT '总点击数',
    `total_conversions` INT UNSIGNED DEFAULT 0 COMMENT '总转化数',
    `total_revenue` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总营收',
    `total_commission` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总佣金',
    `last_settlement_date` DATE DEFAULT NULL COMMENT '最后结算日期',
    `remark` TEXT DEFAULT NULL COMMENT '备注',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `updated_by` INT UNSIGNED DEFAULT NULL COMMENT '更新人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_channel_code` (`channel_code`),
    KEY `idx_channel_type` (`channel_type`),
    KEY `idx_channel_status` (`status`),
    KEY `idx_channel_cooperation_type` (`cooperation_type`),
    KEY `idx_channel_start_date` (`start_date`),
    KEY `idx_channel_end_date` (`end_date`),
    KEY `idx_channel_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推广渠道表';

-- =====================================================
-- 2. 拼团活动表 (platform_group_buying)
-- 说明：拼团活动管理
-- =====================================================
DROP TABLE IF EXISTS `platform_group_buying`;
CREATE TABLE `platform_group_buying` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_type` VARCHAR(50) NOT NULL COMMENT '活动类型：service/product',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID（活动类型为 service 时）',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID（活动类型为 product 时）',
    `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家 ID',
    `group_size` INT NOT NULL DEFAULT 2 COMMENT '成团人数',
    `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `discount_rate` DECIMAL(3,2) DEFAULT NULL COMMENT '折扣率：0.85=85 折',
    `max_groups` INT UNSIGNED DEFAULT NULL COMMENT '最大成团数',
    `max_join_per_user` INT NOT NULL DEFAULT 1 COMMENT '每人最多参团次数',
    `virtual_groups` INT UNSIGNED DEFAULT 0 COMMENT '虚拟成团数（用于展示）',
    `auto_join` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否自动参团：0=否 1=是',
    `auto_refund` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '失败自动退款：0=否 1=是',
    `refund_time` INT NOT NULL DEFAULT 24 COMMENT '失败退款时间（小时）',
    `share_title` VARCHAR(200) DEFAULT NULL COMMENT '分享标题',
    `share_description` VARCHAR(500) DEFAULT NULL COMMENT '分享描述',
    `share_image` VARCHAR(255) DEFAULT NULL COMMENT '分享图片 URL',
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态：draft/ongoing/completed/cancelled',
    `start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `auto_start` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否自动开始：0=否 1=是',
    `total_participants` INT UNSIGNED DEFAULT 0 COMMENT '总参与人数',
    `total_groups` INT UNSIGNED DEFAULT 0 COMMENT '总成团数',
    `total_sales` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总销售额',
    `success_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '成团成功率',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `updated_by` INT UNSIGNED DEFAULT NULL COMMENT '更新人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_activity_type` (`activity_type`),
    KEY `idx_service_id` (`service_id`),
    KEY `idx_product_id` (`product_id`),
    KEY `idx_merchant_id` (`merchant_id`),
    KEY `idx_status` (`status`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_end_time` (`end_time`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_group_service` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_group_product` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_group_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团活动表';

-- =====================================================
-- 3. 拼团订单表 (platform_group_order)
-- 说明：拼团订单记录
-- =====================================================
DROP TABLE IF EXISTS `platform_group_order`;
CREATE TABLE `platform_group_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `group_buying_id` INT UNSIGNED NOT NULL COMMENT '拼团活动 ID',
    `group_id` VARCHAR(50) NOT NULL COMMENT '拼团 ID（同一团的所有订单相同）',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `order_type` VARCHAR(50) NOT NULL COMMENT '订单类型：service/product',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
    `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
    `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    `is_leader` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否为团长：0=否 1=是',
    `group_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '拼团状态：pending/success/failed',
    `group_start_time` DATETIME NOT NULL COMMENT '拼团开始时间',
    `group_end_time` DATETIME NOT NULL COMMENT '拼团结束时间',
    `group_success_time` DATETIME DEFAULT NULL COMMENT '拼团成功时间',
    `payment_status` VARCHAR(20) NOT NULL DEFAULT 'unpaid' COMMENT '支付状态：unpaid/paid/refunded',
    `payment_time` DATETIME DEFAULT NULL COMMENT '支付时间',
    `refund_time` DATETIME DEFAULT NULL COMMENT '退款时间',
    `refund_reason` VARCHAR(255) DEFAULT NULL COMMENT '退款原因',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '订单状态：pending/paid/completed/cancelled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_group_buying_id` (`group_buying_id`),
    KEY `idx_group_id` (`group_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_order_type` (`order_type`),
    KEY `idx_service_id` (`service_id`),
    KEY `idx_product_id` (`product_id`),
    KEY `idx_group_status` (`group_status`),
    KEY `idx_payment_status` (`payment_status`),
    KEY `idx_group_start_time` (`group_start_time`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_group_order_activity` FOREIGN KEY (`group_buying_id`) REFERENCES `platform_group_buying`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_group_order_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_group_order_service` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_group_order_product` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='拼团订单表';

-- =====================================================
-- 4. 秒杀活动表 (platform_flash_sale)
-- 说明：限时秒杀活动管理
-- =====================================================
DROP TABLE IF EXISTS `platform_flash_sale`;
CREATE TABLE `platform_flash_sale` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
    `activity_type` VARCHAR(50) NOT NULL COMMENT '活动类型：service/product',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家 ID',
    `flash_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
    `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
    `discount_rate` DECIMAL(3,2) DEFAULT NULL COMMENT '折扣率',
    `total_quantity` INT UNSIGNED NOT NULL COMMENT '秒杀总数量',
    `limit_per_user` INT NOT NULL DEFAULT 1 COMMENT '每人限购数量',
    `min_level` VARCHAR(50) DEFAULT NULL COMMENT '最低会员等级要求',
    `activity_status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态：draft/ongoing/completed/cancelled',
    `start_time` DATETIME NOT NULL COMMENT '活动开始时间',
    `end_time` DATETIME NOT NULL COMMENT '活动结束时间',
    `purchase_start_time` DATETIME NOT NULL COMMENT '抢购开始时间',
    `purchase_end_time` DATETIME NOT NULL COMMENT '抢购结束时间',
    `sold_quantity` INT UNSIGNED DEFAULT 0 COMMENT '已售数量',
    `total_participants` INT UNSIGNED DEFAULT 0 COMMENT '总参与人数',
    `total_sales` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总销售额',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `banner_image` VARCHAR(255) DEFAULT NULL COMMENT '活动 banner 图片',
    `activity_description` TEXT DEFAULT NULL COMMENT '活动描述',
    `purchase_rules` TEXT DEFAULT NULL COMMENT '购买规则',
    `refund_policy` VARCHAR(50) DEFAULT 'no_refund' COMMENT '退款政策：no_refund/refundable',
    `anti_bot` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用防刷：0=否 1=是',
    `captcha_required` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否需要验证码',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `updated_by` INT UNSIGNED DEFAULT NULL COMMENT '更新人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_activity_type` (`activity_type`),
    KEY `idx_service_id` (`service_id`),
    KEY `idx_product_id` (`product_id`),
    KEY `idx_merchant_id` (`merchant_id`),
    KEY `idx_activity_status` (`activity_status`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_end_time` (`end_time`),
    KEY `idx_sort` (`sort`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_flash_service` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_flash_product` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_flash_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='秒杀活动表';

-- =====================================================
-- 5. 秒杀订单表 (platform_flash_order)
-- 说明：秒杀订单记录
-- =====================================================
DROP TABLE IF EXISTS `platform_flash_order`;
CREATE TABLE `platform_flash_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `flash_sale_id` INT UNSIGNED NOT NULL COMMENT '秒杀活动 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `order_type` VARCHAR(50) NOT NULL COMMENT '订单类型：service/product',
    `service_id` INT UNSIGNED DEFAULT NULL COMMENT '服务 ID',
    `product_id` INT UNSIGNED DEFAULT NULL COMMENT '商品 ID',
    `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
    `flash_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
    `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    `payment_status` VARCHAR(20) NOT NULL DEFAULT 'unpaid' COMMENT '支付状态：unpaid/paid/refunded',
    `payment_time` DATETIME DEFAULT NULL COMMENT '支付时间',
    `order_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '订单状态：pending/paid/completed/cancelled',
    `cancel_time` DATETIME DEFAULT NULL COMMENT '取消时间',
    `cancel_reason` VARCHAR(255) DEFAULT NULL COMMENT '取消原因',
    `refund_time` DATETIME DEFAULT NULL COMMENT '退款时间',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT '下单 IP 地址',
    `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
    `is_bot` TINYINT(1) DEFAULT 0 COMMENT '是否为机器人：0=否 1=是',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_flash_sale_id` (`flash_sale_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_order_type` (`order_type`),
    KEY `idx_payment_status` (`payment_status`),
    KEY `idx_order_status` (`order_status`),
    KEY `idx_created_at` (`created_at`),
    UNIQUE KEY `uk_flash_user_limit` (`flash_sale_id`, `user_id`),
    CONSTRAINT `fk_flash_order_activity` FOREIGN KEY (`flash_sale_id`) REFERENCES `platform_flash_sale`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_flash_order_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_flash_order_service` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_flash_order_product` FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='秒杀订单表';

-- =====================================================
-- 6. 分销管理表 (platform_distribution)
-- 说明：分销商管理和分销关系
-- =====================================================
DROP TABLE IF EXISTS `platform_distribution`;
CREATE TABLE `platform_distribution` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `parent_distributor_id` INT UNSIGNED DEFAULT NULL COMMENT '上级分销商 ID',
    `distributor_level` INT NOT NULL DEFAULT 1 COMMENT '分销等级：1=一级 2=二级 3=三级',
    `distributor_code` VARCHAR(50) NOT NULL COMMENT '分销商编码',
    `distributor_type` VARCHAR(50) NOT NULL DEFAULT 'individual' COMMENT '分销商类型：individual/enterprise',
    `company_name` VARCHAR(200) DEFAULT NULL COMMENT '公司名称（企业分销商）',
    `business_license` VARCHAR(255) DEFAULT NULL COMMENT '营业执照 URL',
    `commission_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.1000 COMMENT '基础佣金比例',
    `team_commission_rate` DECIMAL(5,4) DEFAULT 0.0500 COMMENT '团队佣金比例',
    `total_sales` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总销售额',
    `total_commission` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总佣金',
    `withdrawn_commission` DECIMAL(12,2) DEFAULT 0.00 COMMENT '已提现佣金',
    `pending_commission` DECIMAL(12,2) DEFAULT 0.00 COMMENT '待结算佣金',
    `total_referrals` INT UNSIGNED DEFAULT 0 COMMENT '总推荐人数',
    `total_team_members` INT UNSIGNED DEFAULT 0 COMMENT '团队成员总数',
    `bank_account` VARCHAR(50) DEFAULT NULL COMMENT '银行账号',
    `bank_name` VARCHAR(100) DEFAULT NULL COMMENT '开户行',
    `account_holder` VARCHAR(50) DEFAULT NULL COMMENT '账户持有人',
    `alipay_account` VARCHAR(100) DEFAULT NULL COMMENT '支付宝账号',
    `wechat_account` VARCHAR(100) DEFAULT NULL COMMENT '微信账号',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/active/suspended/cancelled',
    `audit_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '审核状态：pending/approved/rejected',
    `audit_time` DATETIME DEFAULT NULL COMMENT '审核时间',
    `auditor_id` INT UNSIGNED DEFAULT NULL COMMENT '审核人 ID',
    `reject_reason` VARCHAR(255) DEFAULT NULL COMMENT '拒绝原因',
    `join_time` DATETIME DEFAULT NULL COMMENT '加入时间',
    `quit_time` DATETIME DEFAULT NULL COMMENT '退出时间',
    `remark` TEXT DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_distributor_user_id` (`user_id`),
    UNIQUE KEY `uk_distributor_code` (`distributor_code`),
    KEY `idx_parent_distributor_id` (`parent_distributor_id`),
    KEY `idx_distributor_level` (`distributor_level`),
    KEY `idx_distributor_type` (`distributor_type`),
    KEY `idx_status` (`status`),
    KEY `idx_audit_status` (`audit_status`),
    KEY `idx_join_time` (`join_time`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_distribution_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_distribution_parent` FOREIGN KEY (`parent_distributor_id`) REFERENCES `platform_distribution`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分销管理表';

-- =====================================================
-- 7. 分销订单表 (platform_distribution_order)
-- 说明：分销订单和佣金记录
-- =====================================================
DROP TABLE IF EXISTS `platform_distribution_order`;
CREATE TABLE `platform_distribution_order` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `order_id` INT UNSIGNED NOT NULL COMMENT '订单 ID（service_order/product_order）',
    `order_type` VARCHAR(50) NOT NULL COMMENT '订单类型：service/product',
    `user_id` INT UNSIGNED NOT NULL COMMENT '购买用户 ID',
    `distributor_id` INT UNSIGNED NOT NULL COMMENT '分销商 ID',
    `distributor_level` INT NOT NULL DEFAULT 1 COMMENT '分销层级',
    `order_amount` DECIMAL(10,2) NOT NULL COMMENT '订单金额',
    `commission_rate` DECIMAL(5,4) NOT NULL COMMENT '佣金比例',
    `commission_amount` DECIMAL(10,2) NOT NULL COMMENT '佣金金额',
    `commission_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '佣金状态：pending/confirmed/paid/cancelled',
    `confirm_time` DATETIME DEFAULT NULL COMMENT '确认时间',
    `payment_time` DATETIME DEFAULT NULL COMMENT '支付时间',
    `settlement_time` DATETIME DEFAULT NULL COMMENT '结算时间',
    `cancel_time` DATETIME DEFAULT NULL COMMENT '取消时间',
    `cancel_reason` VARCHAR(255) DEFAULT NULL COMMENT '取消原因',
    `remark` VARCHAR(255) DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_order_id` (`order_id`),
    KEY `idx_order_type` (`order_type`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_distributor_id` (`distributor_id`),
    KEY `idx_distributor_level` (`distributor_level`),
    KEY `idx_commission_status` (`commission_status`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_dist_order_distributor` FOREIGN KEY (`distributor_id`) REFERENCES `platform_distribution`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分销订单表';

-- =====================================================
-- 8. 分销提现记录表 (platform_distribution_withdrawal)
-- 说明：分销商提现记录
-- =====================================================
DROP TABLE IF EXISTS `platform_distribution_withdrawal`;
CREATE TABLE `platform_distribution_withdrawal` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `distributor_id` INT UNSIGNED NOT NULL COMMENT '分销商 ID',
    `withdrawal_amount` DECIMAL(10,2) NOT NULL COMMENT '提现金额',
    `handling_fee` DECIMAL(10,2) DEFAULT 0.00 COMMENT '手续费',
    `actual_amount` DECIMAL(10,2) NOT NULL COMMENT '实际到账金额',
    `withdrawal_method` VARCHAR(50) NOT NULL COMMENT '提现方式：bank/alipay/wechat',
    `bank_account` VARCHAR(50) DEFAULT NULL COMMENT '银行账号',
    `bank_name` VARCHAR(100) DEFAULT NULL COMMENT '开户行',
    `account_holder` VARCHAR(50) DEFAULT NULL COMMENT '账户持有人',
    `alipay_account` VARCHAR(100) DEFAULT NULL COMMENT '支付宝账号',
    `wechat_account` VARCHAR(100) DEFAULT NULL COMMENT '微信账号',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/approved/rejected/processing/paid',
    `apply_time` DATETIME NOT NULL COMMENT '申请时间',
    `audit_time` DATETIME DEFAULT NULL COMMENT '审核时间',
    `auditor_id` INT UNSIGNED DEFAULT NULL COMMENT '审核人 ID',
    `audit_remark` VARCHAR(255) DEFAULT NULL COMMENT '审核备注',
    `reject_reason` VARCHAR(255) DEFAULT NULL COMMENT '拒绝原因',
    `payment_time` DATETIME DEFAULT NULL COMMENT '打款时间',
    `payment_no` VARCHAR(100) DEFAULT NULL COMMENT '打款流水号',
    `remark` TEXT DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_distributor_id` (`distributor_id`),
    KEY `idx_status` (`status`),
    KEY `idx_withdrawal_method` (`withdrawal_method`),
    KEY `idx_apply_time` (`apply_time`),
    KEY `idx_audit_time` (`audit_time`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_withdrawal_distributor` FOREIGN KEY (`distributor_id`) REFERENCES `platform_distribution`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分销提现记录表';

-- =====================================================
-- 9. 隐私配置表 (platform_privacy_config)
-- 说明：平台隐私政策和配置
-- =====================================================
DROP TABLE IF EXISTS `platform_privacy_config`;
CREATE TABLE `platform_privacy_config` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `config_key` VARCHAR(100) NOT NULL COMMENT '配置键名',
    `config_value` TEXT DEFAULT NULL COMMENT '配置值',
    `config_type` VARCHAR(50) NOT NULL DEFAULT 'text' COMMENT '配置类型：text/html/json/file',
    `category` VARCHAR(50) NOT NULL DEFAULT 'privacy' COMMENT '分类：privacy/data/cookie/tracking',
    `title` VARCHAR(200) DEFAULT NULL COMMENT '配置标题',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '配置描述',
    `is_required` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否必填：0=否 1=是',
    `is_enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用：0=否 1=是',
    `version` VARCHAR(20) DEFAULT '1.0.0' COMMENT '版本号',
    `effective_date` DATE DEFAULT NULL COMMENT '生效日期',
    `expiry_date` DATE DEFAULT NULL COMMENT '失效日期',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `updated_by` INT UNSIGNED DEFAULT NULL COMMENT '更新人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_config_key` (`config_key`),
    KEY `idx_config_type` (`config_type`),
    KEY `idx_category` (`category`),
    KEY `idx_is_enabled` (`is_enabled`),
    KEY `idx_effective_date` (`effective_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='隐私配置表';

-- =====================================================
-- 10. 用户隐私同意记录表 (platform_privacy_consent)
-- 说明：记录用户对隐私政策的同意
-- =====================================================
DROP TABLE IF EXISTS `platform_privacy_consent`;
CREATE TABLE `platform_privacy_consent` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `privacy_policy_id` INT UNSIGNED DEFAULT NULL COMMENT '隐私政策 ID',
    `consent_type` VARCHAR(50) NOT NULL COMMENT '同意类型：privacy_policy/cookie/data_processing/marketing',
    `consent_action` VARCHAR(20) NOT NULL DEFAULT 'agree' COMMENT '操作：agree/refuse/withdraw',
    `consent_content` TEXT DEFAULT NULL COMMENT '同意的具体内容',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
    `device_id` VARCHAR(100) DEFAULT NULL COMMENT '设备 ID',
    `expired_at` DATETIME DEFAULT NULL COMMENT '过期时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_user_id` (`user_id`),
    KEY `idx_privacy_policy_id` (`privacy_policy_id`),
    KEY `idx_consent_type` (`consent_type`),
    KEY `idx_consent_action` (`consent_action`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_consent_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_consent_policy` FOREIGN KEY (`privacy_policy_id`) REFERENCES `platform_privacy_config`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户隐私同意记录表';

-- =====================================================
-- 11. 合规政策表 (platform_compliance_policy)
-- 说明：平台合规政策和管理
-- =====================================================
DROP TABLE IF EXISTS `platform_compliance_policy`;
CREATE TABLE `platform_compliance_policy` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `policy_name` VARCHAR(200) NOT NULL COMMENT '政策名称',
    `policy_code` VARCHAR(50) NOT NULL COMMENT '政策代码',
    `policy_type` VARCHAR(50) NOT NULL COMMENT '政策类型：terms/privacy/compliance/consumer_protection/data_security',
    `content` LONGTEXT NOT NULL COMMENT '政策内容',
    `version` VARCHAR(20) NOT NULL DEFAULT '1.0.0' COMMENT '版本号',
    `previous_version` VARCHAR(20) DEFAULT NULL COMMENT '上一版本号',
    `change_log` TEXT DEFAULT NULL COMMENT '变更日志',
    `effective_date` DATE NOT NULL COMMENT '生效日期',
    `expiry_date` DATE DEFAULT NULL COMMENT '失效日期',
    `is_mandatory` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否强制同意：0=否 1=是',
    `apply_scope` VARCHAR(100) DEFAULT 'all' COMMENT '适用范围：all/user/merchant/admin',
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态：draft/published/archived',
    `publish_time` DATETIME DEFAULT NULL COMMENT '发布时间',
    `published_by` INT UNSIGNED DEFAULT NULL COMMENT '发布人 ID',
    `audit_time` DATETIME DEFAULT NULL COMMENT '审核时间',
    `auditor_id` INT UNSIGNED DEFAULT NULL COMMENT '审核人 ID',
    `remark` TEXT DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_policy_code` (`policy_code`),
    KEY `idx_policy_type` (`policy_type`),
    KEY `idx_status` (`status`),
    KEY `idx_effective_date` (`effective_date`),
    KEY `idx_version` (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='合规政策表';

-- =====================================================
-- 12. 政策同意记录表 (platform_policy_consent)
-- 说明：用户对政策的同意记录
-- =====================================================
DROP TABLE IF EXISTS `platform_policy_consent`;
CREATE TABLE `platform_policy_consent` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `policy_id` INT UNSIGNED NOT NULL COMMENT '政策 ID',
    `policy_version` VARCHAR(20) NOT NULL COMMENT '同意的政策版本',
    `consent_action` VARCHAR(20) NOT NULL DEFAULT 'agree' COMMENT '操作：agree/refuse',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `user_agent` VARCHAR(500) DEFAULT NULL COMMENT '用户代理',
    `device_info` VARCHAR(255) DEFAULT NULL COMMENT '设备信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_user_id` (`user_id`),
    KEY `idx_policy_id` (`policy_id`),
    KEY `idx_policy_version` (`policy_version`),
    KEY `idx_created_at` (`created_at`),
    UNIQUE KEY `uk_user_policy_version` (`user_id`, `policy_id`, `policy_version`),
    CONSTRAINT `fk_policy_consent_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_policy_consent_policy` FOREIGN KEY (`policy_id`) REFERENCES `platform_compliance_policy`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='政策同意记录表';

-- =====================================================
-- 13. 资质审核表 (platform_qualification_audit)
-- 说明：商家资质审核和管理
-- =====================================================
DROP TABLE IF EXISTS `platform_qualification_audit`;
CREATE TABLE `platform_qualification_audit` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家 ID',
    `audit_type` VARCHAR(50) NOT NULL COMMENT '审核类型：business_license/hygiene/fire/tax/special',
    `document_name` VARCHAR(200) NOT NULL COMMENT '证件名称',
    `document_number` VARCHAR(100) NOT NULL COMMENT '证件编号',
    `document_images` TEXT NOT NULL COMMENT '证件图片（JSON 数组）',
    `issue_authority` VARCHAR(200) DEFAULT NULL COMMENT '发证机关',
    `issue_date` DATE DEFAULT NULL COMMENT '发证日期',
    `valid_from` DATE DEFAULT NULL COMMENT '有效期开始',
    `valid_to` DATE DEFAULT NULL COMMENT '有效期结束',
    `audit_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '审核状态：pending/approved/rejected/expired',
    `audit_time` DATETIME DEFAULT NULL COMMENT '审核时间',
    `auditor_id` INT UNSIGNED DEFAULT NULL COMMENT '审核人 ID',
    `audit_remark` VARCHAR(500) DEFAULT NULL COMMENT '审核备注',
    `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
    `reminder_sent` TINYINT(1) DEFAULT 0 COMMENT '是否已发送到期提醒',
    `last_reminder_date` DATE DEFAULT NULL COMMENT '最后提醒日期',
    `status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/expired/revoked',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_merchant_id` (`merchant_id`),
    KEY `idx_audit_type` (`audit_type`),
    KEY `idx_audit_status` (`audit_status`),
    KEY `idx_valid_to` (`valid_to`),
    KEY `idx_status` (`status`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_qualification_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质审核表';

-- =====================================================
-- 14. 服务纠纷表 (platform_service_dispute)
-- 说明：服务纠纷处理和记录
-- =====================================================
DROP TABLE IF EXISTS `platform_service_dispute`;
CREATE TABLE `platform_service_dispute` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `dispute_no` VARCHAR(50) NOT NULL COMMENT '纠纷编号',
    `appointment_id` INT UNSIGNED DEFAULT NULL COMMENT '预约 ID',
    `product_order_id` INT UNSIGNED DEFAULT NULL COMMENT '商品订单 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED NOT NULL COMMENT '商家 ID',
    `dispute_type` VARCHAR(50) NOT NULL COMMENT '纠纷类型：quality/service/price/refund/other',
    `dispute_level` VARCHAR(20) NOT NULL DEFAULT 'normal' COMMENT '纠纷等级：minor/normal/serious',
    `title` VARCHAR(200) NOT NULL COMMENT '纠纷标题',
    `description` TEXT NOT NULL COMMENT '纠纷描述',
    `evidence_images` TEXT DEFAULT NULL COMMENT '证据图片（JSON 数组）',
    `evidence_files` TEXT DEFAULT NULL COMMENT '证据文件（JSON 数组）',
    `claim_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '索赔金额',
    `claim_type` VARCHAR(50) DEFAULT NULL COMMENT '诉求类型：refund/compensation/apology/repeat_service',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/mediation/arbitration/resolved/closed',
    `handler_id` INT UNSIGNED DEFAULT NULL COMMENT '处理人 ID',
    `handler_name` VARCHAR(50) DEFAULT NULL COMMENT '处理人姓名',
    `handle_result` TEXT DEFAULT NULL COMMENT '处理结果',
    `handle_time` DATETIME DEFAULT NULL COMMENT '处理时间',
    `user_satisfaction` INT DEFAULT NULL COMMENT '用户满意度（1-5）',
    `merchant_response` TEXT DEFAULT NULL COMMENT '商家回应',
    `merchant_response_time` DATETIME DEFAULT NULL COMMENT '商家回应时间',
    `platform_opinion` TEXT DEFAULT NULL COMMENT '平台意见',
    `platform_opinion_time` DATETIME DEFAULT NULL COMMENT '平台意见时间',
    `mediation_record` TEXT DEFAULT NULL COMMENT '调解记录',
    `arbitration_record` TEXT DEFAULT NULL COMMENT '仲裁记录',
    `refund_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '退款金额',
    `compensation_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '赔偿金额',
    `close_reason` VARCHAR(255) DEFAULT NULL COMMENT '关闭原因',
    `close_time` DATETIME DEFAULT NULL COMMENT '关闭时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_dispute_no` (`dispute_no`),
    KEY `idx_appointment_id` (`appointment_id`),
    KEY `idx_product_order_id` (`product_order_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_merchant_id` (`merchant_id`),
    KEY `idx_dispute_type` (`dispute_type`),
    KEY `idx_dispute_level` (`dispute_level`),
    KEY `idx_status` (`status`),
    KEY `idx_handler_id` (`handler_id`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_dispute_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointment`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_dispute_product_order` FOREIGN KEY (`product_order_id`) REFERENCES `product_order`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_dispute_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_dispute_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务纠纷表';

-- =====================================================
-- 15. 纠纷处理记录表 (platform_dispute_process)
-- 说明：纠纷处理过程记录
-- =====================================================
DROP TABLE IF EXISTS `platform_dispute_process`;
CREATE TABLE `platform_dispute_process` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `dispute_id` INT UNSIGNED NOT NULL COMMENT '纠纷 ID',
    `process_type` VARCHAR(50) NOT NULL COMMENT '处理类型：user_response/merchant_response/platform_intervention/mediation/arbitration',
    `content` TEXT NOT NULL COMMENT '处理内容',
    `attachments` TEXT DEFAULT NULL COMMENT '附件（JSON 数组）',
    `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人 ID',
    `operator_type` VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '操作人类型：user/merchant/platform',
    `operator_name` VARCHAR(50) DEFAULT NULL COMMENT '操作人姓名',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_dispute_id` (`dispute_id`),
    KEY `idx_process_type` (`process_type`),
    KEY `idx_operator_type` (`operator_type`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_process_dispute` FOREIGN KEY (`dispute_id`) REFERENCES `platform_service_dispute`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='纠纷处理记录表';

-- =====================================================
-- 16. 满意度调查表 (platform_satisfaction_survey)
-- 说明：平台级满意度调查问卷
-- =====================================================
DROP TABLE IF EXISTS `platform_satisfaction_survey`;
CREATE TABLE `platform_satisfaction_survey` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `survey_name` VARCHAR(200) NOT NULL COMMENT '调查名称',
    `survey_code` VARCHAR(50) NOT NULL COMMENT '调查代码',
    `survey_type` VARCHAR(50) NOT NULL COMMENT '调查类型：service/product/platform/overall',
    `description` TEXT DEFAULT NULL COMMENT '调查描述',
    `questions` LONGTEXT NOT NULL COMMENT '调查问题（JSON 格式）',
    `trigger_type` VARCHAR(50) DEFAULT 'manual' COMMENT '触发方式：manual/auto/appointment/order',
    `trigger_conditions` TEXT DEFAULT NULL COMMENT '触发条件（JSON 格式）',
    `target_audience` VARCHAR(50) DEFAULT 'all' COMMENT '目标受众：all/user/vip/new',
    `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
    `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
    `max_responses` INT UNSIGNED DEFAULT NULL COMMENT '最大回复数',
    `reward_points` INT DEFAULT 0 COMMENT '奖励积分',
    `reward_coupon_id` INT UNSIGNED DEFAULT NULL COMMENT '奖励优惠券 ID',
    `total_responses` INT UNSIGNED DEFAULT 0 COMMENT '总回复数',
    `avg_score` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
    `status` VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态：draft/active/paused/closed',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `updated_by` INT UNSIGNED DEFAULT NULL COMMENT '更新人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_survey_code` (`survey_code`),
    KEY `idx_survey_type` (`survey_type`),
    KEY `idx_trigger_type` (`trigger_type`),
    KEY `idx_status` (`status`),
    KEY `idx_start_time` (`start_time`),
    KEY `idx_end_time` (`end_time`),
    CONSTRAINT `fk_survey_coupon` FOREIGN KEY (`reward_coupon_id`) REFERENCES `crm_coupon`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='满意度调查表';

-- =====================================================
-- 17. 调查回复表 (platform_survey_response)
-- 说明：用户对满意度调查的回复
-- =====================================================
DROP TABLE IF EXISTS `platform_survey_response`;
CREATE TABLE `platform_survey_response` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `survey_id` INT UNSIGNED NOT NULL COMMENT '调查 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `appointment_id` INT UNSIGNED DEFAULT NULL COMMENT '预约 ID',
    `product_order_id` INT UNSIGNED DEFAULT NULL COMMENT '商品订单 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `answers` LONGTEXT NOT NULL COMMENT '回答内容（JSON 格式）',
    `overall_score` DECIMAL(3,2) DEFAULT NULL COMMENT '总体评分',
    `satisfaction_level` VARCHAR(20) DEFAULT NULL COMMENT '满意度等级：very_satisfied/satisfied/neutral/dissatisfied/very_dissatisfied',
    `suggestions` TEXT DEFAULT NULL COMMENT '建议',
    `is_anonymous` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否匿名：0=否 1=是',
    `reward_points_awarded` TINYINT(1) DEFAULT 0 COMMENT '是否已奖励积分',
    `reward_coupon_awarded` TINYINT(1) DEFAULT 0 COMMENT '是否已奖励优惠券',
    `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
    `device_info` VARCHAR(255) DEFAULT NULL COMMENT '设备信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_survey_id` (`survey_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_appointment_id` (`appointment_id`),
    KEY `idx_product_order_id` (`product_order_id`),
    KEY `idx_merchant_id` (`merchant_id`),
    KEY `idx_satisfaction_level` (`satisfaction_level`),
    KEY `idx_created_at` (`created_at`),
    CONSTRAINT `fk_survey_response_survey` FOREIGN KEY (`survey_id`) REFERENCES `platform_satisfaction_survey`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_survey_response_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_survey_response_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointment`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_survey_response_order` FOREIGN KEY (`product_order_id`) REFERENCES `product_order`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_survey_response_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='调查回复表';

-- =====================================================
-- 18. 数据统计表 (platform_statistics_daily)
-- 说明：平台每日统计数据
-- =====================================================
DROP TABLE IF EXISTS `platform_statistics_daily`;
CREATE TABLE `platform_statistics_daily` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `stat_type` VARCHAR(50) NOT NULL DEFAULT 'platform' COMMENT '统计类型：platform/merchant/category',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID（按商家统计时）',
    `category_id` INT UNSIGNED DEFAULT NULL COMMENT '分类 ID（按分类统计时）',
    `total_users` INT UNSIGNED DEFAULT 0 COMMENT '总用户数',
    `new_users` INT UNSIGNED DEFAULT 0 COMMENT '新增用户数',
    `active_users` INT UNSIGNED DEFAULT 0 COMMENT '活跃用户数',
    `total_merchants` INT UNSIGNED DEFAULT 0 COMMENT '总商家数',
    `new_merchants` INT UNSIGNED DEFAULT 0 COMMENT '新增商家数',
    `total_services` INT UNSIGNED DEFAULT 0 COMMENT '总服务数',
    `total_products` INT UNSIGNED DEFAULT 0 COMMENT '总商品数',
    `total_appointments` INT UNSIGNED DEFAULT 0 COMMENT '总预约数',
    `total_product_orders` INT UNSIGNED DEFAULT 0 COMMENT '总商品订单数',
    `total_revenue` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总营收',
    `service_revenue` DECIMAL(12,2) DEFAULT 0.00 COMMENT '服务收入',
    `product_revenue` DECIMAL(12,2) DEFAULT 0.00 COMMENT '商品收入',
    `total_commission` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总佣金',
    `total_refunds` INT UNSIGNED DEFAULT 0 COMMENT '总退款数',
    `refund_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '退款金额',
    `total_disputes` INT UNSIGNED DEFAULT 0 COMMENT '总纠纷数',
    `avg_satisfaction` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均满意度',
    `total_reviews` INT UNSIGNED DEFAULT 0 COMMENT '总评价数',
    `avg_rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_stat_date_type` (`stat_date`, `stat_type`, `merchant_id`, `category_id`),
    KEY `idx_stat_date` (`stat_date`),
    KEY `idx_stat_type` (`stat_type`),
    KEY `idx_merchant_id` (`merchant_id`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台每日统计表';

-- =====================================================
-- 初始化数据
-- =====================================================

-- 1. 初始化推广渠道数据
INSERT INTO `platform_marketing_channel` (`channel_name`, `channel_code`, `channel_type`, `description`, `cooperation_type`, `commission_rate`, `min_settlement_amount`, `settlement_cycle`, `status`) VALUES
('微信公众号', 'wechat_official', 'social', '微信公众号推广', 'cps', 0.1000, 100.00, 'monthly', 'active'),
('微信小程序', 'wechat_mini', 'social', '微信小程序推广', 'cps', 0.1200, 100.00, 'monthly', 'active'),
('支付宝生活号', 'alipay_life', 'social', '支付宝生活号推广', 'cps', 0.1000, 100.00, 'monthly', 'active'),
('抖音', 'douyin', 'social', '抖音短视频推广', 'cpa', 0.1500, 200.00, 'monthly', 'active'),
('小红书', 'xiaohongshu', 'social', '小红书种草推广', 'cps', 0.1200, 150.00, 'monthly', 'active'),
('百度搜索', 'baidu_search', 'search', '百度搜索引擎推广', 'cpc', 0.0800, 500.00, 'monthly', 'active'),
('美团点评', 'meituan', 'display', '美团点评展示广告', 'cps', 0.1000, 200.00, 'monthly', 'active');

-- 2. 初始化隐私配置数据
INSERT INTO `platform_privacy_config` (`config_key`, `config_value`, `config_type`, `category`, `title`, `description`, `is_required`, `is_enabled`, `version`, `effective_date`) VALUES
('privacy_policy_content', '宠物服务平台隐私政策内容...', 'html', 'privacy', '隐私政策', '平台隐私政策详细说明', 1, 1, '1.0.0', '2026-01-01'),
('cookie_policy', '我们使用 Cookie 来提升用户体验...', 'html', 'cookie', 'Cookie 政策', 'Cookie 使用说明', 0, 1, '1.0.0', '2026-01-01'),
('data_processing', '我们收集和处理您的个人信息...', 'html', 'data', '数据处理政策', '个人数据收集和处理说明', 1, 1, '1.0.0', '2026-01-01'),
('marketing_consent', '是否同意接收营销信息', 'json', 'marketing', '{"email": true, "sms": true, "wechat": true}', '营销信息接收设置', 0, 1, '1.0.0', '2026-01-01');

-- 3. 初始化合规政策数据
INSERT INTO `platform_compliance_policy` (`policy_name`, `policy_code`, `policy_type`, `content`, `version`, `effective_date`, `is_mandatory`, `apply_scope`, `status`) VALUES
('用户服务协议', 'terms_of_service', 'terms', '宠物服务平台用户服务协议...', '1.0.0', '2026-01-01', 1, 'user', 'published'),
('隐私政策', 'privacy_policy', 'privacy', '宠物服务平台隐私政策...', '1.0.0', '2026-01-01', 1, 'user', 'published'),
('商家入驻协议', 'merchant_agreement', 'compliance', '商家入驻和服务协议...', '1.0.0', '2026-01-01', 1, 'merchant', 'published'),
('消费者权益保护政策', 'consumer_protection', 'consumer_protection', '消费者权益保护措施...', '1.0.0', '2026-01-01', 0, 'all', 'published'),
('数据安全政策', 'data_security_policy', 'data_security', '数据安全和保护措施...', '1.0.0', '2026-01-01', 0, 'all', 'published');

-- 4. 初始化满意度调查问卷
INSERT INTO `platform_satisfaction_survey` (`survey_name`, `survey_code`, `survey_type`, `description`, `questions`, `trigger_type`, `target_audience`, `reward_points`, `status`) VALUES
('服务满意度调查', 'service_satisfaction', 'service', '对服务进行满意度评价', '{
  "questions": [
    {"id": 1, "type": "rating", "question": "您对服务质量的总体满意度？", "required": true, "scale": 5},
    {"id": 2, "type": "rating", "question": "服务人员的专业程度？", "required": true, "scale": 5},
    {"id": 3, "type": "rating", "question": "服务环境的舒适度？", "required": false, "scale": 5},
    {"id": 4, "type": "text", "question": "您有什么建议或意见？", "required": false}
  ]
}', 'appointment', 'all', 10, 'active'),
('商品满意度调查', 'product_satisfaction', 'product', '对购买商品进行评价', '{
  "questions": [
    {"id": 1, "type": "rating", "question": "您对商品的总体满意度？", "required": true, "scale": 5},
    {"id": 2, "type": "rating", "question": "商品质量如何？", "required": true, "scale": 5},
    {"id": 3, "type": "rating", "question": "商品性价比如何？", "required": true, "scale": 5},
    {"id": 4, "type": "text", "question": "您有什么建议？", "required": false}
  ]
}', 'order', 'all', 10, 'active'),
('平台整体满意度调查', 'platform_overall', 'overall', '对平台整体体验的评价', '{
  "questions": [
    {"id": 1, "type": "rating", "question": "您对平台的总体满意度？", "required": true, "scale": 5},
    {"id": 2, "type": "rating", "question": "平台的易用性如何？", "required": true, "scale": 5},
    {"id": 3, "type": "rating", "question": "客服服务质量如何？", "required": true, "scale": 5},
    {"id": 4, "type": "text", "question": "您希望平台改进哪些方面？", "required": false}
  ]
}', 'manual', 'all', 20, 'active');

-- =====================================================
-- 迁移完成
-- =====================================================
