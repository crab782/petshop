import type { RouteRecordRaw } from 'vue-router'

const BIRoutes: RouteRecordRaw = {
  path: '/admin/bi',
  component: () => import('@/views/admin/bi/layout/BILayout.vue'),
  meta: {
    title: '商业智能',
    requiresAuth: true,
    role: 'admin'
  },
  children: [
    {
      path: '',
      name: 'AdminBI',
      redirect: '/admin/bi/dashboard'
    },
    {
      path: 'dashboard',
      name: 'bi-dashboard',
      component: () => import('@/views/admin/bi/dashboard/index.vue'),
      meta: {
        title: 'BI 首页',
        requiresAuth: true
      }
    },
    {
      path: 'collection',
      name: 'bi-collection',
      component: () => import('@/views/admin/bi/collection/index.vue'),
      meta: {
        title: '数据采集',
        requiresAuth: true
      }
    },
    {
      path: 'analysis',
      name: 'bi-analysis',
      component: () => import('@/views/admin/bi/analysis/index.vue'),
      meta: {
        title: '数据分析',
        requiresAuth: true
      },
      children: [
        {
          path: 'users',
          name: 'bi-analysis-users',
          component: () => import('@/views/admin/bi/analysis/users/index.vue'),
          meta: {
            title: '用户行为分析',
            requiresAuth: true
          }
        },
        {
          path: 'shops',
          name: 'bi-analysis-shops',
          component: () => import('@/views/admin/bi/analysis/shops/index.vue'),
          meta: {
            title: '店铺运营分析',
            requiresAuth: true
          }
        },
        {
          path: 'products',
          name: 'bi-analysis-products',
          component: () => import('@/views/admin/bi/analysis/products/index.vue'),
          meta: {
            title: '商品销售分析',
            requiresAuth: true
          }
        },
        {
          path: 'marketing',
          name: 'bi-analysis-marketing',
          component: () => import('@/views/admin/bi/analysis/marketing/index.vue'),
          meta: {
            title: '营销效果分析',
            requiresAuth: true
          }
        },
        {
          path: 'multi-dimension',
          name: 'bi-analysis-multi-dimension',
          component: () => import('@/views/admin/bi/analysis/multi-dimension/index.vue'),
          meta: {
            title: '多维度分析',
            requiresAuth: true
          }
        }
      ]
    },
    {
      path: 'reports',
      name: 'bi-reports',
      component: () => import('@/views/admin/bi/reports/index.vue'),
      meta: {
        title: '报表中心',
        requiresAuth: true
      }
    },
    {
      path: 'reports/create',
      name: 'bi-reports-create',
      component: () => import('@/views/admin/bi/reports/create/index.vue'),
      meta: {
        title: '创建/编辑报表',
        requiresAuth: true
      }
    },
    {
      path: 'reports/view',
      name: 'bi-reports-view',
      component: () => import('@/views/admin/bi/reports/view/index.vue'),
      meta: {
        title: '报表详情',
        requiresAuth: true
      }
    },
    {
      path: 'reports/scheduled',
      name: 'bi-reports-scheduled',
      component: () => import('@/views/admin/bi/reports/scheduled/index.vue'),
      meta: {
        title: '定期报表',
        requiresAuth: true
      }
    },
    {
      path: 'recommendations',
      name: 'bi-recommendations',
      component: () => import('@/views/admin/bi/recommendations/index.vue'),
      meta: {
        title: '决策支持',
        requiresAuth: true
      }
    },
    {
      path: 'recommendations/:id',
      name: 'bi-recommendation-detail',
      component: () => import('@/views/admin/bi/recommendations/[id]/index.vue'),
      meta: {
        title: '建议详情',
        requiresAuth: true
      }
    },
    {
      path: 'predictions',
      name: 'bi-predictions',
      component: () => import('@/views/admin/bi/predictions/index.vue'),
      meta: {
        title: '预测分析',
        requiresAuth: true
      }
    },
    {
      path: 'alerts',
      name: 'bi-alerts',
      component: () => import('@/views/admin/bi/alerts/index.vue'),
      meta: {
        title: '预警中心',
        requiresAuth: true
      }
    },
    {
      path: 'collection-logs',
      name: 'bi-collection-logs',
      component: () => import('@/views/admin/bi/collection-logs/index.vue'),
      meta: {
        title: '采集日志',
        requiresAuth: true
      }
    },
    {
      path: 'alerts/create',
      name: 'bi-alerts-create',
      component: () => import('@/views/admin/bi/alerts/create/index.vue'),
      meta: {
        title: '创建告警规则',
        requiresAuth: true
      }
    },
    {
      path: 'alerts-logs',
      name: 'bi-alerts-logs',
      component: () => import('@/views/admin/bi/alerts-logs/index.vue'),
      meta: {
        title: '告警日志',
        requiresAuth: true
      }
    },
    {
      path: 'realtime-dashboard',
      name: 'bi-realtime-dashboard',
      component: () => import('@/views/admin/bi/realtime-dashboard/index.vue'),
      meta: {
        title: '实时仪表板',
        requiresAuth: true
      }
    },
    {
      path: 'region-heatmap',
      name: 'bi-region-heatmap',
      component: () => import('@/views/admin/bi/region-heatmap/index.vue'),
      meta: {
        title: '区域热力图',
        requiresAuth: true
      }
    },
    {
      path: 'alert-actions',
      name: 'bi-alert-actions',
      component: () => import('@/views/admin/bi/alert-actions/index.vue'),
      meta: {
        title: '预警处理',
        requiresAuth: true
      }
    },
    {
      path: 'merchant-weights',
      name: 'bi-merchant-weights',
      component: () => import('@/views/admin/bi/merchant-weights/index.vue'),
      meta: {
        title: '商家权重',
        requiresAuth: true
      }
    }
  ]
}

export default BIRoutes
