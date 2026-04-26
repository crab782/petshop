-- ============================================================
-- ERP 权限配置验证 SQL 脚本
-- 用于验证 ERP 权限是否正确配置
-- 执行日期：2026-04-26
-- ============================================================

SET NAMES utf8mb4;

-- ============================================================
-- 1. 检查权限定义是否已插入
-- ============================================================

SELECT '===== 1. ERP 权限定义检查 =====' as check_item;

-- 统计各模块的权限数量
SELECT 
    module as 模块,
    COUNT(*) as 权限数量,
    GROUP_CONCAT(permission_code ORDER BY permission_code) as 权限码列表
FROM merchant_permission
WHERE permission_code LIKE 'erp:%'
GROUP BY module
ORDER BY module;

-- 显示所有 ERP 权限定义
SELECT 
    id,
    permission_code as 权限码,
    permission_name as 权限名称,
    module as 模块代码,
    action as 操作类型,
    description as 描述
FROM merchant_permission
WHERE permission_code LIKE 'erp:%'
ORDER BY module, permission_code;

-- ============================================================
-- 2. 检查商家角色的权限配置
-- ============================================================

SELECT '===== 2. 商家角色权限配置检查 =====' as check_item;

-- 查看商家角色（role_id=1）的所有权限
SELECT 
    mr.id as 角色 ID,
    mr.name as 角色名称,
    mr.permissions as 权限字符串,
    COUNT(mp.id) as 实际权限数量
FROM merchant_role mr
LEFT JOIN merchant_permission mp ON mp.role_id = mr.id
WHERE mr.id = 1
GROUP BY mr.id, mr.name, mr.permissions;

-- 查看商家角色拥有的 ERP 权限
SELECT 
    mr.name as 角色名称,
    mp.permission_code as 权限码,
    mp.permission_name as 权限名称,
    mp.module as 模块,
    mp.action as 操作
FROM merchant_role mr
INNER JOIN merchant_permission mp ON mp.role_id = mr.id
WHERE mr.id = 1 AND mp.permission_code LIKE 'erp:%'
ORDER BY mp.module, mp.permission_code;

-- ============================================================
-- 3. 检查权限完整性
-- ============================================================

SELECT '===== 3. 权限完整性检查 =====' as check_item;

-- 检查是否缺少任何必需的 ERP 权限
WITH expected_permissions AS (
    SELECT 'erp:inventory:view' as permission_code UNION ALL
    SELECT 'erp:inventory:check' UNION ALL
    SELECT 'erp:inventory:transfer' UNION ALL
    SELECT 'erp:purchase:view' UNION ALL
    SELECT 'erp:purchase:create' UNION ALL
    SELECT 'erp:purchase:audit' UNION ALL
    SELECT 'erp:sales:view' UNION ALL
    SELECT 'erp:sales:analysis' UNION ALL
    SELECT 'erp:sales:discount' UNION ALL
    SELECT 'erp:warehouse:view' UNION ALL
    SELECT 'erp:warehouse:manage' UNION ALL
    SELECT 'erp:warehouse:coldchain' UNION ALL
    SELECT 'erp:finance:view' UNION ALL
    SELECT 'erp:finance:reconciliation' UNION ALL
    SELECT 'erp:finance:report'
)
SELECT 
    ep.permission_code as 期望的权限码,
    CASE 
        WHEN mp.permission_code IS NOT NULL THEN '✓ 已配置'
        ELSE '✗ 缺失'
    END as 配置状态
FROM expected_permissions ep
LEFT JOIN merchant_permission mp ON ep.permission_code = mp.permission_code AND mp.role_id = 1
ORDER BY ep.permission_code;

-- ============================================================
-- 4. 检查权限模块分布
-- ============================================================

SELECT '===== 4. 权限模块分布检查 =====' as check_item;

-- 统计每个模块的权限数量
SELECT 
    module as 模块代码,
    CASE module
        WHEN 'erp_inventory' THEN '库存管理'
        WHEN 'erp_purchase' THEN '采购管理'
        WHEN 'erp_sales' THEN '销售管理'
        WHEN 'erp_warehouse' THEN '仓储管理'
        WHEN 'erp_finance' THEN '财务管理'
        ELSE '其他'
    END as 模块名称,
    COUNT(*) as 权限数量,
    GROUP_CONCAT(permission_name ORDER BY permission_code) as 权限列表
