-- =====================================================
-- 配置中心模块迁移验证脚本
-- 创建时间：2026-04-27
-- 说明：验证配置中心表结构是否正确创建
-- =====================================================

USE `cg`;

-- =====================================================
-- 1. 验证表是否存在
-- =====================================================
SELECT '========================================' AS '';
SELECT '验证配置中心表结构...' AS '步骤';
SELECT '========================================' AS '';

SELECT 
  TABLE_NAME AS '表名',
  TABLE_COMMENT AS '表注释',
  TABLE_ROWS AS '记录数',
  CREATE_TIME AS '创建时间'
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'cg' 
  AND TABLE_NAME IN ('config_item', 'config_history', 'config_audit')
ORDER BY TABLE_NAME;

-- =====================================================
-- 2. 验证 config_item 表结构
-- =====================================================
SELECT '========================================' AS '';
SELECT 'config_item 表字段信息：' AS '表结构';
SELECT '========================================' AS '';

SELECT 
  COLUMN_NAME AS '字段名',
  COLUMN_TYPE AS '类型',
  IS_NULLABLE AS '可空',
  COLUMN_KEY AS '键',
  COLUMN_DEFAULT AS '默认值',
  COLUMN_COMMENT AS '注释'
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'cg' AND TABLE_NAME = 'config_item'
ORDER BY ORDINAL_POSITION;

-- =====================================================
-- 3. 验证 config_history 表结构
-- =====================================================
SELECT '========================================' AS '';
SELECT 'config_history 表字段信息：' AS '表结构';
SELECT '========================================' AS '';

SELECT 
  COLUMN_NAME AS '字段名',
  COLUMN_TYPE AS '类型',
  IS_NULLABLE AS '可空',
  COLUMN_KEY AS '键',
  COLUMN_DEFAULT AS '默认值',
  COLUMN_COMMENT AS '注释'
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'cg' AND TABLE_NAME = 'config_history'
ORDER BY ORDINAL_POSITION;

-- =====================================================
-- 4. 验证 config_audit 表结构
-- =====================================================
SELECT '========================================' AS '';
SELECT 'config_audit 表字段信息：' AS '表结构';
SELECT '========================================' AS '';

SELECT 
  COLUMN_NAME AS '字段名',
  COLUMN_TYPE AS '类型',
  IS_NULLABLE AS '可空',
  COLUMN_KEY AS '键',
  COLUMN_DEFAULT AS '默认值',
  COLUMN_COMMENT AS '注释'
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = 'cg' AND TABLE_NAME = 'config_audit'
ORDER BY ORDINAL_POSITION;

-- =====================================================
-- 5. 验证索引
-- =====================================================
SELECT '========================================' AS '';
SELECT '索引信息：' AS '索引';
SELECT '========================================' AS '';

SELECT 
  TABLE_NAME AS '表名',
  INDEX_NAME AS '索引名',
  COLUMN_NAME AS '列名',
  NON_UNIQUE AS '非唯一',
  SEQ_IN_INDEX AS '序号'
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = 'cg' 
  AND TABLE_NAME IN ('config_item', 'config_history', 'config_audit')
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- =====================================================
-- 6. 验证外键约束
-- =====================================================
SELECT '========================================' AS '';
SELECT '外键约束信息：' AS '外键';
SELECT '========================================' AS '';

SELECT 
  TABLE_NAME AS '表名',
  CONSTRAINT_NAME AS '约束名',
  COLUMN_NAME AS '列名',
  REFERENCED_TABLE_NAME AS '引用表',
  REFERENCED_COLUMN_NAME AS '引用列'
FROM information_schema.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'cg' 
  AND TABLE_NAME IN ('config_history', 'config_audit')
  AND REFERENCED_TABLE_NAME IS NOT NULL;

-- =====================================================
-- 7. 验证默认数据
-- =====================================================
SELECT '========================================' AS '';
SELECT '默认配置项数据：' AS '数据验证';
SELECT '========================================' AS '';

SELECT 
  config_group AS '配置分组',
  COUNT(*) AS '配置项数量'
FROM config_item
GROUP BY config_group
ORDER BY config_group;

SELECT '========================================' AS '';
SELECT '配置项详情：' AS '配置详情';
SELECT '========================================' AS '';

SELECT 
  config_key AS '配置键',
  config_name AS '配置名称',
  config_value AS '配置值',
  config_type AS '类型',
  config_group AS '分组',
  is_public AS '公开',
  is_system AS '系统'
FROM config_item
ORDER BY config_group, sort_order;

-- =====================================================
-- 8. 验证完成
-- =====================================================
SELECT '========================================' AS '';
SELECT '✓ 配置中心模块迁移验证完成！' AS '状态';
SELECT '========================================' AS '';
