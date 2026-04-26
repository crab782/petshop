-- =====================================================
-- CRM 系统测试数据插入脚本（修复版）
-- 创建时间：2026-04-24
-- 说明：插入完整的测试数据，覆盖各种场景
-- =====================================================

-- 使用数据库
USE cg;

-- 设置字符集
SET NAMES utf8mb4;

SELECT '========================================' AS '';
SELECT '开始插入 CRM 测试数据...' AS '';
SELECT '========================================' AS '';

-- =====================================================
-- 1. 会员等级数据
-- =====================================================
SELECT '正在插入：会员等级数据...' AS '插入数据';

INSERT IGNORE INTO `crm_member_level` 
(`level_name`, `level_code`, `benefits`, `upgrade_condition`, `discount_rate`, `status`) VALUES
('普通会员', 'V1', '{"discount": "无折扣", "points_multiplier": 1.0}', 0.00, 1.00, 'active'),
('白银会员', 'V2', '{"discount": "95 折", "points_multiplier": 1.2}', 1000.00, 0.95, 'active'),
('黄金会员', 'V3', '{"discount": "9 折", "points_multiplier": 1.5}', 5000.00, 0.90, 'active'),
('铂金会员', 'V4', '{"discount": "85 折", "points_multiplier": 1.8}', 10000.00, 0.85, 'active'),
('钻石会员', 'V5', '{"discount": "8 折", "points_multiplier": 2.0}', 20000.00, 0.80, 'active');

SELECT '✓ 会员等级数据插入完成 (5 条)' AS '状态';

-- =====================================================
-- 2. 用户档案测试数据（12 个用户）
-- =====================================================
SELECT '正在插入：用户档案数据...' AS '插入数据';

INSERT IGNORE INTO `crm_user_profile` 
(`user_id`, `nickname`, `gender`, `birthday`, `avatar`, `phone`, `email`, 
 `total_consumption`, `order_count`, `last_active_time`, `member_level`, `points`, 
 `risk_level`, `churn_probability`) VALUES
-- 低风险活跃用户（3 个）
(1, '张三', 'male', '1990-05-15', '/avatar/1.jpg', '13800138001', 'zhangsan@example.com',
 15000.00, 25, NOW(), '黄金会员', 3500, 'low', 0.1),
(2, '李四', 'female', '1992-08-20', '/avatar/2.jpg', '13800138002', 'lisi@example.com',
 22000.00, 38, NOW() - INTERVAL 2 DAY, '铂金会员', 5200, 'low', 0.15),
(3, '王五', 'male', '1988-12-10', '/avatar/3.jpg', '13800138003', 'wangwu@example.com',
 8000.00, 15, NOW() - INTERVAL 1 DAY, '白银会员', 1800, 'low', 0.2),

-- 中等风险用户（2 个）
(4, '赵六', 'female', '1995-03-25', '/avatar/4.jpg', '13800138004', 'zhaoliu@example.com',
 3000.00, 5, NOW() - INTERVAL 15 DAY, '普通会员', 600, 'medium', 0.4),
(5, '钱七', 'male', '1993-07-18', '/avatar/5.jpg', '13800138005', 'qianqi@example.com',
 5500.00, 8, NOW() - INTERVAL 20 DAY, '白银会员', 1200, 'medium', 0.5),

-- 高风险用户（流失风险）（2 个）
(6, '孙八', 'female', '1991-11-30', '/avatar/6.jpg', '13800138006', 'sunba@example.com',
 1200.00, 2, NOW() - INTERVAL 45 DAY, '普通会员', 200, 'high', 0.75),
(7, '周九', 'male', '1989-06-05', '/avatar/7.jpg', '13800138007', 'zhoujiu@example.com',
 800.00, 1, NOW() - INTERVAL 60 DAY, '普通会员', 100, 'high', 0.85),

-- 钻石会员（高价值）（2 个）
(8, '吴十', 'female', '1987-02-14', '/avatar/8.jpg', '13800138008', 'wushi@example.com',
 35000.00, 52, NOW(), '钻石会员', 8500, 'low', 0.05),
