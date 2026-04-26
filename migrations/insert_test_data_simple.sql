-- =====================================================
-- CRM 系统最小化测试数据脚本
-- =====================================================

USE cg;
SET NAMES utf8mb4;

-- 1. 会员等级
INSERT IGNORE INTO `crm_member_level` 
(`level_name`, `level_code`, `benefits`, `upgrade_condition`, `discount_rate`, `status`) VALUES
('普通会员', 'V1', '{"discount": "无折扣"}', 0.00, 1.00, 'active'),
('白银会员', 'V2', '{"discount": "95 折"}', 1000.00, 0.95, 'active'),
('黄金会员', 'V3', '{"discount": "9 折"}', 5000.00, 0.90, 'active'),
('铂金会员', 'V4', '{"discount": "85 折"}', 10000.00, 0.85, 'active'),
('钻石会员', 'V5', '{"discount": "8 折"}', 20000.00, 0.80, 'active');

-- 2. 用户档案
INSERT IGNORE INTO `crm_user_profile` 
(`user_id`, `nickname`, `gender`, `phone`, `email`, `total_consumption`, `order_count`, `member_level`, `points`, `risk_level`, `churn_risk`) VALUES
(1, '张三', 'male', '13800138001', 'zhangsan@example.com', 15000.00, 25, '黄金会员', 3500, 'low', 'low'),
(2, '李四', 'female', '13800138002', 'lisi@example.com', 22000.00, 38, '铂金会员', 5200, 'low', 'low'),
(3, '王五', 'male', '13800138003', 'wangwu@example.com', 8000.00, 15, '白银会员', 1800, 'low', 'medium'),
(4, '赵六', 'female', '13800138004', 'zhaoliu@example.com', 3000.00, 5, '普通会员', 600, 'medium', 'high'),
(5, '钱七', 'male', '13800138005', 'qianqi@example.com', 5500.00, 8, '白银会员', 1200, 'medium', 'high'),
(6, '孙八', 'female', '13800138006', 'sunba@example.com', 1200.00, 2, '普通会员', 200, 'high', 'high'),
(7, '周九', 'male', '13800138007', 'zhoujiu@example.com', 800.00, 1, '普通会员', 100, 'high', 'high'),
(8, '吴十', 'female', '13800138008', 'wushi@example.com', 35000.00, 52, '钻石会员', 8500, 'low', 'low'),
(9, '郑十一', 'male', '13800138009', 'zhengshi@example.com', 42000.00, 65, '钻石会员', 10200, 'low', 'low'),
(10, '王十二', 'female', '13800138010', 'wangshi@example.com', 200.00, 1, '普通会员', 50, 'low', 'medium');

-- 3. 会员积分
INSERT IGNORE INTO `crm_member_points` 
(`user_id`, `total_points`, `available_points`, `used_points`) VALUES
(1, 3500, 3000, 500), (2, 5200, 4800, 400), (3, 1800, 1500, 300),
(4, 600, 600, 0), (5, 1200, 1000, 200), (6, 200, 200, 0),
(7, 100, 100, 0), (8, 8500, 7500, 1000), (9, 10200, 9000, 1200), (10, 50, 50, 0);

-- 4. 营销活动
INSERT IGNORE INTO `crm_marketing_campaign` 
(`campaign_name`, `campaign_type`, `start_time`, `end_time`, `budget`, `status`) VALUES
('春季促销', 'discount', NOW() - INTERVAL 30 DAY, NOW() + INTERVAL 30 DAY, 50000.00, 'active'),
('新用户专享', 'new_user', NOW() - INTERVAL 60 DAY, NOW() + INTERVAL 60 DAY, 20000.00, 'active'),
('会员日特惠', 'member_day', NOW() - INTERVAL 15 DAY, NOW() + INTERVAL 15 DAY, 30000.00, 'active'),
('双 11 大促', 'festival', '2026-11-01', '2026-11-11', 100000.00, 'draft');

-- 5. 优惠券
INSERT IGNORE INTO `crm_marketing_coupon` 
(`coupon_name`, `coupon_type`, `discount_value`, `min_purchase`, `total_count`, `issued_count`, `used_count`, `status`) VALUES
('满 100 减 20', 'discount', 20.00, 100.00, 1000, 850, 600, 'active'),
('满 200 减 50', 'discount', 50.00, 200.00, 500, 420, 300, 'active'),
('8.5 折优惠券', 'percentage', 0.85, 150.00, 300, 250, 180, 'active'),
('新用户 50 元', 'new_user', 50.00, 200.00, 200, 180, 120, 'active');

