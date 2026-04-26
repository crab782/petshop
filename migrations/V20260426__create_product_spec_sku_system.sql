-- ============================================================
-- 数据库迁移脚本：商品规格和 SKU 系统 (Product Spec & SKU System)
-- 文件：V20260426__create_product_spec_sku_system.sql
-- 说明：创建商品规格、规格模板、SKU 组合等表结构
-- ============================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- ============================================================
-- 1. 创建 product_spec 表 - 商品规格表
-- ============================================================
DROP TABLE IF EXISTS `product_spec`;
CREATE TABLE `product_spec` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规格 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `name` VARCHAR(50) NOT NULL COMMENT '规格名称（如：颜色、尺寸）',
  `code` VARCHAR(50) NOT NULL COMMENT '规格编码（如：color、size）',
  `type` ENUM('text', 'image', 'number') DEFAULT 'text' COMMENT '规格类型：text-文本，image-图片，number-数字',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_merchant_code` (`merchant_id`, `code`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品规格表';

-- ============================================================
-- 2. 创建 product_spec_value 表 - 规格值表
-- ============================================================
DROP TABLE IF EXISTS `product_spec_value`;
CREATE TABLE `product_spec_value` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规格值 ID',
  `spec_id` INT NOT NULL COMMENT '规格 ID',
  `value` VARCHAR(100) NOT NULL COMMENT '规格值（如：红色、XL）',
  `code` VARCHAR(50) DEFAULT NULL COMMENT '规格值编码',
  `image` VARCHAR(500) DEFAULT NULL COMMENT '规格值图片（用于颜色等需要图片展示的规格）',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY `idx_spec_id` (`spec_id`),
  KEY `idx_enabled` (`enabled`),
  CONSTRAINT `fk_spec_value_spec` FOREIGN KEY (`spec_id`) REFERENCES `product_spec` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品规格值表';

-- ============================================================
-- 3. 创建 product_spec_template 表 - 规格模板表
-- ============================================================
DROP TABLE IF EXISTS `product_spec_template`;
CREATE TABLE `product_spec_template` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规格模板 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `name` VARCHAR(100) NOT NULL COMMENT '模板名称（如：T 恤尺码颜色模板）',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '模板描述',
  `category_ids` TEXT DEFAULT NULL COMMENT '适用分类 ID 列表（JSON 数组）',
  `specs` TEXT NOT NULL COMMENT '规格组合配置（JSON 数组，包含规格 ID 和规格值 ID）',
  `usage_count` INT DEFAULT 0 COMMENT '使用次数',
  `is_common` TINYINT(1) DEFAULT 0 COMMENT '是否常用模板',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_is_common` (`is_common`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品规格模板表';

-- ============================================================
-- 4. 创建 product_sku 表 - 商品 SKU 表
-- ============================================================
DROP TABLE IF EXISTS `product_sku`;
CREATE TABLE `product_sku` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'SKU ID',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `sku_code` VARCHAR(100) DEFAULT NULL COMMENT 'SKU 编码（商家自定义）',
  `specs` TEXT NOT NULL COMMENT '规格组合（JSON 对象，key 为规格编码，value 为规格值）',
  `spec_text` VARCHAR(500) DEFAULT NULL COMMENT '规格文本描述（如：红色 XL）',
  `price` DECIMAL(10,2) NOT NULL COMMENT '价格',
  `original_price` DECIMAL(10,2) DEFAULT NULL COMMENT '原价（划线价）',
  `cost_price` DECIMAL(10,2) DEFAULT NULL COMMENT '成本价',
  `stock` INT DEFAULT 0 COMMENT '库存',
  `low_stock_threshold` INT DEFAULT 10 COMMENT '库存预警阈值',
  `image` VARCHAR(500) DEFAULT NULL COMMENT 'SKU 图片（可选，覆盖商品主图）',
  `barcode` VARCHAR(100) DEFAULT NULL COMMENT '条形码',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT 'SKU 状态',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `sales_count` INT DEFAULT 0 COMMENT '销量',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_product_specs` (`product_id`, `specs`(200)),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_sku_code` (`sku_code`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_sku_product` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品 SKU 表';

-- ============================================================
-- 5. 创建 product_spec_category 表 - 规格分类关联表
-- ============================================================
DROP TABLE IF EXISTS `product_spec_category`;
CREATE TABLE `product_spec_category` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `category_id` INT NOT NULL COMMENT '分类 ID',
  `spec_id` INT NOT NULL COMMENT '规格 ID',
  `is_required` TINYINT(1) DEFAULT 0 COMMENT '是否必填',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_category_spec` (`category_id`, `spec_id`),
  KEY `idx_spec_id` (`spec_id`),
  CONSTRAINT `fk_spec_cat_category` FOREIGN KEY (`category_id`) REFERENCES `category` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_spec_cat_spec` FOREIGN KEY (`spec_id`) REFERENCES `product_spec` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='规格分类关联表';

-- ============================================================
-- 6. 修改 Product 表 - 添加 SKU 相关字段
-- ============================================================
ALTER TABLE `product`
  ADD COLUMN IF NOT EXISTS `has_specs` TINYINT(1) DEFAULT 0 COMMENT '是否有规格' AFTER `custom_fields`,
  ADD COLUMN IF NOT EXISTS `min_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最低价格（SKU 价格范围）' AFTER `price`,
  ADD COLUMN IF NOT EXISTS `max_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最高价格（SKU 价格范围）' AFTER `min_price`,
  ADD COLUMN IF NOT EXISTS `total_stock` INT DEFAULT NULL COMMENT '总库存（所有 SKU 库存之和）' AFTER `stock`;

-- 为新增字段添加索引
ALTER TABLE `product`
  ADD INDEX IF NOT EXISTS `idx_has_specs` (`has_specs`);

-- ============================================================
-- 7. 修改 Category 表 - 添加规格相关字段
-- ============================================================
ALTER TABLE `category`
  ADD COLUMN IF NOT EXISTS `spec_template_id` INT DEFAULT NULL COMMENT '默认规格模板 ID' AFTER `metadata`,
  ADD INDEX IF NOT EXISTS `idx_spec_template_id` (`spec_template_id`);

-- ============================================================
-- 8. 插入默认规格数据
-- ============================================================

-- 常用规格（颜色）
INSERT INTO `product_spec` (`merchant_id`, `name`, `code`, `type`, `sort_order`, `enabled`) VALUES
(0, '颜色', 'color', 'image', 1, 1),
(0, '尺寸', 'size', 'text', 2, 1),
(0, '型号', 'model', 'text', 3, 1),
(0, '容量', 'capacity', 'text', 4, 1),
(0, '口味', 'flavor', 'text', 5, 1);

-- 颜色的规格值
INSERT INTO `product_spec_value` (`spec_id`, `value`, `code`, `image`, `sort_order`) VALUES
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '红色', 'red', '/images/specs/red.png', 1),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '黄色', 'yellow', '/images/specs/yellow.png', 2),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '蓝色', 'blue', '/images/specs/blue.png', 3),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '绿色', 'green', '/images/specs/green.png', 4),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '黑色', 'black', '/images/specs/black.png', 5),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '白色', 'white', '/images/specs/white.png', 6),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '灰色', 'grey', '/images/specs/grey.png', 7),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='color' AND merchant_id=0 LIMIT 1) AS tmp), '粉色', 'pink', '/images/specs/pink.png', 8);

-- 尺寸的规格值
INSERT INTO `product_spec_value` (`spec_id`, `value`, `code`, `sort_order`) VALUES
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'XS', 'xs', 1),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'S', 's', 2),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'M', 'm', 3),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'L', 'l', 4),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'XL', 'xl', 5),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'XXL', 'xxl', 6),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='size' AND merchant_id=0 LIMIT 1) AS tmp), 'XXXL', 'xxxl', 7);

-- 容量的规格值
INSERT INTO `product_spec_value` (`spec_id`, `value`, `code`, `sort_order`) VALUES
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '50g', '50g', 1),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '100g', '100g', 2),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '200g', '200g', 3),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '500g', '500g', 4),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '1kg', '1kg', 5),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '2kg', '2kg', 6),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='capacity' AND merchant_id=0 LIMIT 1) AS tmp), '5kg', '5kg', 7);

-- 口味的规格值
INSERT INTO `product_spec_value` (`spec_id`, `value`, `code`, `sort_order`) VALUES
((SELECT id FROM (SELECT id FROM product_spec WHERE code='flavor' AND merchant_id=0 LIMIT 1) AS tmp), '鸡肉味', 'chicken', 1),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='flavor' AND merchant_id=0 LIMIT 1) AS tmp), '牛肉味', 'beef', 2),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='flavor' AND merchant_id=0 LIMIT 1) AS tmp), '鱼肉味', 'fish', 3),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='flavor' AND merchant_id=0 LIMIT 1) AS tmp), '羊肉味', 'mutton', 4),
((SELECT id FROM (SELECT id FROM product_spec WHERE code='flavor' AND merchant_id=0 LIMIT 1) AS tmp), '混合味', 'mixed', 5);

-- ============================================================
-- 迁移完成
-- ============================================================
