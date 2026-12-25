-- ================================================================
-- 数据库索引优化脚本
-- Database Index Optimization Script
-- 
-- 任务：14.3 - 数据库优化
-- 版本：1.0.0
-- 创建日期：2026-04-26
-- 数据库：MySQL 8.x
-- 说明：为 ERP 系统相关表创建必要的索引，优化查询性能
-- ================================================================

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 开启事务
START TRANSACTION;

-- 设置字符集
SET NAMES utf8mb4;

-- ================================================================
-- 第一部分：核心业务表索引优化
-- ================================================================

-- ------------------------------
-- 1. 商家表 (merchant) 索引优化
-- ------------------------------
-- 现有索引分析：
-- - PRIMARY KEY: id
-- 需要添加的索引：
-- - status: 商家审核状态查询频繁
-- - email: 登录和唯一性验证
-- - phone: 登录和联系方式查询
-- - created_at: 按注册时间排序和筛选

ALTER TABLE `merchant` 
ADD INDEX `idx_status` (`status`),
ADD UNIQUE INDEX `uk_email` (`email`),
ADD INDEX `idx_phone` (`phone`),
ADD INDEX `idx_created_at` (`created_at`);

-- ------------------------------
-- 2. 服务表 (service) 索引优化
-- ------------------------------
-- 现有索引分析：
-- - PRIMARY KEY: id
-- 需要添加的索引：
-- - merchant_id: 查询商家服务
-- - status: 服务状态筛选
-- - price: 价格排序和筛选
-- - created_at: 按创建时间排序

ALTER TABLE `service` 
ADD INDEX `idx_merchant_id` (`merchant_id`),
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_price` (`price`),
ADD INDEX `idx_created_at` (`created_at`);

-- ------------------------------
-- 3. 商品表 (product) 索引优化
-- ------------------------------
-- 现有索引分析：
-- - PRIMARY KEY: id
-- 需要添加的索引：
-- - merchant_id: 查询商家商品
-- - status: 商品状态筛选
-- - stock: 库存预警查询
-- - price: 价格排序
-- - created_at: 按创建时间排序

ALTER TABLE `product` 
ADD INDEX `idx_merchant_id` (`merchant_id`),
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_stock` (`stock`),
ADD INDEX `idx_price` (`price`),
ADD INDEX `idx_created_at` (`created_at`);

-- ------------------------------
-- 4. 预约表 (appointment) 索引优化
-- ------------------------------
-- 现有索引分析：
-- - PRIMARY KEY: id
-- 需要添加的索引：
-- - user_id: 查询用户预约
-- - merchant_id: 查询商家预约
-- - service_id: 查询服务预约
-- - status: 预约状态筛选
-- - appointment_time: 按预约时间排序
-- - created_at: 按创建时间排序

ALTER TABLE `appointment` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_merchant_id` (`merchant_id`),
ADD INDEX `idx_service_id` (`service_id`),
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_appointment_time` (`appointment_time`),
ADD INDEX `idx_created_at` (`created_at`);

-- 复合索引：常用查询组合
ALTER TABLE `appointment` 
ADD INDEX `idx_merchant_status_time` (`merchant_id`, `status`, `appointment_time`),
ADD INDEX `idx_user_status_time` (`user_id`, `status`, `appointment_time`);

-- ------------------------------
-- 5. 商品订单表 (product_order) 索引优化
-- ------------------------------
-- 现有索引分析：
-- - PRIMARY KEY: id
-- 需要添加的索引：
-- - user_id: 查询用户订单
-- - merchant_id: 查询商家订单
-- - status: 订单状态筛选
-- - created_at: 按下单时间排序

ALTER TABLE `product_order` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_merchant_id` (`merchant_id`),
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_created_at` (`created_at`);

-- 复合索引：常用查询组合
ALTER TABLE `product_order` 
ADD INDEX `idx_user_status_created` (`user_id`, `status`, `created_at`),
ADD INDEX `idx_merchant_status_created` (`merchant_id`, `status`, `created_at`);

-- ------------------------------
-- 6. 商品订单明细表 (product_order_item) 索引优化
-- ------------------------------
ALTER TABLE `product_order_item` 
ADD INDEX `idx_order_id` (`order_id`),
ADD INDEX `idx_product_id` (`product_id`);

