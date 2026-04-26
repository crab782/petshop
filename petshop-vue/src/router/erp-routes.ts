/**
 * 商家端 ERP 模块路由配置
 * 
 * 包含路由级权限控制和按钮级权限控制
 */

import type { RouteRecordRaw } from 'vue-router'
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'

/**
 * ERP 模块路由配置
 * 所有 ERP 路由都需要相应的权限才能访问
 */
export const erpRoutes: RouteRecordRaw[] = [
  {
    path: '/erp',
    name: 'Erp',
    component: () => import('@/views/merchant/layout/MerchantLayout.vue'),
    redirect: '/erp/inventory',
    meta: {
      title: 'ERP 管理',
      icon: 'DataBoard',
      requiresAuth: true,
      // 需要任意一个 ERP 权限即可访问主菜单
      permission: Object.values(ERP_PERMISSIONS).flatMap(module => Object.values(module)),
    },
    children: [
      // ==================== 库存管理 ====================
      {
        path: 'inventory',
        name: 'ErpInventory',
        component: () => import('@/views/merchant/erp/inventory/index.vue'),
        meta: {
          title: '库存管理',
          icon: 'Box',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.INVENTORY.VIEW,
        },
      },
      {
        path: 'inventory/check',
        name: 'ErpInventoryCheck',
        component: () => import('@/views/merchant/erp/inventory/check.vue'),
        meta: {
          title: '库存盘点',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.INVENTORY.CHECK,
        },
      },
      {
        path: 'inventory/transfer',
        name: 'ErpInventoryTransfer',
        component: () => import('@/views/merchant/erp/inventory/transfer.vue'),
        meta: {
          title: '库存调拨',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.INVENTORY.TRANSFER,
        },
      },
      
      // ==================== 采购管理 ====================
      {
        path: 'purchase',
        name: 'ErpPurchase',
        component: () => import('@/views/merchant/erp/purchase/index.vue'),
        meta: {
          title: '采购管理',
          icon: 'ShoppingCart',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.PURCHASE.VIEW,
        },
      },
      {
        path: 'purchase/create',
        name: 'ErpPurchaseCreate',
        component: () => import('@/views/merchant/erp/purchase/create.vue'),
        meta: {
          title: '创建采购',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.PURCHASE.CREATE,
        },
      },
      {
        path: 'purchase/audit',
        name: 'ErpPurchaseAudit',
        component: () => import('@/views/merchant/erp/purchase/audit.vue'),
        meta: {
          title: '采购审核',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.PURCHASE.AUDIT,
        },
      },
      
      // ==================== 销售管理 ====================
      {
        path: 'sales',
        name: 'ErpSales',
        component: () => import('@/views/merchant/erp/sales/index.vue'),
        meta: {
          title: '销售管理',
          icon: 'TrendCharts',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.SALES.VIEW,
        },
      },
      {
        path: 'sales/analysis',
        name: 'ErpSalesAnalysis',
        component: () => import('@/views/merchant/erp/sales/analysis.vue'),
        meta: {
          title: '销售分析',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.SALES.ANALYSIS,
        },
      },
      {
        path: 'sales/discount',
        name: 'ErpSalesDiscount',
        component: () => import('@/views/merchant/erp/sales/discount.vue'),
        meta: {
          title: '销售优惠',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.SALES.DISCOUNT,
        },
      },
      
      // ==================== 仓储管理 ====================
      {
        path: 'warehouse',
        name: 'ErpWarehouse',
        component: () => import('@/views/merchant/erp/warehouse/index.vue'),
        meta: {
          title: '仓储管理',
          icon: 'OfficeBuilding',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.WAREHOUSE.VIEW,
        },
      },
      {
        path: 'warehouse/manage',
        name: 'ErpWarehouseManage',
        component: () => import('@/views/merchant/erp/warehouse/manage.vue'),
        meta: {
          title: '仓储管理',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.WAREHOUSE.MANAGE,
        },
      },
      {
        path: 'warehouse/coldchain',
        name: 'ErpWarehouseColdchain',
        component: () => import('@/views/merchant/erp/warehouse/coldchain.vue'),
        meta: {
          title: '冷链管理',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.WAREHOUSE.COLDCHAIN,
        },
      },
      
      // ==================== 财务管理 ====================
      {
        path: 'finance',
        name: 'ErpFinance',
        component: () => import('@/views/merchant/erp/finance/index.vue'),
        meta: {
          title: '财务管理',
          icon: 'Money',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.FINANCE.VIEW,
        },
      },
      {
        path: 'finance/reconciliation',
        name: 'ErpFinanceReconciliation',
        component: () => import('@/views/merchant/erp/finance/reconciliation.vue'),
        meta: {
          title: '财务对账',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.FINANCE.RECONCILIATION,
        },
      },
      {
        path: 'finance/report',
        name: 'ErpFinanceReport',
        component: () => import('@/views/merchant/erp/finance/report.vue'),
        meta: {
          title: '财务报表',
          requiresAuth: true,
          permission: ERP_PERMISSIONS.FINANCE.REPORT,
        },
      },
    ],
  },
]

/**
 * 按钮级权限配置
 * 用于在页面中控制按钮的显示/隐藏
 */
export const ERP_BUTTON_PERMISSIONS = {
  // 库存管理
  INVENTORY: {
    CHECK_STOCK: ERP_PERMISSIONS.INVENTORY.CHECK,      // 盘点按钮
    TRANSFER_STOCK: ERP_PERMISSIONS.INVENTORY.TRANSFER, // 调拨按钮
  },
  // 采购管理
  PURCHASE: {
    CREATE_ORDER: ERP_PERMISSIONS.PURCHASE.CREATE,     // 创建采购订单按钮
    AUDIT_ORDER: ERP_PERMISSIONS.PURCHASE.AUDIT,       // 审核采购订单按钮
  },
  // 销售管理
  SALES: {
    VIEW_ANALYSIS: ERP_PERMISSIONS.SALES.ANALYSIS,     // 查看分析报表按钮
    CREATE_DISCOUNT: ERP_PERMISSIONS.SALES.DISCOUNT,   // 创建优惠活动按钮
  },
  // 仓储管理
  WAREHOUSE: {
    MANAGE_ZONE: ERP_PERMISSIONS.WAREHOUSE.MANAGE,     // 管理分区按钮
    VIEW_COLDCHAIN: ERP_PERMISSIONS.WAREHOUSE.COLDCHAIN, // 查看冷链监控按钮
  },
  // 财务管理
  FINANCE: {
    RECONCILIATION: ERP_PERMISSIONS.FINANCE.RECONCILIATION, // 对账按钮
    EXPORT_REPORT: ERP_PERMISSIONS.FINANCE.REPORT,     // 导出报表按钮
  },
} as const

export default erpRoutes
