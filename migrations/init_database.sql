-- =====================================================
-- 宠物服务平台 - 数据库初始化脚本
-- 创建时间：2026-04-26
-- 说明：按顺序执行所有 CRM 相关迁移文件
-- 使用方法：mysql -u root -p < init_database.sql
-- =====================================================

-- 设置字符集和外部键检查
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 检查并创建数据库
-- =====================================================
SELECT '========================================' AS '';
SELECT '开始数据库初始化...' AS '步骤';
SELECT '========================================' AS '';

-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS `cg` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE `cg`;

SELECT '✓ 数据库检查/创建完成' AS '状态';
SELECT '========================================' AS '';

-- =====================================================
-- 2. 按顺序执行 CRM 相关迁移文件
-- =====================================================

-- 2.1 基础表结构
SELECT '正在执行：001_create_crm_tables.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/001_create_crm_tables.sql;
SELECT '✓ 001_create_crm_tables.sql 执行完成' AS '状态';

-- 2.2 会员等级初始化数据
SELECT '正在执行：002_init_member_levels.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/002_init_member_levels.sql;
SELECT '✓ 002_init_member_levels.sql 执行完成' AS '状态';

-- 2.3 客户标签初始化数据
SELECT '正在执行：003_init_customer_tags.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/003_init_customer_tags.sql;
SELECT '✓ 003_init_customer_tags.sql 执行完成' AS '状态';

-- 2.4 用户管理模块
SELECT '正在执行：crm_user_management.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/crm_user_management.sql;
SELECT '✓ crm_user_management.sql 执行完成' AS '状态';

-- 2.5 口碑管理模块
SELECT '正在执行：crm_reputation_module.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/crm_reputation_module.sql;
SELECT '✓ crm_reputation_module.sql 执行完成' AS '状态';

-- 2.6 平台 CRM 系统
SELECT '正在执行：platform-crm-system.sql...' AS '执行迁移';
SOURCE e:/g/petshop/migrations/platform-crm-system.sql;
SELECT '✓ platform-crm-system.sql 执行完成' AS '状态';

-- =====================================================
-- 3. 恢复外部键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 4. 显示初始化结果摘要
-- =====================================================
SELECT '========================================' AS '';
SELECT '数据库初始化完成！' AS '状态';
SELECT '========================================' AS '';

-- 显示各表记录数
SELECT '表名' AS 'table_name', '记录数' AS 'row_count' FROM dual WHERE 1=0
UNION ALL
SELECT 'crm_customer', CAST(COUNT(*) AS CHAR) FROM crm_customer
UNION ALL
SELECT 'crm_customer_tag', CAST(COUNT(*) AS CHAR) FROM crm_customer_tag
UNION ALL
SELECT 'crm_customer_tag_relation', CAST(COUNT(*) AS CHAR) FROM crm_customer_tag_relation
UNION ALL
SELECT 'crm_customer_followup', CAST(COUNT(*) AS CHAR) FROM crm_customer_followup
UNION ALL
SELECT 'crm_member_level', CAST(COUNT(*) AS CHAR) FROM crm_member_level
UNION ALL
SELECT 'crm_member', CAST(COUNT(*) AS CHAR) FROM crm_member
UNION ALL
SELECT 'crm_member_points_log', CAST(COUNT(*) AS CHAR) FROM crm_member_points_log
UNION ALL
SELECT 'crm_marketing_campaign', CAST(COUNT(*) AS CHAR) FROM crm_marketing_campaign
UNION ALL
SELECT 'crm_coupon', CAST(COUNT(*) AS CHAR) FROM crm_coupon
UNION ALL
SELECT 'crm_coupon_instance', CAST(COUNT(*) AS CHAR) FROM crm_coupon_instance
UNION ALL
SELECT 'crm_service_request', CAST(COUNT(*) AS CHAR) FROM crm_service_request
UNION ALL
SELECT 'crm_satisfaction_survey', CAST(COUNT(*) AS CHAR) FROM crm_satisfaction_survey
UNION ALL
SELECT 'crm_survey_response', CAST(COUNT(*) AS CHAR) FROM crm_survey_response
UNION ALL
SELECT 'crm_referral', CAST(COUNT(*) AS CHAR) FROM crm_referral
UNION ALL
SELECT 'crm_user_profile', CAST(COUNT(*) AS CHAR) FROM crm_user_profile
UNION ALL
SELECT 'crm_user_tag', CAST(COUNT(*) AS CHAR) FROM crm_user_tag
UNION ALL
SELECT 'crm_user_behavior', CAST(COUNT(*) AS CHAR) FROM crm_user_behavior
UNION ALL
SELECT 'crm_user_risk', CAST(COUNT(*) AS CHAR) FROM crm_user_risk
UNION ALL
SELECT 'crm_reputation_review', CAST(COUNT(*) AS CHAR) FROM crm_reputation_review
UNION ALL
SELECT 'crm_reputation_statistics', CAST(COUNT(*) AS CHAR) FROM crm_reputation_statistics
UNION ALL
SELECT 'crm_reputation_incentive', CAST(COUNT(*) AS CHAR) FROM crm_reputation_incentive;

SELECT '========================================' AS '';
SELECT '提示：接下来可以执行 insert_test_data.sql 插入测试数据' AS '下一步操作';
SELECT '========================================' AS '';