-- ------------------------------
-- 7. 评价表 (review) 索引优化
-- ------------------------------
ALTER TABLE `review` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_merchant_id` (`merchant_id`),
ADD INDEX `idx_service_id` (`service_id`),
ADD INDEX `idx_rating` (`rating`),
ADD INDEX `idx_created_at` (`created_at`);

-- 复合索引：查询商家评价
ALTER TABLE `review` 
ADD INDEX `idx_merchant_rating` (`merchant_id`, `rating`);

-- ------------------------------
-- 8. 用户表 (user) 索引优化
-- ------------------------------
ALTER TABLE `user` 
ADD UNIQUE INDEX `uk_email` (`email`),
ADD INDEX `idx_phone` (`phone`),
ADD INDEX `idx_created_at` (`created_at`);

-- ------------------------------
-- 9. 宠物表 (pet) 索引优化
-- ------------------------------
ALTER TABLE `pet` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_type` (`type`);

-- ------------------------------
-- 10. 收藏表 (favorite) 索引优化
-- ------------------------------
ALTER TABLE `favorite` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_merchant_id` (`merchant_id`),
ADD UNIQUE INDEX `uk_user_merchant` (`user_id`, `merchant_id`);

-- ================================================================
-- 第二部分：ERP 系统表索引优化
-- ================================================================

-- ------------------------------
-- 11. 店铺审核表 (shop_audit) 索引优化
-- ------------------------------
-- 已有索引：idx_shop_id, idx_merchant_id, idx_audit_status, idx_audit_type, idx_auditor_id, idx_submitted_at
-- 添加复合索引
ALTER TABLE `shop_audit` 
ADD INDEX `idx_merchant_status` (`merchant_id`, `audit_status`),
ADD INDEX `idx_shop_status_submitted` (`shop_id`, `audit_status`, `submitted_at`);

-- ------------------------------
-- 12. 店铺资质表 (shop_qualification) 索引优化
-- ------------------------------
-- 已有索引：idx_shop_id, idx_merchant_id, idx_qualification_type, idx_verification_status, idx_expiry_date
-- 添加复合索引
ALTER TABLE `shop_qualification` 
ADD INDEX `idx_merchant_expiry` (`merchant_id`, `expiry_date`, `verification_status`);

-- ------------------------------
-- 13. 店铺违规表 (shop_violation) 索引优化
-- ------------------------------
-- 已有索引：idx_shop_id, idx_merchant_id, idx_violation_type, idx_violation_level, idx_status, idx_reporter_id, idx_handler_id, idx_reported_at
-- 添加复合索引
ALTER TABLE `shop_violation` 
ADD INDEX `idx_merchant_status_reported` (`merchant_id`, `status`, `reported_at`),
ADD INDEX `idx_level_status` (`violation_level`, `status`);

-- ------------------------------
-- 14. 商品审核表 (product_audit) 索引优化
-- ------------------------------
-- 已有索引：idx_product_id, idx_merchant_id, idx_audit_status, idx_audit_type, idx_auditor_id, idx_submitted_at
-- 添加复合索引
ALTER TABLE `product_audit` 
ADD INDEX `idx_merchant_status_submitted` (`merchant_id`, `audit_status`, `submitted_at`);

-- ------------------------------
-- 15. 商品分类表 (product_category) 索引优化
-- ------------------------------
-- 已有索引：idx_parent_id, idx_category_code, idx_category_level, idx_is_active, idx_sort_order
-- 添加复合索引
ALTER TABLE `product_category` 
ADD INDEX `idx_parent_active_sort` (`parent_id`, `is_active`, `sort_order`);

-- ------------------------------
-- 16. 商品质量表 (product_quality) 索引优化
-- ------------------------------
-- 已有索引：idx_product_id, idx_merchant_id, idx_quality_status, idx_check_type, idx_inspector_id, idx_check_date
-- 添加复合索引
ALTER TABLE `product_quality` 
ADD INDEX `idx_merchant_checkdate` (`merchant_id`, `check_date`),
ADD INDEX `idx_status_checkdate` (`quality_status`, `check_date`);

-- ------------------------------
-- 17. 供应商表 (supplier) 索引优化
-- ------------------------------
ALTER TABLE `supplier` 
ADD UNIQUE INDEX `uk_supplier_code` (`supplier_code`),
ADD INDEX `idx_supplier_type` (`supplier_type`),
ADD INDEX `idx_credit_rating` (`credit_rating`),
ADD INDEX `idx_cooperation_status` (`cooperation_status`);

-- ------------------------------
-- 18. 采购订单表 (purchase_order) 索引优化
-- ------------------------------
-- 如果存在采购订单表
-- ALTER TABLE `purchase_order` 
-- ADD INDEX `idx_supplier_id` (`supplier_id`),
-- ADD INDEX `idx_merchant_id` (`merchant_id`),
-- ADD INDEX `idx_status` (`status`),
-- ADD INDEX `idx_order_date` (`order_date`);

-- ================================================================
-- 第三部分：BI 决策支持表索引优化
-- ================================================================

-- ------------------------------
-- 19. CRM 客户表索引优化
-- ------------------------------
-- 如果存在 CRM 客户表
-- ALTER TABLE `crm_customer` 
-- ADD INDEX `idx_user_id` (`user_id`),
-- ADD INDEX `idx_level` (`level`),
-- ADD INDEX `idx_status` (`status`);

-- ------------------------------
-- 20. CRM 会员表索引优化
-- ------------------------------
-- ALTER TABLE `crm_member` 
-- ADD INDEX `idx_customer_id` (`customer_id`),
-- ADD INDEX `idx_level` (`level`),
-- ADD INDEX `idx_expiry_date` (`expiry_date`);

-- ================================================================
-- 第四部分：HIS 医疗系统表索引优化
-- ================================================================

-- ------------------------------
-- 21. 医疗记录表索引优化
-- ------------------------------
-- 如果存在医疗记录表
-- ALTER TABLE `his_medical_record` 
-- ADD INDEX `idx_pet_id` (`pet_id`),
-- ADD INDEX `idx_user_id` (`user_id`),
-- ADD INDEX `idx_merchant_id` (`merchant_id`),
-- ADD INDEX `idx_created_at` (`created_at`);

-- ------------------------------
-- 22. 检查表索引优化
-- ------------------------------
-- ALTER TABLE `his_examination` 
-- ADD INDEX `idx_medical_record_id` (`medical_record_id`),
-- ADD INDEX `idx_item_type` (`item_type`);

-- ------------------------------
-- 23. 药品表索引优化
-- ------------------------------
-- ALTER TABLE `his_drug` 
-- ADD INDEX `idx_category_id` (`category_id`),
-- ADD INDEX `idx_status` (`status`),
-- ADD INDEX `idx_stock` (`stock`);

-- ================================================================
-- 第五部分：索引性能验证
-- ================================================================

-- 验证索引创建成功
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    SEQ_IN_INDEX,
    NON_UNIQUE
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = 'petshop'
  AND TABLE_NAME IN (
      'merchant', 'service', 'product', 'appointment', 
      'product_order', 'product_order_item', 'review', 
      'user', 'pet', 'favorite',
      'shop_audit', 'shop_qualification', 'shop_violation',
      'product_audit', 'product_category', 'product_quality',
      'supplier'
  )
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- 提交事务
COMMIT;

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- 索引优化说明
-- ================================================================
-- 
-- 1. 核心业务表索引：
--    - merchant: 添加 status, email, phone, created_at 索引
--    - service: 添加 merchant_id, status, price, created_at 索引
--    - product: 添加 merchant_id, status, stock, price, created_at 索引
--    - appointment: 添加 user_id, merchant_id, service_id, status, appointment_time 索引及复合索引
--    - product_order: 添加 user_id, merchant_id, status, created_at 索引及复合索引
--    - review: 添加 user_id, merchant_id, service_id, rating, created_at 索引
-- 
-- 2. ERP 系统表索引：
--    - shop_audit: 添加 merchant_id, audit_status 复合索引
--    - shop_qualification: 添加 merchant_id, expiry_date 复合索引
--    - shop_violation: 添加 merchant_id, status, reported_at 复合索引
--    - product_audit: 添加 merchant_id, audit_status, submitted_at 复合索引
--    - product_quality: 添加 merchant_id, check_date 复合索引
-- 
-- 3. 索引使用建议：
--    - 使用 EXPLAIN 分析查询计划
--    - 避免在索引列上使用函数
--    - 避免在索引列上进行计算
--    - 注意最左前缀原则
--    - 定期分析和优化表
-- 
-- ================================================================
