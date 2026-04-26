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
        path: 'approvals/create',
        name: 'OAApprovalCreate',
        component: () => import('@/views/merchant/oa/approvals/create.vue'),
        meta: {
          title: '创建审批',
          requiresAuth: true
        }
      },
      {
        path: 'approvals/detail',
        name: 'OAApprovalDetail',
        component: () => import('@/views/merchant/oa/approvals/detail.vue'),
        meta: {
          title: '审批详情',
          requiresAuth: true
        }
      },
      {
        path: 'approvals/process',
        name: 'OAApprovalProcess',
        component: () => import('@/views/merchant/oa/approvals/process.vue'),
        meta: {
          title: '审批流程配置',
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
        path: 'documents/create',
        name: 'OADocumentCreate',
        component: () => import('@/views/merchant/oa/documents/create.vue'),
        meta: {
          title: '发布公文',
          requiresAuth: true
        }
      },
      {
        path: 'documents/edit',
        name: 'OADocumentEdit',
        component: () => import('@/views/merchant/oa/documents/edit.vue'),
        meta: {
          title: '编辑公文',
          requiresAuth: true
        }
      },
      {
        path: 'documents/detail',
        name: 'OADocumentDetail',
        component: () => import('@/views/merchant/oa/documents/detail.vue'),
        meta: {
          title: '公文详情',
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
        path: 'meetings/create',
        name: 'OAMeetingCreate',
        component: () => import('@/views/merchant/oa/meetings/create.vue'),
        meta: {
          title: '创建会议',
          requiresAuth: true
        }
      },
      {
        path: 'meetings/detail',
        name: 'OAMeetingDetail',
        component: () => import('@/views/merchant/oa/meetings/detail.vue'),
        meta: {
          title: '会议详情',
          requiresAuth: true
        }
      },
      {
        path: 'meetings/minutes',
        name: 'OAMeetingMinutes',
        component: () => import('@/views/merchant/oa/meetings/minutes.vue'),
        meta: {
          title: '会议纪要',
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
      },
      {
        path: 'tasks/create',
        name: 'OATaskCreate',
        component: () => import('@/views/merchant/oa/tasks/create.vue'),
        meta: {
          title: '创建任务',
          requiresAuth: true
        }
      },
      {
        path: 'tasks/detail',
        name: 'OATaskDetail',
        component: () => import('@/views/merchant/oa/tasks/detail.vue'),
        meta: {
          title: '任务详情',
          requiresAuth: true
        }
      },
      {
        path: 'tasks/kanban',
        name: 'OATaskKanban',
        component: () => import('@/views/merchant/oa/tasks/kanban.vue'),
        meta: {
          title: '任务看板',
          requiresAuth: true
        }
      },
      {
        path: 'statistics',
        name: 'OAStatistics',
        component: () => import('@/views/merchant/oa/statistics/index.vue'),
        meta: {
          title: '统计报表',
          requiresAuth: true
        }
      }
    ]
  }
]

export default OARoutes
