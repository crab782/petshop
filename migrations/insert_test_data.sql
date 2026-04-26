-- =====================================================
-- 宠物服务平台 - CRM 系统测试数据插入脚本
-- 创建时间：2026-04-26
-- 说明：插入完整的测试数据，覆盖各种业务场景
-- 使用：INSERT IGNORE 避免重复插入
-- 使用方法：mysql -u root -p cg < insert_test_data.sql
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

USE `cg`;

-- =====================================================
-- 测试数据说明
-- =====================================================
/*
测试数据覆盖场景：
1. 用户管理：10+ 用户，包含不同状态和风险等级
2. 会员管理：所有等级，每个等级 5+ 会员
3. 营销管理：不同状态的活动和优惠券
4. 客户服务：5+ 客服，不同状态的工单
5. 口碑管理：不同评分和状态的评价
6. 边界值和异常数据
*/

SELECT '========================================' AS '';
SELECT '开始插入测试数据...' AS '步骤';
SELECT '========================================' AS '';

-- =====================================================
-- 1. 用户管理测试数据
-- =====================================================
SELECT '正在插入：用户档案数据...' AS '插入数据';

-- 插入测试用户档案（10+ 用户，包含不同状态和风险等级）
INSERT IGNORE INTO `crm_user_profile` 
(`user_id`, `nickname`, `gender`, `birthday`, `avatar`, `phone`, `email`, 
 `total_consumption`, `order_count`, `last_order_time`, `member_level`, 
 `points`, `risk_level`, `churn_risk`) VALUES
-- 低风险活跃用户
(1, '张三', 'male', '1990-05-15', '/avatar/1.jpg', '13800138001', 'zhangsan@example.com',
 15000.00, 25, NOW() - INTERVAL 5 DAY, '黄金会员', 3500, 'low', 'low'),
 
(2, '李四', 'female', '1992-08-20', '/avatar/2.jpg', '13800138002', 'lisi@example.com',
 8000.00, 15, NOW() - INTERVAL 3 DAY, '白银会员', 1800, 'low', 'low'),
 
(3, '王五', 'male', '1988-12-10', '/avatar/3.jpg', '13800138003', 'wangwu@example.com',
 25000.00, 40, NOW() - INTERVAL 1 DAY, '铂金会员', 8000, 'low', 'low'),
 
-- 中等风险用户
(4, '赵六', 'female', '1995-03-25', '/avatar/4.jpg', '13800138004', 'zhaoliu@example.com',
 3000.00, 8, NOW() - INTERVAL 15 DAY, '普通会员', 500, 'medium', 'medium'),
 
(5, '钱七', 'male', '1991-07-18', '/avatar/5.jpg', '13800138005', 'qianqi@example.com',
 5000.00, 10, NOW() - INTERVAL 20 DAY, '白银会员', 1200, 'medium', 'medium'),
 
-- 高风险用户（有流失风险）
(6, '孙八', 'female', '1993-11-05', '/avatar/6.jpg', '13800138006', 'sunba@example.com',
 1000.00, 3, NOW() - INTERVAL 60 DAY, '普通会员', 150, 'high', 'high'),
 
(7, '周九', 'male', '1989-06-30', '/avatar/7.jpg', '13800138007', 'zhoujiu@example.com',
 500.00, 1, NOW() - INTERVAL 90 DAY, '普通会员', 50, 'high', 'high'),
 
-- 钻石会员（高价值客户）
(8, '吴十', 'female', '1987-02-14', '/avatar/8.jpg', '13800138008', 'wushi@example.com',
 35000.00, 60, NOW() - INTERVAL 2 DAY, '钻石会员', 15000, 'low', 'low'),
 
(9, '郑十一', 'male', '1994-09-08', '/avatar/9.jpg', '13800138009', 'zhengshiyi@example.com',
 28000.00, 45, NOW() - INTERVAL 7 DAY, '钻石会员', 12000, 'low', 'low'),
 
-- 新客户
(10, '小美', 'female', '1998-04-12', '/avatar/10.jpg', '13800138010', 'xiaomei@example.com',
 200.00, 1, NOW() - INTERVAL 1 DAY, '普通会员', 100, 'low', 'low'),
 
-- 沉睡客户
(11, '老王', 'male', '1985-10-20', '/avatar/11.jpg', '13800138011', 'laowang@example.com',
 12000.00, 20, NOW() - INTERVAL 120 DAY, '黄金会员', 4000, 'medium', 'high'),
 
-- 投诉用户
(12, '刘女士', 'female', '1992-01-15', '/avatar/12.jpg', '13800138012', 'liunvshi@example.com',
 6000.00, 12, NOW() - INTERVAL 10 DAY, '白银会员', 2000, 'high', 'medium');

SELECT '✓ 用户档案数据插入完成 (12 条)' AS '状态';

-- =====================================================
-- 2. 会员管理测试数据
-- =====================================================
SELECT '正在插入：会员数据...' AS '插入数据';

-- 首先确保会员等级存在（使用 INSERT IGNORE 避免重复）
INSERT IGNORE INTO `crm_member_level` 
(`name`, `level_code`, `description`, `min_consumption`, `min_points`, 
 `discount_rate`, `points_rate`, `privileges`, `sort`, `status`) VALUES
('普通会员', 'V1', '基础会员等级', 0.00, 0, 1.00, 1.00, 
 '{"discount": "无折扣", "points_multiplier": 1.0}', 1, 'enabled'),
('白银会员', 'V2', '累计消费满 1000 元', 1000.00, 1000, 0.95, 1.20, 
 '{"discount": "95 折", "points_multiplier": 1.2}', 2, 'enabled'),
('黄金会员', 'V3', '累计消费满 5000 元', 5000.00, 5000, 0.90, 1.50, 
 '{"discount": "9 折", "points_multiplier": 1.5}', 3, 'enabled'),
('铂金会员', 'V4', '累计消费满 10000 元', 10000.00, 10000, 0.85, 1.80, 
 '{"discount": "85 折", "points_multiplier": 1.8}', 4, 'enabled'),
