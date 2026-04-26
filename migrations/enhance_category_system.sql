-- ============================================================
-- 数据库迁移脚本：分类系统增强 (Category System Enhancement)
-- 文件: enhance_category_system.sql
-- 说明: 重构分类表结构、创建新实体表、扩展商品/订单/购物车字段
-- ============================================================

-- ============================================================
-- 1. 重构 Category 表 - 支持多级分类
-- ============================================================

-- 删除 merchant_id 和 product_count 列（分类改为平台级配置）
ALTER TABLE `category`
  DROP COLUMN IF EXISTS `merchant_id`,
  DROP COLUMN IF EXISTS `product_count`;

-- 添加多级分类支持字段
ALTER TABLE `category`
  ADD COLUMN IF NOT EXISTS `parent_id` INT DEFAULT NULL COMMENT '父分类ID，NULL表示一级分类' AFTER `id`,
  ADD COLUMN IF NOT EXISTS `level` INT DEFAULT 1 COMMENT '分类层级：1/2/3' AFTER `parent_id`,
  ADD COLUMN IF NOT EXISTS `code` VARCHAR(50) DEFAULT NULL UNIQUE COMMENT '分类编码' AFTER `name`,
  ADD COLUMN IF NOT EXISTS `sort_order` INT DEFAULT 0 COMMENT '排序' AFTER `description`,
  ADD COLUMN IF NOT EXISTS `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用：1启用 0禁用' AFTER `sort_order`,
  ADD COLUMN IF NOT EXISTS `special_rules` TEXT DEFAULT NULL COMMENT '特殊规则(JSON配置)' AFTER `enabled`,
  ADD COLUMN IF NOT EXISTS `metadata` TEXT DEFAULT NULL COMMENT '元数据(JSON)' AFTER `special_rules`;

-- 将 sort 重命名为 sort_order (如果存在 sort 列)
-- 注意：如果 sort 列已存在且名称不同，保留 sort_order 新列即可

-- 为 status 列设置默认值（兼容旧数据）
UPDATE `category` SET `status` = 'enabled' WHERE `status` IS NULL;

-- 添加索引
ALTER TABLE `category`
  ADD INDEX IF NOT EXISTS `idx_parent_id` (`parent_id`),
  ADD INDEX IF NOT EXISTS `idx_level` (`level`),
  ADD INDEX IF NOT EXISTS `idx_code` (`code`),
  ADD INDEX IF NOT EXISTS `idx_enabled` (`enabled`);


-- ============================================================
-- 2. 创建 PetType 表 - 宠物类型
-- ============================================================

CREATE TABLE IF NOT EXISTS `pet_type` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL COMMENT '宠物类型名称',
  `code` VARCHAR(50) UNIQUE NOT NULL COMMENT '宠物类型编码',
  `icon` VARCHAR(500) DEFAULT NULL COMMENT '图标URL',
  `special_requirements` TEXT DEFAULT NULL COMMENT '特殊要求(JSON)',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_code` (`code`),
  INDEX `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物类型配置表';


-- ============================================================
-- 3. 创建 TradeMode 表 - 交易模式
-- ============================================================

CREATE TABLE IF NOT EXISTS `trade_mode` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL COMMENT '交易模式名称',
  `code` VARCHAR(50) UNIQUE NOT NULL COMMENT '交易模式编码',
  `description` VARCHAR(1000) DEFAULT NULL COMMENT '描述',
  `workflow_config` TEXT DEFAULT NULL COMMENT '工作流配置(JSON)',
  `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_code` (`code`),
  INDEX `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='交易模式配置表';


-- ============================================================
-- 4. 创建 DeliveryMethod 表 - 配送方式
-- ============================================================

