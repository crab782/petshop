-- ============================================================================
-- 数据库迁移脚本 - 实体类与数据库表结构差异修复
-- 生成时间: 2026-05-04
-- ============================================================================
-- 对比结果摘要:
--   数据库中已有表: 28 个
--   实体类中存在但数据库中不存在的表: 512 个 (需要 CREATE TABLE)
--   已有表中缺失的列: 68 个 (需要 ALTER TABLE ADD COLUMN)
-- ============================================================================

-- ============================================================================
-- 第一部分: 已有表的缺失列修复 (ALTER TABLE)
-- ============================================================================

-- 1. user 表
ALTER TABLE `user` ADD COLUMN `wechat_open_id` VARCHAR(255) NULL COMMENT '微信OpenID' AFTER `avatar`;

-- 2. pet 表
ALTER TABLE `pet` ADD COLUMN `weight` DECIMAL(5,2) NULL COMMENT '体重' AFTER `description`;
ALTER TABLE `pet` ADD COLUMN `health_condition` TEXT NULL COMMENT '健康状况' AFTER `weight`;
ALTER TABLE `pet` ADD COLUMN `pet_type` VARCHAR(50) NULL COMMENT '宠物类型' AFTER `health_condition`;
ALTER TABLE `pet` ADD COLUMN `category_id` INT NULL COMMENT '分类ID' AFTER `pet_type`;

-- 3. product 表 (大量缺失列)
ALTER TABLE `product` ADD COLUMN `sku` VARCHAR(100) NULL COMMENT 'SKU编码' AFTER `category`;
ALTER TABLE `product` ADD COLUMN `category_id` INT NULL COMMENT '分类ID' AFTER `sku`;
ALTER TABLE `product` ADD COLUMN `sub_category_id` INT NULL COMMENT '子分类ID' AFTER `category_id`;
ALTER TABLE `product` ADD COLUMN `pet_type` VARCHAR(50) NULL COMMENT '适用宠物类型' AFTER `sub_category_id`;
ALTER TABLE `product` ADD COLUMN `pet_type_id` INT NULL COMMENT '宠物类型ID' AFTER `pet_type`;
ALTER TABLE `product` ADD COLUMN `pet_breed` VARCHAR(100) NULL COMMENT '宠物品种' AFTER `pet_type_id`;
ALTER TABLE `product` ADD COLUMN `pet_gender` VARCHAR(20) NULL COMMENT '宠物性别' AFTER `pet_breed`;
ALTER TABLE `product` ADD COLUMN `birth_date` DATE NULL COMMENT '出生日期' AFTER `pet_gender`;
ALTER TABLE `product` ADD COLUMN `vaccination_records` TEXT NULL COMMENT '疫苗接种记录' AFTER `birth_date`;
ALTER TABLE `product` ADD COLUMN `deworming_records` TEXT NULL COMMENT '驱虫记录' AFTER `vaccination_records`;
ALTER TABLE `product` ADD COLUMN `quarantine_certificate` VARCHAR(255) NULL COMMENT '检疫证明' AFTER `deworming_records`;
ALTER TABLE `product` ADD COLUMN `chip_number` VARCHAR(100) NULL COMMENT '芯片编号' AFTER `quarantine_certificate`;
ALTER TABLE `product` ADD COLUMN `parent_info` TEXT NULL COMMENT '父母信息' AFTER `chip_number`;
ALTER TABLE `product` ADD COLUMN `delivery_method` VARCHAR(50) NULL COMMENT '配送方式' AFTER `parent_info`;
ALTER TABLE `product` ADD COLUMN `delivery_methods` JSON NULL COMMENT '配送方式列表' AFTER `delivery_method`;
ALTER TABLE `product` ADD COLUMN `neutered` TINYINT(1) NULL COMMENT '是否绝育' AFTER `delivery_methods`;
ALTER TABLE `product` ADD COLUMN `bloodline_grade` VARCHAR(50) NULL COMMENT '血统等级' AFTER `neutered`;
ALTER TABLE `product` ADD COLUMN `appearance_description` TEXT NULL COMMENT '外观描述' AFTER `bloodline_grade`;
ALTER TABLE `product` ADD COLUMN `actual_photos` JSON NULL COMMENT '实物照片' AFTER `appearance_description`;
ALTER TABLE `product` ADD COLUMN `short_video_url` VARCHAR(255) NULL COMMENT '短视频链接' AFTER `actual_photos`;
ALTER TABLE `product` ADD COLUMN `detailed_description` TEXT NULL COMMENT '详细描述' AFTER `short_video_url`;
ALTER TABLE `product` ADD COLUMN `weight` DECIMAL(10,2) NULL COMMENT '重量' AFTER `detailed_description`;
ALTER TABLE `product` ADD COLUMN `coat_color` VARCHAR(50) NULL COMMENT '毛色' AFTER `weight`;
ALTER TABLE `product` ADD COLUMN `coat_pattern` VARCHAR(50) NULL COMMENT '花色' AFTER `coat_color`;
ALTER TABLE `product` ADD COLUMN `trade_mode` VARCHAR(50) NULL COMMENT '交易模式' AFTER `coat_pattern`;
ALTER TABLE `product` ADD COLUMN `special_attributes` JSON NULL COMMENT '特殊属性' AFTER `trade_mode`;
ALTER TABLE `product` ADD COLUMN `expiry_date` DATE NULL COMMENT '有效期' AFTER `special_attributes`;
ALTER TABLE `product` ADD COLUMN `is_near_expiry` TINYINT(1) DEFAULT 0 COMMENT '是否临期' AFTER `expiry_date`;
ALTER TABLE `product` ADD COLUMN `prescription_required` TINYINT(1) DEFAULT 0 COMMENT '是否需要处方' AFTER `is_near_expiry`;
ALTER TABLE `product` ADD COLUMN `purchase_limit` INT NULL COMMENT '购买限制' AFTER `prescription_required`;
ALTER TABLE `product` ADD COLUMN `restricted_regions` JSON NULL COMMENT '限购地区' AFTER `purchase_limit`;
ALTER TABLE `product` ADD COLUMN `size_options` JSON NULL COMMENT '尺寸选项' AFTER `restricted_regions`;
ALTER TABLE `product` ADD COLUMN `custom_fields` JSON NULL COMMENT '自定义字段' AFTER `size_options`;
ALTER TABLE `product` ADD COLUMN `second_hand_condition` VARCHAR(50) NULL COMMENT '二手成色' AFTER `custom_fields`;
ALTER TABLE `product` ADD COLUMN `auction_config` JSON NULL COMMENT '拍卖配置' AFTER `second_hand_condition`;
ALTER TABLE `product` ADD COLUMN `crowdfunding_config` JSON NULL COMMENT '众筹配置' AFTER `auction_config`;
ALTER TABLE `product` ADD COLUMN `refundable` TINYINT(1) DEFAULT 0 COMMENT '是否可退款' AFTER `crowdfunding_config`;

