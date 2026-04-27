-- ============================================================
-- 工单管理与知识库模块 - 快速执行脚本
-- 创建时间：2026-04-27
-- 说明：一键执行迁移和验证
-- 使用方法：mysql -u root -p < quick_start_work_order_knowledge_base.sql
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 步骤1：检查数据库
-- ============================================================
SELECT '========================================' AS '';
SELECT '开始执行工单管理与知识库模块迁移...' AS '步骤';
SELECT '========================================' AS '';

-- 检查数据库是否存在
SELECT '正在检查数据库...' AS '状态';
CREATE DATABASE IF NOT EXISTS `cg` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `cg`;
SELECT '✓ 数据库检查完成' AS '状态';

-- ============================================================
-- 步骤2：执行迁移脚本
-- ============================================================
SELECT '========================================' AS '';
SELECT '正在执行迁移脚本...' AS '步骤';
SELECT '========================================' AS '';

-- 执行主迁移脚本
SOURCE e:/g/petshop/migrations/V20260427__create_work_order_knowledge_base.sql;

SELECT '✓ 迁移脚本执行完成' AS '状态';

-- ============================================================
-- 步骤3：验证迁移结果
-- ============================================================
SELECT '========================================' AS '';
SELECT '正在验证迁移结果...' AS '步骤';
SELECT '========================================' AS '';

-- 执行验证脚本
SOURCE e:/g/petshop/migrations/verify_work_order_knowledge_base.sql;

-- ============================================================
-- 步骤4：恢复设置
-- ============================================================
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 完成
-- ============================================================
SELECT '========================================' AS '';
SELECT '✅ 工单管理与知识库模块迁移完成！' AS '状态';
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

SELECT '========================================' AS '';
SELECT '详细文档请查看: WORK_ORDER_KNOWLEDGE_BASE_README.md' AS '说明';
SELECT '========================================' AS '';

-- ============================================================
-- 结束
-- ============================================================
