-- ============================================================
-- 商家 ERP 模块权限配置数据库迁移脚本
-- 数据库：MySQL 8.x
-- 创建日期：2026-04-26
-- 说明：为商家角色添加 ERP 模块访问权限
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

START TRANSACTION;

-- ============================================================
-- 第一部分：插入 ERP 模块权限定义
-- ============================================================

-- 1. 库存管理模块权限
INSERT INTO `merchant_permission` (`permission_code`, `permission_name`, `module`, `action`, `description`, `created_at`) VALUES
('erp:inventory:view', '库存查看', 'erp_inventory', 'view', '查看库存列表和库存详情', NOW()),
('erp:inventory:check', '库存盘点', 'erp_inventory', 'check', '执行库存盘点操作', NOW()),
('erp:inventory:transfer', '库存调拨', 'erp_inventory', 'transfer', '执行库存调拨操作', NOW());

-- 2. 采购管理模块权限
INSERT INTO `merchant_permission` (`permission_code`, `permission_name`, `module`, `action`, `description`, `created_at`) VALUES
('erp:purchase:view', '采购查看', 'erp_purchase', 'view', '查看采购订单和采购计划', NOW()),
('erp:purchase:create', '采购创建', 'erp_purchase', 'create', '创建采购订单和采购计划', NOW()),
('erp:purchase:audit', '采购审核', 'erp_purchase', 'audit', '审核采购订单和采购计划', NOW());

-- 3. 销售管理模块权限
INSERT INTO `merchant_permission` (`permission_code`, `permission_name`, `module`, `action`, `description`, `created_at`) VALUES
('erp:sales:view', '销售查看', 'erp_sales', 'view', '查看销售统计和销售分析', NOW()),
('erp:sales:analysis', '销售分析', 'erp_sales', 'analysis', '查看销售分析报表', NOW()),
('erp:sales:discount', '销售优惠', 'erp_sales', 'discount', '管理销售优惠活动', NOW());

-- 4. 仓储管理模块权限
INSERT INTO `merchant_permission` (`permission_code`, `permission_name`, `module`, `action`, `description`, `created_at`) VALUES
('erp:warehouse:view', '仓储查看', 'erp_warehouse', 'view', '查看仓库信息和库存定位', NOW()),
('erp:warehouse:manage', '仓储管理', 'erp_warehouse', 'manage', '管理仓库分区和货架', NOW()),
('erp:warehouse:coldchain', '冷链管理', 'erp_warehouse', 'coldchain', '管理冷链温度监控', NOW());

-- 5. 财务管理模块权限
INSERT INTO `merchant_permission` (`permission_code`, `permission_name`, `module`, `action`, `description`, `created_at`) VALUES
('erp:finance:view', '财务查看', 'erp_finance', 'view', '查看财务报表和对账信息', NOW()),
('erp:finance:reconciliation', '财务对账', 'erp_finance', 'reconciliation', '执行财务对账操作', NOW()),
('erp:finance:report', '财务报表', 'erp_finance', 'report', '查看和导出财务报表', NOW());

-- ============================================================
-- 第二部分：为商家角色分配 ERP 权限
-- ============================================================

-- 假设商家角色 ID 为 1（如果不存在，请先创建商家角色）
-- 为商家角色分配所有 ERP 模块权限
INSERT INTO `merchant_permission` (`role_id`, `permission_code`, `permission_name`, `module`, `action`, `description`, `created_at`)
SELECT 
    1 as role_id, -- 商家角色 ID，请根据实际情况修改
    permission_code,
    permission_name,
    module,
    action,
    description,
    created_at
FROM (
    SELECT 'erp:inventory:view' as permission_code, '库存查看' as permission_name, 'erp_inventory' as module, 'view' as action, '查看库存列表和库存详情' as description, NOW() as created_at
    UNION ALL SELECT 'erp:inventory:check', '库存盘点', 'erp_inventory', 'check', '执行库存盘点操作', NOW()
    UNION ALL SELECT 'erp:inventory:transfer', '库存调拨', 'erp_inventory', 'transfer', '执行库存调拨操作', NOW()
    UNION ALL SELECT 'erp:purchase:view', '采购查看', 'erp_purchase', 'view', '查看采购订单和采购计划', NOW()
    UNION ALL SELECT 'erp:purchase:create', '采购创建', 'erp_purchase', 'create', '创建采购订单和采购计划', NOW()
    UNION ALL SELECT 'erp:purchase:audit', '采购审核', 'erp_purchase', 'audit', '审核采购订单和采购计划', NOW()
    UNION ALL SELECT 'erp:sales:view', '销售查看', 'erp_sales', 'view', '查看销售统计和销售分析', NOW()
    UNION ALL SELECT 'erp:sales:analysis', '销售分析', 'erp_sales', 'analysis', '查看销售分析报表', NOW()
    UNION ALL SELECT 'erp:sales:discount', '销售优惠', 'erp_sales', 'discount', '管理销售优惠活动', NOW()
    UNION ALL SELECT 'erp:warehouse:view', '仓储查看', 'erp_warehouse', 'view', '查看仓库信息和库存定位', NOW()
    UNION ALL SELECT 'erp:warehouse:manage', '仓储管理', 'erp_warehouse', 'manage', '管理仓库分区和货架', NOW()
    UNION ALL SELECT 'erp:warehouse:coldchain', '冷链管理', 'erp_warehouse', 'coldchain', '管理冷链温度监控', NOW()
    UNION ALL SELECT 'erp:finance:view', '财务查看', 'erp_finance', 'view', '查看财务报表和对账信息', NOW()
    UNION ALL SELECT 'erp:finance:reconciliation', '财务对账', 'erp_finance', 'reconciliation', '执行财务对账操作', NOW()
    UNION ALL SELECT 'erp:finance:report', '财务报表', 'erp_finance', 'report', '查看和导出财务报表', NOW()
) as perms
WHERE NOT EXISTS (
    SELECT 1 FROM `merchant_permission` mp 
    WHERE mp.role_id = 1 AND mp.permission_code = perms.permission_code
);

-- 更新商家角色的权限字符串
UPDATE `merchant_role` 
SET permissions = CONCAT(
    IFNULL(permissions, ''),
    IF(permissions IS NULL OR permissions = '', '', ','),
    'erp:inventory:view,erp:inventory:check,erp:inventory:transfer,',
    'erp:purchase:view,erp:purchase:create,erp:purchase:audit,',
    'erp:sales:view,erp:sales:analysis,erp:sales:discount,',
    'erp:warehouse:view,erp:warehouse:manage,erp:warehouse:coldchain,',
    'erp:finance:view,erp:finance:reconciliation,erp:finance:report'
),
updated_at = NOW()
WHERE id = 1;

COMMIT;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 迁移完成
-- ============================================================
-- 插入权限定义数量：15 个
-- 分配角色权限：商家角色（ID=1）
-- ============================================================
