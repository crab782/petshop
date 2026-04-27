-- =====================================================
-- 平台级营销引擎 - 快速执行脚本
-- 创建时间：2026-04-27
-- 说明：快速执行营销引擎数据库迁移
-- 使用方法：mysql -u root -p < run_marketing_engine.sql
-- =====================================================

-- 设置字符集和外部键检查
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 显示开始信息
SELECT '========================================' AS '';
SELECT '开始执行平台级营销引擎数据库迁移...' AS '步骤';
SELECT '========================================' AS '';

-- 执行主迁移脚本
SOURCE e:/g/petshop/migrations/V20260427__create_marketing_engine_tables.sql;

-- 恢复外部键检查
SET FOREIGN_KEY_CHECKS = 1;

-- 显示完成信息
SELECT '========================================' AS '';
SELECT '平台级营销引擎数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '请查看 MARKETING_ENGINE_SCHEMA.md 了解表结构详情' AS '说明';
