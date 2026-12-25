import type { RouteRecordRaw } from 'vue-router'

/**
 * 平台端 ERP 管理路由
 * 与 AdminLayout 中 /admin/erp/* 菜单对应，页面位于 views/admin/erp
 */
const AdminERPRoutes: RouteRecordRaw = {
  path: '/admin/erp',
  name: 'admin-erp',
  redirect: '/admin/erp/shop/audit',
  meta: { title: 'ERP 管理', requiresAuth: true, role: 'admin' },
  children: [
    {
      path: 'shop',
      name: 'admin-erp-shop',
      redirect: '/admin/erp/shop/audit',
      meta: { title: '店铺管理' },
      children: [
        {
          path: 'audit',
          name: 'admin-erp-shop-audit',
          component: () => import('@/views/admin/erp/shop/audit/index.vue'),
          meta: { title: '店铺审核' }
        },
        {
          path: 'qualification',
          name: 'admin-erp-shop-qualification',
          component: () => import('@/views/admin/erp/shop/qualification/index.vue'),
          meta: { title: '店铺资质' }
        },
        {
          path: 'level',
          name: 'admin-erp-shop-level',
          component: () => import('@/views/admin/erp/shop/level/index.vue'),
          meta: { title: '店铺等级' }
        },
        {
          path: 'violation',
          name: 'admin-erp-shop-violation',
          component: () => import('@/views/admin/erp/shop/violation/index.vue'),
          meta: { title: '店铺违规' }
        },
        {
          path: 'closure',
          name: 'admin-erp-shop-closure',
          component: () => import('@/views/admin/erp/shop/closure/index.vue'),
          meta: { title: '店铺关闭' }
        }
      ]
    },
    {
      path: 'product',
      name: 'admin-erp-product',
      redirect: '/admin/erp/product/audit',
      meta: { title: '商品管控' },
      children: [
        {
          path: 'audit',
          name: 'admin-erp-product-audit',
          component: () => import('@/views/admin/erp/product/audit/index.vue'),
          meta: { title: '商品审核' }
        },
        {
          path: 'category',
          name: 'admin-erp-product-category',
          component: () => import('@/views/admin/erp/product/category/index.vue'),
          meta: { title: '商品分类' }
        },
        {
          path: 'quality',
          name: 'admin-erp-product-quality',
          component: () => import('@/views/admin/erp/product/quality/index.vue'),
          meta: { title: '商品质量' }
        },
        {
          path: 'price',
          name: 'admin-erp-product-price',
          component: () => import('@/views/admin/erp/product/price/index.vue'),
          meta: { title: '商品价格' }
        }
      ]
    },
    {
      path: 'supply',
      name: 'admin-erp-supply',
      redirect: '/admin/erp/supplier',
      meta: { title: '供应链管理' },
      children: [
        {
          path: '/admin/erp/supplier',
          name: 'admin-erp-supplier',
          component: () => import('@/views/admin/erp/supply/supplier/index.vue'),
          meta: { title: '供应商管理' }
        },
        {
          path: '/admin/erp/purchase',
          name: 'admin-erp-purchase',
          component: () => import('@/views/admin/erp/supply/purchase/index.vue'),
          meta: { title: '采购管理' }
        },
        {
          path: '/admin/erp/logistics',
          name: 'admin-erp-logistics',
          component: () => import('@/views/admin/erp/supply/logistics/index.vue'),
          meta: { title: '物流管理' }
        },
        {
          path: '/admin/erp/cold-chain',
          name: 'admin-erp-cold-chain',
          component: () => import('@/views/admin/erp/supply/cold-chain/index.vue'),
          meta: { title: '冷链监控' }
        }
      ]
    },
    {
      path: 'finance',
      name: 'admin-erp-finance',
      redirect: '/admin/erp/finance/revenue',
      meta: { title: '财务管理' },
      children: [
        {
          path: 'revenue',
          name: 'admin-erp-finance-revenue',
          component: () => import('@/views/admin/erp/finance/revenue/index.vue'),
          meta: { title: '平台营收' }
        },
        {
          path: 'commission',
          name: 'admin-erp-finance-commission',
          component: () => import('@/views/admin/erp/finance/commission/index.vue'),
          meta: { title: '佣金结算' }
        },
        {
          path: 'deposit',
          name: 'admin-erp-finance-deposit',
          component: () => import('@/views/admin/erp/finance/deposit/index.vue'),
          meta: { title: '保证金' }
        },
        {
          path: 'refund',
          name: 'admin-erp-finance-refund',
          component: () => import('@/views/admin/erp/finance/refund/index.vue'),
          meta: { title: '退款管理' }
        },
        {
          path: 'statement',
          name: 'admin-erp-finance-statement',
          component: () => import('@/views/admin/erp/finance/statement/index.vue'),
          meta: { title: '财务报表' }
        }
      ]
    },
    {
      path: 'inventory',
      name: 'admin-erp-inventory',
      redirect: '/admin/erp/inventory/summary',
      meta: { title: '库存管理' },
      children: [
        {
          path: 'summary',
          name: 'admin-erp-inventory-summary',
          component: () => import('@/views/admin/erp/inventory/summary/index.vue'),
          meta: { title: '库存汇总' }
        },
        {
          path: 'warning',
          name: 'admin-erp-inventory-warning',
          component: () => import('@/views/admin/erp/inventory/warning/index.vue'),
          meta: { title: '库存预警' }
        },
        {
          path: 'transfer',
          name: 'admin-erp-inventory-transfer',
          component: () => import('@/views/admin/erp/inventory/transfer/index.vue'),
          meta: { title: '库存调拨' }
        },
        {
          path: 'slow-moving',
          name: 'admin-erp-inventory-slow-moving',
          component: () => import('@/views/admin/erp/inventory/slow-moving/index.vue'),
          meta: { title: '滞销品' }
        },
        {
          path: 'expiring',
          name: 'admin-erp-inventory-expiring',
          component: () => import('@/views/admin/erp/inventory/expiring/index.vue'),
          meta: { title: '临期商品' }
        }
      ]
    }
  ]
}

export default AdminERPRoutes
