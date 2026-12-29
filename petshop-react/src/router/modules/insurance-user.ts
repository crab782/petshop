import type { VueRouteRecord } from '../types'
const routes: VueRouteRecord[] = [
  {
    path: 'finance/insurance',
    name: 'user-finance-insurance',
    meta: { title: '保险服务', requiresAuth: true },
    children: [
      {
        path: 'products',
        name: 'user-insurance-products',
        component: "@/views/finance/insurance/products.vue",
        meta: { title: '保险产品', requiresAuth: true },
      },
      {
        path: 'my-policies',
        name: 'user-my-policies',
        component: "@/views/finance/insurance/my-policies.vue",
        meta: { title: '我的保单', requiresAuth: true },
      },
      {
        path: 'my-claims',
        name: 'user-my-claims',
        component: "@/views/finance/insurance/my-claims.vue",
        meta: { title: '我的理赔', requiresAuth: true },
      },
    ],
  },
]

export default routes