FROM merchant_permission
WHERE role_id = 1 AND permission_code LIKE 'erp:%'
GROUP BY module
ORDER BY module;

-- ============================================================
-- 5. 权限验证测试
-- ============================================================

SELECT '===== 5. 权限验证测试 =====' as check_item;

-- 测试 1: 检查商家是否有库存查看权限
SELECT 
    '库存查看权限' as 测试项,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM merchant_permission 
            WHERE role_id = 1 AND permission_code = 'erp:inventory:view'
        ) THEN '✓ 通过'
        ELSE '✗ 失败'
    END as 测试结果;

-- 测试 2: 检查商家是否有采购创建权限
SELECT 
    '采购创建权限' as 测试项,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM merchant_permission 
            WHERE role_id = 1 AND permission_code = 'erp:purchase:create'
        ) THEN '✓ 通过'
        ELSE '✗ 失败'
    END as 测试结果;

-- 测试 3: 检查商家是否有销售分析权限
SELECT 
    '销售分析权限' as 测试项,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM merchant_permission 
            WHERE role_id = 1 AND permission_code = 'erp:sales:analysis'
        ) THEN '✓ 通过'
        ELSE '✗ 失败'
    END as 测试结果;

-- 测试 4: 检查商家是否有仓储管理权限
SELECT 
    '仓储管理权限' as 测试项,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM merchant_permission 
            WHERE role_id = 1 AND permission_code = 'erp:warehouse:manage'
        ) THEN '✓ 通过'
        ELSE '✗ 失败'
    END as 测试结果;

-- 测试 5: 检查商家是否有财务对账权限
SELECT 
    '财务对账权限' as 测试项,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM merchant_permission 
            WHERE role_id = 1 AND permission_code = 'erp:finance:reconciliation'
        ) THEN '✓ 通过'
        ELSE '✗ 失败'
    END as 测试结果;

-- ============================================================
-- 6. 权限配置汇总
-- ============================================================

SELECT '===== 6. 权限配置汇总 =====' as check_item;

-- 汇总信息
SELECT 
    '商家角色 ERP 权限配置汇总' as 配置项,
    CONCAT(
        '总权限数：', 
        (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND permission_code LIKE 'erp:%'),
        ' | ',
        '库存管理：',
        (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND module = 'erp_inventory'),
        ' | ',
        '采购管理：',
        (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND module = 'erp_purchase'),
        ' | ',
        '销售管理：',
        (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND module = 'erp_sales'),
        ' | ',
        '仓储管理：',
        (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND module = 'erp_warehouse'),
        ' | ',
        '财务管理：',
        (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND module = 'erp_finance')
    ) as 汇总信息;

-- ============================================================
-- 7. 权限配置建议
-- ============================================================

SELECT '===== 7. 权限配置建议 =====' as check_item;

-- 检查是否有权限配置不完整的情况
SELECT 
    CASE 
        WHEN COUNT(*) = 15 THEN '✓ 权限配置完整'
        WHEN COUNT(*) < 15 THEN CONCAT('⚠ 权限配置不完整，缺少 ', 15 - COUNT(*), ' 个权限')
        ELSE '⚠ 权限配置过多，请检查是否有重复'
    END as 配置建议
FROM merchant_permission
WHERE role_id = 1 AND permission_code LIKE 'erp:%';

-- ============================================================
-- 8. 测试总结
-- ============================================================

SELECT '===== 8. 测试总结 =====' as check_item;

-- 最终测试结果汇总
SELECT 
    'ERP 权限配置验证完成' as 测试状态,
    CASE 
        WHEN (SELECT COUNT(*) FROM merchant_permission WHERE role_id = 1 AND permission_code LIKE 'erp:%') = 15 
        THEN '✓ 所有测试通过，权限配置正确'
        ELSE '⚠ 部分测试未通过，请检查上述结果'
    END as 测试结论,
    NOW() as 测试时间;

-- ============================================================
-- 结束
-- ============================================================
SELECT '===== 验证脚本执行完毕 =====' as status;
