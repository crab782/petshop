import type { RouteRecordRaw } from 'vue-router'

const OARoutes: RouteRecordRaw[] = [
  {
    path: '/admin/oa',
    name: 'AdminOA',
    redirect: '/admin/oa/approval-process',
    meta: {
      title: 'OA 管理',
      requiresAuth: true,
      icon: 'office-building'
    },
    children: [
      {
        path: 'approval-process',
        name: 'ApprovalProcess',
        component: () => import('@/views/admin/oa/approval-process/index.vue'),
        meta: {
          title: '审批流程',
          requiresAuth: true
        }
      },
      {
        path: 'approval-todo',
        name: 'ApprovalTodo',
        component: () => import('@/views/admin/oa/approval-todo/index.vue'),
        meta: {
          title: '我的待办',
          requiresAuth: true
        }
      },
      {
        path: 'approval-done',
        name: 'ApprovalDone',
        component: () => import('@/views/admin/oa/approval-done/index.vue'),
        meta: {
          title: '已办审批',
          requiresAuth: true
        }
      },
      {
        path: 'document',
        name: 'Document',
        component: () => import('@/views/admin/oa/document/index.vue'),
        meta: {
          title: '公文管理',
          requiresAuth: true
        }
      },
      {
        path: 'document/create',
        name: 'DocumentCreate',
        component: () => import('@/views/admin/oa/document/edit.vue'),
        meta: {
          title: '创建公文',
          requiresAuth: true
        }
      },
      {
        path: 'document/edit/:id',
        name: 'DocumentEdit',
        component: () => import('@/views/admin/oa/document/edit.vue'),
        meta: {
          title: '编辑公文',
          requiresAuth: true
        }
      },
      {
        path: 'document/detail/:id',
        name: 'DocumentDetail',
        component: () => import('@/views/admin/oa/document/detail.vue'),
        meta: {
          title: '公文详情',
          requiresAuth: true
        }
      },
      {
        path: 'meeting-room',
        name: 'MeetingRoom',
        component: () => import('@/views/admin/oa/meeting-room/index.vue'),
        meta: {
          title: '会议室管理',
          requiresAuth: true
        }
      },
      {
        path: 'meeting',
        name: 'Meeting',
        component: () => import('@/views/admin/oa/meeting/index.vue'),
        meta: {
          title: '会议管理',
          requiresAuth: true
        }
      },
      {
        path: 'meeting/create',
        name: 'MeetingCreate',
        component: () => import('@/views/admin/oa/meeting/create.vue'),
        meta: {
          title: '创建会议',
          requiresAuth: true
        }
      },
      {
        path: 'meeting/booking',
        name: 'MeetingBooking',
        component: () => import('@/views/admin/oa/meeting/booking.vue'),
        meta: {
          title: '预订会议室',
          requiresAuth: true
        }
      },
      {
        path: 'meeting/detail/:id',
        name: 'MeetingDetail',
        component: () => import('@/views/admin/oa/meeting/detail.vue'),
        meta: {
          title: '会议详情',
          requiresAuth: true
        }
      },
      {
        path: 'task',
        name: 'Task',
        component: () => import('@/views/admin/oa/task/index.vue'),
        meta: {
          title: '任务管理',
          requiresAuth: true
        }
      },
      {
        path: 'task/create',
        name: 'TaskCreate',
        component: () => import('@/views/admin/oa/task/create.vue'),
        meta: {
          title: '创建任务',
          requiresAuth: true
        }
      },
      {
        path: 'task/detail/:id',
        name: 'TaskDetail',
        component: () => import('@/views/admin/oa/task/detail.vue'),
        meta: {
          title: '任务详情',
          requiresAuth: true
        }
      },
      {
        path: 'task/edit/:id',
        name: 'TaskEdit',
        component: () => import('@/views/admin/oa/task/edit.vue'),
        meta: {
          title: '编辑任务',
          requiresAuth: true
        }
      },
      {
        path: 'my-tasks',
        name: 'MyTasks',
        component: () => import('@/views/admin/oa/task/my-tasks.vue'),
        meta: {
          title: '我的任务',
          requiresAuth: true
        }
      },
      {
        path: 'material',
        name: 'Material',
        component: () => import('@/views/admin/oa/material/index.vue'),
        meta: {
          title: '资料管理',
          requiresAuth: true
        }
      },
      {
        path: 'material/upload',
        name: 'MaterialUpload',
        component: () => import('@/views/admin/oa/material/upload.vue'),
        meta: {
          title: '上传资料',
          requiresAuth: true
        }
      },
      {
        path: 'material/detail/:id',
        name: 'MaterialDetail',
        component: () => import('@/views/admin/oa/material/detail.vue'),
        meta: {
          title: '资料详情',
          requiresAuth: true
        }
      },
      {
        path: 'material/category',
        name: 'MaterialCategory',
        component: () => import('@/views/admin/oa/material-category/index.vue'),
        meta: {
          title: '分类管理',
          requiresAuth: true
        }
      }
    ]
  }
]

export default OARoutes
