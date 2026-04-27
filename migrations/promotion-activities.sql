-- =============================================================
-- 促销活动模块数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：包含满减活动、折扣活动、秒杀活动、拼团活动、活动叠加规则
-- =============================================================

-- ----------------------------
-- 1. 满减活动表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_full_reduction`;
CREATE TABLE `promotion_full_reduction` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '活动 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
  `activity_type` TINYINT NOT NULL COMMENT '活动类型（1：满金额减，2：满件数减）',
  `threshold_amount` DECIMAL(10,2) COMMENT '满金额阈值（类型 1 使用）',
  `threshold_quantity` INT COMMENT '满件数阈值（类型 2 使用）',
  `reduction_amount` DECIMAL(10,2) NOT NULL COMMENT '减免金额',
  `max_discount_amount` DECIMAL(10,2) COMMENT '最大优惠金额',
  `applicable_scope` TINYINT DEFAULT 1 COMMENT '适用范围（1：全店，2：指定商品，3：指定分类）',
  `applicable_product_ids` TEXT COMMENT '适用商品 ID 列表（JSON）',
  `applicable_category_ids` TEXT COMMENT '适用分类 ID 列表（JSON）',
  `total_limit` INT COMMENT '活动总限次',
  `used_count` INT DEFAULT 0 COMMENT '已使用次数',
  `per_user_limit` INT DEFAULT 1 COMMENT '每人限享次数',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：未开始，1：进行中，2：已结束，3：已停用）',
  `description` TEXT COMMENT '活动说明',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`activity_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='满减活动表';

-- ----------------------------
-- 2. 折扣活动表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_discount`;
CREATE TABLE `promotion_discount` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '活动 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
  `discount_type` TINYINT NOT NULL COMMENT '折扣类型（1：商品折扣，2：分类折扣）',
  `discount_rate` DECIMAL(4,3) NOT NULL COMMENT '折扣率（0.000-1.000）',
  `max_discount_amount` DECIMAL(10,2) COMMENT '最大优惠金额',
  `applicable_product_ids` TEXT COMMENT '适用商品 ID 列表（JSON）',
  `applicable_category_ids` TEXT COMMENT '适用分类 ID 列表（JSON）',
  `min_purchase_amount` DECIMAL(10,2) COMMENT '最低消费金额',
  `total_limit` INT COMMENT '活动总限次',
  `used_count` INT DEFAULT 0 COMMENT '已使用次数',
  `per_user_limit` INT DEFAULT 1 COMMENT '每人限享次数',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：未开始，1：进行中，2：已结束，3：已停用）',
  `description` TEXT COMMENT '活动说明',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`discount_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='折扣活动表';

-- ----------------------------
-- 3. 秒杀活动表（商家端）
-- ----------------------------
DROP TABLE IF EXISTS `promotion_flash_sale`;
CREATE TABLE `promotion_flash_sale` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '活动 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `service_id` INT COMMENT '服务 ID',
  `flash_price` DECIMAL(10,2) NOT NULL COMMENT '秒杀价格',
  `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
  `total_quantity` INT NOT NULL COMMENT '秒杀总数量',
  `sold_quantity` INT DEFAULT 0 COMMENT '已售数量',
  `limit_per_user` INT DEFAULT 1 COMMENT '每人限购数量',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `purchase_start_time` DATETIME COMMENT '抢购开始时间',
  `purchase_end_time` DATETIME COMMENT '抢购结束时间',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：未开始，1：进行中，2：已结束，3：已停用）',
  `anti_bot_enabled` TINYINT DEFAULT 0 COMMENT '是否启用防刷（0：否，1：是）',
  `captcha_required` TINYINT DEFAULT 0 COMMENT '是否需要验证码（0：否，1：是）',
  `description` TEXT COMMENT '活动说明',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='秒杀活动表';

-- ----------------------------
-- 4. 秒杀订单表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_flash_order`;
CREATE TABLE `promotion_flash_order` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '订单 ID',
  `flash_sale_id` INT NOT NULL COMMENT '秒杀活动 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `product_id` INT COMMENT '商品 ID',
  `service_id` INT COMMENT '服务 ID',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
  `order_price` DECIMAL(10,2) NOT NULL COMMENT '订单价格',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：待支付，1：已支付，2：已完成，3：已取消，4：已退款）',
  `paid_at` DATETIME COMMENT '支付时间',
  `completed_at` DATETIME COMMENT '完成时间',
  `cancelled_at` DATETIME COMMENT '取消时间',
  `ip_address` VARCHAR(50) COMMENT 'IP 地址',
  `user_agent` VARCHAR(255) COMMENT '用户代理',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_user_flash` (`user_id`, `flash_sale_id`),
  INDEX `idx_flash_sale_id` (`flash_sale_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='秒杀订单表';

