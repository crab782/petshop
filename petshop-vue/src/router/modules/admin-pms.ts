import type { RouteRecordRaw } from 'vue-router'

/**
 * 平台端 PMS 管理路由
 * 与 AdminLayout 中 /pms/* 菜单对应，页面位于 views/admin/pms
 */
const AdminPMSRoutes: RouteRecordRaw = {
  path: '/pms',
  name: 'admin-pms',
  redirect: '/pms/dashboard',
  meta: { title: 'PMS 管理', requiresAuth: true, role: 'admin' },
  children: [
    {
      path: 'dashboard',
      name: 'admin-pms-dashboard',
      component: () => import('@/views/admin/pms/dashboard/index.vue'),
      meta: { title: 'PMS 首页' }
    },
    {
      path: 'service',
      name: 'admin-pms-service',
      redirect: '/pms/service/audit',
      meta: { title: '服务项目管控' },
      children: [
        {
          path: 'audit',
          name: 'admin-pms-service-audit',
          component: () => import('@/views/admin/pms/service/audit-list/index.vue'),
          meta: { title: '服务审核' }
        },
        {
          path: 'category',
          name: 'admin-pms-service-category',
          component: () => import('@/views/admin/pms/service/category/index.vue'),
          meta: { title: '分类管理' }
        },
        {
          path: 'standard',
          name: 'admin-pms-service-standard',
          component: () => import('@/views/admin/pms/service/standard/index.vue'),
          meta: { title: '服务标准' }
        },
        {
          path: 'price-guide',
          name: 'admin-pms-service-price-guide',
          component: () => import('@/views/admin/pms/service/price-guide/index.vue'),
          meta: { title: '定价指导' }
        },
        {
          path: 'quality-monitor',
          name: 'admin-pms-service-quality-monitor',
          component: () => import('@/views/admin/pms/service/quality-monitor/index.vue'),
          meta: { title: '质量监控' }
        },
        {
          path: 'violation',
          name: 'admin-pms-service-violation',
          component: () => import('@/views/admin/pms/service/violation/index.vue'),
          meta: { title: '违规处理' }
        },
        {
          path: 'suggestion',
          name: 'admin-pms-service-suggestion',
          component: () => import('@/views/admin/pms/service/suggestion/index.vue'),
          meta: { title: '优化建议' }
        }
      ]
    },
    {
      path: 'appointment',
      name: 'admin-pms-appointment',
      redirect: '/pms/appointment/overview',
      meta: { title: '预约全局管理' },
      children: [
        {
          path: 'overview',
          name: 'admin-pms-appointment-overview',
          component: () => import('@/views/admin/pms/appointment/overview/index.vue'),
          meta: { title: '预约数据汇总' }
        },
        {
          path: 'monitor',
          name: 'admin-pms-appointment-monitor',
          component: () => import('@/views/admin/pms/appointment/monitor/index.vue'),
          meta: { title: '预约监控' }
        },
        {
          path: 'exception',
          name: 'admin-pms-appointment-exception',
          component: () => import('@/views/admin/pms/appointment/exception/index.vue'),
          meta: { title: '异常处理' }
        },
        {
          path: 'resource',
          name: 'admin-pms-appointment-resource',
          component: () => import('@/views/admin/pms/appointment/resource/index.vue'),
          meta: { title: '资源统筹' }
        }
      ]
    },
    {
      path: 'project',
      name: 'admin-pms-project',
      redirect: '/pms/project/list',
      meta: { title: '运营项目管理' },
      children: [
        {
          path: 'list',
          name: 'admin-pms-project-list',
          component: () => import('@/views/admin/pms/project/list/index.vue'),
          meta: { title: '项目列表' }
        },
        {
          path: 'edit',
          name: 'admin-pms-project-edit',
          component: () => import('@/views/admin/pms/project/edit/index.vue'),
          meta: { title: '项目创建/编辑' }
        },
        {
          path: 'monitor',
          name: 'admin-pms-project-monitor',
          component: () => import('@/views/admin/pms/project/monitor/index.vue'),
          meta: { title: '项目监控' }
        },
        {
          path: 'statistics',
          name: 'admin-pms-project-statistics',
          component: () => import('@/views/admin/pms/project/statistics/index.vue'),
          meta: { title: '效果统计' }
        }
      ]
    },
    {
      path: 'quality',
      name: 'admin-pms-quality',
      redirect: '/pms/quality/review-summary',
      meta: { title: '服务质量管控' },
      children: [
        {
          path: 'review-summary',
          name: 'admin-pms-quality-review-summary',
          component: () => import('@/views/admin/pms/quality/review-summary/index.vue'),
          meta: { title: '评价汇总' }
        },
        {
          path: 'score',
          name: 'admin-pms-quality-score',
          component: () => import('@/views/admin/pms/quality/score/index.vue'),
          meta: { title: '质量评分' }
        },
        {
          path: 'exception',
          name: 'admin-pms-quality-exception',
          component: () => import('@/views/admin/pms/quality/exception/index.vue'),
          meta: { title: '质量异常' }
        },
        {
          path: 'standard-optimize',
          name: 'admin-pms-quality-standard-optimize',
          component: () => import('@/views/admin/pms/quality/standard-optimize/index.vue'),
          meta: { title: '标准优化' }
        },
        {
          path: 'training',
          name: 'admin-pms-quality-training',
          component: () => import('@/views/admin/pms/quality/training/index.vue'),
          meta: { title: '培训管理' }
        }
      ]
    }
  ]
}

export default AdminPMSRoutes
