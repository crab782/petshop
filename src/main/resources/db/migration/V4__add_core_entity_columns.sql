-- V4: 为核心表补充实体类中存在但表结构缺失的字段
SET NAMES utf8mb4;




ALTER TABLE `announcement` ADD COLUMN `is_pinned` TINYINT(1) DEFAULT 0;

ALTER TABLE `appointment` ADD COLUMN `schedule_id` INT DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `time_slot_id` INT DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `queue_number` INT DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `service_type` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `service_requirements` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `distance` DOUBLE DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `address` TEXT;
ALTER TABLE `appointment` ADD COLUMN `emergency_contact` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `paid_at` DATETIME DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `checked_in_at` DATETIME DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `in_service_at` DATETIME DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `completed_at` DATETIME DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `cancelled_at` DATETIME DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `cancel_reason` TEXT;
ALTER TABLE `appointment` ADD COLUMN `refund_amount` DECIMAL(18,2) DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `transaction_id` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `appointment` ADD COLUMN `escrow_status` VARCHAR(255) DEFAULT NULL;

ALTER TABLE `cart` ADD COLUMN `pet_type` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `cart` ADD COLUMN `pet_type_id` INT DEFAULT NULL;
ALTER TABLE `cart` ADD COLUMN `category_id` INT DEFAULT NULL;
ALTER TABLE `cart` ADD COLUMN `special_attributes` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `cart` ADD COLUMN `delivery_method` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `cart` ADD COLUMN `prescription_url` VARCHAR(500) DEFAULT NULL;
ALTER TABLE `cart` ADD COLUMN `custom_info` VARCHAR(255) DEFAULT NULL;

ALTER TABLE `category` ADD COLUMN `parent_id` INT DEFAULT NULL;
ALTER TABLE `category` ADD COLUMN `level` INT DEFAULT NULL;
ALTER TABLE `category` ADD COLUMN `code` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `category` ADD COLUMN `sort_order` INT DEFAULT NULL;
ALTER TABLE `category` ADD COLUMN `enabled` TINYINT(1) DEFAULT 0;
ALTER TABLE `category` ADD COLUMN `special_rules` TEXT;
ALTER TABLE `category` ADD COLUMN `metadata` VARCHAR(255) DEFAULT NULL;





ALTER TABLE `merchant_settings` ADD COLUMN `discount_rate` INT DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `min_price` DECIMAL(18,2) DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `max_price` DECIMAL(18,2) DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `price_range` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `appointment_advance_time` INT DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `appointment_cancel_time` INT DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `max_appointments_per_day` INT DEFAULT NULL;
ALTER TABLE `merchant_settings` ADD COLUMN `auto_confirm` TINYINT(1) DEFAULT 0;
ALTER TABLE `merchant_settings` ADD COLUMN `refund_policy` VARCHAR(255) DEFAULT NULL;




ALTER TABLE `pet` ADD COLUMN `weight` DECIMAL(10,4) DEFAULT NULL;
ALTER TABLE `pet` ADD COLUMN `health_condition` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `pet` ADD COLUMN `pet_type` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `pet` ADD COLUMN `category_id` INT DEFAULT NULL;

ALTER TABLE `product` ADD COLUMN `sku` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `category_id` INT DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `sub_category_id` INT DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `pet_type` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `pet_type_id` INT DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `pet_breed` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `pet_gender` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `birth_date` DATE DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `vaccination_records` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `deworming_records` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `quarantine_certificate` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `chip_number` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `parent_info` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `delivery_method` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `delivery_methods` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `neutered` TINYINT(1) DEFAULT 0;
ALTER TABLE `product` ADD COLUMN `bloodline_grade` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `appearance_description` TEXT;
ALTER TABLE `product` ADD COLUMN `actual_photos` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `short_video_url` VARCHAR(500) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `detailed_description` TEXT;
ALTER TABLE `product` ADD COLUMN `weight` DECIMAL(10,4) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `coat_color` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `coat_pattern` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `trade_mode` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `special_attributes` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `expiry_date` DATE DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `is_near_expiry` TINYINT(1) DEFAULT 0;
ALTER TABLE `product` ADD COLUMN `prescription_required` TINYINT(1) DEFAULT 0;
ALTER TABLE `product` ADD COLUMN `purchase_limit` INT DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `restricted_regions` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `size_options` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `custom_fields` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `second_hand_condition` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `auction_config` TEXT;
ALTER TABLE `product` ADD COLUMN `crowdfunding_config` TEXT;
ALTER TABLE `product` ADD COLUMN `refundable` TINYINT(1) DEFAULT 0;

ALTER TABLE `product_order` ADD COLUMN `delivery_method` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `is_live_pet_order` TINYINT(1) DEFAULT 0;
ALTER TABLE `product_order` ADD COLUMN `category_id` INT DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `trade_mode` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `special_attributes` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `verification_code` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `verification_status` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `escrow_status` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `prescription_url` VARCHAR(500) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `audit_status` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `custom_info` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `auction_bid_amount` DECIMAL(18,2) DEFAULT NULL;
ALTER TABLE `product_order` ADD COLUMN `crowdfunding_progress` INT DEFAULT NULL;

ALTER TABLE `product_order_item` ADD COLUMN `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP;





ALTER TABLE `service` ADD COLUMN `service_type` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `max_capacity` INT DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `available_capacity` INT DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `distance` DOUBLE DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `requirements` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `equipment` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `cancellation_policy` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `cancellation_fee_rate` DECIMAL(10,4) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `booking_rules` TEXT;
ALTER TABLE `service` ADD COLUMN `base_price` DECIMAL(18,2) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `member_price` DECIMAL(18,2) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `time_period_prices` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `service` ADD COLUMN `advance_booking_hours` INT DEFAULT NULL;



ALTER TABLE `user` ADD COLUMN `wechat_open_id` VARCHAR(255) DEFAULT NULL;