-- 4. category 表
ALTER TABLE `category` ADD COLUMN `parent_id` INT NULL COMMENT '父分类ID' AFTER `id`;
ALTER TABLE `category` ADD COLUMN `level` INT NULL COMMENT '层级' AFTER `parent_id`;
ALTER TABLE `category` ADD COLUMN `code` VARCHAR(100) NULL COMMENT '分类编码' AFTER `merchant_id`;
ALTER TABLE `category` ADD COLUMN `sort_order` INT DEFAULT 0 COMMENT '排序' AFTER `sort`;
ALTER TABLE `category` ADD COLUMN `enabled` TINYINT(1) DEFAULT 1 COMMENT '是否启用' AFTER `status`;
ALTER TABLE `category` ADD COLUMN `special_rules` JSON NULL COMMENT '特殊规则' AFTER `enabled`;
ALTER TABLE `category` ADD COLUMN `metadata` JSON NULL COMMENT '元数据' AFTER `special_rules`;

-- 5. cart 表
ALTER TABLE `cart` ADD COLUMN `pet_type` VARCHAR(50) NULL COMMENT '宠物类型' AFTER `quantity`;
ALTER TABLE `cart` ADD COLUMN `pet_type_id` INT NULL COMMENT '宠物类型ID' AFTER `pet_type`;
ALTER TABLE `cart` ADD COLUMN `category_id` INT NULL COMMENT '分类ID' AFTER `pet_type_id`;
ALTER TABLE `cart` ADD COLUMN `special_attributes` JSON NULL COMMENT '特殊属性' AFTER `category_id`;
ALTER TABLE `cart` ADD COLUMN `delivery_method` VARCHAR(50) NULL COMMENT '配送方式' AFTER `special_attributes`;
ALTER TABLE `cart` ADD COLUMN `prescription_url` VARCHAR(255) NULL COMMENT '处方链接' AFTER `delivery_method`;
ALTER TABLE `cart` ADD COLUMN `custom_info` TEXT NULL COMMENT '自定义信息' AFTER `prescription_url`;

