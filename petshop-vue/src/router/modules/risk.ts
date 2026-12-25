import type { RouteRecordRaw } from 'vue-router'

const RiskRoutes: RouteRecordRaw = {
  path: 'risk',
  redirect: '/admin/risk/dashboard',
  meta: {
    title: '风控管理',
    requiresAuth: true,
    role: 'admin'
  },
  children: [
    {
      path: 'dashboard',
      name: 'admin-risk-home',
      component: () => import('@/views/admin/risk/dashboard/index.vue'),
      meta: { title: '风控首页', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'transaction/false-trade',
      name: 'admin-risk-false-trade',
      component: () => import('@/views/admin/risk/transaction/false-trade/index.vue'),
      meta: { title: '虚假交易检测', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'transaction/malicious-order',
      name: 'admin-risk-malicious-order',
      component: () => import('@/views/admin/risk/transaction/malicious-order/index.vue'),
      meta: { title: '恶意下单识别', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'transaction/brush-order',
      name: 'admin-risk-brush-order',
      component: () => import('@/views/admin/risk/transaction/brush-order/index.vue'),
      meta: { title: '刷单检测', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'transaction/abnormal-warning',
      name: 'admin-risk-abnormal-warning',
      component: () => import('@/views/admin/risk/transaction/abnormal-warning/index.vue'),
      meta: { title: '交易异常预警', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'content/user-content',
      name: 'admin-risk-user-content',
      component: () => import('@/views/admin/risk/content/user-content/index.vue'),
      meta: { title: '用户内容审核', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'content/shop-content',
      name: 'admin-risk-shop-content',
      component: () => import('@/views/admin/risk/content/shop-content/index.vue'),
      meta: { title: '店铺宣传审核', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'content/product-content',
      name: 'admin-risk-product-content',
      component: () => import('@/views/admin/risk/content/product-content/index.vue'),
      meta: { title: '商品描述审核', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'qualification/shop',
      name: 'admin-risk-qualification-shop',
      component: () => import('@/views/admin/risk/qualification/shop/index.vue'),
      meta: { title: '店铺资质审核', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'qualification/expiry-reminder',
      name: 'admin-risk-expiry-reminder',
      component: () => import('@/views/admin/risk/qualification/expiry-reminder/index.vue'),
      meta: { title: '资质到期提醒', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'qualification/fake-detection',
      name: 'admin-risk-fake-detection',
      component: () => import('@/views/admin/risk/qualification/fake-detection/index.vue'),
      meta: { title: '虚假资质检测', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'data/access-monitor',
      name: 'admin-risk-access-monitor',
      component: () => import('@/views/admin/risk/data/access-monitor/index.vue'),
      meta: { title: '数据访问监控', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'data/anomaly-detection',
      name: 'admin-risk-anomaly-detection',
      component: () => import('@/views/admin/risk/data/anomaly-detection/index.vue'),
      meta: { title: '数据异常检测', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'data/compliance',
      name: 'admin-risk-data-compliance',
      component: () => import('@/views/admin/risk/data/compliance/index.vue'),
      meta: { title: '数据合规管控', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'security/account-security',
      name: 'admin-risk-account-security',
      component: () => import('@/views/admin/risk/security/account-security/index.vue'),
      meta: { title: '账号安全监控', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'security/payment-security',
      name: 'admin-risk-payment-security',
      component: () => import('@/views/admin/risk/security/payment-security/index.vue'),
      meta: { title: '支付安全监控', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'security/system-security',
      name: 'admin-risk-system-security',
      component: () => import('@/views/admin/risk/security/system-security/index.vue'),
      meta: { title: '系统安全监控', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'security/attack-detection',
      name: 'admin-risk-attack-detection',
      component: () => import('@/views/admin/risk/security/attack-detection/index.vue'),
      meta: { title: '攻击检测拦截', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'rule/rule-config',
      name: 'admin-risk-rule-config',
      component: () => import('@/views/admin/risk/rule/rule-config/index.vue'),
      meta: { title: '风控规则管理', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'rule/risk-model',
      name: 'admin-risk-model',
      component: () => import('@/views/admin/risk/rule/risk-model/index.vue'),
      meta: { title: '风控模型管理', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'warning/config',
      name: 'admin-risk-warning-config',
      component: () => import('@/views/admin/risk/warning/config/index.vue'),
      meta: { title: '预警配置管理', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'warning/record',
      name: 'admin-risk-warning-record',
      component: () => import('@/views/admin/risk/warning/record/index.vue'),
      meta: { title: '预警记录管理', requiresAuth: true, role: 'admin' }
    },
    {
      path: 'rules/sensitive-words',
      name: 'admin-risk-sensitive-words',
      component: () => import('@/views/risk-control/sensitive-words/index.vue'),
      meta: { title: '敏感词管理', requiresAuth: true, role: 'admin' }
    }
  ]
}

export default RiskRoutes
