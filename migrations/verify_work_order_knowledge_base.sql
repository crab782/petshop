-- ============================================================
-- 工单管理与知识库模块 - 迁移验证脚本
-- 创建时间：2026-04-27
-- 说明：验证迁移脚本是否成功执行
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;

-- 使用数据库
USE `cg`;

-- ============================================================
-- 1. 验证表是否存在
-- ============================================================
SELECT '========================================' AS '';
SELECT '1. 验证表是否存在' AS '验证步骤';
SELECT '========================================' AS '';

SELECT 
    TABLE_NAME AS '表名',
    TABLE_COMMENT AS '表说明',
    TABLE_ROWS AS '记录数',
    CREATE_TIME AS '创建时间'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'cg'
AND (
    TABLE_NAME LIKE 'work_order%' 
    OR TABLE_NAME LIKE 'knowledge%'
)
ORDER BY TABLE_NAME;

-- ============================================================
-- 2. 验证表结构
-- ============================================================
SELECT '========================================' AS '';
SELECT '2. 验证表结构' AS '验证步骤';
SELECT '========================================' AS '';

-- 验证 work_order_type 表结构
SELECT 'work_order_type 表结构:' AS '';
SELECT 
    COLUMN_NAME AS '字段名',
    COLUMN_TYPE AS '字段类型',
    IS_NULLABLE AS '允许空值',
    COLUMN_KEY AS '键类型',
    COLUMN_DEFAULT AS '默认值',
    COLUMN_COMMENT AS '字段说明'
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'cg' AND TABLE_NAME = 'work_order_type'
ORDER BY ORDINAL_POSITION;

-- 验证 work_order 表结构
SELECT 'work_order 表结构:' AS '';
SELECT 
    COLUMN_NAME AS '字段名',
    COLUMN_TYPE AS '字段类型',
    IS_NULLABLE AS '允许空值',
    COLUMN_KEY AS '键类型',
    COLUMN_DEFAULT AS '默认值',
    COLUMN_COMMENT AS '字段说明'
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'cg' AND TABLE_NAME = 'work_order'
ORDER BY ORDINAL_POSITION;

-- 验证 knowledge_base 表结构
SELECT 'knowledge_base 表结构:' AS '';
SELECT 
    COLUMN_NAME AS '字段名',
    COLUMN_TYPE AS '字段类型',
    IS_NULLABLE AS '允许空值',
    COLUMN_KEY AS '键类型',
    COLUMN_DEFAULT AS '默认值',
    COLUMN_COMMENT AS '字段说明'
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'cg' AND TABLE_NAME = 'knowledge_base'
ORDER BY ORDINAL_POSITION;

-- ============================================================
-- 3. 验证索引
-- ============================================================
SELECT '========================================' AS '';
SELECT '3. 验证索引' AS '验证步骤';
SELECT '========================================' AS '';

SELECT 
    TABLE_NAME AS '表名',
    INDEX_NAME AS '索引名',
    COLUMN_NAME AS '字段名',
    NON_UNIQUE AS '非唯一',
    SEQ_IN_INDEX AS '索引位置'
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'cg'
AND (
    TABLE_NAME LIKE 'work_order%' 
    OR TABLE_NAME LIKE 'knowledge%'
)
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- ============================================================
-- 4. 验证外键约束
-- ============================================================
SELECT '========================================' AS '';
SELECT '4. 验证外键约束' AS '验证步骤';
SELECT '========================================' AS '';

SELECT 
    TABLE_NAME AS '表名',
    CONSTRAINT_NAME AS '约束名',
    COLUMN_NAME AS '字段名',
    REFERENCED_TABLE_NAME AS '引用表',
    REFERENCED_COLUMN_NAME AS '引用字段'
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'cg'
AND REFERENCED_TABLE_SCHEMA = 'cg'
AND (
    TABLE_NAME LIKE 'work_order%' 
    OR TABLE_NAME LIKE 'knowledge%'
)
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- ============================================================
-- 5. 验证初始数据
-- ============================================================
SELECT '========================================' AS '';
SELECT '5. 验证初始数据' AS '验证步骤';
SELECT '========================================' AS '';

-- 验证工单类型数据
SELECT '工单类型数据:' AS '';
SELECT 
    type_code AS '类型编码',
    type_name AS '类型名称',
    level AS '层级',
    default_priority AS '默认优先级',
    default_sla_hours AS '默认SLA(小时)',
    status AS '状态'