CREATE TABLE IF NOT EXISTS `delivery_method` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL COMMENT '配送方式名称',
  `code` VARCHAR(50) UNIQUE NOT NULL COMMENT '配送方式编码',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '描述',
  `buyer_operation` VARCHAR(500) DEFAULT NULL COMMENT '买家操作说明',
  `seller_operation` VARCHAR(500) DEFAULT NULL COMMENT '卖家操作说明',
  `platform_responsibility` VARCHAR(500) DEFAULT NULL COMMENT '平台责任说明',
  `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_code` (`code`),
  INDEX `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='配送方式配置表';


-- ============================================================
-- 5. 创建 ProductRecommendation 表 - 商品推荐场景
-- ============================================================

CREATE TABLE IF NOT EXISTS `product_recommendation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `scenario` VARCHAR(50) NOT NULL COMMENT '推荐场景编码',
  `name` VARCHAR(100) NOT NULL COMMENT '推荐场景名称',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '描述',
  `trigger_condition` TEXT DEFAULT NULL COMMENT '触发条件(JSON)',
  `product_ids` TEXT DEFAULT NULL COMMENT '关联商品ID列表(JSON数组)',
  `discount_price` DECIMAL(10,2) DEFAULT NULL COMMENT '套餐优惠价格',
  `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_scenario` (`scenario`),
  INDEX `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品推荐场景配置表';


-- ============================================================
-- 6. 扩展 Product 表 - 新增字段
-- ============================================================

ALTER TABLE `product`
  ADD COLUMN IF NOT EXISTS `category_id` INT DEFAULT NULL COMMENT '一级分类ID' AFTER `category`,
  ADD COLUMN IF NOT EXISTS `sub_category_id` INT DEFAULT NULL COMMENT '二级分类ID' AFTER `category_id`,
  ADD COLUMN IF NOT EXISTS `pet_type_id` INT DEFAULT NULL COMMENT '宠物类型ID' AFTER `pet_type`,
  ADD COLUMN IF NOT EXISTS `trade_mode` VARCHAR(50) DEFAULT NULL COMMENT '交易模式编码' AFTER `pet_type_id`,
  ADD COLUMN IF NOT EXISTS `delivery_methods` TEXT DEFAULT NULL COMMENT '支持的配送方式(JSON数组)' AFTER `delivery_method`,
  ADD COLUMN IF NOT EXISTS `special_attributes` TEXT DEFAULT NULL COMMENT '特殊属性(JSON)' AFTER `trade_mode`,
  ADD COLUMN IF NOT EXISTS `expiry_date` DATE DEFAULT NULL COMMENT '过期日期' AFTER `special_attributes`,
  ADD COLUMN IF NOT EXISTS `is_near_expiry` TINYINT(1) DEFAULT 0 COMMENT '是否临期' AFTER `expiry_date`,
  ADD COLUMN IF NOT EXISTS `prescription_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要处方' AFTER `is_near_expiry`,
  ADD COLUMN IF NOT EXISTS `purchase_limit` INT DEFAULT NULL COMMENT '限购数量' AFTER `prescription_required`,
  ADD COLUMN IF NOT EXISTS `restricted_regions` TEXT DEFAULT NULL COMMENT '限售地区(JSON数组)' AFTER `purchase_limit`,
  ADD COLUMN IF NOT EXISTS `size_options` TEXT DEFAULT NULL COMMENT '规格选项(JSON数组)' AFTER `restricted_regions`,
  ADD COLUMN IF NOT EXISTS `custom_fields` TEXT DEFAULT NULL COMMENT '自定义字段(JSON)' AFTER `size_options`,
  ADD COLUMN IF NOT EXISTS `second_hand_condition` VARCHAR(50) DEFAULT NULL COMMENT '二手成色' AFTER `custom_fields`,
  ADD COLUMN IF NOT EXISTS `auction_config` TEXT DEFAULT NULL COMMENT '拍卖配置(JSON)' AFTER `second_hand_condition`,
  ADD COLUMN IF NOT EXISTS `crowdfunding_config` TEXT DEFAULT NULL COMMENT '众筹配置(JSON)' AFTER `auction_config`;

