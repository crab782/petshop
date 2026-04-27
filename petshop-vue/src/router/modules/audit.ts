import type { RouteRecordRaw } from 'vue-router'

const AuditRoutes: RouteRecordRaw[] = [
  {
    path: '/admin/audit',
    name: 'AdminAudit',
    redirect: '/admin/audit/dashboard',
    meta: {
      title: '安全审计',
      requiresAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'admin-audit-dashboard',
        component: () => import('@/views/admin/admin-audit-dashboard/index.vue'),
        meta: {
          title: '审计概览',
          requiresAuth: true
        }
      },
      {
        path: 'operation-log',
        name: 'admin-audit-operation-log',
        component: () => import('@/views/admin/admin-audit-operation-log/index.vue'),
        meta: {
          title: '操作日志',
          requiresAuth: true
        }
      },
      {
        path: 'login-log',
        name: 'admin-audit-login-log',
        component: () => import('@/views/admin/admin-audit-login-log/index.vue'),
        meta: {
          title: '登录行为',
          requiresAuth: true
        }
      },
      {
        path: 'api-log',
        name: 'admin-audit-api-log',
        component: () => import('@/views/admin/admin-audit-api-log/index.vue'),
        meta: {
          title: 'API 审计',
          requiresAuth: true
        }
      },
      {
        path: 'security-alert',
        name: 'admin-audit-alert',
        component: () => import('@/views/admin/admin-audit-alert/index.vue'),
        meta: {
          title: '安全告警',
          requiresAuth: true
        }
      },
      {
        path: 'ip-blacklist',
        name: 'admin-audit-ip-blacklist',
        component: () => import('@/views/admin/admin-audit-ip-blacklist/index.vue'),
        meta: {
          title: 'IP 黑名单',
          requiresAuth: true
        }
      },
      {
        path: 'rate-limit',
        name: 'admin-audit-rate-limit',
        component: () => import('@/views/admin/admin-audit-rate-limit/index.vue'),
        meta: {
          title: '限流配置',
          requiresAuth: true
        }
      }
    ]
  }
]

export default AuditRoutes