-- ----------------------------
-- 5. 拼团活动表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_group_buying`;
CREATE TABLE `promotion_group_buying` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '活动 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
  `product_id` INT COMMENT '商品 ID',
  `service_id` INT COMMENT '服务 ID',
  `group_size` INT NOT NULL COMMENT '成团人数',
  `group_price` DECIMAL(10,2) NOT NULL COMMENT '拼团价格',
  `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
  `max_groups` INT COMMENT '最大成团数',
  `created_groups` INT DEFAULT 0 COMMENT '已成团数',
  `max_join_per_user` INT DEFAULT 1 COMMENT '每人最多参与次数',
  `virtual_groups` INT DEFAULT 0 COMMENT '虚拟成团数（用于冷启动）',
  `auto_join` TINYINT DEFAULT 0 COMMENT '是否自动拼团（0：否，1：是）',
  `auto_refund` TINYINT DEFAULT 1 COMMENT '失败是否自动退款（0：否，1：是）',
  `refund_time` INT DEFAULT 24 COMMENT '失败退款时间（小时）',
  `share_title` VARCHAR(100) COMMENT '分享标题',
  `share_description` VARCHAR(255) COMMENT '分享描述',
  `share_image` VARCHAR(255) COMMENT '分享图片 URL',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：未开始，1：进行中，2：已结束，3：已停用）',
  `description` TEXT COMMENT '活动说明',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='拼团活动表';

