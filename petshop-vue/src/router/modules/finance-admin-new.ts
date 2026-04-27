export default [
  {
    path: 'finance',
    name: 'admin-finance',
    meta: { title: '金融管理', requiresAuth: true, role: 'admin' },
    redirect: '/admin/finance/overview',
    children: [
      {
        path: 'overview',
        name: 'admin-finance-overview',
        component: () => import('@/views/admin/finance/overview.vue'),
        meta: { title: '金融概览', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'insurance-products',
        name: 'admin-insurance-products',
        component: () => import('@/views/admin/finance/insurance-products.vue'),
        meta: { title: '保险产品管理', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'installment-plans',
        name: 'admin-installment-plans',
        component: () => import('@/views/admin/finance/installment-plans.vue'),
        meta: { title: '分期方案管理', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'merchant-loan-products',
        name: 'admin-merchant-loan-products',
        component: () => import('@/views/admin/finance/merchant-loan-products.vue'),
        meta: { title: '贷款产品管理', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'loan-audit',
        name: 'admin-loan-audit',
        component: () => import('@/views/admin/finance/loan-audit.vue'),
        meta: { title: '贷款审核', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'claim-audit',
        name: 'admin-claim-audit',
        component: () => import('@/views/admin/finance/claim-audit.vue'),
        meta: { title: '理赔审核', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'risk-dashboard',
        name: 'admin-risk-dashboard',
        component: () => import('@/views/admin/finance/risk-dashboard.vue'),
        meta: { title: '风控看板', requiresAuth: true, role: 'admin' },
      },
    ],
  },
  {
    path: 'finance/collection',
    name: 'admin-finance-collection',
    meta: { title: '催收管理', requiresAuth: true, role: 'admin' },
    children: [
      {
        path: '',
        name: 'admin-collection-records',
        component: () => import('@/views/finance/collection/records.vue'),
        meta: { title: '催收记录列表', requiresAuth: true, role: 'admin' },
      },
      {
        path: 'detail/:id',
        name: 'admin-collection-detail',
        component: () => import('@/views/finance/collection/record-detail.vue'),
        meta: { title: '催收记录详情', requiresAuth: true, role: 'admin' },
      },
    ],
  },
]