(9, '郑十一', 'male', '1985-09-08', '/avatar/9.jpg', '13800138009', 'zhengshi@example.com',
 42000.00, 65, NOW() - INTERVAL 1 DAY, '钻石会员', 10200, 'low', 0.08),

-- 新客户（1 个）
(10, '王十二', 'female', '1998-01-20', '/avatar/10.jpg', '13800138010', 'wangshi@example.com',
 200.00, 1, NOW() - INTERVAL 5 DAY, '普通会员', 50, 'low', 0.3),

-- 沉睡客户（1 个）
(11, '冯十三', 'male', '1994-04-12', '/avatar/11.jpg', '13800138011', 'fengshi@example.com',
 4500.00, 7, NOW() - INTERVAL 90 DAY, '白银会员', 900, 'high', 0.9),

-- 投诉用户（1 个）
(12, '刘女士', 'female', '1992-01-15', '/avatar/12.jpg', '13800138012', 'liunvshi@example.com',
 6000.00, 12, NOW() - INTERVAL 10 DAY, '白银会员', 2000, 'high', 0.6);

SELECT '✓ 用户档案数据插入完成 (12 条)' AS '状态';

-- =====================================================
-- 3. 会员数据
-- =====================================================
SELECT '正在插入：会员数据...' AS '插入数据';

-- 插入会员积分数据
INSERT IGNORE INTO `crm_member_points` 
(`user_id`, `total_points`, `available_points`, `used_points`, `frozen_points`) VALUES
(1, 3500, 3000, 500, 0),
(2, 5200, 4800, 400, 0),
(3, 1800, 1500, 300, 0),
(4, 600, 600, 0, 0),
(5, 1200, 1000, 200, 0),
(6, 200, 200, 0, 0),
(7, 100, 100, 0, 0),
(8, 8500, 7500, 1000, 0),
(9, 10200, 9000, 1200, 0),
(10, 50, 50, 0, 0),
(11, 900, 900, 0, 0),
(12, 2000, 1800, 200, 0);

SELECT '✓ 会员积分数据插入完成 (12 条)' AS '状态';

-- =====================================================
-- 4. 营销活动数据
-- =====================================================
SELECT '正在插入：营销活动数据...' AS '插入数据';

INSERT IGNORE INTO `crm_marketing_campaign` 
(`campaign_name`, `campaign_type`, `description`, `start_time`, `end_time`, 
 `budget`, `rules`, `target_audience`, `status`) VALUES
('春季促销活动', 'discount', '春季全场折扣活动', 
 NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 30 DAY,
 50000.00, '{"discount": 0.8, "min_purchase": 100}', 'all', 'active'),
('新用户专享', 'new_user', '新用户首单立减 50 元', 
 NOW() - INTERVAL 60 DAY, NOW() + INTERVAL 60 DAY,
 20000.00, '{"discount_amount": 50, 'min_purchase': 200}', 'new', 'active'),
('会员日特惠', 'member_day', '每月 15 号会员专享折扣', 
 NOW() - INTERVAL 15 DAY, NOW() + INTERVAL 15 DAY,
 30000.00, '{"member_discount": 0.75}', 'member', 'active'),
('双 11 大促', 'festival', '双 11 购物节活动', 
 '2026-11-01 00:00:00', '2026-11-11 23:59:59',
 100000.00, '{"discount": 0.5, 'coupon': 100}', 'all', 'draft'),
('夏日清凉节', 'seasonal', '夏季商品促销', 
 '2026-06-01 00:00:00', '2026-08-31 23:59:59',
 40000.00, '{"category_discount": 0.7}', 'all', 'paused'),
('年终回馈', 'loyalty', '年终会员回馈活动', 
 '2026-12-20 00:00:00', '2026-12-31 23:59:59',
 60000.00, '{"points_multiplier": 3.0}', 'member', 'draft');

SELECT '✓ 营销活动数据插入完成 (6 条)' AS '状态';

