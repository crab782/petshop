-- =====================================================
-- 类目与服务目录管理系统 - 主迁移脚本
-- 创建时间：2026-04-26
-- 说明：按顺序执行所有迁移文件
-- 使用方法：mysql -u root -p < run_migrations.sql
-- =====================================================

-- 设置字符集和外部键检查
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 检查并使用数据库
-- =====================================================
SELECT '========================================' AS '';
SELECT '开始类目与服务目录管理系统迁移...' AS '步骤';
SELECT '========================================' AS '';

-- 使用数据库
USE `cg`;

SELECT '✓ 已使用数据库 cg' AS '状态';
SELECT '========================================' AS '';

-- =====================================================
-- 2. 执行表结构迁移
-- =====================================================
SELECT '正在执行：001_create_category_tables.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/category-service/001_create_category_tables.sql;
SELECT '✓ 001_create_category_tables.sql 执行完成' AS '状态';
SELECT '========================================' AS '';

-- =====================================================
-- 3. 执行初始化数据插入
-- =====================================================
-- 等待 1 秒确保表结构创建完成
SELECT '等待表结构创建完成...' AS '状态';
DO SLEEP(1);

SELECT '正在执行：002_init_category_data.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/category-service/002_init_category_data.sql;
SELECT '✓ 002_init_category_data.sql 执行完成' AS '状态';
SELECT '========================================' AS '';

-- =====================================================
-- 4. 恢复外部键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 5. 显示迁移结果摘要
-- =====================================================
SELECT '========================================' AS '';
SELECT '✓ 数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';

-- 显示各表记录数
SELECT '表名' AS 'table_name', '记录数' AS 'row_count' FROM dual WHERE 1=0
UNION ALL
SELECT 'service_category', CAST(COUNT(*) AS CHAR) FROM service_category
UNION ALL
SELECT 'product_category', CAST(COUNT(*) AS CHAR) FROM product_category
UNION ALL
SELECT 'category_access_rule', CAST(COUNT(*) AS CHAR) FROM category_access_rule
UNION ALL
SELECT 'category_attribute', CAST(COUNT(*) AS CHAR) FROM category_attribute
UNION ALL
SELECT 'service_template', CAST(COUNT(*) AS CHAR) FROM service_template
UNION ALL
SELECT 'service_template_item', CAST(COUNT(*) AS CHAR) FROM service_template_item
UNION ALL
SELECT 'category_operation_log', CAST(COUNT(*) AS CHAR) FROM category_operation_log;

SELECT '========================================' AS '';
SELECT '下一步操作:' AS '';
SELECT '  1. 验证数据是否正确插入' AS '';
SELECT '  2. 在商家端添加类目管理功能' AS '';
SELECT '  3. 在平台端添加类目审核功能' AS '';
SELECT '========================================' AS '';
