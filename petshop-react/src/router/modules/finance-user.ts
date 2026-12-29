import type { VueRouteRecord } from '../types'
const routes: VueRouteRecord[] = [
  {
    path: 'finance/credit',
    name: 'user-finance-credit',
    meta: { title: '我的信用', requiresAuth: true },
    children: [
      {
        path: '',
        name: 'user-credit-score',
        component: "@/views/finance/credit/my-score.vue",
        meta: { title: '我的信用评分', requiresAuth: true },
      },
      {
        path: 'detail/:id',
        name: 'user-credit-detail',
        component: "@/views/finance/credit/assessment-detail.vue",
        meta: { title: '信用评估详情', requiresAuth: true },
      },
    ],
  },
]

export default routes