FROM work_order_type
ORDER BY sort_order;

-- 验证知识库分类数据
SELECT '知识库分类数据:' AS '';
SELECT 
    category_code AS '分类编码',
    category_name AS '分类名称',
    level AS '层级',
    article_count AS '文章数',
    status AS '状态'
FROM knowledge_category
ORDER BY sort_order;

-- 验证知识库标签数据
SELECT '知识库标签数据:' AS '';
SELECT 
    tag_code AS '标签编码',
    tag_name AS '标签名称',
    tag_color AS '标签颜色',
    is_hot AS '热门',
    is_recommend AS '推荐',
    status AS '状态'
FROM knowledge_tag
ORDER BY sort_order;

-- ============================================================
-- 6. 验证视图
-- ============================================================
SELECT '========================================' AS '';
SELECT '6. 验证视图' AS '验证步骤';
SELECT '========================================' AS '';

-- 验证视图是否存在
SELECT 
    TABLE_NAME AS '视图名',
    TABLE_TYPE AS '类型',
    CREATE_TIME AS '创建时间'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'cg'
AND TABLE_NAME LIKE 'v_%'
AND (
    TABLE_NAME LIKE '%work_order%' 
    OR TABLE_NAME LIKE '%knowledge%'
)
ORDER BY TABLE_NAME;

-- 测试工单统计视图
SELECT '工单统计视图测试:' AS '';
SELECT * FROM v_work_order_stats LIMIT 5;

-- 测试知识库统计视图
SELECT '知识库统计视图测试:' AS '';
SELECT * FROM v_knowledge_stats LIMIT 5;

-- 测试热门知识库文章视图
SELECT '热门知识库文章视图测试:' AS '';
SELECT * FROM v_hot_knowledge_articles LIMIT 5;

-- ============================================================
-- 7. 数据完整性验证
-- ============================================================
SELECT '========================================' AS '';
SELECT '7. 数据完整性验证' AS '验证步骤';
SELECT '========================================' AS '';

-- 验证工单类型层级关系
SELECT '工单类型层级关系验证:' AS '';
SELECT 
    parent.type_name AS '父类型',
    child.type_name AS '子类型',
    child.level AS '层级'
FROM work_order_type parent
RIGHT JOIN work_order_type child ON parent.id = child.parent_id
ORDER BY child.type_path;

-- 验证知识库分类层级关系
SELECT '知识库分类层级关系验证:' AS '';
SELECT 
    parent.category_name AS '父分类',
    child.category_name AS '子分类',
    child.level AS '层级'
FROM knowledge_category parent
RIGHT JOIN knowledge_category child ON parent.id = child.parent_id
ORDER BY child.category_path;

-- ============================================================
-- 8. 性能验证
-- ============================================================
SELECT '========================================' AS '';
SELECT '8. 性能验证' AS '验证步骤';
SELECT '========================================' AS '';

-- 验证索引使用情况
SELECT '索引使用情况分析:' AS '';
EXPLAIN SELECT * FROM work_order WHERE status = 'pending' AND priority = 'high';

EXPLAIN SELECT * FROM knowledge_base WHERE status = 'published' ORDER BY view_count DESC LIMIT 10;

-- ============================================================
-- 9. 总结
-- ============================================================
SELECT '========================================' AS '';
SELECT '迁移验证完成！' AS '状态';
SELECT '========================================' AS '';

SELECT 
    '表总数' AS '统计项',
    COUNT(*) AS '数量'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'cg'
AND (
    TABLE_NAME LIKE 'work_order%' 
    OR TABLE_NAME LIKE 'knowledge%'
)

UNION ALL

SELECT 
    '视图总数' AS '统计项',
    COUNT(*) AS '数量'
FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'cg'
AND (
    TABLE_NAME LIKE '%work_order%' 
    OR TABLE_NAME LIKE '%knowledge%'
)

UNION ALL

SELECT 
    '工单类型记录数' AS '统计项',
    COUNT(*) AS '数量'
FROM work_order_type

UNION ALL

SELECT 
    '知识库分类记录数' AS '统计项',
    COUNT(*) AS '数量'
FROM knowledge_category

UNION ALL

SELECT 
    '知识库标签记录数' AS '统计项',
    COUNT(*) AS '数量'
FROM knowledge_tag;

-- ============================================================
-- 结束
-- ============================================================