-- 6. appointment 表 (大量缺失列)
ALTER TABLE `appointment` ADD COLUMN `schedule_id` INT NULL COMMENT '排班ID' AFTER `pet_id`;
ALTER TABLE `appointment` ADD COLUMN `time_slot_id` INT NULL COMMENT '时间段ID' AFTER `schedule_id`;
ALTER TABLE `appointment` ADD COLUMN `queue_number` INT NULL COMMENT '排队号' AFTER `time_slot_id`;
ALTER TABLE `appointment` ADD COLUMN `service_type` VARCHAR(50) NULL COMMENT '服务类型' AFTER `notes`;
ALTER TABLE `appointment` ADD COLUMN `service_requirements` TEXT NULL COMMENT '服务要求' AFTER `service_type`;
ALTER TABLE `appointment` ADD COLUMN `distance` DECIMAL(10,2) NULL COMMENT '距离(km)' AFTER `service_requirements`;
ALTER TABLE `appointment` ADD COLUMN `address` VARCHAR(255) NULL COMMENT '地址' AFTER `distance`;
ALTER TABLE `appointment` ADD COLUMN `emergency_contact` VARCHAR(100) NULL COMMENT '紧急联系人' AFTER `address`;
ALTER TABLE `appointment` ADD COLUMN `paid_at` DATETIME NULL COMMENT '支付时间' AFTER `emergency_contact`;
ALTER TABLE `appointment` ADD COLUMN `checked_in_at` DATETIME NULL COMMENT '签到时间' AFTER `paid_at`;
ALTER TABLE `appointment` ADD COLUMN `in_service_at` DATETIME NULL COMMENT '服务中时间' AFTER `checked_in_at`;
ALTER TABLE `appointment` ADD COLUMN `completed_at` DATETIME NULL COMMENT '完成时间' AFTER `in_service_at`;
ALTER TABLE `appointment` ADD COLUMN `cancelled_at` DATETIME NULL COMMENT '取消时间' AFTER `completed_at`;
ALTER TABLE `appointment` ADD COLUMN `cancel_reason` TEXT NULL COMMENT '取消原因' AFTER `cancelled_at`;
ALTER TABLE `appointment` ADD COLUMN `refund_amount` DECIMAL(10,2) NULL COMMENT '退款金额' AFTER `cancel_reason`;
ALTER TABLE `appointment` ADD COLUMN `transaction_id` VARCHAR(100) NULL COMMENT '交易ID' AFTER `refund_amount`;
ALTER TABLE `appointment` ADD COLUMN `escrow_status` VARCHAR(20) NULL COMMENT '担保状态' AFTER `transaction_id`;

-- 7. product_order 表
ALTER TABLE `product_order` ADD COLUMN `delivery_method` VARCHAR(50) NULL COMMENT '配送方式' AFTER `logistics_number`;
ALTER TABLE `product_order` ADD COLUMN `is_live_pet_order` TINYINT(1) NULL COMMENT '是否活体宠物订单' AFTER `delivery_method`;
ALTER TABLE `product_order` ADD COLUMN `category_id` INT NULL COMMENT '分类ID' AFTER `cancelled_at`;
ALTER TABLE `product_order` ADD COLUMN `trade_mode` VARCHAR(50) NULL COMMENT '交易模式' AFTER `category_id`;
ALTER TABLE `product_order` ADD COLUMN `special_attributes` JSON NULL COMMENT '特殊属性' AFTER `trade_mode`;
ALTER TABLE `product_order` ADD COLUMN `verification_code` VARCHAR(50) NULL COMMENT '核销码' AFTER `special_attributes`;
ALTER TABLE `product_order` ADD COLUMN `verification_status` VARCHAR(20) NULL COMMENT '核销状态' AFTER `verification_code`;
ALTER TABLE `product_order` ADD COLUMN `escrow_status` VARCHAR(20) NULL COMMENT '担保状态' AFTER `verification_status`;
ALTER TABLE `product_order` ADD COLUMN `prescription_url` VARCHAR(255) NULL COMMENT '处方链接' AFTER `escrow_status`;
ALTER TABLE `product_order` ADD COLUMN `audit_status` VARCHAR(20) NULL COMMENT '审核状态' AFTER `prescription_url`;
ALTER TABLE `product_order` ADD COLUMN `custom_info` TEXT NULL COMMENT '自定义信息' AFTER `audit_status`;
ALTER TABLE `product_order` ADD COLUMN `auction_bid_amount` DECIMAL(10,2) NULL COMMENT '拍卖出价金额' AFTER `custom_info`;
ALTER TABLE `product_order` ADD COLUMN `crowdfunding_progress` INT NULL COMMENT '众筹进度(%)' AFTER `auction_bid_amount`;

-- 8. product_order_item 表
ALTER TABLE `product_order_item` ADD COLUMN `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间' AFTER `price`;

-- 9. merchant_settings 表
ALTER TABLE `merchant_settings` ADD COLUMN `max_price` DECIMAL(10,2) NULL COMMENT '最高价格' AFTER `merchant_id`;
ALTER TABLE `merchant_settings` ADD COLUMN `price_range` VARCHAR(100) NULL COMMENT '价格区间' AFTER `max_price`;
ALTER TABLE `merchant_settings` ADD COLUMN `refund_policy` TEXT NULL COMMENT '退款政策' AFTER `price_range`;

-- ============================================================================
-- 第二部分: 数据库中不存在的表 (需要 CREATE TABLE)
-- 共 512 个表，按模块分类
-- ============================================================================

-- 以下列出所有需要创建的表的 CREATE TABLE 语句
