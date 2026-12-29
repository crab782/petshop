/**
 * ERP 模块权限码定义
 * 
 * 该文件定义了 ERP 系统所有模块的权限码
 * 用于后端 API 权限验证和前端按钮权限控制
 */

export const ERP_PERMISSIONS = {
  // ==================== 库存管理模块 ====================
  INVENTORY: {
    VIEW: 'erp:inventory:view',           // 查看库存列表和详情
    CHECK: 'erp:inventory:check',         // 执行库存盘点
    TRANSFER: 'erp:inventory:transfer',   // 执行库存调拨
  },
  
  // ==================== 采购管理模块 ====================
  PURCHASE: {
    VIEW: 'erp:purchase:view',            // 查看采购订单和计划
    CREATE: 'erp:purchase:create',        // 创建采购订单和计划
    AUDIT: 'erp:purchase:audit',          // 审核采购订单和计划
  },
  
  // ==================== 销售管理模块 ====================
  SALES: {
    VIEW: 'erp:sales:view',               // 查看销售统计
    ANALYSIS: 'erp:sales:analysis',       // 查看销售分析报表
    DISCOUNT: 'erp:sales:discount',       // 管理销售优惠活动
  },
  
  // ==================== 仓储管理模块 ====================
  WAREHOUSE: {
    VIEW: 'erp:warehouse:view',           // 查看仓库信息和库存定位
    MANAGE: 'erp:warehouse:manage',       // 管理仓库分区和货架
    COLDCHAIN: 'erp:warehouse:coldchain', // 管理冷链温度监控
  },
  
  // ==================== 财务管理模块 ====================
  FINANCE: {
    VIEW: 'view',              // 查看财务报表和对账信息
    RECONCILIATION: 'erp:finance:reconciliation',  // 执行财务对账
    REPORT: 'erp:finance:report',        // 查看和导出财务报表
  },
} as const;

/**
 * 所有权限码数组（用于权限列表展示）
 */
export const ALL_ERP_PERMISSION_CODES = Object.values(ERP_PERMISSIONS).flatMap(module => 
  Object.values(module)
);

/**
 * 权限模块定义（用于权限树形结构展示）
 */
export const ERP_PERMISSION_MODULES = [
  {
    code: 'erp_inventory',
    name: '库存管理',
    permissions: [
      { code: ERP_PERMISSIONS.INVENTORY.VIEW, name: '库存查看' },
      { code: ERP_PERMISSIONS.INVENTORY.CHECK, name: '库存盘点' },
      { code: ERP_PERMISSIONS.INVENTORY.TRANSFER, name: '库存调拨' },
    ],
  },
  {
    code: 'erp_purchase',
    name: '采购管理',
    permissions: [
      { code: ERP_PERMISSIONS.PURCHASE.VIEW, name: '采购查看' },
      { code: ERP_PERMISSIONS.PURCHASE.CREATE, name: '采购创建' },
      { code: ERP_PERMISSIONS.PURCHASE.AUDIT, name: '采购审核' },
    ],
  },
  {
    code: 'erp_sales',
    name: '销售管理',
    permissions: [
      { code: ERP_PERMISSIONS.SALES.VIEW, name: '销售查看' },
      { code: ERP_PERMISSIONS.SALES.ANALYSIS, name: '销售分析' },
      { code: ERP_PERMISSIONS.SALES.DISCOUNT, name: '销售优惠' },
    ],
  },
  {
    code: 'erp_warehouse',
    name: '仓储管理',
    permissions: [
      { code: ERP_PERMISSIONS.WAREHOUSE.VIEW, name: '仓储查看' },
      { code: ERP_PERMISSIONS.WAREHOUSE.MANAGE, name: '仓储管理' },
      { code: ERP_PERMISSIONS.WAREHOUSE.COLDCHAIN, name: '冷链管理' },
    ],
  },
  {
    code: 'erp_finance',
    name: '财务管理',
    permissions: [
      { code: ERP_PERMISSIONS.FINANCE.VIEW, name: '财务查看' },
      { code: ERP_PERMISSIONS.FINANCE.RECONCILIATION, name: '财务对账' },
      { code: ERP_PERMISSIONS.FINANCE.REPORT, name: '财务报表' },
    ],
  },
];

export default ERP_PERMISSIONS;
