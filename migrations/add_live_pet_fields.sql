-- ========================================
-- 活体宠物商品功能数据库迁移脚本
-- 创建日期: 2026-04-26
-- 说明: 为 product、product_order、cart 表添加活体宠物相关字段
-- ========================================

-- ========================================
-- 1. product 表新增字段（19个活体宠物信息字段）
-- ========================================

-- 商品类型标识：live_pet（活体宠物） / pet_supplies（宠物用品）
ALTER TABLE product ADD COLUMN pet_type VARCHAR(50) NULL COMMENT '商品类型：live_pet-活体宠物，pet_supplies-宠物用品' AFTER category;

-- 宠物品种
ALTER TABLE product ADD COLUMN pet_breed VARCHAR(100) NULL COMMENT '宠物品种' AFTER pet_type;

-- 宠物性别：male / female
ALTER TABLE product ADD COLUMN pet_gender VARCHAR(10) NULL COMMENT '宠物性别：male-公，female-母' AFTER pet_breed;

-- 出生日期
ALTER TABLE product ADD COLUMN birth_date DATE NULL COMMENT '出生日期' AFTER pet_gender;

-- 疫苗接种记录（TEXT类型，可存储多条记录）
ALTER TABLE product ADD COLUMN vaccination_records TEXT NULL COMMENT '疫苗接种记录' AFTER birth_date;

-- 驱虫记录（TEXT类型，可存储多条记录）
ALTER TABLE product ADD COLUMN deworming_records TEXT NULL COMMENT '驱虫记录' AFTER vaccination_records;

-- 检疫证明（存储证明文件路径或编号）
ALTER TABLE product ADD COLUMN quarantine_certificate VARCHAR(255) NULL COMMENT '检疫证明' AFTER deworming_records;

-- 芯片编号
ALTER TABLE product ADD COLUMN chip_number VARCHAR(50) NULL COMMENT '芯片编号' AFTER quarantine_certificate;

-- 父母信息（血统信息）
ALTER TABLE product ADD COLUMN parent_info TEXT NULL COMMENT '父母信息（血统信息）' AFTER chip_number;

-- 配送方式：logistics-物流配送，pickup-上门自提
ALTER TABLE product ADD COLUMN delivery_method VARCHAR(50) NULL COMMENT '配送方式：logistics-物流配送，pickup-上门自提' AFTER parent_info;

-- 是否绝育
ALTER TABLE product ADD COLUMN neutered BOOLEAN NULL COMMENT '是否绝育' AFTER delivery_method;

-- 血统等级
ALTER TABLE product ADD COLUMN bloodline_grade VARCHAR(50) NULL COMMENT '血统等级' AFTER neutered;

-- 外观描述
ALTER TABLE product ADD COLUMN appearance_description TEXT NULL COMMENT '外观描述' AFTER bloodline_grade;

-- 实物照片（JSON数组格式存储多张照片URL）
ALTER TABLE product ADD COLUMN actual_photos TEXT NULL COMMENT '实物照片（JSON数组格式）' AFTER appearance_description;

-- 短视频URL
ALTER TABLE product ADD COLUMN short_video_url VARCHAR(500) NULL COMMENT '短视频URL' AFTER actual_photos;

-- 详细描述（富文本内容）
ALTER TABLE product ADD COLUMN detailed_description TEXT NULL COMMENT '详细描述' AFTER short_video_url;

-- 体重（kg）
ALTER TABLE product ADD COLUMN weight DECIMAL(10,2) NULL COMMENT '体重（kg）' AFTER detailed_description;

-- 毛色
ALTER TABLE product ADD COLUMN coat_color VARCHAR(50) NULL COMMENT '毛色' AFTER weight;

-- 花纹
ALTER TABLE product ADD COLUMN coat_pattern VARCHAR(50) NULL COMMENT '花纹' AFTER coat_color;

-- ========================================
-- 2. product_order 表新增字段（2个订单相关字段）
-- ========================================

-- 配送方式：logistics-物流配送，pickup-上门自提，pet_specific_logistics-活体宠物专运
ALTER TABLE product_order ADD COLUMN delivery_method VARCHAR(50) NULL COMMENT '配送方式：logistics-物流配送，pickup-上门自提，pet_specific_logistics-活体宠物专运' AFTER logistics_number;

-- 是否为活体宠物订单
ALTER TABLE product_order ADD COLUMN is_live_pet_order BOOLEAN NULL DEFAULT FALSE COMMENT '是否为活体宠物订单' AFTER delivery_method;

-- ========================================
-- 3. cart 表新增字段（1个商品类型字段）
-- ========================================

-- 商品类型标识：用于购物车区分活体宠物和普通商品
ALTER TABLE cart ADD COLUMN pet_type VARCHAR(50) NULL COMMENT '商品类型标识：live_pet-活体宠物，pet_supplies-宠物用品' AFTER quantity;

-- ========================================
-- 迁移完成
-- ========================================
