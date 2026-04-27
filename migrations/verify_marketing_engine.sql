-- =====================================================
-- 平台级营销引擎 - 验证脚本
-- 创建时间：2026-04-27
-- 说明：验证营销引擎表是否创建成功
-- =====================================================

USE cg;

SELECT '========================================' AS '';
SELECT '验证平台级营销引擎表结构...' AS '步骤';
SELECT '========================================' AS '';

-- 验证优惠券系统表
SELECT '1. 优惠券系统表验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    TABLE_ROWS AS '记录数',
    ROUND(DATA_LENGTH/1024/1024, 2) AS '数据大小(MB)',
    ROUND(INDEX_LENGTH/1024/1024, 2) AS '索引大小(MB)',
    TABLE_COMMENT AS '表说明'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
AND TABLE_NAME IN ('coupon_template', 'coupon', 'user_coupon')
ORDER BY TABLE_NAME;

-- 验证秒杀活动表
SELECT '2. 秒杀活动表验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    TABLE_ROWS AS '记录数',
    ROUND(DATA_LENGTH/1024/1024, 2) AS '数据大小(MB)',
    ROUND(INDEX_LENGTH/1024/1024, 2) AS '索引大小(MB)',
    TABLE_COMMENT AS '表说明'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
AND TABLE_NAME IN ('seckill_activity', 'seckill_order')
ORDER BY TABLE_NAME;

-- 验证拼团活动表
SELECT '3. 拼团活动表验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    TABLE_ROWS AS '记录数',
    ROUND(DATA_LENGTH/1024/1024, 2) AS '数据大小(MB)',
    ROUND(INDEX_LENGTH/1024/1024, 2) AS '索引大小(MB)',
    TABLE_COMMENT AS '表说明'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
AND TABLE_NAME IN ('group_buy_activity', 'group_buy_order', 'group_buy_member')
ORDER BY TABLE_NAME;

-- 验证直播活动表
SELECT '4. 直播活动表验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    TABLE_ROWS AS '记录数',
    ROUND(DATA_LENGTH/1024/1024, 2) AS '数据大小(MB)',
    ROUND(INDEX_LENGTH/1024/1024, 2) AS '索引大小(MB)',
    TABLE_COMMENT AS '表说明'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
AND TABLE_NAME IN ('live_activity', 'live_product')
ORDER BY TABLE_NAME;

-- 验证会员系统表
SELECT '5. 会员系统表验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    TABLE_ROWS AS '记录数',
    ROUND(DATA_LENGTH/1024/1024, 2) AS '数据大小(MB)',
    ROUND(INDEX_LENGTH/1024/1024, 2) AS '索引大小(MB)',
    TABLE_COMMENT AS '表说明'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
AND TABLE_NAME IN ('member_level', 'member_benefit', 'user_member', 'member_points_log', 'member_benefit_record')
ORDER BY TABLE_NAME;

-- 验证会员等级数据
SELECT '6. 会员等级数据验证' AS '模块';
SELECT 
    level_code AS '等级代码',
    level_name AS '等级名称',
    min_points AS '所需积分',
    min_consumption AS '所需消费',
    discount_rate AS '折扣率',
    points_rate AS '积分倍数',
    status AS '状态'
FROM member_level
ORDER BY sort;

-- 验证会员权益数据
SELECT '7. 会员权益数据验证' AS '模块';
SELECT 
    benefit_code AS '权益代码',
    benefit_name AS '权益名称',
    benefit_type AS '权益类型',
    status AS '状态'
FROM member_benefit
ORDER BY sort;

-- 验证索引
SELECT '8. 索引验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    INDEX_NAME AS '索引名',
    COLUMN_NAME AS '列名',
    NON_UNIQUE AS '是否唯一',
    SEQ_IN_INDEX AS '索引位置'
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'cg'
AND TABLE_NAME IN (
    'coupon_template', 'coupon', 'user_coupon',
    'seckill_activity', 'seckill_order',
    'group_buy_activity', 'group_buy_order', 'group_buy_member',
    'live_activity', 'live_product',
    'member_level', 'member_benefit', 'user_member', 'member_points_log', 'member_benefit_record'
)
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- 验证外键约束
SELECT '9. 外键约束验证' AS '模块';
SELECT 
    TABLE_NAME AS '表名',
    CONSTRAINT_NAME AS '约束名',
    COLUMN_NAME AS '列名',
    REFERENCED_TABLE_NAME AS '引用表',
    REFERENCED_COLUMN_NAME AS '引用列'
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'cg'
AND TABLE_NAME IN (
    'coupon', 'user_coupon',
    'seckill_order',
    'group_buy_order', 'group_buy_member',
    'live_product',
    'user_member', 'member_points_log', 'member_benefit_record'
)
AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

SELECT '========================================' AS '';
SELECT '验证完成！' AS '状态';
SELECT '========================================' AS '';
