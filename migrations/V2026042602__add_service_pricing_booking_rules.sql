-- 服务定价与预约规则增强
-- 创建日期：2026-04-26
-- 描述：添加服务定价策略和预约规则相关字段

-- 为 service 表添加定价策略字段
ALTER TABLE `service` 
ADD COLUMN `base_price` DECIMAL(10,2) DEFAULT NULL COMMENT '基础价格' AFTER `equipment`,
ADD COLUMN `member_price` DECIMAL(10,2) DEFAULT NULL COMMENT '会员价格' AFTER `base_price`,
ADD COLUMN `time_period_prices` TEXT DEFAULT NULL COMMENT '时段价格配置（JSON 格式）' AFTER `member_price`,
ADD COLUMN `booking_rules` TEXT DEFAULT NULL COMMENT '预约规则配置（JSON 格式）' AFTER `time_period_prices`,
ADD COLUMN `advance_booking_hours` INT DEFAULT 24 COMMENT '提前预约时间（小时）' AFTER `booking_rules`,
ADD COLUMN `cancellation_policy` VARCHAR(20) DEFAULT 'free' COMMENT '取消政策：free-免费取消，partial-部分扣款，non_refundable-不可取消' AFTER `advance_booking_hours`,
ADD COLUMN `cancellation_fee_rate` DECIMAL(3,2) DEFAULT 0.00 COMMENT '取消费率（0-1 之间）' AFTER `cancellation_policy`;

-- 添加索引以优化查询性能
ALTER TABLE `service` 
ADD INDEX `idx_status_category` (`status`, `category`),
ADD INDEX `idx_merchant_status` (`merchant_id`, `status`);

-- 更新现有服务的基础价格（如果没有设置）
UPDATE `service` SET `base_price` = `price` WHERE `base_price` IS NULL AND `price` IS NOT NULL;

-- 添加注释
ALTER TABLE `service` 
MODIFY COLUMN `base_price` DECIMAL(10,2) DEFAULT NULL COMMENT '基础价格（标准定价）',
MODIFY COLUMN `member_price` DECIMAL(10,2) DEFAULT NULL COMMENT '会员价格（会员专享价）',
MODIFY COLUMN `time_period_prices` TEXT DEFAULT NULL COMMENT '时段价格配置，JSON 格式：[{"period":"weekday","startTime":"09:00","endTime":"18:00","priceMultiplier":1.0}]',
MODIFY COLUMN `booking_rules` TEXT DEFAULT NULL COMMENT '预约规则配置，JSON 格式：{"minAdvanceHours":2,"maxAdvanceDays":30,"allowSameDayBooking":false,"restDays":[0,6]}',
MODIFY COLUMN `advance_booking_hours` INT DEFAULT 24 COMMENT '需要提前多少小时预约',
MODIFY COLUMN `cancellation_policy` VARCHAR(20) DEFAULT 'free' COMMENT '取消政策：free-免费取消，partial-部分扣款，non_refundable-不可取消',
MODIFY COLUMN `cancellation_fee_rate` DECIMAL(3,2) DEFAULT 0.00 COMMENT '取消费率，0-1 之间，例如 0.5 表示扣除 50%';
