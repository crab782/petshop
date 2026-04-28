import type { RouteRecordRaw } from 'vue-router'

const DeveloperRoutes: RouteRecordRaw = {
  path: '/developer',
  name: 'developer',
  redirect: '/developer/applications',
  meta: { title: '开发者中心', icon: 'Code' },
  children: [
    {
      path: 'applications',
      name: 'developer-applications',
      component: () => import('@/views/developer/developer-applications/index.vue'),
      meta: { title: '我的应用', icon: 'Box' }
    },
    {
      path: 'applications/create',
      name: 'developer-application-create',
      component: () => import('@/views/developer/developer-applications/create.vue'),
      meta: { title: '创建应用' }
    },
    {
      path: 'applications/detail',
      name: 'developer-application-detail',
      component: () => import('@/views/developer/developer-applications/detail.vue'),
      meta: { title: '应用详情' }
    },
    {
      path: 'api-keys',
      name: 'developer-api-keys',
      component: () => import('@/views/developer/developer-api-keys/index.vue'),
      meta: { title: '密钥管理', icon: 'Key' }
    },
    {
      path: 'api-keys/create',
      name: 'developer-api-key-create',
      component: () => import('@/views/developer/developer-api-keys/create.vue'),
      meta: { title: '创建密钥' }
    },
    {
      path: 'webhook-subscriptions',
      name: 'developer-webhook-subscriptions',
      component: () => import('@/views/developer/developer-webhook-subscriptions/index.vue'),
      meta: { title: 'Webhook 订阅', icon: 'Bell' }
    },
    {
      path: 'webhook-subscriptions/create',
      name: 'developer-webhook-subscription-create',
      component: () => import('@/views/developer/developer-webhook-subscriptions/create.vue'),
      meta: { title: '创建订阅' }
    },
    {
      path: 'api-stats',
      name: 'developer-api-stats',
      component: () => import('@/views/developer/developer-api-stats/index.vue'),
      meta: { title: '调用统计', icon: 'BarChart3' }
    },
    {
      path: 'sdks',
      name: 'developer-sdks',
      component: () => import('@/views/developer/developer-sdks/index.vue'),
      meta: { title: 'SDK 下载', icon: 'Download' }
    }
  ]
}

export default DeveloperRoutes
