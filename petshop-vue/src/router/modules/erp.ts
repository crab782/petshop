// ERP 系统路由配置
const ERPRoutes = {
  path: '/merchant/erp',
  name: 'merchant-erp',
  redirect: '/merchant/erp/inventory',
  meta: { title: 'ERP 系统' },
  children: [
    // 库存管理路由
    {
      path: 'inventory',
      name: 'erp-inventory',
      redirect: '/merchant/erp/inventory',
      meta: { title: '库存管理' },
      children: [
        {
          path: '',
          name: 'erp-inventory-home',
          component: () => import('@/views/merchant/erp/inventory/index.vue'),
          meta: { title: '库存概览', icon: 'DataBoard' },
        },
        {
          path: 'product-list',
          name: 'erp-inventory-product-list',
          component: () => import('@/views/merchant/erp/inventory/product-list.vue'),
          meta: { title: '商品库存', icon: 'Goods' },
        },
        {
          path: 'check',
          name: 'erp-inventory-check',
          component: () => import('@/views/merchant/erp/inventory/check.vue'),
          meta: { title: '库存盘点', icon: 'DocumentChecked' },
        },
        {
          path: 'warning',
          name: 'erp-inventory-warning',
          component: () => import('@/views/merchant/erp/inventory/warning.vue'),
          meta: { title: '库存预警', icon: 'Warning' },
        },
        {
          path: 'transfer',
          name: 'erp-inventory-transfer',
          component: () => import('@/views/merchant/erp/inventory/transfer.vue'),
          meta: { title: '库存调拨', icon: 'Switch' },
        },
        {
          path: 'in-record',
          name: 'erp-inventory-in-record',
          component: () => import('@/views/merchant/erp/inventory/in-record.vue'),
          meta: { title: '入库记录', icon: 'Download' },
        },
        {
          path: 'out-record',
          name: 'erp-inventory-out-record',
          component: () => import('@/views/merchant/erp/inventory/out-record.vue'),
          meta: { title: '出库记录', icon: 'Upload' },
        },
        {
          path: 'ledger',
          name: 'erp-inventory-ledger',
          component: () => import('@/views/merchant/erp/inventory/ledger.vue'),
          meta: { title: '库存台账', icon: 'Notebook' },
        },
        {
          path: 'report',
          name: 'erp-inventory-report',
          component: () => import('@/views/merchant/erp/inventory/report.vue'),
          meta: { title: '库存报表', icon: 'TrendCharts' },
        },
      ],
    },
    // 采购管理路由
    {
      path: 'purchase',
      name: 'erp-purchase',
      redirect: '/merchant/erp/purchase',
      meta: { title: '采购管理', requiresAuth: true },
      children: [
        {
          path: '',
          name: 'erp-purchase-home',
          component: () => import('@/views/merchant/erp/purchase/index.vue'),
          meta: { title: '采购概览', icon: 'DataBoard', requiresAuth: true },
        },
        {
          path: 'supplier-list',
          name: 'erp-purchase-supplier-list',
          component: () => import('@/views/merchant/erp/purchase/supplier-list.vue'),
          meta: { title: '供应商管理', icon: 'User', requiresAuth: true },
        },
        {
          path: 'order-list',
          name: 'erp-purchase-order-list',
          component: () => import('@/views/merchant/erp/purchase/order-list.vue'),
          meta: { title: '采购订单', icon: 'Document', requiresAuth: true },
        },
        {
          path: 'plan',
          name: 'erp-purchase-plan',
          component: () => import('@/views/merchant/erp/purchase/plan.vue'),
          meta: { title: '采购计划', icon: 'Calendar', requiresAuth: true },
        },
        {
          path: 'check',
          name: 'erp-purchase-check',
          component: () => import('@/views/merchant/erp/purchase/check.vue'),
          meta: { title: '采购验收', icon: 'DocumentChecked', requiresAuth: true },
        },
        {
          path: 'report',
          name: 'erp-purchase-report',
          component: () => import('@/views/merchant/erp/purchase/report.vue'),
          meta: { title: '采购报表', icon: 'TrendCharts', requiresAuth: true },
        },
      ],
    },
    // 销售管理路由
    {
      path: 'sales',
      name: 'erp-sales',
      redirect: '/merchant/erp/sales',
      meta: { title: '销售管理', requiresAuth: true },
      children: [
        {
          path: '',
          name: 'erp-sales-home',
          component: () => import('@/views/merchant/erp/sales/index.vue'),
          meta: { title: '销售概览', icon: 'DataBoard', requiresAuth: true },
        },
        {
          path: 'statistics',
          name: 'erp-sales-statistics',
          component: () => import('@/views/merchant/erp/sales/statistics.vue'),
          meta: { title: '销售统计', icon: 'DataAnalysis', requiresAuth: true },
        },
        {
          path: 'analysis',
          name: 'erp-sales-analysis',
          component: () => import('@/views/merchant/erp/sales/analysis.vue'),
          meta: { title: '销售分析', icon: 'TrendCharts', requiresAuth: true },
        },
        {
          path: 'average-order',
          name: 'erp-sales-average-order',
          component: () => import('@/views/merchant/erp/sales/average-order.vue'),
          meta: { title: '客单价分析', icon: 'Money', requiresAuth: true },
        },
        {
          path: 'ranking',
          name: 'erp-sales-ranking',
          component: () => import('@/views/merchant/erp/sales/ranking.vue'),
          meta: { title: '销量排行', icon: 'Rank', requiresAuth: true },
        },
        {
          path: 'discount',
          name: 'erp-sales-discount',
          component: () => import('@/views/merchant/erp/sales/discount.vue'),
          meta: { title: '销售优惠', icon: 'Ticket', requiresAuth: true },
        },
        {
          path: 'exception',
          name: 'erp-sales-exception',
          component: () => import('@/views/merchant/erp/sales/exception.vue'),
          meta: { title: '销售异常', icon: 'CircleClose', requiresAuth: true },
        },
      ],
    },
    // 仓储管理路由
    {
      path: 'warehouse',
      name: 'erp-warehouse',
      redirect: '/merchant/erp/warehouse',
      meta: { title: '仓储管理', requiresAuth: true },
      children: [
        {
          path: '',
          name: 'erp-warehouse-home',
          component: () => import('@/views/merchant/erp/warehouse/index.vue'),
          meta: { title: '仓储概览', icon: 'DataBoard', requiresAuth: true },
        },
        {
          path: 'warehouse-list',
          name: 'erp-warehouse-list',
          component: () => import('@/views/merchant/erp/warehouse/warehouse-list.vue'),
          meta: { title: '仓库管理', icon: 'OfficeBuilding', requiresAuth: true },
        },
        {
          path: 'shelf-list',
          name: 'erp-warehouse-shelf-list',
          component: () => import('@/views/merchant/erp/warehouse/shelf-list.vue'),
          meta: { title: '货架管理', icon: 'Grid', requiresAuth: true },
        },
        {
          path: 'location',
          name: 'erp-warehouse-location',
          component: () => import('@/views/merchant/erp/warehouse/location.vue'),
          meta: { title: '库存定位', icon: 'Location', requiresAuth: true },
        },
        {
          path: 'staff',
          name: 'erp-warehouse-staff',
          component: () => import('@/views/merchant/erp/warehouse/staff.vue'),
          meta: { title: '仓储人员', icon: 'User', requiresAuth: true },
        },
        {
          path: 'cold-chain',
          name: 'erp-warehouse-cold-chain',
          component: () => import('@/views/merchant/erp/warehouse/cold-chain.vue'),
          meta: { title: '冷链监控', icon: 'Temperature', requiresAuth: true },
        },
      ],
    },
    // 财务管理路由
    {
      path: 'finance',
      name: 'erp-finance',
      redirect: '/merchant/erp/finance',
      meta: { title: '财务管理', requiresAuth: true },
      children: [
        {
          path: '',
          name: 'erp-finance-home',
          component: () => import('@/views/merchant/erp/finance/index.vue'),
          meta: { title: '财务概览', icon: 'DataBoard', requiresAuth: true },
        },
        {
          path: 'reconciliation',
          name: 'erp-finance-reconciliation',
          component: () => import('@/views/merchant/erp/finance/reconciliation.vue'),
          meta: { title: '营收对账', icon: 'DocumentCopy', requiresAuth: true },
        },
        {
          path: 'cost',
          name: 'erp-finance-cost',
          component: () => import('@/views/merchant/erp/finance/cost.vue'),
          meta: { title: '成本核算', icon: 'Coin', requiresAuth: true },
        },
        {
          path: 'profit',
          name: 'erp-finance-profit',
          component: () => import('@/views/merchant/erp/finance/profit.vue'),
          meta: { title: '利润分析', icon: 'TrendCharts', requiresAuth: true },
        },
        {
          path: 'expense',
          name: 'erp-finance-expense',
          component: () => import('@/views/merchant/erp/finance/expense.vue'),
          meta: { title: '费用管理', icon: 'Wallet', requiresAuth: true },
        },
        {
          path: 'reports',
          name: 'erp-finance-reports',
          component: () => import('@/views/merchant/erp/finance/reports.vue'),
          meta: { title: '财务报表', icon: 'Document', requiresAuth: true },
        },
        {
          path: 'invoice',
          name: 'erp-finance-invoice',
          component: () => import('@/views/merchant/erp/finance/invoice.vue'),
          meta: { title: '发票管理', icon: 'Ticket', requiresAuth: true },
        },
      ],
    },
  ],
}

export default ERPRoutes
