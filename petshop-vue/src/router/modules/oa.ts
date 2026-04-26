import type { RouteRecordRaw } from 'vue-router'

const OARoutes: RouteRecordRaw[] = [
  {
    path: '/merchant/oa',
    name: 'MerchantOA',
    component: () => import('@/views/merchant/oa/index.vue'),
    meta: {
      title: 'OA 管理',
      requiresAuth: true,
      icon: 'office-building'
    },
    children: [
      {
        path: 'approvals',
        name: 'OAApprovals',
        component: () => import('@/views/merchant/oa/approvals/index.vue'),
        meta: {
          title: '流程审批',
          requiresAuth: true
        }
      },
      {
        path: 'documents',
        name: 'OADocuments',
        component: () => import('@/views/merchant/oa/documents/index.vue'),
        meta: {
          title: '公文管理',
          requiresAuth: true
        }
      },
      {
        path: 'meetings',
        name: 'OAMeetings',
        component: () => import('@/views/merchant/oa/meetings/index.vue'),
        meta: {
          title: '会议管理',
          requiresAuth: true
        }
      },
      {
        path: 'tasks',
        name: 'OATasks',
        component: () => import('@/views/merchant/oa/tasks/index.vue'),
        meta: {
          title: '任务管理',
          requiresAuth: true
        }
      },
      {
        path: 'materials',
        name: 'OAMaterials',
        component: () => import('@/views/merchant/oa/materials/index.vue'),
        meta: {
          title: '资料管理',
          requiresAuth: true
        }
      }
    ]
  }
]

export default OARoutes