('钻石会员', 'V5', '累计消费满 20000 元', 20000.00, 20000, 0.80, 2.00, 
 '{"discount": "8 折", "points_multiplier": 2.0}', 5, 'enabled');

-- 插入会员数据（每个等级至少 5 个会员）
-- 先获取会员等级 ID
SET @level_v1 = (SELECT id FROM crm_member_level WHERE level_code = 'V1' LIMIT 1);
SET @level_v2 = (SELECT id FROM crm_member_level WHERE level_code = 'V2' LIMIT 1);
SET @level_v3 = (SELECT id FROM crm_member_level WHERE level_code = 'V3' LIMIT 1);
SET @level_v4 = (SELECT id FROM crm_member_level WHERE level_code = 'V4' LIMIT 1);
SET @level_v5 = (SELECT id FROM crm_member_level WHERE level_code = 'V5' LIMIT 1);

-- 插入客户记录
INSERT IGNORE INTO `crm_customer` 
(`user_id`, `name`, `phone`, `email`, `gender`, `birthday`, `source`, 
 `level_id`, `total_consumption`, `status`) VALUES
-- V1 普通会员
(101, '张三', '13900139001', 'zhangsan_v1@example.com', 'male', '1990-01-01', 'web',
 @level_v1, 500.00, 'active'),
(102, '李四', '13900139002', 'lisi_v1@example.com', 'female', '1992-02-02', 'app',
 @level_v1, 300.00, 'active'),
(103, '王五', '13900139003', 'wangwu_v1@example.com', 'male', '1988-03-03', 'walk-in',
 @level_v1, 800.00, 'active'),
(104, '赵六', '13900139004', 'zhaoliu_v1@example.com', 'female', '1995-04-04', 'referral',
 @level_v1, 200.00, 'active'),
(105, '钱七', '13900139005', 'qianqi_v1@example.com', 'male', '1991-05-05', 'web',
 @level_v1, 600.00, 'active'),
(106, '孙八', '13900139006', 'sunba_v1@example.com', 'female', '1993-06-06', 'app',
 @level_v1, 100.00, 'potential'),
 
-- V2 白银会员
(201, '周九', '13900239001', 'zhoujiu_v2@example.com', 'male', '1989-07-07', 'web',
 @level_v2, 1500.00, 'active'),
(202, '吴十', '13900239002', 'wushi_v2@example.com', 'female', '1994-08-08', 'app',
 @level_v2, 2000.00, 'active'),
(203, '郑十一', '13900239003', 'zhengshiyi_v2@example.com', 'male', '1987-09-09', 'walk-in',
 @level_v2, 1800.00, 'active'),
(204, '小美', '13900239004', 'xiaomei_v2@example.com', 'female', '1998-10-10', 'referral',
 @level_v2, 1200.00, 'active'),
(205, '老王', '13900239005', 'laowang_v2@example.com', 'male', '1985-11-11', 'web',
 @level_v2, 2500.00, 'active'),
(206, '刘女士', '13900239006', 'liunvshi_v2@example.com', 'female', '1992-12-12', 'app',
 @level_v2, 1600.00, 'active'),
 
-- V3 黄金会员
(301, '陈先生', '13900339001', 'chenxiansheng_v3@example.com', 'male', '1990-01-13', 'web',
 @level_v3, 6000.00, 'active'),
(302, '黄女士', '13900339002', 'huangnvshi_v3@example.com', 'female', '1991-02-14', 'app',
 @level_v3, 7000.00, 'active'),
(303, '林先生', '13900339003', 'linxiansheng_v3@example.com', 'male', '1988-03-15', 'walk-in',
 @level_v3, 5500.00, 'active'),
(304, '何女士', '13900339004', 'henvshi_v3@example.com', 'female', '1995-04-16', 'referral',
 @level_v3, 8000.00, 'active'),
(305, '高先生', '13900339005', 'gaoxiansheng_v3@example.com', 'male', '1987-05-17', 'web',
 @level_v3, 6500.00, 'active'),
 
-- V4 铂金会员
(401, '马女士', '13900439001', 'manvshi_v4@example.com', 'female', '1989-06-18', 'web',
 @level_v4, 12000.00, 'active'),
(402, '朱先生', '13900439002', 'zhuxiansheng_v4@example.com', 'male', '1994-07-19', 'app',
 @level_v4, 15000.00, 'active'),
(403, '徐女士', '13900439003', 'xunvshi_v4@example.com', 'female', '1986-08-20', 'walk-in',
 @level_v4, 11000.00, 'active'),
(404, '宋先生', '13900439004', 'songxiansheng_v4@example.com', 'male', '1992-09-21', 'referral',
 @level_v4, 18000.00, 'active'),
(405, '韩女士', '13900439005', 'hannvshi_v4@example.com', 'female', '1990-10-22', 'web',
 @level_v4, 13000.00, 'active'),
 
-- V5 钻石会员
(501, '唐先生', '13900539001', 'tangxiansheng_v5@example.com', 'male', '1985-11-23', 'web',
 @level_v5, 25000.00, 'active'),
(502, '冯女士', '13900539002', 'fengnvshi_v5@example.com', 'female', '1988-12-24', 'app',
 @level_v5, 30000.00, 'active'),
(503, '曹先生', '13900539003', 'caoxiansheng_v5@example.com', 'male', '1990-01-25', 'walk-in',
 @level_v5, 22000.00, 'active'),
(504, '蒋女士', '13900539004', 'jiangnvshi_v5@example.com', 'female', '1987-02-26', 'referral',
 @level_v5, 35000.00, 'active'),
(505, '沈先生', '13900539005', 'shenxiansheng_v5@example.com', 'male', '1991-03-27', 'web',
 @level_v5, 28000.00, 'active');

SELECT '✓ 客户数据插入完成 (31 条)' AS '状态';

-- 插入会员记录
INSERT IGNORE INTO `crm_member` 
(`customer_id`, `level_id`, `card_number`, `points`, `total_points`, 
 `used_points`, `balance`, `total_consumption`, `consumption_count`, 
 `last_consumption_time`, `expiry_date`, `status`) VALUES
