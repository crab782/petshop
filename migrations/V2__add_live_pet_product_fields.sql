-- 活体宠物商品区分功能字段迁移脚本
-- 添加product_type、delivery_type、live_pet_info等字段，用于区分活体宠物与宠物周边商品

-- ========================================
-- product 表新增字段
-- ========================================

-- 添加product_type字段（商品类型：live_pet=活体宠物, pet_supply=宠物周边）
ALTER TABLE `product`
ADD COLUMN `product_type` VARCHAR(20) NOT NULL DEFAULT 'pet_supply' COMMENT '商品类型: live_pet=活体宠物, pet_supply=宠物周边' AFTER `category`;

-- 添加delivery_type字段（配送方式：express=快递, special=专用物流, pickup=自提）
ALTER TABLE `product`
ADD COLUMN `delivery_type` VARCHAR(50) DEFAULT NULL COMMENT '配送方式: express=快递, special=专用物流, pickup=自提' AFTER `product_type`;

-- 添加live_pet_info字段（活体宠物专用信息，JSON格式存储品种、年龄、性别、健康状况等）
ALTER TABLE `product`
ADD COLUMN `live_pet_info` TEXT DEFAULT NULL COMMENT '活体宠物专用信息(JSON格式)' AFTER `delivery_type`;

-- 为product_type字段添加索引
CREATE INDEX `idx_product_type` ON `product` (`product_type`);

-- ========================================
-- category 表新增字段
-- ========================================

-- 添加category_type字段（分类维度：live_pet=活体宠物, pet_supply=宠物周边, mixed=通用）
ALTER TABLE `category`
ADD COLUMN `category_type` VARCHAR(20) NOT NULL DEFAULT 'mixed' COMMENT '分类维度: live_pet=活体宠物, pet_supply=宠物周边, mixed=通用' AFTER `sort`;

-- 为category_type字段添加索引
CREATE INDEX `idx_category_type` ON `category` (`category_type`);

-- ========================================
-- product_order 表新增字段
-- ========================================

-- 添加order_type字段（订单类型：live_pet=活体宠物订单, pet_supply=宠物周边订单）
ALTER TABLE `product_order`
ADD COLUMN `order_type` VARCHAR(20) DEFAULT NULL COMMENT '订单类型: live_pet=活体宠物订单, pet_supply=宠物周边订单' AFTER `total_price`;

-- 添加delivery_type字段（配送方式：与商品表保持一致）
ALTER TABLE `product_order`
ADD COLUMN `delivery_type` VARCHAR(50) DEFAULT NULL COMMENT '配送方式: express=快递, special=专用物流, pickup=自提' AFTER `order_type`;

-- 为order_type字段添加索引
CREATE INDEX `idx_order_type` ON `product_order` (`order_type`);

-- ========================================
-- product_order_item 表新增字段
-- ========================================

-- 添加product_type字段（商品类型：便于订单明细快速识别活体宠物商品）
ALTER TABLE `product_order_item`
ADD COLUMN `product_type` VARCHAR(20) DEFAULT NULL COMMENT '商品类型: live_pet=活体宠物, pet_supply=宠物周边' AFTER `price`;

-- ========================================
-- 现有数据默认值处理
-- ========================================

-- 将现有商品的product_type默认设置为pet_supply（宠物周边）
UPDATE `product` SET `product_type` = 'pet_supply' WHERE `product_type` IS NULL;

-- 将现有分类的category_type默认设置为mixed（通用）
UPDATE `category` SET `category_type` = 'mixed' WHERE `category_type` IS NULL;