-- 为 Product 新增字段添加索引
ALTER TABLE `product`
  ADD INDEX IF NOT EXISTS `idx_category_id` (`category_id`),
  ADD INDEX IF NOT EXISTS `idx_sub_category_id` (`sub_category_id`),
  ADD INDEX IF NOT EXISTS `idx_pet_type_id` (`pet_type_id`),
  ADD INDEX IF NOT EXISTS `idx_trade_mode` (`trade_mode`),
  ADD INDEX IF NOT EXISTS `idx_expiry_date` (`expiry_date`),
  ADD INDEX IF NOT EXISTS `idx_prescription_required` (`prescription_required`);


-- ============================================================
-- 7. 扩展 ProductOrder 表 - 新增字段
-- ============================================================

ALTER TABLE `product_order`
  ADD COLUMN IF NOT EXISTS `category_id` INT DEFAULT NULL COMMENT '分类ID' AFTER `cancelled_at`,
  ADD COLUMN IF NOT EXISTS `trade_mode` VARCHAR(50) DEFAULT NULL COMMENT '交易模式编码' AFTER `category_id`,
  ADD COLUMN IF NOT EXISTS `special_attributes` TEXT DEFAULT NULL COMMENT '特殊属性(JSON)' AFTER `trade_mode`,
  ADD COLUMN IF NOT EXISTS `verification_code` VARCHAR(50) DEFAULT NULL COMMENT '核销码' AFTER `special_attributes`,
  ADD COLUMN IF NOT EXISTS `verification_status` VARCHAR(50) DEFAULT NULL COMMENT '核销状态' AFTER `verification_code`,
  ADD COLUMN IF NOT EXISTS `prescription_url` VARCHAR(500) DEFAULT NULL COMMENT '处方图片URL' AFTER `verification_status`,
  ADD COLUMN IF NOT EXISTS `audit_status` VARCHAR(50) DEFAULT NULL COMMENT '审核状态' AFTER `prescription_url`,
  ADD COLUMN IF NOT EXISTS `custom_info` TEXT DEFAULT NULL COMMENT '自定义信息(JSON)' AFTER `audit_status`,
  ADD COLUMN IF NOT EXISTS `auction_bid_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '拍卖出价金额' AFTER `custom_info`,
  ADD COLUMN IF NOT EXISTS `crowdfunding_progress` INT DEFAULT NULL COMMENT '众筹进度(百分比)' AFTER `auction_bid_amount`;

-- 为 ProductOrder 新增字段添加索引
ALTER TABLE `product_order`
  ADD INDEX IF NOT EXISTS `idx_po_category_id` (`category_id`),
  ADD INDEX IF NOT EXISTS `idx_po_trade_mode` (`trade_mode`),
  ADD INDEX IF NOT EXISTS `idx_po_verification_code` (`verification_code`),
  ADD INDEX IF NOT EXISTS `idx_po_audit_status` (`audit_status`);


-- ============================================================
-- 8. 扩展 Cart 表 - 新增字段
-- ============================================================

ALTER TABLE `cart`
  ADD COLUMN IF NOT EXISTS `category_id` INT DEFAULT NULL COMMENT '分类ID' AFTER `pet_type`,
  ADD COLUMN IF NOT EXISTS `special_attributes` TEXT DEFAULT NULL COMMENT '特殊属性(JSON)' AFTER `category_id`,
  ADD COLUMN IF NOT EXISTS `delivery_method` VARCHAR(50) DEFAULT NULL COMMENT '配送方式编码' AFTER `special_attributes`,
  ADD COLUMN IF NOT EXISTS `prescription_url` VARCHAR(500) DEFAULT NULL COMMENT '处方图片URL' AFTER `delivery_method`,
  ADD COLUMN IF NOT EXISTS `custom_info` TEXT DEFAULT NULL COMMENT '自定义信息(JSON)' AFTER `prescription_url`;

-- 为 Cart 新增字段添加索引
ALTER TABLE `cart`
  ADD INDEX IF NOT EXISTS `idx_cart_category_id` (`category_id`);


-- ============================================================
-- 迁移完成
-- ============================================================