-- =====================================================
-- 5. 优惠券数据
-- =====================================================
SELECT '正在插入：优惠券数据...' AS '插入数据';

INSERT IGNORE INTO `crm_marketing_coupon` 
(`coupon_name`, `coupon_type`, `discount_value`, `min_purchase`, 
 `total_count`, `issued_count`, `used_count`, `status`) VALUES
('满 100 减 20 券', 'discount', 20.00, 100.00, 1000, 850, 600, 'active'),
('满 200 减 50 券', 'discount', 50.00, 200.00, 500, 420, 300, 'active'),
('8.5 折优惠券', 'percentage', 0.85, 150.00, 300, 250, 180, 'active'),
('新用户 50 元券', 'new_user', 50.00, 200.00, 200, 180, 120, 'active'),
('会员专享 100 元券', 'member', 100.00, 500.00, 100, 85, 60, 'active'),
('包邮券', 'shipping', 15.00, 50.00, 2000, 1500, 1200, 'active');

SELECT '✓ 优惠券数据插入完成 (6 条)' AS '状态';

-- =====================================================
-- 6. 客服人员数据
-- =====================================================
SELECT '正在插入：客服人员数据...' AS '插入数据';

INSERT IGNORE INTO `crm_customer_service_agent` 
(`agent_name`, `agent_code`, `total_tickets`, `resolved_tickets`, 
 `avg_response_time`, `satisfaction_rate`, `status`) VALUES
('客服小王', 'CS001', 150, 145, 120, 98.5, 'active'),
('客服小李', 'CS002', 180, 175, 90, 99.2, 'active'),
('客服小张', 'CS003', 120, 115, 150, 97.8, 'active'),
('客服小赵', 'CS004', 200, 190, 100, 98.9, 'active'),
('客服小刘', 'CS005', 90, 85, 180, 96.5, 'active'),
('客服小陈', 'CS006', 160, 155, 110, 99.0, 'active'),
('客服小杨', 'CS007', 50, 45, 200, 95.0, 'inactive');

SELECT '✓ 客服人员数据插入完成 (7 条)' AS '状态';

-- =====================================================
-- 7. 客服工单数据
-- =====================================================
SELECT '正在插入：客服工单数据...' AS '插入数据';

INSERT IGNORE INTO `crm_customer_service_ticket` 
(`user_id`, `ticket_type`, `ticket_content`, `ticket_status`, 
 `assigned_agent_id`, `priority`, `satisfaction_score`) VALUES
(1, 'consult', '咨询产品使用方法', 'resolved', 1, 'normal', 5),
(2, 'complaint', '商品质量问题投诉', 'processing', 2, 'high', NULL),
(3, 'suggest', '建议增加新功能', 'resolved', 3, 'low', 4),
(4, 'refund', '申请退款', 'processing', 4, 'high', NULL),
(5, 'consult', '咨询服务流程', 'resolved', 1, 'normal', 5),
(6, 'complaint', '物流太慢投诉', 'pending', NULL, 'urgent', NULL),
(7, 'consult', '咨询会员权益', 'resolved', 2, 'normal', 5),
(8, 'suggest', '建议改进包装', 'closed', 3, 'low', 5),
(9, 'refund', '商品损坏退款', 'resolved', 4, 'high', 4),
(10, 'consult', '新用户咨询', 'pending', NULL, 'normal', NULL);

SELECT '✓ 客服工单数据插入完成 (10 条)' AS '状态';

-- =====================================================
-- 8. 口碑评价数据
-- =====================================================
SELECT '正在插入：口碑评价数据...' AS '插入数据';

