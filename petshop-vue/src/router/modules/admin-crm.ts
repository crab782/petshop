import type { RouteRecordRaw } from 'vue-router'

const AdminCRMRoutes: RouteRecordRaw[] = [
  {
    path: '/admin/crm',
    name: 'AdminCRM',
    redirect: '/admin/crm/users',
    meta: {
      title: 'CRM 用户管理',
      requiresAuth: true
    },
    children: [
      {
        path: 'users',
        name: 'admin-crm-users',
        component: () => import('@/views/admin/crm/user-management/index.vue'),
        meta: {
          title: '用户管理',
          requiresAuth: true
        }
      },
      {
        path: 'users/:id',
        name: 'admin-crm-user-detail',
        component: () => import('@/views/admin/crm/user-management/detail.vue'),
        meta: {
          title: '用户详情',
          requiresAuth: true
        }
      },
      {
        path: 'risks',
        name: 'admin-crm-risks',
        component: () => import('@/views/admin/crm/user-management/risk.vue'),
        meta: {
          title: '用户风险管理',
          requiresAuth: true
        }
      },
      {
        path: 'churn',
        name: 'admin-crm-churn',
        component: () => import('@/views/admin/crm/user-management/churn.vue'),
        meta: {
          title: '用户流失预警',
          requiresAuth: true
        }
      }
    ]
  }
]

export default AdminCRMRoutes