-- ----------------------------
-- 6. 拼团订单表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_group_order`;
CREATE TABLE `promotion_group_order` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '订单 ID',
  `group_buying_id` INT NOT NULL COMMENT '拼团活动 ID',
  `group_no` VARCHAR(32) NOT NULL COMMENT '拼团编号',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `product_id` INT COMMENT '商品 ID',
  `service_id` INT COMMENT '服务 ID',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '购买数量',
  `order_price` DECIMAL(10,2) NOT NULL COMMENT '订单价格',
  `group_status` TINYINT DEFAULT 0 COMMENT '拼团状态（0：待成团，1：已成团，2：拼团失败，3：已退款）',
  `order_status` TINYINT DEFAULT 0 COMMENT '订单状态（0：待支付，1：已支付，2：已完成，3：已取消，4：已退款）',
  `group_success_time` DATETIME COMMENT '成团成功时间',
  `group_fail_time` DATETIME COMMENT '拼团失败时间',
  `refund_time` DATETIME COMMENT '退款时间',
  `paid_at` DATETIME COMMENT '支付时间',
  `ip_address` VARCHAR(50) COMMENT 'IP 地址',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_group_buying_id` (`group_buying_id`),
  INDEX `idx_group_no` (`group_no`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_group_status` (`group_status`),
  INDEX `idx_order_status` (`order_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='拼团订单表';

-- ----------------------------
-- 7. 拼团成员表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_group_member`;
CREATE TABLE `promotion_group_member` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `group_order_id` INT NOT NULL COMMENT '拼团订单 ID',
  `group_no` VARCHAR(32) NOT NULL COMMENT '拼团编号',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `is_leader` TINYINT DEFAULT 0 COMMENT '是否团长（0：否，1：是）',
  `joined_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
  INDEX `idx_group_no` (`group_no`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_group_order_id` (`group_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='拼团成员表';

-- ----------------------------
-- 8. 活动叠加规则表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_stack_rule`;
CREATE TABLE `promotion_stack_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规则 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `priority` INT DEFAULT 0 COMMENT '优先级（数字越大优先级越高）',
  `applicable_promotions` TEXT COMMENT '适用的活动类型列表（JSON）',
  `stack_type` TINYINT DEFAULT 1 COMMENT '叠加类型（1：可叠加，2：不可叠加，3：部分叠加）',
  `stack_rules` TEXT COMMENT '叠加规则详情（JSON）',
  `max_stack_count` INT DEFAULT 1 COMMENT '最大可叠加数量',
  `calculation_order` TEXT COMMENT '计算顺序（JSON）',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：禁用，1：启用）',
  `description` TEXT COMMENT '规则说明',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动叠加规则表';

-- ----------------------------
-- 9. 促销活动记录表
-- ----------------------------
DROP TABLE IF EXISTS `promotion_usage_log`;
CREATE TABLE `promotion_usage_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `promotion_type` TINYINT NOT NULL COMMENT '活动类型（1：满减，2：折扣，3：秒杀，4：拼团）',
  `promotion_id` INT NOT NULL COMMENT '活动 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `order_id` INT COMMENT '订单 ID',
  `discount_amount` DECIMAL(10,2) NOT NULL COMMENT '优惠金额',
  `order_amount` DECIMAL(10,2) NOT NULL COMMENT '订单金额',
  `ip_address` VARCHAR(50) COMMENT 'IP 地址',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_promotion` (`promotion_type`, `promotion_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='促销活动使用记录表';

-- ----------------------------
-- 初始化数据
-- ----------------------------

-- 插入满减活动示例
INSERT INTO `promotion_full_reduction` (`merchant_id`, `activity_name`, `activity_type`, `threshold_amount`, `reduction_amount`, `max_discount_amount`, `applicable_scope`, `per_user_limit`, `start_time`, `end_time`, `status`, `description`) VALUES
(1, '满 100 减 20 优惠', 1, 100.00, 20.00, 20.00, 1, 2, '2026-04-26 00:00:00', '2026-05-26 23:59:59', 1, '全店商品满 100 元减 20 元'),
(1, '满 3 件减 30 元', 2, NULL, 30.00, 30.00, 1, 1, '2026-04-26 00:00:00', '2026-05-26 23:59:59', 1, '全店商品满 3 件减 30 元');

-- 插入折扣活动示例
INSERT INTO `promotion_discount` (`merchant_id`, `activity_name`, `discount_type`, `discount_rate`, `max_discount_amount`, `applicable_scope`, `per_user_limit`, `start_time`, `end_time`, `status`, `description`) VALUES
(1, '商品 8 折优惠', 1, 0.800, 50.00, 1, 3, '2026-04-26 00:00:00', '2026-05-26 23:59:59', 1, '指定商品 8 折优惠，最高优惠 50 元'),
(1, '分类 9 折促销', 2, 0.900, 30.00, 1, 5, '2026-04-26 00:00:00', '2026-05-26 23:59:59', 1, '指定分类商品 9 折优惠');

-- 插入秒杀活动示例
INSERT INTO `promotion_flash_sale` (`merchant_id`, `activity_name`, `product_id`, `flash_price`, `original_price`, `total_quantity`, `limit_per_user`, `start_time`, `end_time`, `purchase_start_time`, `purchase_end_time`, `status`, `anti_bot_enabled`, `captcha_required`, `description`) VALUES
(1, '限时秒杀 - 宠物洗澡服务', NULL, 9.90, 99.00, 100, 1, '2026-04-26 00:00:00', '2026-05-26 23:59:59', '2026-04-26 10:00:00', '2026-04-26 10:10:00', 1, 1, 1, '宠物洗澡服务限时秒杀，每人限购 1 份'),
(1, '狗粮秒杀活动', 1, 49.90, 199.00, 50, 2, '2026-04-26 00:00:00', '2026-05-26 23:59:59', '2026-04-27 20:00:00', '2026-04-27 20:05:00', 1, 1, 1, '品牌狗粮限时秒杀，每人限购 2 份');

-- 插入拼团活动示例
INSERT INTO `promotion_group_buying` (`merchant_id`, `activity_name`, `product_id`, `group_size`, `group_price`, `original_price`, `max_groups`, `max_join_per_user`, `virtual_groups`, `auto_join`, `auto_refund`, `refund_time`, `share_title`, `share_description`, `start_time`, `end_time`, `status`, `description`) VALUES
(1, '3 人成团 - 宠物美容', NULL, 3, 59.90, 199.00, 100, 2, 5, 0, 1, 24, '快来和我一起拼团！', '宠物美容服务 3 人成团，仅需 59.9 元', '2026-04-26 00:00:00', '2026-05-26 23:59:59', 1, '宠物美容服务拼团活动，3 人成团享超值价格'),
(1, '5 人团 - 猫粮', 2, 5, 79.90, 299.00, 50, 1, 3, 1, 1, 24, '优质猫粮拼团中', '进口猫粮 5 人拼团，每人限购 1 份', '2026-04-26 00:00:00', '2026-05-26 23:59:59', 1, '进口猫粮拼团活动');

-- 插入活动叠加规则示例
INSERT INTO `promotion_stack_rule` (`merchant_id`, `rule_name`, `priority`, `applicable_promotions`, `stack_type`, `stack_rules`, `max_stack_count`, `calculation_order`, `status`, `description`) VALUES
(1, '默认叠加规则', 1, '["full_reduction", "discount"]', 2, '{"allow_stack": false, "exceptions": []}', 1, '["discount", "full_reduction"]', 1, '满减和折扣活动不可叠加'),
(1, '优惠券叠加规则', 2, '["coupon", "full_reduction"]', 3, '{"allow_stack": true, "conditions": {"coupon_types": ["discount"], "exclude_promotions": ["flash_sale"]}}', 2, '["full_reduction", "coupon"]', 1, '优惠券可与满减活动叠加');