INSERT IGNORE INTO `crm_reputation_review` 
(`user_id`, `review_type`, `review_content`, `review_rating`, `is_verified`, `is_incentivized`) VALUES
(1, 'service', '服务非常好，很满意！', 5, 1, 1),
(2, 'product', '商品质量不错，物流也快', 5, 1, 1),
(3, 'service', '整体还可以，有小瑕疵', 4, 1, 0),
(4, 'product', '商品一般般，符合预期', 3, 1, 0),
(5, 'service', '服务态度不好，失望', 2, 0, 0),
(6, 'product', '商品有损坏，差评！', 1, 0, 0),
(7, 'service', '非常好的体验，推荐！', 5, 1, 1),
(8, 'product', '超级满意，会回购', 5, 1, 1),
(9, 'service', '专业靠谱，值得信赖', 5, 1, 1),
(10, 'product', '第一次购买，感觉还行', 4, 1, 0),
(11, 'service', '很久没来了，服务下降了', 3, 1, 0),
(12, 'product', '商品有问题，正在处理', 2, 0, 0);

SELECT '✓ 口碑评价数据插入完成 (12 条)' AS '状态';

-- =====================================================
-- 9. 客服话术数据
-- =====================================================
SELECT '正在插入：客服话术数据...' AS '插入数据';

INSERT IGNORE INTO `crm_customer_service_script` 
(`script_category`, `script_title`, `script_content`, `usage_count`, `status`) VALUES
('开场白', '标准问候语', '您好，欢迎咨询！请问有什么可以帮您？', 500, 'active'),
('问题处理', '质量问题处理', '非常抱歉给您带来不便，我们会立即为您处理...', 300, 'active'),
('退款流程', '退款说明', '退款将在 1-3 个工作日内原路返回...', 250, 'active'),
('会员权益', '会员介绍', '我们的会员享有专属折扣、积分翻倍等权益...', 180, 'active'),
('投诉处理', '投诉安抚', '非常理解您的心情，我们一定给您满意的答复...', 150, 'active'),
('结束语', '标准结束语', '感谢您的咨询，祝您生活愉快！', 450, 'active');

SELECT '✓ 客服话术数据插入完成 (6 条)' AS '状态';

-- =====================================================
-- 10. 用户标签数据
-- =====================================================
SELECT '正在插入：用户标签数据...' AS '插入数据';

INSERT IGNORE INTO `crm_user_tag` (`tag_name`, `tag_category`, `tag_description`) VALUES
('高价值客户', 'value', '累计消费超过 10000 元的客户'),
('活跃用户', 'activity', '最近 7 天有活跃行为的用户'),
('流失风险', 'risk', '30 天以上未活跃的用户'),
('价格敏感', 'preference', '经常使用优惠券的用户'),
('品质追求', 'preference', '常购买高端商品的用户'),
('新用户', 'lifecycle', '注册时间在 30 天内的用户'),
('老客户', 'lifecycle', '注册时间超过 1 年的用户'),
('投诉用户', 'risk', '有过投诉记录的用户');

SELECT '✓ 用户标签数据插入完成 (8 条)' AS '状态';

-- =====================================================
-- 统计数据
-- =====================================================
SELECT '========================================' AS '';
SELECT '测试数据插入完成！统计如下：' AS '';
SELECT '========================================' AS '';

SELECT '会员等级' AS '类型', COUNT(*) AS '数量' FROM crm_member_level
UNION ALL
SELECT '用户档案', COUNT(*) FROM crm_user_profile
UNION ALL
SELECT '会员积分', COUNT(*) FROM crm_member_points
UNION ALL
SELECT '营销活动', COUNT(*) FROM crm_marketing_campaign
UNION ALL
SELECT '优惠券', COUNT(*) FROM crm_marketing_coupon
UNION ALL
SELECT '客服人员', COUNT(*) FROM crm_customer_service_agent
UNION ALL
SELECT '客服工单', COUNT(*) FROM crm_customer_service_ticket
UNION ALL
SELECT '口碑评价', COUNT(*) FROM crm_reputation_review
UNION ALL
SELECT '客服话术', COUNT(*) FROM crm_customer_service_script
UNION ALL
SELECT '用户标签', COUNT(*) FROM crm_user_tag;

SELECT '========================================' AS '';
SELECT '✓ 所有测试数据插入成功！' AS '';
SELECT '========================================' AS '';