-- 6. 客服人员
INSERT IGNORE INTO `crm_customer_service_agent` 
(`agent_name`, `agent_code`, `total_tickets`, `resolved_tickets`, `avg_response_time`, `satisfaction_rate`, `status`) VALUES
('客服小王', 'CS001', 150, 145, 120, 98.5, 'active'),
('客服小李', 'CS002', 180, 175, 90, 99.2, 'active'),
('客服小张', 'CS003', 120, 115, 150, 97.8, 'active'),
('客服小赵', 'CS004', 200, 190, 100, 98.9, 'active'),
('客服小刘', 'CS005', 90, 85, 180, 96.5, 'active');

-- 7. 客服工单
INSERT IGNORE INTO `crm_customer_service_ticket` 
(`user_id`, `ticket_type`, `ticket_content`, `ticket_status`, `assigned_agent_id`, `priority`) VALUES
(1, 'consult', '咨询产品使用方法', 'resolved', 1, 'normal'),
(2, 'complaint', '商品质量问题投诉', 'processing', 2, 'high'),
(3, 'suggest', '建议增加新功能', 'resolved', 3, 'low'),
(4, 'refund', '申请退款', 'pending', NULL, 'high'),
(5, 'consult', '咨询服务流程', 'resolved', 1, 'normal'),
(6, 'complaint', '物流太慢投诉', 'pending', NULL, 'urgent'),
(7, 'consult', '咨询会员权益', 'resolved', 2, 'normal'),
(8, 'suggest', '建议改进包装', 'closed', 3, 'low'),
(9, 'refund', '商品损坏退款', 'resolved', 4, 'high'),
(10, 'consult', '新用户咨询', 'pending', NULL, 'normal');

-- 8. 口碑评价
INSERT IGNORE INTO `crm_reputation_review` 
(`user_id`, `review_type`, `review_content`, `review_rating`, `is_verified`) VALUES
(1, 'service', '服务非常好，很满意！', 5, 1),
(2, 'product', '商品质量不错', 5, 1),
(3, 'service', '整体还可以', 4, 1),
(4, 'product', '商品一般般', 3, 1),
(5, 'service', '服务态度不好', 2, 0),
(6, 'product', '商品有损坏', 1, 0),
(7, 'service', '非常好的体验', 5, 1),
(8, 'product', '超级满意', 5, 1),
(9, 'service', '专业靠谱', 5, 1),
(10, 'product', '第一次购买，还行', 4, 1);

-- 9. 客服话术
INSERT IGNORE INTO `crm_customer_service_script` 
(`script_category`, `script_title`, `script_content`, `status`) VALUES
('开场白', '标准问候语', '您好，欢迎咨询！请问有什么可以帮您？', 'active'),
('问题处理', '质量问题处理', '非常抱歉给您带来不便，我们会立即为您处理...', 'active'),
('退款流程', '退款说明', '退款将在 1-3 个工作日内原路返回...', 'active'),
('会员权益', '会员介绍', '我们的会员享有专属折扣、积分翻倍等权益...', 'active'),
('投诉处理', '投诉安抚', '非常理解您的心情，我们一定给您满意的答复...', 'active'),
('结束语', '标准结束语', '感谢您的咨询，祝您生活愉快！', 'active');

-- 10. 用户标签
INSERT IGNORE INTO `crm_user_tag` (`tag_name`, `tag_category`) VALUES
('高价值客户', 'value'), ('活跃用户', 'activity'), ('流失风险', 'risk'),
('价格敏感', 'preference'), ('品质追求', 'preference'), ('新用户', 'lifecycle'),
('老客户', 'lifecycle'), ('投诉用户', 'risk');

-- 统计
SELECT '========================================' AS '';
SELECT '✓ 测试数据插入完成！' AS '';
SELECT '========================================' AS '';
SELECT '会员等级:', COUNT(*) FROM crm_member_level
UNION ALL SELECT '用户档案:', COUNT(*) FROM crm_user_profile
UNION ALL SELECT '会员积分:', COUNT(*) FROM crm_member_points
UNION ALL SELECT '营销活动:', COUNT(*) FROM crm_marketing_campaign
UNION ALL SELECT '优惠券:', COUNT(*) FROM crm_marketing_coupon
UNION ALL SELECT '客服人员:', COUNT(*) FROM crm_customer_service_agent
UNION ALL SELECT '客服工单:', COUNT(*) FROM crm_customer_service_ticket
UNION ALL SELECT '口碑评价:', COUNT(*) FROM crm_reputation_review
UNION ALL SELECT '客服话术:', COUNT(*) FROM crm_customer_service_script
UNION ALL SELECT '用户标签:', COUNT(*) FROM crm_user_tag;
