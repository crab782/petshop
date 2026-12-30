import type { VueRouteRecord } from '../types'

const OpenApiRoutes: VueRouteRecord = {
  path: '/admin/api-management',
  name: 'api-management',
  redirect: '/admin/api-management/applications',
  meta: { title: 'API 管理', icon: 'Connection', requiresAuth: true, role: 'admin' },
  children: [
    {
      path: 'applications',
      name: 'api-applications',
      component: "@/views/admin/admin-api-applications/index.vue",
      meta: { title: '应用审核', icon: 'FileText' }
    },
    {
      path: 'applications/audit',
      name: 'api-application-audit',
      component: "@/views/admin/admin-api-applications/audit.vue",
      meta: { title: '应用审核详情' }
    },
    {
      path: 'permissions',
      name: 'api-permissions',
      component: "@/views/admin/admin-api-permissions/index.vue",
      meta: { title: '权限配置', icon: 'Key' }
    },
    {
      path: 'permissions/edit',
      name: 'api-permission-edit',
      component: "@/views/admin/admin-api-permissions/edit.vue",
      meta: { title: '权限编辑' }
    },
    {
      path: 'webhook-events',
      name: 'api-webhook-events',
      component: "@/views/admin/admin-webhook-events/index.vue",
      meta: { title: '事件监控', icon: 'Bell' }
    },
    {
      path: 'webhook-events/detail',
      name: 'api-webhook-event-detail',
      component: "@/views/admin/admin-webhook-events/detail.vue",
      meta: { title: '事件详情' }
    },
    {
      path: 'sdk-versions',
      name: 'api-sdk-versions',
      component: "@/views/admin/admin-sdk-versions/index.vue",
      meta: { title: 'SDK 管理', icon: 'Box' }
    },
    {
      path: 'sdk-versions/edit',
      name: 'api-sdk-version-edit',
      component: "@/views/admin/admin-sdk-versions/edit.vue",
      meta: { title: 'SDK 编辑' }
    }
  ]
}

export default OpenApiRoutes