-- V1 会员
(1, @level_v1, 'V120260001', 500, 500, 0, 100.00, 500.00, 5, NOW() - INTERVAL 10 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(2, @level_v1, 'V120260002', 300, 300, 0, 50.00, 300.00, 3, NOW() - INTERVAL 15 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(3, @level_v1, 'V120260003', 800, 800, 0, 200.00, 800.00, 8, NOW() - INTERVAL 5 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(4, @level_v1, 'V120260004', 200, 200, 0, 30.00, 200.00, 2, NOW() - INTERVAL 20 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(5, @level_v1, 'V120260005', 600, 600, 0, 150.00, 600.00, 6, NOW() - INTERVAL 7 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(6, @level_v1, 'V120260006', 100, 100, 0, 20.00, 100.00, 1, NOW() - INTERVAL 30 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'frozen'),
 
-- V2 会员
(7, @level_v2, 'V220260001', 1500, 1800, 300, 300.00, 1500.00, 15, NOW() - INTERVAL 3 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(8, @level_v2, 'V220260002', 2000, 2400, 400, 500.00, 2000.00, 20, NOW() - INTERVAL 2 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(9, @level_v2, 'V220260003', 1800, 2160, 360, 400.00, 1800.00, 18, NOW() - INTERVAL 5 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(10, @level_v2, 'V220260004', 1200, 1440, 240, 250.00, 1200.00, 12, NOW() - INTERVAL 8 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(11, @level_v2, 'V220260005', 2500, 3000, 500, 600.00, 2500.00, 25, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(12, @level_v2, 'V220260006', 1600, 1920, 320, 350.00, 1600.00, 16, NOW() - INTERVAL 4 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
 
-- V3 会员
(13, @level_v3, 'V320260001', 6000, 9000, 3000, 1000.00, 6000.00, 60, NOW() - INTERVAL 2 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(14, @level_v3, 'V320260002', 7000, 10500, 3500, 1200.00, 7000.00, 70, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(15, @level_v3, 'V320260003', 5500, 8250, 2750, 900.00, 5500.00, 55, NOW() - INTERVAL 3 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(16, @level_v3, 'V320260004', 8000, 12000, 4000, 1500.00, 8000.00, 80, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(17, @level_v3, 'V320260005', 6500, 9750, 3250, 1100.00, 6500.00, 65, NOW() - INTERVAL 2 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
 
-- V4 会员
(18, @level_v4, 'V420260001', 12000, 21600, 9600, 2000.00, 12000.00, 120, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(19, @level_v4, 'V420260002', 15000, 27000, 12000, 3000.00, 15000.00, 150, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(20, @level_v4, 'V420260003', 11000, 19800, 8800, 1800.00, 11000.00, 110, NOW() - INTERVAL 2 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(21, @level_v4, 'V420260004', 18000, 32400, 14400, 4000.00, 18000.00, 180, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(22, @level_v4, 'V420260005', 13000, 23400, 10400, 2500.00, 13000.00, 130, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
 
-- V5 会员
(23, @level_v5, 'V520260001', 25000, 50000, 25000, 5000.00, 25000.00, 250, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(24, @level_v5, 'V520260002', 30000, 60000, 30000, 6000.00, 30000.00, 300, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(25, @level_v5, 'V520260003', 22000, 44000, 22000, 4500.00, 22000.00, 220, NOW() - INTERVAL 2 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(26, @level_v5, 'V520260004', 35000, 70000, 35000, 8000.00, 35000.00, 350, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active'),
(27, @level_v5, 'V520260005', 28000, 56000, 28000, 5500.00, 28000.00, 280, NOW() - INTERVAL 1 DAY, DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active');

SELECT '✓ 会员数据插入完成 (31 条)' AS '状态';

-- 插入会员积分流水
INSERT IGNORE INTO `crm_member_points_log` 
(`member_id`, `change_type`, `change_amount`, `balance_after`, 
 `source_type`, `source_id`, `description`, `operator_id`) VALUES
(1, 'earn', 500, 500, 'consumption', 1, '消费获得积分', 1),
(2, 'earn', 300, 300, 'consumption', 2, '消费获得积分', 1),
(7, 'earn', 1500, 1500, 'consumption', 7, '消费获得积分', 1),
(7, 'use', -300, 1200, 'refund', 101, '退货扣除积分', 2),
(7, 'earn', 300, 1500, 'activity', NULL, '活动奖励积分', 1),
(13, 'earn', 6000, 6000, 'consumption', 13, '消费获得积分', 1),
(13, 'use', -3000, 3000, 'manual', NULL, '积分兑换', 2),
(18, 'earn', 12000, 12000, 'consumption', 18, '消费获得积分', 1),
(23, 'earn', 25000, 25000, 'consumption', 23, '消费获得积分', 1);

SELECT '✓ 会员积分流水插入完成 (9 条)' AS '状态';

-- =====================================================
-- 3. 营销管理测试数据
-- =====================================================
SELECT '正在插入：营销活动数据...' AS '插入数据';

-- 插入营销活动（不同状态）
INSERT IGNORE INTO `crm_marketing_campaign` 
(`name`, `type`, `description`, `start_time`, `end_time`, 
 `budget`, `actual_cost`, `target_audience`, `status`, `created_by`) VALUES
-- 进行中的活动
('春季促销大优惠', 'discount', '春季全场 8 折起', 
 NOW() - INTERVAL 10 DAY, NOW() + INTERVAL 20 DAY, 
 50000.00, 15000.00, 'all', 'active', 1),
 
('新用户专享礼包', 'coupon', '新用户注册即送 100 元优惠券', 
 NOW() - INTERVAL 5 DAY, NOW() + INTERVAL 25 DAY, 
 20000.00, 5000.00, 'new', 'active', 1),
 
('会员积分翻倍', 'points', '会员消费积分翻倍', 
 NOW() - INTERVAL 3 DAY, NOW() + INTERVAL 7 DAY, 
 10000.00, 3000.00, 'member', 'active', 1),
 
-- 已结束的活动
('元旦特惠活动', 'discount', '元旦期间全场 7 折', 
 NOW() - INTERVAL 90 DAY, NOW() - INTERVAL 60 DAY, 
 80000.00, 75000.00, 'all', 'completed', 1),
 
('情人节特别活动', 'gift', '情人节买一送一', 
 NOW() - INTERVAL 60 DAY, NOW() - INTERVAL 45 DAY, 
 30000.00, 28000.00, 'vip', 'completed', 1),
 
-- 草稿状态的活动
('五一劳动节促销', 'discount', '五一劳动节特惠', 
 NOW() + INTERVAL 5 DAY, NOW() + INTERVAL 35 DAY, 
 60000.00, 0.00, 'all', 'draft', 1),
 
('618 年中大促', 'coupon', '618 购物节优惠券', 
 NOW() + INTERVAL 60 DAY, NOW() + INTERVAL 90 DAY, 
 100000.00, 0.00, 'all', 'draft', 1),
 
-- 暂停的活动
('黑色星期五', 'discount', '黑色星期五疯狂促销', 
 NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 10 DAY, 
 150000.00, 50000.00, 'vip', 'paused', 1);

SELECT '✓ 营销活动数据插入完成 (8 条)' AS '状态';

-- 插入优惠券模板
INSERT IGNORE INTO `crm_coupon` 
(`name`, `type`, `value`, `min_purchase`, `max_discount`, 
 `total_quantity`, `issued_quantity`, `per_limit`, 
 `valid_type`, `valid_start`, `valid_end`, `valid_days`, 
 `description`, `status`) VALUES
-- 折扣券
('全场 8 折券', 'discount', 0.80, 100.00, 50.00, 
 1000, 500, 1, 'fixed', 
 NOW() - INTERVAL 10 DAY, NOW() + INTERVAL 20 DAY, NULL, 
 '全场商品 8 折优惠，最高优惠 50 元', 'enabled'),
 
('会员 9 折券', 'discount', 0.90, 50.00, 30.00, 
 2000, 1200, 2, 'fixed', 
 NOW() - INTERVAL 5 DAY, NOW() + INTERVAL 25 DAY, NULL, 
 '会员专享 9 折优惠', 'enabled'),
 
-- 现金券
('满 100 减 20 券', 'cash', 20.00, 100.00, NULL, 
 500, 300, 1, 'fixed', 
 NOW() - INTERVAL 15 DAY, NOW() + INTERVAL 15 DAY, NULL, 
 '满 100 元减 20 元', 'enabled'),
 
('满 200 减 50 券', 'cash', 50.00, 200.00, NULL, 
 300, 150, 1, 'fixed', 
 NOW() - INTERVAL 10 DAY, NOW() + INTERVAL 20 DAY, NULL, 
 '满 200 元减 50 元', 'enabled'),
 
-- 积分券
('100 积分券', 'points', 100.00, 0.00, NULL, 
 1000, 600, 5, 'days', 
 NULL, NULL, 30, 
 '价值 100 积分的优惠券', 'enabled'),
 
('500 积分券', 'points', 500.00, 0.00, NULL, 
 500, 200, 2, 'days', 
 NULL, NULL, 60, 
 '价值 500 积分的大额优惠券', 'enabled'),
 
-- 已下架的优惠券
('新年特惠券', 'cash', 100.00, 500.00, NULL, 
 200, 200, 1, 'fixed', 
 NOW() - INTERVAL 120 DAY, NOW() - INTERVAL 90 DAY, NULL, 
 '新年特惠满 500 减 100', 'disabled');

SELECT '✓ 优惠券模板数据插入完成 (7 条)' AS '状态';

-- 插入优惠券实例
INSERT IGNORE INTO `crm_coupon_instance` 
(`coupon_id`, `customer_id`, `coupon_code`, `status`, 
 `valid_start`, `valid_end`, `used_time`, `used_order_id`) VALUES
-- 已使用的优惠券
(1, 1, 'CPN20260001', 'used', 
 NOW() - INTERVAL 10 DAY, NOW() + INTERVAL 20 DAY, 
 NOW() - INTERVAL 5 DAY, 1001),
 
(3, 2, 'CPN20260002', 'used', 
 NOW() - INTERVAL 15 DAY, NOW() + INTERVAL 15 DAY, 
 NOW() - INTERVAL 10 DAY, 1002),
 
-- 未使用的优惠券
(1, 3, 'CPN20260003', 'unused', 
 NOW() - INTERVAL 10 DAY, NOW() + INTERVAL 20 DAY, 
 NULL, NULL),
 
(2, 4, 'CPN20260004', 'unused', 
 NOW() - INTERVAL 5 DAY, NOW() + INTERVAL 25 DAY, 
 NULL, NULL),
 
(4, 5, 'CPN20260005', 'unused', 
 NOW() - INTERVAL 10 DAY, NOW() + INTERVAL 20 DAY, 
 NULL, NULL),
 
(5, 6, 'CPN20260006', 'unused', 
 NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 
 NULL, NULL),
 
-- 已过期的优惠券
(7, 7, 'CPN20260007', 'expired', 
 NOW() - INTERVAL 120 DAY, NOW() - INTERVAL 90 DAY, 
 NULL, NULL);

SELECT '✓ 优惠券实例数据插入完成 (7 条)' AS '状态';

-- =====================================================
-- 4. 客户服务测试数据
-- =====================================================
SELECT '正在插入：客服和工单数据...' AS '插入数据';

-- 插入客服人员
INSERT IGNORE INTO `crm_customer_service_agent` 
(`agent_name`, `agent_code`, `total_tickets`, `resolved_tickets`, 
 `avg_response_time`, `satisfaction_rate`, `status`) VALUES
('客服小王', 'CS001', 150, 145, 120, 0.9667, 'active'),
('客服小李', 'CS002', 180, 175, 100, 0.9722, 'active'),
('客服小张', 'CS003', 120, 115, 150, 0.9583, 'active'),
('客服小赵', 'CS004', 200, 195, 90, 0.9750, 'active'),
('客服小刘', 'CS005', 90, 85, 180, 0.9444, 'active'),
('客服小陈', 'CS006', 50, 48, 200, 0.9600, 'on_leave'),
('客服小杨', 'CS007', 10, 8, 250, 0.8000, 'active');

SELECT '✓ 客服人员数据插入完成 (7 条)' AS '状态';

-- 插入客服工单（不同状态和优先级）
INSERT IGNORE INTO `crm_customer_service_ticket` 
(`user_id`, `ticket_type`, `ticket_content`, `ticket_status`, 
 `assigned_agent_id`, `response_time`, `resolution_time`, 
 `satisfaction_score`, `priority_level`) VALUES
-- 已解决的工单
(1, 'complaint', '服务质量问题，希望退款', 'resolved', 
 1, NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 1 DAY, 
 5, 'high'),
 
(2, 'consultation', '咨询会员权益详情', 'resolved', 
 2, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 3 DAY, 
 5, 'normal'),
 
(3, 'suggestion', '建议增加新的服务项目', 'resolved', 
 3, NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 4 DAY, 
 4, 'low'),
 
-- 处理中的工单
(4, 'complaint', '商品损坏，要求换货', 'processing', 
 4, NOW() - INTERVAL 1 DAY, NULL, 
 NULL, 'urgent'),
 
(5, 'consultation', '如何使用优惠券', 'processing', 
 5, NOW() - INTERVAL 12 HOUR, NULL, 
 NULL, 'normal'),
 
-- 待处理的工单
(6, 'after_sales', '预约取消后退款未到账', 'pending', 
 NULL, NULL, NULL, 
 NULL, 'high'),
 
(7, 'complaint', '技师服务态度不好', 'pending', 
 NULL, NULL, NULL, 
 NULL, 'urgent'),
 
(8, 'suggestion', '希望能提供上门服务', 'pending', 
 NULL, NULL, NULL, 
 NULL, 'low'),
 
-- 已关闭的工单
(9, 'consultation', '咨询宠物护理知识', 'closed', 
 1, NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 9 DAY, 
 5, 'normal'),
 
(10, 'after_sales', '退货流程咨询', 'closed', 
 2, NOW() - INTERVAL 8 DAY, NOW() - INTERVAL 7 DAY, 
 4, 'normal');

SELECT '✓ 客服工单数据插入完成 (10 条)' AS '状态';

-- 插入客服话术
INSERT IGNORE INTO `crm_customer_service_script` 
(`script_category`, `script_title`, `script_content`, 
 `usage_count`, `is_active`) VALUES
('投诉处理', '服务质量投诉应对话术', 
 '尊敬的客户，非常抱歉给您带来了不好的体验。我们非常重视您的问题，会立即调查处理...', 
 50, 1),
 
('退换货', '商品退换货流程说明', 
 '您好，我们的退换货流程如下：1. 确认商品问题 2. 提交退换货申请 3. 寄回商品 4. 收到退货后处理退款...', 
 80, 1),
 
('会员咨询', '会员权益介绍话术', 
 '您好，我们的会员权益包括：折扣优惠、积分返利、生日礼包、专属客服等。不同等级的会员享受不同的权益...', 
 120, 1),
 
('预约取消', '预约取消政策说明', 
 '您好，如需取消预约，请提前 24 小时联系我们。24 小时内取消可能会收取一定的违约金...', 
 60, 1),
 
('优惠券使用', '优惠券使用说明', 
 '您好，使用优惠券时请注意：1. 确认满足使用条件 2. 在结算页面选择优惠券 3. 确认优惠金额正确...', 
 90, 1),
 
('过时话术', '旧版退换货流程', 
 '旧的退换货流程...', 
 5, 0);

SELECT '✓ 客服话术数据插入完成 (6 条)' AS '状态';

-- 插入满意度评价
INSERT IGNORE INTO `crm_customer_service_satisfaction` 
(`ticket_id`, `agent_id`, `satisfaction_score`, `feedback`) VALUES
(1, 1, 5, '客服态度很好，问题解决及时'),
(2, 2, 5, '专业服务，非常满意'),
(3, 3, 4, '处理速度可以再快一些'),
(9, 1, 5, '很好的服务体验'),
(10, 2, 4, '整体不错');

SELECT '✓ 满意度评价数据插入完成 (5 条)' AS '状态';

-- =====================================================
-- 5. 口碑管理测试数据
-- =====================================================
SELECT '正在插入：口碑评价数据...' AS '插入数据';

-- 插入好评激励策略
INSERT IGNORE INTO `crm_reputation_incentive` 
(`name`, `description`, `type`, `min_rating`, `min_comment_length`, 
 `incentive_type`, `incentive_points`, `max_daily_count`, 
 `start_date`, `end_date`, `status`, `auto_approve`) VALUES
('好评奖励计划', '对 4 星以上且评论长度超过 20 字的评价奖励积分', 
 'points', 4, 20, 'points', 100, 100, 
 NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR), 'active', 1),
 
('优质评价激励', '对 5 星优质评价提供现金奖励', 
 'cash', 5, 50, 'cash', 5.00, 50, 
 NOW(), DATE_ADD(NOW(), INTERVAL 6 MONTH), 'active', 0),
 
('积分翻倍活动', '评价可获得双倍积分', 
 'points', 3, 10, 'points', 200, 200, 
 NOW() - INTERVAL 5 DAY, NOW() + INTERVAL 10 DAY, 'active', 1),
 
('新品体验官', '对新服务的评价额外奖励', 
 'coupon', 4, 30, 'coupon', 0, 30, 
 NOW(), DATE_ADD(NOW(), INTERVAL 3 MONTH), 'active', 1);

SELECT '✓ 好评激励策略数据插入完成 (4 条)' AS '状态';

-- 插入口碑评价（不同评分和状态）
INSERT IGNORE INTO `crm_reputation_review` 
(`review_id`, `user_id`, `merchant_id`, `service_id`, `appointment_id`, 
 `rating`, `comment`, `reply_content`, `reply_time`, 
 `verify_status`, `verify_remark`, `verified_by`, `verified_at`, 
 `is_incentivized`, `incentive_id`, `incentive_amount`) VALUES
-- 5 星好评
(1, 1, 1, 1, 1, 
 5, '服务非常好，技师专业，环境也很舒适。强烈推荐！', 
 '感谢您的好评，我们会继续努力！', NOW() - INTERVAL 1 DAY, 
 'approved', '优质评价', 1, NOW() - INTERVAL 1 DAY, 
 1, 1, 5.00),
 
(2, 2, 1, 2, 2, 
 5, '很满意的一次体验，宠物美容做得很细致，狗狗很喜欢。', 
 '谢谢亲的认可，欢迎下次光临！', NOW() - INTERVAL 2 DAY, 
 'approved', '优质评价', 1, NOW() - INTERVAL 2 DAY, 
 1, 1, 5.00),
 
(3, 3, 2, 3, 3, 
 5, '医生很专业，对宠物很有耐心，收费也合理。', 
 '感谢您的信任，祝您的宠物健康成长！', NOW() - INTERVAL 3 DAY, 
 'approved', '优质评价', 1, NOW() - INTERVAL 3 DAY, 
 1, 1, 5.00),
 
-- 4 星好评
(4, 4, 2, 4, 4, 
 4, '整体不错，就是等待时间有点长。', 
 '抱歉让您久等了，我们会优化预约流程。', NOW() - INTERVAL 4 DAY, 
 'approved', NULL, 1, NOW() - INTERVAL 4 DAY, 
 1, 1, 0.00),
 
(5, 5, 3, 5, 5, 
 4, '服务态度好，技术水平也不错，就是价格稍贵。', 
 '感谢您的反馈，我们会定期推出优惠活动。', NOW() - INTERVAL 5 DAY, 
 'approved', NULL, 1, NOW() - INTERVAL 5 DAY, 
 0, NULL, 0.00),
 
-- 3 星中评
(6, 6, 3, 6, 6, 
 3, '一般般吧，没有预期的好。', 
 '很抱歉没有达到您的期望，我们会改进。', NOW() - INTERVAL 6 DAY, 
 'approved', NULL, 1, NOW() - INTERVAL 6 DAY, 
 0, NULL, 0.00),
 
(7, 7, 4, 7, 7, 
 3, '效果不太明显，可能需要多做几次。', 
 '建议您按疗程进行，效果会更好。', NOW() - INTERVAL 7 DAY, 
 'approved', NULL, 1, NOW() - INTERVAL 7 DAY, 
 0, NULL, 0.00),
 
-- 2 星差评
(8, 8, 4, 8, 8, 
 2, '技师手法不够专业，效果一般。', 
 '非常抱歉，我们会加强培训，如有问题请联系客服。', NOW() - INTERVAL 8 DAY, 
 'approved', NULL, 1, NOW() - INTERVAL 8 DAY, 
 0, NULL, 0.00),
 
-- 1 星差评
(9, 9, 5, 9, 9, 
 1, '非常不满意，服务态度差，技术也不行。', 
 '非常抱歉给您带来不好的体验，请联系客服处理。', NOW() - INTERVAL 9 DAY, 
 'approved', NULL, 1, NOW() - INTERVAL 9 DAY, 
 0, NULL, 0.00),
 
-- 待审核评价
(10, 10, 5, 10, 10, 
 5, '超级棒的一次体验！', 
 NULL, NULL, 
 'pending', NULL, NULL, NULL, 
 0, NULL, 0.00),
 
(11, 11, 6, 11, 11, 
 4, '不错的服务。', 
 NULL, NULL, 
 'pending', NULL, NULL, NULL, 
 0, NULL, 0.00),
 
-- 已拒绝评价
(12, 12, 6, 12, 12, 
 1, '恶意差评内容', 
 NULL, NULL, 
 'rejected', '包含不当言论', 1, NOW() - INTERVAL 10 DAY, 
 0, NULL, 0.00);

SELECT '✓ 口碑评价数据插入完成 (12 条)' AS '状态';

-- 插入口碑统计数据
INSERT IGNORE INTO `crm_reputation_statistics` 
(`merchant_id`, `stat_date`, `total_reviews`, `positive_reviews`, 
 `neutral_reviews`, `negative_reviews`, `average_rating`, 
 `five_star_count`, `four_star_count`, `three_star_count`, 
 `two_star_count`, `one_star_count`, `verified_reviews`, 
 `incentivized_reviews`, `total_incentive_amount`, `reply_rate`, 
 `positive_rate`, `complaint_count`) VALUES
(1, CURDATE() - INTERVAL 1 DAY, 50, 45, 3, 2, 4.75, 
 40, 5, 3, 1, 1, 48, 30, 150.00, 0.96, 0.90, 1),
 
(2, CURDATE() - INTERVAL 1 DAY, 40, 35, 3, 2, 4.65, 
 32, 3, 3, 1, 1, 38, 25, 125.00, 0.95, 0.875, 2),
 
(3, CURDATE() - INTERVAL 1 DAY, 30, 25, 3, 2, 4.50, 
 22, 3, 3, 1, 1, 28, 18, 90.00, 0.93, 0.833, 1),
 
(4, CURDATE() - INTERVAL 1 DAY, 20, 15, 3, 2, 4.25, 
 12, 3, 3, 1, 1, 18, 10, 50.00, 0.90, 0.75, 2),
 
(5, CURDATE() - INTERVAL 1 DAY, 15, 10, 3, 2, 4.00, 
 8, 2, 3, 1, 1, 13, 8, 40.00, 0.87, 0.667, 1),
 
(6, CURDATE() - INTERVAL 1 DAY, 10, 5, 3, 2, 3.50, 
 4, 1, 3, 1, 1, 8, 3, 15.00, 0.80, 0.50, 3);

SELECT '✓ 口碑统计数据插入完成 (6 条)' AS '状态';

-- =====================================================
-- 6. 客户跟进记录测试数据
-- =====================================================
SELECT '正在插入：客户跟进记录数据...' AS '插入数据';

-- 先获取商家 ID（假设商家表已有数据）
SET @merchant_1 = 1;
SET @merchant_2 = 2;

INSERT IGNORE INTO `crm_customer_followup` 
(`customer_id`, `merchant_id`, `followup_type`, `content`, 
 `next_followup_time`, `next_followup_plan`, `created_by`) VALUES
(1, @merchant_1, 'phone_call', '电话回访，客户对服务满意，表示会再次光临', 
 DATE_ADD(NOW(), INTERVAL 7 DAY), '一周后再次回访确认', 1),
 
(2, @merchant_1, 'wechat', '微信沟通，客户咨询会员卡办理事宜', 
 DATE_ADD(NOW(), INTERVAL 3 DAY), '跟进会员卡办理进度', 2),
 
(3, @merchant_2, 'visit', '客户到店拜访，了解客户需求', 
 DATE_ADD(NOW(), INTERVAL 5 DAY), '发送定制化服务方案', 1),
 
(4, @merchant_2, 'sms', '短信发送优惠活动信息', 
 DATE_ADD(NOW(), INTERVAL 10 DAY), '确认客户是否收到优惠信息', 2),
 
(5, @merchant_1, 'email', '邮件发送服务报告和优惠信息', 
 DATE_ADD(NOW(), INTERVAL 15 DAY), '跟进客户反馈', 1),
 
(6, @merchant_2, 'phone_call', '电话回访，客户表示最近较忙，暂不需要服务', 
 DATE_ADD(NOW(), INTERVAL 30 DAY), '一个月后再次联系', 2);

SELECT '✓ 客户跟进记录数据插入完成 (6 条)' AS '状态';

-- =====================================================
-- 7. 客户标签关系测试数据
-- =====================================================
SELECT '正在插入：客户标签关系数据...' AS '插入数据';

-- 获取标签 ID
SET @tag_high_value = (SELECT id FROM crm_customer_tag WHERE name = '高价值客户' LIMIT 1);
SET @tag_vip = (SELECT id FROM crm_customer_tag WHERE name = 'VIP 客户' LIMIT 1);
SET @tag_active = (SELECT id FROM crm_customer_tag WHERE name = '活跃客户' LIMIT 1);
SET @tag_new = (SELECT id FROM crm_customer_tag WHERE name = '新客户' LIMIT 1);
SET @tag_pet_owner = (SELECT id FROM crm_customer_tag WHERE name = '宠物主人' LIMIT 1);

-- 插入客户标签关系
INSERT IGNORE INTO `crm_customer_tag_relation` 
(`customer_id`, `tag_id`, `created_at`) VALUES
-- 高价值客户
(23, @tag_high_value, NOW()),
(24, @tag_high_value, NOW()),
(25, @tag_high_value, NOW()),
(26, @tag_high_value, NOW()),
(27, @tag_high_value, NOW()),
 
-- VIP 客户
(23, @tag_vip, NOW()),
(24, @tag_vip, NOW()),
(18, @tag_vip, NOW()),
(19, @tag_vip, NOW()),
 
-- 活跃客户
(1, @tag_active, NOW()),
(2, @tag_active, NOW()),
(3, @tag_active, NOW()),
(7, @tag_active, NOW()),
(8, @tag_active, NOW()),
 
-- 新客户
(10, @tag_new, NOW()),
 
-- 宠物主人
(1, @tag_pet_owner, NOW()),
(2, @tag_pet_owner, NOW()),
(3, @tag_pet_owner, NOW());

SELECT '✓ 客户标签关系数据插入完成 (18 条)' AS '状态';

-- =====================================================
-- 8. 用户风险数据测试数据
-- =====================================================
SELECT '正在插入：用户风险数据...' AS '插入数据';

INSERT IGNORE INTO `crm_user_risk` 
(`user_id`, `risk_type`, `risk_level`, `risk_description`, 
 `violation_type`, `violation_count`, `last_violation_time`, 
 `churn_probability`, `churn_reason`, `warning_level`, 
 `status`, `remark`) VALUES
-- 低风险用户
(1, 'none', 'low', '无风险记录', 
 NULL, 0, NULL, 
 0.05, NULL, 'normal', 
 'active', '优质客户'),
 
(2, 'none', 'low', '无风险记录', 
 NULL, 0, NULL, 
 0.08, NULL, 'normal', 
 'active', '优质客户'),
 
-- 中等风险用户
(4, 'complaint', 'medium', '有过投诉记录', 
 'complaint', 1, NOW() - INTERVAL 15 DAY, 
 0.35, '服务体验不佳', 'warning', 
 'active', '需重点关注'),
 
(5, 'inactive', 'medium', '活跃度下降', 
 NULL, 0, NULL, 
 0.40, '消费频次降低', 'warning', 
 'active', '需回访维护'),
 
-- 高风险用户
(6, 'churn', 'high', '流失风险高', 
 NULL, 0, NULL, 
 0.75, '超过 60 天未消费', 'critical', 
 'active', '需紧急挽留'),
 
(7, 'complaint', 'high', '多次投诉', 
 'complaint', 3, NOW() - INTERVAL 10 DAY, 
 0.80, '服务质量问题', 'critical', 
 'frozen', '已冻结账户'),
 
(12, 'violation', 'high', '违规行为', 
 'violation', 2, NOW() - INTERVAL 5 DAY, 
 0.60, '恶意差评', 'critical', 
 'active', '观察期客户');

SELECT '✓ 用户风险数据插入完成 (7 条)' AS '状态';

-- =====================================================
-- 9. 用户行为数据测试数据
-- =====================================================
SELECT '正在插入：用户行为数据...' AS '插入数据';

INSERT IGNORE INTO `crm_user_behavior` 
(`user_id`, `behavior_type`, `behavior_content`, 
 `target_type`, `target_id`, `duration`, 
 `device_type`, `ip_address`, `created_at`) VALUES
(1, 'login', '用户登录', 
 NULL, NULL, NULL, 
 'mobile', '192.168.1.100', NOW() - INTERVAL 1 HOUR),
 
(1, 'view', '浏览服务详情', 
 'service', 1, 120, 
 'mobile', '192.168.1.100', NOW() - INTERVAL 55 MINUTE),
 
(1, 'purchase', '购买服务', 
 'appointment', 1, NULL, 
 'mobile', '192.168.1.100', NOW() - INTERVAL 30 MINUTE),
 
(2, 'login', '用户登录', 
 NULL, NULL, NULL, 
 'web', '192.168.1.101', NOW() - INTERVAL 2 HOUR),
 
(2, 'view', '浏览商品列表', 
 'product_list', NULL, 300, 
 'web', '192.168.1.101', NOW() - INTERVAL 2 HOUR),
 
(3, 'share', '分享活动', 
 'campaign', 1, NULL, 
 'mobile', '192.168.1.102', NOW() - INTERVAL 3 HOUR),
 
(4, 'login', '用户登录', 
 NULL, NULL, NULL, 
 'mobile', '192.168.1.103', NOW() - INTERVAL 1 DAY),
 
(5, 'view', '查看优惠券', 
 'coupon', 1, 60, 
 'mobile', '192.168.1.104', NOW() - INTERVAL 2 DAY);

SELECT '✓ 用户行为数据插入完成 (8 条)' AS '状态';

-- =====================================================
-- 10. 边界值和异常数据
-- =====================================================
SELECT '正在插入：边界值和异常数据...' AS '插入数据';

-- 插入边界值数据
INSERT IGNORE INTO `crm_reputation_review` 
(`review_id`, `user_id`, `merchant_id`, `service_id`, `appointment_id`, 
 `rating`, `comment`, `verify_status`) VALUES
-- 评论内容超长
(NULL, 101, 1, 1, 101, 
 5, REPEAT('这是一个非常非常非常长的评价内容，用来测试系统对超长评价的处理能力。', 50), 
 'pending'),
 
-- 评论内容为空
(NULL, 102, 1, 1, 102, 
 3, '', 
 'pending'),
 
-- 特殊字符
(NULL, 103, 1, 1, 103, 
 4, '测试特殊字符：@#$%^&*()_+-=[]{}|;:,.<>?/~`！@#￥%……&*（）', 
 'pending');

-- 插入异常积分流水
INSERT IGNORE INTO `crm_member_points_log` 
(`member_id`, `change_type`, `change_amount`, `balance_after`, 
 `source_type`, `description`) VALUES
(1, 'adjust', -100, 400, 'manual', '积分调整 - 系统错误修正'),
(2, 'expire', -50, 250, 'expire', '积分过期扣除');

SELECT '✓ 边界值和异常数据插入完成 (5 条)' AS '状态';

-- =====================================================
-- 恢复外部键检查并显示结果
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 显示测试数据摘要
-- =====================================================
SELECT '========================================' AS '';
SELECT '测试数据插入完成！' AS '状态';
SELECT '========================================' AS '';

-- 显示各表记录数统计
SELECT '表名' AS table_name, '记录数' AS row_count FROM dual WHERE 1=0
UNION ALL SELECT 'crm_user_profile', CAST(COUNT(*) AS CHAR) FROM crm_user_profile
UNION ALL SELECT 'crm_user_tag', CAST(COUNT(*) AS CHAR) FROM crm_user_tag
UNION ALL SELECT 'crm_user_behavior', CAST(COUNT(*) AS CHAR) FROM crm_user_behavior
UNION ALL SELECT 'crm_user_risk', CAST(COUNT(*) AS CHAR) FROM crm_user_risk
UNION ALL SELECT 'crm_customer', CAST(COUNT(*) AS CHAR) FROM crm_customer
UNION ALL SELECT 'crm_customer_tag', CAST(COUNT(*) AS CHAR) FROM crm_customer_tag
UNION ALL SELECT 'crm_customer_tag_relation', CAST(COUNT(*) AS CHAR) FROM crm_customer_tag_relation
UNION ALL SELECT 'crm_customer_followup', CAST(COUNT(*) AS CHAR) FROM crm_customer_followup
UNION ALL SELECT 'crm_member_level', CAST(COUNT(*) AS CHAR) FROM crm_member_level
UNION ALL SELECT 'crm_member', CAST(COUNT(*) AS CHAR) FROM crm_member
UNION ALL SELECT 'crm_member_points_log', CAST(COUNT(*) AS CHAR) FROM crm_member_points_log
UNION ALL SELECT 'crm_marketing_campaign', CAST(COUNT(*) AS CHAR) FROM crm_marketing_campaign
UNION ALL SELECT 'crm_coupon', CAST(COUNT(*) AS CHAR) FROM crm_coupon
UNION ALL SELECT 'crm_coupon_instance', CAST(COUNT(*) AS CHAR) FROM crm_coupon_instance
UNION ALL SELECT 'crm_service_request', CAST(COUNT(*) AS CHAR) FROM crm_service_request
UNION ALL SELECT 'crm_customer_service_agent', CAST(COUNT(*) AS CHAR) FROM crm_customer_service_agent
UNION ALL SELECT 'crm_customer_service_ticket', CAST(COUNT(*) AS CHAR) FROM crm_customer_service_ticket
UNION ALL SELECT 'crm_customer_service_script', CAST(COUNT(*) AS CHAR) FROM crm_customer_service_script
UNION ALL SELECT 'crm_customer_service_satisfaction', CAST(COUNT(*) AS CHAR) FROM crm_customer_service_satisfaction
UNION ALL SELECT 'crm_reputation_review', CAST(COUNT(*) AS CHAR) FROM crm_reputation_review
UNION ALL SELECT 'crm_reputation_statistics', CAST(COUNT(*) AS CHAR) FROM crm_reputation_statistics
UNION ALL SELECT 'crm_reputation_incentive', CAST(COUNT(*) AS CHAR) FROM crm_reputation_incentive;

SELECT '========================================' AS '';
SELECT '测试场景覆盖说明：' AS '说明';
SELECT '========================================' AS '';
SELECT '✓ 用户管理：12 个用户，包含不同风险等级 (low/medium/high)' AS '覆盖场景';
SELECT '✓ 会员管理：31 个会员，覆盖所有等级 (V1-V5)，每个等级 5+ 会员' AS '覆盖场景';
SELECT '✓ 营销管理：8 个活动 (active/completed/draft/paused)，7 种优惠券' AS '覆盖场景';
SELECT '✓ 客户服务：7 个客服，10 个工单 (不同状态和优先级)' AS '覆盖场景';
SELECT '✓ 口碑管理：12 个评价 (1-5 星不同评分)，6 个商家统计' AS '覆盖场景';
SELECT '✓ 边界值：超长文本、空值、特殊字符等异常数据' AS '覆盖场景';
SELECT '========================================' AS '';
