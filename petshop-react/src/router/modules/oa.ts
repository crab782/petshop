import type { VueRouteRecord } from '../types'

const OARoutes: VueRouteRecord[] = [
  {
    path: '/merchant/oa',
    name: 'MerchantOA',
    component: "@/views/merchant/oa/index.vue",
    meta: {
      title: 'OA 管理',
      requiresAuth: true,
      icon: 'office-building'
    },
    children: [
      {
        path: 'approvals',
        name: 'OAApprovals',
        component: "@/views/merchant/oa/approvals/index.vue",
        meta: {
          title: '流程审批',
          requiresAuth: true
        }
      },
      {
        path: 'approvals/create',
        name: 'OAApprovalCreate',
        component: "@/views/merchant/oa/approvals/create.vue",
        meta: {
          title: '创建审批',
          requiresAuth: true
        }
      },
      {
        path: 'approvals/detail',
        name: 'OAApprovalDetail',
        component: "@/views/merchant/oa/approvals/detail.vue",
        meta: {
          title: '审批详情',
          requiresAuth: true
        }
      },
      {
        path: 'approvals/process',
        name: 'OAApprovalProcess',
        component: "@/views/merchant/oa/approvals/process.vue",
        meta: {
          title: '审批流程配置',
          requiresAuth: true
        }
      },
      {
        path: 'documents',
        name: 'OADocuments',
        component: "@/views/merchant/oa/documents/index.vue",
        meta: {
          title: '公文管理',
          requiresAuth: true
        }
      },
      {
        path: 'documents/create',
        name: 'OADocumentCreate',
        component: "@/views/merchant/oa/documents/create.vue",
        meta: {
          title: '发布公文',
          requiresAuth: true
        }
      },
      {
        path: 'documents/edit',
        name: 'OADocumentEdit',
        component: "@/views/merchant/oa/documents/edit.vue",
        meta: {
          title: '编辑公文',
          requiresAuth: true
        }
      },
      {
        path: 'documents/detail',
        name: 'OADocumentDetail',
        component: "@/views/merchant/oa/documents/detail.vue",
        meta: {
          title: '公文详情',
          requiresAuth: true
        }
      },
      {
        path: 'meetings',
        name: 'OAMeetings',
        component: "@/views/merchant/oa/meetings/index.vue",
        meta: {
          title: '会议管理',
          requiresAuth: true
        }
      },
      {
        path: 'meetings/create',
        name: 'OAMeetingCreate',
        component: "@/views/merchant/oa/meetings/create.vue",
        meta: {
          title: '创建会议',
          requiresAuth: true
        }
      },
      {
        path: 'meetings/detail',
        name: 'OAMeetingDetail',
        component: "@/views/merchant/oa/meetings/detail.vue",
        meta: {
          title: '会议详情',
          requiresAuth: true
        }
      },
      {
        path: 'meetings/minutes',
        name: 'OAMeetingMinutes',
        component: "@/views/merchant/oa/meetings/minutes.vue",
        meta: {
          title: '会议纪要',
          requiresAuth: true
        }
      },
      {
        path: 'tasks',
        name: 'OATasks',
        component: "@/views/merchant/oa/tasks/index.vue",
        meta: {
          title: '任务管理',
          requiresAuth: true
        }
      },
      {
        path: 'materials',
        name: 'OAMaterials',
        component: "@/views/merchant/oa/materials/index.vue",
        meta: {
          title: '资料管理',
          requiresAuth: true
        }
      },
      {
        path: 'tasks/create',
        name: 'OATaskCreate',
        component: "@/views/merchant/oa/tasks/create.vue",
        meta: {
          title: '创建任务',
          requiresAuth: true
        }
      },
      {
        path: 'tasks/detail',
        name: 'OATaskDetail',
        component: "@/views/merchant/oa/tasks/detail.vue",
        meta: {
          title: '任务详情',
          requiresAuth: true
        }
      },
      {
        path: 'tasks/kanban',
        name: 'OATaskKanban',
        component: "@/views/merchant/oa/tasks/kanban.vue",
        meta: {
          title: '任务看板',
          requiresAuth: true
        }
      },
      {
        path: 'statistics',
        name: 'OAStatistics',
        component: "@/views/merchant/oa/statistics/index.vue",
        meta: {
          title: '统计报表',
          requiresAuth: true
        }
      }
    ]
  }
]

export default OARoutes
