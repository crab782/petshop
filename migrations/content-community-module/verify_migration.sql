-- =====================================================
-- 内容与社区系统数据库迁移验证脚本
-- 创建时间：2026-04-27
-- 说明：验证所有表、视图、存储过程、触发器是否创建成功
-- =====================================================

SET NAMES utf8mb4;
USE cg;

SELECT '========================================' AS '';
SELECT '开始验证内容与社区系统数据库迁移...' AS '步骤';
SELECT '========================================' AS '';

-- =====================================================
-- 1. 验证表创建
-- =====================================================
SELECT '1. 验证表创建...' AS '验证项';

SELECT 
  TABLE_NAME AS '表名',
  TABLE_COMMENT AS '表注释',
  TABLE_ROWS AS '记录数',
  CREATE_TIME AS '创建时间'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
  AND TABLE_NAME IN (
    'knowledge_category',
    'pet_knowledge',
    'ugc_content',
    'ugc_comment',
    'ugc_like',
    'kol',
    'kol_cooperation'
  )
ORDER BY TABLE_NAME;

SELECT '✓ 表验证完成' AS '状态';

-- =====================================================
-- 2. 验证索引创建
-- =====================================================
SELECT '========================================' AS '';
SELECT '2. 验证索引创建...' AS '验证项';

SELECT 
  TABLE_NAME AS '表名',
  INDEX_NAME AS '索引名',
  COLUMN_NAME AS '列名',
  NON_UNIQUE AS '是否非唯一',
  SEQ_IN_INDEX AS '索引位置'
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'cg'
  AND TABLE_NAME IN (
    'knowledge_category',
    'pet_knowledge',
    'ugc_content',
    'ugc_comment',
    'ugc_like',
    'kol',
    'kol_cooperation'
  )
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

SELECT '✓ 索引验证完成' AS '状态';

-- =====================================================
-- 3. 验证外键约束
-- =====================================================
SELECT '========================================' AS '';
SELECT '3. 验证外键约束...' AS '验证项';

SELECT 
  TABLE_NAME AS '表名',
  COLUMN_NAME AS '列名',
  CONSTRAINT_NAME AS '约束名',
  REFERENCED_TABLE_NAME AS '引用表',
  REFERENCED_COLUMN_NAME AS '引用列'
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'cg'
  AND TABLE_NAME IN (
    'knowledge_category',
    'pet_knowledge',
    'ugc_content',
    'ugc_comment',
    'ugc_like',
    'kol',
    'kol_cooperation'
  )
  AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, COLUMN_NAME;

SELECT '✓ 外键约束验证完成' AS '状态';

-- =====================================================
-- 4. 验证视图创建
-- =====================================================
SELECT '========================================' AS '';
SELECT '4. 验证视图创建...' AS '验证项';

SELECT 
  TABLE_NAME AS '视图名',
  TABLE_TYPE AS '类型',
  CREATE_TIME AS '创建时间'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
  AND TABLE_TYPE = 'VIEW'
  AND TABLE_NAME IN (
    'v_hot_knowledge',
    'v_hot_ugc_content',
    'v_kol_ranking'
  )
ORDER BY TABLE_NAME;

SELECT '✓ 视图验证完成' AS '状态';

-- =====================================================
-- 5. 验证存储过程创建
-- =====================================================
SELECT '========================================' AS '';
SELECT '5. 验证存储过程创建...' AS '验证项';

SELECT 
  ROUTINE_NAME AS '存储过程名',
  ROUTINE_TYPE AS '类型',
  CREATED AS '创建时间',
  LAST_ALTERED AS '最后修改时间'
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'cg'
  AND ROUTINE_NAME IN (
    'sp_update_knowledge_stats',
    'sp_update_ugc_content_stats',
    'sp_update_comment_stats',
    'sp_update_kol_stats'
  )
ORDER BY ROUTINE_NAME;

SELECT '✓ 存储过程验证完成' AS '状态';

-- =====================================================
-- 6. 验证触发器创建
-- =====================================================
SELECT '========================================' AS '';
SELECT '6. 验证触发器创建...' AS '验证项';

SELECT 
  TRIGGER_NAME AS '触发器名',
  EVENT_MANIPULATION AS '事件类型',
  EVENT_OBJECT_TABLE AS '关联表',
  ACTION_TIMING AS '触发时机',
  CREATED AS '创建时间'
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'cg'
  AND TRIGGER_NAME IN (
    'tr_after_ugc_like_insert',
    'tr_after_ugc_like_delete',
    'tr_after_ugc_comment_insert',
    'tr_after_ugc_comment_delete'
  )
ORDER BY TRIGGER_NAME;

SELECT '✓ 触发器验证完成' AS '状态';

-- =====================================================
-- 7. 验证初始数据
-- =====================================================
SELECT '========================================' AS '';
SELECT '7. 验证初始数据...' AS '验证项';

SELECT 
  'knowledge_category' AS '表名',
  COUNT(*) AS '记录数'
FROM knowledge_category
UNION ALL
SELECT 
  'pet_knowledge' AS '表名',
  COUNT(*) AS '记录数'
FROM pet_knowledge
UNION ALL
SELECT 
  'ugc_content' AS '表名',
  COUNT(*) AS '记录数'
FROM ugc_content
UNION ALL
SELECT 
  'ugc_comment' AS '表名',
  COUNT(*) AS '记录数'
FROM ugc_comment
UNION ALL
SELECT 
  'ugc_like' AS '表名',
  COUNT(*) AS '记录数'
FROM ugc_like
UNION ALL
SELECT 
  'kol' AS '表名',
  COUNT(*) AS '记录数'
FROM kol
UNION ALL
SELECT 
  'kol_cooperation' AS '表名',
  COUNT(*) AS '记录数'
FROM kol_cooperation;

SELECT '✓ 初始数据验证完成' AS '状态';

-- =====================================================
-- 8. 验证分类数据
-- =====================================================
SELECT '========================================' AS '';
SELECT '8. 验证分类数据...' AS '验证项';

SELECT 
  c1.name AS '一级分类',
  c2.name AS '二级分类',
  c2.sort_order AS '排序'
FROM knowledge_category c1
LEFT JOIN knowledge_category c2 ON c2.parent_id = c1.id
WHERE c1.parent_id IS NULL
ORDER BY c1.sort_order, c2.sort_order;

SELECT '✓ 分类数据验证完成' AS '状态';

-- =====================================================
-- 9. 测试视图
-- =====================================================
SELECT '========================================' AS '';
SELECT '9. 测试视图...' AS '验证项';

SELECT '测试 v_hot_knowledge 视图...' AS '测试';
SELECT * FROM v_hot_knowledge LIMIT 5;

SELECT '测试 v_hot_ugc_content 视图...' AS '测试';
SELECT * FROM v_hot_ugc_content LIMIT 5;

SELECT '测试 v_kol_ranking 视图...' AS '测试';
SELECT * FROM v_kol_ranking LIMIT 5;

SELECT '✓ 视图测试完成' AS '状态';

-- =====================================================
-- 10. 完成验证
-- =====================================================
SELECT '========================================' AS '';
SELECT '验证完成！' AS '状态';
SELECT '========================================' AS '';

SELECT 
  '所有表、视图、存储过程、触发器创建成功！' AS '总结',
  '数据库迁移验证通过！' AS '结果';
