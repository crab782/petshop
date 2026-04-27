-- =====================================================
-- 营销工具模块数据库迁移脚本
-- Marketing Tools Module Database Migration Script
-- 
-- 版本：V20260427_08
-- 创建日期：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含优惠券表、闪购活动表、会员等级表
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;

START TRANSACTION;

-- =====================================================
-- 第一部分：优惠券表 (coupon)
-- Part 1: Coupon Table
-- =====================================================

DROP TABLE IF EXISTS `coupon`;
CREATE TABLE `coupon` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '优惠券 ID',
  `coupon_name` VARCHAR(100) NOT NULL COMMENT '优惠券名称',
  `coupon_code` VARCHAR(50) DEFAULT NULL COMMENT '优惠券码',
  `coupon_type` ENUM('fixed', 'percentage', 'cash', 'gift') NOT NULL DEFAULT 'fixed' COMMENT '优惠券类型：fixed-满减, percentage-折扣, cash-现金券, gift-礼品券',
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '优惠金额',
  `discount_rate` DECIMAL(5,2) DEFAULT NULL COMMENT '折扣比例（如 8.5 表示 85折）',
  `min_purchase_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最低消费金额',
  `max_discount_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '最大优惠金额',
  `applicable_category` VARCHAR(500) DEFAULT NULL COMMENT '适用分类（JSON 数组）',
  `applicable_product_ids` VARCHAR(500) DEFAULT NULL COMMENT '适用商品 ID（JSON 数组）',
  `applicable_merchant_ids` VARCHAR(500) DEFAULT NULL COMMENT '适用商家 ID（JSON 数组，NULL 表示全平台）',
  `valid_from` DATETIME NOT NULL COMMENT '有效期开始时间',
  `valid_to` DATETIME NOT NULL COMMENT '有效期结束时间',
  `total_quantity` INT NOT NULL DEFAULT 0 COMMENT '发放总量',
  `used_quantity` INT NOT NULL DEFAULT 0 COMMENT '已使用数量',
  `claimed_quantity` INT NOT NULL DEFAULT 0 COMMENT '已领取数量',
  `per_user_limit` INT NOT NULL DEFAULT 1 COMMENT '每人限领数量',
  `status` ENUM('draft', 'active', 'paused', 'expired', 'exhausted', 'cancelled') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `coupon_source` ENUM('platform', 'merchant', 'system') NOT NULL DEFAULT 'platform' COMMENT '优惠券来源',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID（商家券时关联）',
  `receive_start_time` DATETIME DEFAULT NULL COMMENT '领取开始时间',
  `receive_end_time` DATETIME DEFAULT NULL COMMENT '领取结束时间',
  `validity_days` INT DEFAULT NULL COMMENT '领取后有效天数（NULL 表示按 valid_from/valid_to）',
  `is_stackable` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否可叠加使用',
  `first_order_only` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否仅限首单使用',
  `description` TEXT DEFAULT NULL COMMENT '使用说明',
  `image_url` VARCHAR(500) DEFAULT NULL COMMENT '优惠券图片 URL',
  `extra_rules` JSON DEFAULT NULL COMMENT '扩展规则 JSON',
  `created_by` BIGINT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` BIGINT DEFAULT NULL COMMENT '更新人 ID',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_coupon_code` (`coupon_code`),
  INDEX `idx_coupon_name` (`coupon_name`),
  INDEX `idx_coupon_type` (`coupon_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_valid_period` (`valid_from`, `valid_to`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_coupon_source` (`coupon_source`),
  INDEX `idx_created_at` (`created_at`),
  INDEX `idx_is_deleted` (`is_deleted`),
  CONSTRAINT `fk_coupon_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券表';

-- =====================================================
-- 第二部分：闪购活动表 (flash_sale)
-- Part 2: Flash Sale Table
-- =====================================================

DROP TABLE IF EXISTS `flash_sale`;
CREATE TABLE `flash_sale` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '闪购活动 ID',
  `activity_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `sku_id` BIGINT DEFAULT NULL COMMENT 'SKU ID',
  `original_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '原价',
  `flash_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '闪购价',
  `discount_rate` DECIMAL(5,2) DEFAULT NULL COMMENT '折扣比例',
  `stock_quantity` INT NOT NULL DEFAULT 0 COMMENT '闪购库存',
  `sold_quantity` INT NOT NULL DEFAULT 0 COMMENT '已售数量',
  `locked_quantity` INT NOT NULL DEFAULT 0 COMMENT '锁定库存',
  `per_user_limit` INT NOT NULL DEFAULT 1 COMMENT '每人限购数量',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `status` ENUM('draft', 'upcoming', 'active', 'ended', 'cancelled') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `banner_url` VARCHAR(500) DEFAULT NULL COMMENT '活动横幅 URL',
  `description` TEXT DEFAULT NULL COMMENT '活动描述',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序权重',
  `view_count` INT NOT NULL DEFAULT 0 COMMENT '浏览次数',
  `participant_count` INT NOT NULL DEFAULT 0 COMMENT '参与人数',
  `is_featured` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否推荐',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_by` BIGINT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` BIGINT DEFAULT NULL COMMENT '更新人 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_activity_name` (`activity_name`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_sku_id` (`sku_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time_period` (`start_time`, `end_time`),
  INDEX `idx_is_featured` (`is_featured`),
  INDEX `idx_sort_order` (`sort_order`),
  INDEX `idx_created_at` (`created_at`),
  INDEX `idx_is_deleted` (`is_deleted`),
  CONSTRAINT `fk_flash_sale_product` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_flash_sale_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='闪购活动表';

-- =====================================================
-- 第三部分：会员等级表 (membership_level)
-- Part 3: Membership Level Table
-- =====================================================

DROP TABLE IF EXISTS `membership_level`;
CREATE TABLE `membership_level` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '会员等级 ID',
  `level_name` VARCHAR(50) NOT NULL COMMENT '等级名称',
  `level_number` INT NOT NULL COMMENT '等级编号（数字越大等级越高）',
  `level_icon` VARCHAR(200) DEFAULT NULL COMMENT '等级图标 URL',
  `min_points` INT NOT NULL DEFAULT 0 COMMENT '最低积分',
  `max_points` INT DEFAULT NULL COMMENT '最高积分（NULL 表示无上限）',
  `upgrade_points` INT DEFAULT NULL COMMENT '升级所需积分',
  `benefits` JSON DEFAULT NULL COMMENT '会员权益（JSON 格式）',
  `discount_rate` DECIMAL(5,2) NOT NULL DEFAULT 100.00 COMMENT '折扣比例（100 表示无折扣，95 表示 95折）',
  `points_rate` DECIMAL(5,2) NOT NULL DEFAULT 1.00 COMMENT '积分倍率',
  `free_shipping` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否免运费',
  `birthday_bonus` DECIMAL(10,2) DEFAULT 0.00 COMMENT '生日礼金',
  `monthly_coupon_count` INT DEFAULT 0 COMMENT '每月优惠券数量',
  `exclusive_products` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否有专属商品',
  `priority_support` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否优先客服',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `description` TEXT DEFAULT NULL COMMENT '等级说明',
  `upgrade_description` TEXT DEFAULT NULL COMMENT '升级说明',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序权重',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_by` BIGINT DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` BIGINT DEFAULT NULL COMMENT '更新人 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_level_number` (`level_number`),
  INDEX `idx_level_name` (`level_name`),
  INDEX `idx_min_points` (`min_points`),
  INDEX `idx_max_points` (`max_points`),
  INDEX `idx_status` (`status`),
  INDEX `idx_sort_order` (`sort_order`),
  INDEX `idx_is_deleted` (`is_deleted`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

-- =====================================================
-- 第四部分：插入初始数据
-- Part 4: Insert Initial Data
-- =====================================================

-- 插入会员等级初始数据
INSERT INTO `membership_level` (`level_name`, `level_number`, `min_points`, `max_points`, `upgrade_points`, `benefits`, `discount_rate`, `points_rate`, `free_shipping`, `birthday_bonus`, `monthly_coupon_count`, `exclusive_products`, `priority_support`, `description`, `upgrade_description`, `sort_order`) VALUES
('普通会员', 1, 0, 999, 1000, 
 '{"benefits": ["基础积分累积", "会员专属活动", "生日提醒"]}', 
 100.00, 1.00, FALSE, 0.00, 0, FALSE, FALSE, 
 '注册即可成为普通会员，享受基础会员权益', 
 '累计消费满1000积分可升级为银卡会员', 
 1),

('银卡会员', 2, 1000, 4999, 5000, 
 '{"benefits": ["基础积分累积", "会员专属活动", "生日礼金", "专属优惠券", "积分双倍日"]}', 
 98.00, 1.20, FALSE, 10.00, 1, FALSE, FALSE, 
 '银卡会员享受更多专属权益，购物更优惠', 
 '累计消费满5000积分可升级为金卡会员', 
 2),

('金卡会员', 3, 5000, 19999, 20000, 
 '{"benefits": ["基础积分累积", "会员专属活动", "生日礼金", "专属优惠券", "积分双倍日", "免运费", "专属客服"]}', 
 95.00, 1.50, TRUE, 30.00, 2, TRUE, TRUE, 
 '金卡会员尊享免运费、专属客服等高级权益', 
 '累计消费满20000积分可升级为白金会员', 
 3),

('白金会员', 4, 20000, 49999, 50000, 
 '{"benefits": ["基础积分累积", "会员专属活动", "生日礼金", "专属优惠券", "积分三倍日", "免运费", "专属客服", "新品优先购", "专属折扣"]}', 
 92.00, 2.00, TRUE, 50.00, 3, TRUE, TRUE, 
 '白金会员享受尊贵待遇，新品优先购、专属折扣', 
 '累计消费满50000积分可升级为钻石会员', 
 4),

('钻石会员', 5, 50000, NULL, NULL, 
 '{"benefits": ["基础积分累积", "会员专属活动", "生日礼金", "专属优惠券", "积分三倍日", "免运费", "专属客服", "新品优先购", "专属折扣", "年度礼包", "VIP专属活动", "一对一客服"]}', 
 88.00, 3.00, TRUE, 100.00, 5, TRUE, TRUE, 
 '钻石会员是最高等级，享受平台最顶级权益和服务', 
 '您已是最高等级会员，享受至尊待遇', 
 5);

-- 插入优惠券示例数据
INSERT INTO `coupon` (`coupon_name`, `coupon_code`, `coupon_type`, `discount_amount`, `discount_rate`, `min_purchase_amount`, `max_discount_amount`, `valid_from`, `valid_to`, `total_quantity`, `status`, `coupon_source`, `description`, `per_user_limit`) VALUES
('新用户专享券', 'NEWUSER50', 'fixed', 50.00, NULL, 100.00, NULL, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 10000, 'active', 'platform', '新用户首单立减50元，满100元可用', 1),
('全品类95折券', 'DISCOUNT95', 'percentage', NULL, 95.00, 50.00, 100.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 5000, 'active', 'platform', '全品类95折，最高优惠100元', 3),
('会员专属10元券', 'MEMBER10', 'cash', 10.00, NULL, 0.00, NULL, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 20000, 'active', 'platform', '会员专属无门槛10元现金券', 5);

COMMIT;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 第五部分：显示创建结果
-- Part 5: Display Creation Results
-- =====================================================

SELECT '========================================' AS '';
SELECT '营销工具模块数据库迁移完成！' AS '状态';
SELECT '迁移文件：V20260427_08__create_marketing_tables.sql' AS '文件';
SELECT '========================================' AS '';

SELECT 
  'coupon' AS '表名',
  '优惠券表' AS '描述',
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'coupon') AS '字段数'
UNION ALL
SELECT 
  'flash_sale' AS '表名',
  '闪购活动表' AS '描述',
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'flash_sale') AS '字段数'
UNION ALL
SELECT 
  'membership_level' AS '表名',
  '会员等级表' AS '描述',
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'membership_level') AS '字段数';

SELECT '========================================' AS '';
SELECT '初始数据统计：' AS '数据统计';
SELECT '会员等级：5 条记录（普通/银卡/金卡/白金/钻石）' AS '';
SELECT '优惠券：3 条示例记录' AS '';
SELECT '========================================' AS '';
SELECT '提示：营销工具模块已准备就绪' AS '下一步操作';
SELECT '========================================' AS '';
