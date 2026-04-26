-- =====================================================
-- CRM 系统初始化数据 - 会员等级
-- 创建时间：2026-04-26
-- 说明：初始化默认会员等级数据
-- =====================================================

USE cg;

-- 清空现有数据 (可选，生产环境请谨慎使用)
-- TRUNCATE TABLE crm_member_level;

-- 插入默认会员等级数据
INSERT INTO `crm_member_level` (`name`, `level_code`, `description`, `min_consumption`, `min_points`, `discount_rate`, `points_rate`, `privileges`, `sort`, `status`) VALUES
('普通会员', 'V1', '基础会员等级，注册即可成为', 0.00, 0, 1.00, 1.00, 
 '{"discount": "无折扣", "points_multiplier": 1.0, "birthday_bonus": 100, "free_shipping": false, "exclusive_service": false}', 
 1, 'enabled'),
 
('白银会员', 'V2', '累计消费满 1000 元或积分达 1000 分', 1000.00, 1000, 0.95, 1.20, 
 '{"discount": "95 折", "points_multiplier": 1.2, "birthday_bonus": 200, "free_shipping": true, "exclusive_service": false}', 
 2, 'enabled'),
 
('黄金会员', 'V3', '累计消费满 5000 元或积分达 5000 分', 5000.00, 5000, 0.90, 1.50, 
 '{"discount": "9 折", "points_multiplier": 1.5, "birthday_bonus": 500, "free_shipping": true, "exclusive_service": true}', 
 3, 'enabled'),
 
('铂金会员', 'V4', '累计消费满 10000 元或积分达 10000 分', 10000.00, 10000, 0.85, 1.80, 
 '{"discount": "85 折", "points_multiplier": 1.8, "birthday_bonus": 1000, "free_shipping": true, "exclusive_service": true, "priority_booking": true}', 
 4, 'enabled'),
 
('钻石会员', 'V5', '累计消费满 20000 元或积分达 20000 分', 20000.00, 20000, 0.80, 2.00, 
 '{"discount": "8 折", "points_multiplier": 2.0, "birthday_bonus": 2000, "free_shipping": true, "exclusive_service": true, "priority_booking": true, "vip_room": true}', 
 5, 'enabled');

-- 显示插入结果
SELECT '会员等级初始化完成！' AS message;
SELECT id, name, level_code, min_consumption, discount_rate, points_rate, status 
FROM crm_member_level 
ORDER BY sort;
