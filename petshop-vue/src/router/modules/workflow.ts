import type { RouteRecordRaw } from 'vue-router'

const workflowRoutes: RouteRecordRaw[] = [
  {
    path: '/admin/workflow',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/admin/workflow/definitions'
      },
      {
        path: 'definitions',
        name: 'WorkflowDefinitions',
        component: () => import('@/views/admin/workflow/definitions/index.vue'),
        meta: {
          title: '流程定义',
          icon: 'Document',
          requiresAuth: true
        }
      },
      {
        path: 'definitions/:id',
        name: 'WorkflowDefinitionDetail',
        component: () => import('@/views/admin/workflow/definitions/index.vue'),
        meta: {
          title: '流程定义详情',
          requiresAuth: true,
          hidden: true
        }
      },
      {
        path: 'designer/:id?',
        name: 'WorkflowDesigner',
        component: () => import('@/views/admin/workflow/designer/index.vue'),
        meta: {
          title: '流程设计器',
          requiresAuth: true,
          hidden: true
        }
      },
      {
        path: 'instances',
        name: 'WorkflowInstances',
        component: () => import('@/views/admin/workflow/instances/index.vue'),
        meta: {
          title: '流程实例',
          icon: 'List',
          requiresAuth: true
        }
      },
      {
        path: 'instances/:processInstanceId',
        name: 'WorkflowInstanceDetail',
        component: () => import('@/views/admin/workflow/instances/index.vue'),
        meta: {
          title: '流程实例详情',
          requiresAuth: true,
          hidden: true
        }
      },
      {
        path: 'tasks',
        name: 'WorkflowTasks',
        component: () => import('@/views/admin/workflow/tasks/index.vue'),
        meta: {
          title: '我的任务',
          icon: 'Checked',
          requiresAuth: true
        }
      }
    ]
  }
]

export default workflowRoutes
