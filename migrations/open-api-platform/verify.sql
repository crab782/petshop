-- =====================================================
-- 开放API平台数据库验证脚本
-- 创建时间：2026-04-27
-- 描述：验证表结构和初始数据是否正确创建
-- =====================================================

SET NAMES utf8mb4;

-- =====================================================
-- 1. 验证表是否存在
-- =====================================================

SELECT 
    '验证表是否存在' as check_type,
    TABLE_NAME as table_name,
    TABLE_ROWS as row_count,
    TABLE_COMMENT as comment
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME IN (
    'api_application',
    'api_key',
    'api_permission',
    'webhook_subscription',
    'webhook_event',
    'webhook_log',
    'sdk_version'
)
ORDER BY TABLE_NAME;

-- =====================================================
-- 2. 验证表结构
-- =====================================================

SELECT 'api_application 表结构' as table_name;
DESC api_application;

SELECT 'api_key 表结构' as table_name;
DESC api_key;

SELECT 'api_permission 表结构' as table_name;
DESC api_permission;

SELECT 'webhook_subscription 表结构' as table_name;
DESC webhook_subscription;

SELECT 'webhook_event 表结构' as table_name;
DESC webhook_event;

SELECT 'webhook_log 表结构' as table_name;
DESC webhook_log;

SELECT 'sdk_version 表结构' as table_name;
DESC sdk_version;

-- =====================================================
-- 3. 验证索引
-- =====================================================

SELECT 
    '验证索引' as check_type,
    TABLE_NAME as table_name,
    INDEX_NAME as index_name,
    COLUMN_NAME as column_name,
    NON_UNIQUE as non_unique
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = DATABASE()
AND TABLE_NAME IN (
    'api_application',
    'api_key',
    'api_permission',
    'webhook_subscription',
    'webhook_event',
    'webhook_log',
    'sdk_version'
)
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- =====================================================
-- 4. 验证外键约束
-- =====================================================

SELECT 
    '验证外键约束' as check_type,
    TABLE_NAME as table_name,
    CONSTRAINT_NAME as constraint_name,
    COLUMN_NAME as column_name,
    REFERENCED_TABLE_NAME as ref_table,
    REFERENCED_COLUMN_NAME as ref_column
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE()
AND TABLE_NAME IN (
    'api_application',
    'api_key',
    'webhook_subscription',
    'webhook_event',
    'webhook_log'
)
AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- =====================================================
-- 5. 验证初始数据 - API权限
-- =====================================================

SELECT 
    'API权限统计' as check_type,
    permission_group as permission_group,
    COUNT(*) as count,
    SUM(CASE WHEN is_public = 1 THEN 1 ELSE 0 END) as public_count,
    SUM(CASE WHEN is_public = 0 THEN 1 ELSE 0 END) as private_count
FROM api_permission
GROUP BY permission_group
ORDER BY permission_group;

-- =====================================================
-- 6. 验证初始数据 - SDK版本
-- =====================================================

SELECT 
    'SDK版本统计' as check_type,
    sdk_language as language,
    COUNT(*) as version_count,
    SUM(CASE WHEN is_latest = 1 THEN 1 ELSE 0 END) as latest_count,
    SUM(CASE WHEN is_lts = 1 THEN 1 ELSE 0 END) as lts_count
FROM sdk_version
GROUP BY sdk_language
ORDER BY sdk_language;

-- =====================================================
-- 7. 验证表空间使用情况
-- =====================================================

SELECT 
    '表空间使用情况' as check_type,
    TABLE_NAME as table_name,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) as data_size_mb,
    ROUND(INDEX_LENGTH / 1024 / 1024, 2) as index_size_mb,
    ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as total_size_mb,
    TABLE_ROWS as row_count
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
AND TABLE_NAME IN (
    'api_application',
    'api_key',
    'api_permission',
    'webhook_subscription',
    'webhook_event',
    'webhook_log',
    'sdk_version'
)
ORDER BY (DATA_LENGTH + INDEX_LENGTH) DESC;

-- =====================================================
-- 8. 验证字符集和排序规则
-- =====================================================

SELECT 
    '字符集验证' as check_type,
    TABLE_NAME as table_name,
    TABLE_COLLATION as collation,
    TABLE_COMMENT as comment
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
AND TABLE_NAME IN (
    'api_application',
    'api_key',
    'api_permission',
    'webhook_subscription',
    'webhook_event',
    'webhook_log',
    'sdk_version'
)
ORDER BY TABLE_NAME;

-- =====================================================
-- 9. 验证 ENUM 字段
-- =====================================================

SELECT 'api_application.status ENUM值' as field;
SELECT DISTINCT status FROM api_application;

SELECT 'api_key.status ENUM值' as field;
SELECT DISTINCT status FROM api_key LIMIT 0;

SELECT 'api_permission.status ENUM值' as field;
SELECT DISTINCT status FROM api_permission;

SELECT 'webhook_subscription.status ENUM值' as field;
SELECT DISTINCT status FROM webhook_subscription LIMIT 0;

SELECT 'webhook_event.status ENUM值' as field;
SELECT DISTINCT status FROM webhook_event LIMIT 0;

SELECT 'webhook_log.status ENUM值' as field;
SELECT DISTINCT status FROM webhook_log LIMIT 0;

SELECT 'sdk_version.status ENUM值' as field;
SELECT DISTINCT status FROM sdk_version;

-- =====================================================
-- 10. 综合验证结果
-- =====================================================

SELECT 
    '综合验证结果' as check_type,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('api_application', 'api_key', 'api_permission', 'webhook_subscription', 'webhook_event', 'webhook_log', 'sdk_version')) = 7
        THEN '✓ 所有表创建成功'
        ELSE '✗ 表创建不完整'
    END as tables_check,
    CASE 
        WHEN (SELECT COUNT(*) FROM api_permission) >= 40
        THEN '✓ API权限数据完整'
        ELSE '✗ API权限数据不完整'
    END as permissions_check,
    CASE 
        WHEN (SELECT COUNT(*) FROM sdk_version) >= 5
        THEN '✓ SDK版本数据完整'
        ELSE '✗ SDK版本数据不完整'
    END as sdk_check,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('api_application', 'api_key', 'api_permission', 'webhook_subscription', 'webhook_event', 'webhook_log', 'sdk_version')) >= 30
        THEN '✓ 索引创建完整'
        ELSE '✗ 索引创建不完整'
    END as indexes_check;

-- =====================================================
-- 验证完成
-- =====================================================
