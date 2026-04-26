-- =====================================================
-- CRM 系统初始化数据 - 客户标签
-- 创建时间：2026-04-26
-- 说明：初始化默认客户标签数据
-- =====================================================

USE cg;

-- 清空现有数据 (可选，生产环境请谨慎使用)
-- TRUNCATE TABLE crm_customer_tag;

-- 插入默认客户标签数据
-- 按客户价值分类
INSERT INTO `crm_customer_tag` (`name`, `color`, `description`, `sort`, `status`) VALUES
('高价值客户', '#FF6B6B', '消费金额高、频次高的优质客户', 1, 'enabled'),
('潜力客户', '#FFA94D', '有较高消费潜力的客户', 2, 'enabled'),
('普通客户', '#4ECDC4', '一般消费客户', 3, 'enabled'),
('沉睡客户', '#95A5A6', '长时间未消费的客户', 4, 'enabled'),
('流失客户', '#34495E', '已流失的客户', 5, 'enabled');

-- 按客户来源分类
INSERT INTO `crm_customer_tag` (`name`, `color`, `description`, `sort`, `status`) VALUES
('线上客户', '#3498DB', '从线上渠道来的客户', 10, 'enabled'),
('线下客户', '#2ECC71', '从线下门店来的客户', 11, 'enabled'),
('转介绍客户', '#9B59B6', '老客户推荐来的客户', 12, 'enabled'),
('活动客户', '#F39C12', '从营销活动中来的客户', 13, 'enabled');

-- 按消费偏好分类
INSERT INTO `crm_customer_tag` (`name`, `color`, `description`, `sort`, `status`) VALUES
('服务偏好', '#1ABC9C', '偏好购买服务的客户', 20, 'enabled'),
('商品偏好', '#E74C3C', '偏好购买商品的客户', 21, 'enabled'),
('价格敏感', '#E67E22', '对价格敏感的客户', 22, 'enabled'),
('品质优先', '#8E44AD', '注重服务品质的客户', 23, 'enabled');

-- 按生命周期分类
INSERT INTO `crm_customer_tag` (`name`, `color`, `description`, `sort`, `status`) VALUES
('新客户', '#27AE60', '首次消费 30 天内的客户', 30, 'enabled'),
('活跃客户', '#2980B9', '近期有消费记录的客户', 31, 'enabled'),
('回访客户', '#F39C12', '需要回访维护的客户', 32, 'enabled'),
('生日客户', '#D35400', '近期过生日的客户', 33, 'enabled');

-- 按特殊属性分类
INSERT INTO `crm_customer_tag` (`name`, `color`, `description`, `sort`, `status`) VALUES
('VIP 客户', '#F1C40F', 'VIP 等级客户', 40, 'enabled'),
('会员客户', '#16A085', '已办理会员的客户', 41, 'enabled'),
('宠物主人', '#27AE60', '已登记宠物信息的客户', 42, 'enabled'),
('投诉客户', '#C0392B', '有过投诉记录的客户', 43, 'enabled');

-- 显示插入结果
SELECT '客户标签初始化完成！' AS message;
SELECT id, name, color, description, sort, status 
FROM crm_customer_tag 
ORDER BY sort;
