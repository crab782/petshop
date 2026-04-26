-- V20250425__add_pet_product_fields.sql
-- 宠物商品增强功能数据库迁移脚本
-- 添加宠物商品相关字段

-- ============================================
-- 1. 为 category 表添加 type 字段
-- ============================================
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'category' 
                      AND COLUMN_NAME = 'type' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `category` ADD COLUMN `type` VARCHAR(20) DEFAULT "NORMAL" COMMENT "分类类型: PET-宠物, NORMAL-普通" AFTER `name`',
    'SELECT "Column type already exists in category table" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 更新 category 表现有数据
UPDATE `category` SET `type` = 'NORMAL' WHERE `type` IS NULL;

-- ============================================
-- 2. 为 product 表添加宠物商品相关字段
-- ============================================

-- 2.1 商品类型字段
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'product_type' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `product_type` VARCHAR(20) DEFAULT "NORMAL" COMMENT "商品类型: PET-宠物, NORMAL-普通"',
    'SELECT "Column product_type already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.2 宠物品种
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_breed' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_breed` VARCHAR(100) COMMENT "宠物品种"',
    'SELECT "Column pet_breed already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.3 宠物性别
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_gender' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_gender` VARCHAR(10) COMMENT "宠物性别"',
    'SELECT "Column pet_gender already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.4 宠物出生日期
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_birth_date' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_birth_date` DATE COMMENT "宠物出生日期"',
    'SELECT "Column pet_birth_date already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.5 疫苗记录
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_vaccine_record' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_vaccine_record` TEXT COMMENT "疫苗记录JSON"',
    'SELECT "Column pet_vaccine_record already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.6 驱虫记录
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_deworming_record' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_deworming_record` TEXT COMMENT "驱虫记录JSON"',
    'SELECT "Column pet_deworming_record already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.7 检疫证明图片URL
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_quarantine_cert' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_quarantine_cert` VARCHAR(500) COMMENT "检疫证明图片URL"',
    'SELECT "Column pet_quarantine_cert already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.8 芯片编号
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_chip_number' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_chip_number` VARCHAR(50) COMMENT "芯片编号"',
    'SELECT "Column pet_chip_number already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.9 父母信息
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_parent_info' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_parent_info` TEXT COMMENT "父母信息"',
    'SELECT "Column pet_parent_info already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.10 交付方式
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_delivery_method' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_delivery_method` VARCHAR(50) COMMENT "交付方式"',
    'SELECT "Column pet_delivery_method already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.11 是否绝育
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_is_neutered' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_is_neutered` BOOLEAN DEFAULT FALSE COMMENT "是否绝育"',
    'SELECT "Column pet_is_neutered already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.12 血统等级
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_bloodline' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_bloodline` VARCHAR(50) COMMENT "血统等级"',
    'SELECT "Column pet_bloodline already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.13 品相描述
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_appearance' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_appearance` TEXT COMMENT "品相描述"',
    'SELECT "Column pet_appearance already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.14 实拍图URL列表
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_photos' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_photos` TEXT COMMENT "实拍图URL列表JSON"',
    'SELECT "Column pet_photos already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.15 短视频URL
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_video' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_video` VARCHAR(500) COMMENT "短视频URL"',
    'SELECT "Column pet_video already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.16 详细介绍
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_description' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_description` TEXT COMMENT "详细介绍"',
    'SELECT "Column pet_description already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.17 体重
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_weight' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_weight` DECIMAL(5,2) COMMENT "体重kg"',
    'SELECT "Column pet_weight already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.18 毛色
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_color' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_color` VARCHAR(50) COMMENT "毛色"',
    'SELECT "Column pet_color already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2.19 花纹
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product' 
                      AND COLUMN_NAME = 'pet_pattern' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product` ADD COLUMN `pet_pattern` VARCHAR(50) COMMENT "花纹"',
    'SELECT "Column pet_pattern already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 更新 product 表现有数据
UPDATE `product` SET `product_type` = 'NORMAL' WHERE `product_type` IS NULL;

-- ============================================
-- 3. 为 product_order 表添加 delivery_method 字段
-- ============================================
SET @column_exists = (SELECT COUNT(*) 
                      FROM INFORMATION_SCHEMA.COLUMNS 
                      WHERE TABLE_NAME = 'product_order' 
                      AND COLUMN_NAME = 'delivery_method' 
                      AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@column_exists = 0, 
    'ALTER TABLE `product_order` ADD COLUMN `delivery_method` VARCHAR(50) COMMENT "交付方式"',
    'SELECT "Column delivery_method already exists in product_order table" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ============================================
-- 4. 添加索引优化查询性能
-- ============================================

-- 为 product 表的 product_type 字段添加索引
SET @index_exists = (SELECT COUNT(*) 
                     FROM INFORMATION_SCHEMA.STATISTICS 
                     WHERE TABLE_NAME = 'product' 
                     AND INDEX_NAME = 'idx_product_type' 
                     AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@index_exists = 0, 
    'CREATE INDEX `idx_product_type` ON `product` (`product_type`)',
    'SELECT "Index idx_product_type already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 为 product 表的 pet_breed 字段添加索引
SET @index_exists = (SELECT COUNT(*) 
                     FROM INFORMATION_SCHEMA.STATISTICS 
                     WHERE TABLE_NAME = 'product' 
                     AND INDEX_NAME = 'idx_product_pet_breed' 
                     AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@index_exists = 0, 
    'CREATE INDEX `idx_product_pet_breed` ON `product` (`pet_breed`)',
    'SELECT "Index idx_product_pet_breed already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 为 category 表的 type 字段添加索引
SET @index_exists = (SELECT COUNT(*) 
                     FROM INFORMATION_SCHEMA.STATISTICS 
                     WHERE TABLE_NAME = 'category' 
                     AND INDEX_NAME = 'idx_category_type' 
                     AND TABLE_SCHEMA = DATABASE());

SET @sql = IF(@index_exists = 0, 
    'CREATE INDEX `idx_category_type` ON `category` (`type`)',
    'SELECT "Index idx_category_type already exists" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
