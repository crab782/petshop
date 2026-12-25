-- ================================================================
-- 数据库查询性能优化脚本
-- Database Query Performance Optimization Script
-- 
-- 任务：13-14 - 数据库查询和性能优化
-- 版本：1.0.0
-- 创建日期：2026-05-02
-- 数据库：MySQL 8.x
-- 说明：添加额外索引优化查询性能
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;
SET NAMES utf8mb4;

-- ================================================================
-- 第一部分：订单相关表索引优化
-- ================================================================

-- 订单统一表索引
ALTER TABLE `order_unified` 
ADD INDEX `idx_order_no` (`order_no`),
ADD INDEX `idx_user_status` (`user_id`, `status`),
ADD INDEX `idx_merchant_status` (`merchant_id`, `status`),
ADD INDEX `idx_created_at` (`created_at`),
ADD INDEX `idx_order_type` (`order_type`);

-- 订单项表索引
ALTER TABLE `order_item` 
ADD INDEX `idx_order_id` (`order_id`),
ADD INDEX `idx_item_type_id` (`item_type`, `item_id`);

-- ================================================================
-- 第二部分：预约相关表索引优化
-- ================================================================

-- 时间段表索引
ALTER TABLE `time_slot` 
ADD INDEX `idx_schedule_id` (`schedule_id`),
ADD INDEX `idx_date` (`slot_date`);

-- 日程表索引
ALTER TABLE `schedule` 
ADD INDEX `idx_merchant_date` (`merchant_id`, `schedule_date`);

-- ================================================================
-- 第三部分：用户行为和分析表索引优化
-- ================================================================

-- 用户行为日志表索引
ALTER TABLE `user_behavior_log` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_behavior_type` (`behavior_type`),
ADD INDEX `idx_created_at` (`created_at`);

-- 用户会话表索引
ALTER TABLE `user_session` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_token` (`token`),
ADD INDEX `idx_expires_at` (`expires_at`);

-- ================================================================
-- 第四部分：消息和通知表索引优化
-- ================================================================

-- 消息表索引
ALTER TABLE `message` 
ADD INDEX `idx_receiver_id` (`receiver_id`),
ADD INDEX `idx_sender_id` (`sender_id`),
ADD INDEX `idx_is_read` (`is_read`),
ADD INDEX `idx_created_at` (`created_at`);

-- 通知表索引
ALTER TABLE `notification` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_type` (`type`),
ADD INDEX `idx_is_read` (`is_read`);

-- ================================================================
-- 第五部分：购物车和收藏表索引优化
-- ================================================================

-- 购物车表索引
ALTER TABLE `cart` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_product_id` (`product_id`);

-- ================================================================
-- 第六部分：支付和退款表索引优化
-- ================================================================

-- 退款申请表索引
ALTER TABLE `refund_application` 
ADD INDEX `idx_order_id` (`order_id`),
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_created_at` (`created_at`);

-- 退款交易表索引
ALTER TABLE `refund_transaction` 
ADD INDEX `idx_refund_id` (`refund_id`),
ADD INDEX `idx_transaction_id` (`transaction_id`);

-- ================================================================
-- 第七部分：评价和反馈表索引优化
-- ================================================================

-- 评价表补充索引
ALTER TABLE `review` 
ADD INDEX `idx_status` (`status`),
ADD INDEX `idx_merchant_created` (`merchant_id`, `created_at`);

-- ================================================================
-- 第八部分：商品SKU和规格表索引优化
-- ================================================================

-- 商品SKU表索引
ALTER TABLE `product_sku` 
ADD INDEX `idx_product_id` (`product_id`),
ADD INDEX `idx_sku_code` (`sku_code`);

-- 商品规格值表索引
ALTER TABLE `product_spec_value` 
ADD INDEX `idx_sku_id` (`sku_id`),
ADD INDEX `idx_spec_id` (`spec_id`);

-- ================================================================
-- 第九部分：会员和积分表索引优化
-- ================================================================

-- 会员表索引
ALTER TABLE `user_membership` 
ADD INDEX `idx_user_id` (`user_id`),
ADD INDEX `idx_level` (`level`),
ADD INDEX `idx_expiry_date` (`expiry_date`);

-- ================================================================
-- 第十部分：系统配置表索引优化
-- ================================================================

-- 系统配置表索引
ALTER TABLE `system_config` 
ADD UNIQUE INDEX `uk_config_key` (`config_key`),
ADD INDEX `idx_category` (`category`);

-- 系统设置表索引
ALTER TABLE `system_settings` 
ADD UNIQUE INDEX `uk_setting_key` (`setting_key`);

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- 索引优化说明
-- ================================================================
-- 
-- 1. 订单相关索引：
--    - order_unified: 添加订单号、用户状态、商家状态、创建时间索引
--    - order_item: 添加订单ID、项目类型ID索引
-- 
-- 2. 预约相关索引：
--    - time_slot: 添加日程ID、日期索引
--    - schedule: 添加商家日期复合索引
-- 
-- 3. 用户行为索引：
--    - user_behavior_log: 添加用户ID、行为类型、创建时间索引
--    - user_session: 添加用户ID、Token、过期时间索引
-- 
-- 4. 消息通知索引：
--    - message: 添加接收者、发送者、已读状态、创建时间索引
--    - notification: 添加用户ID、类型、已读状态索引
-- 
-- 5. 购物车索引：
--    - cart: 添加用户ID、商品ID索引
-- 
-- 6. 支付退款索引：
--    - refund_application: 添加订单ID、用户ID、状态、创建时间索引
--    - refund_transaction: 添加退款ID、交易ID索引
-- 
-- 7. 评价索引：
--    - review: 添加状态、商家创建时间复合索引
-- 
-- 8. 商品SKU索引：
--    - product_sku: 添加商品ID、SKU编码索引
--    - product_spec_value: 添加SKU ID、规格ID索引
-- 
-- 9. 会员索引：
--    - user_membership: 添加用户ID、等级、过期日期索引
-- 
-- 10. 系统配置索引：
--     - system_config: 添加配置键唯一索引、分类索引
--     - system_settings: 添加设置键唯一索引
-- 
-- ================================================================
