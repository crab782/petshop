// 平台风控系统路由配置
import type { RouteRecordRaw } from 'vue-router'

const RiskRoutes: RouteRecordRaw = {
  path: '/risk',
  name: 'risk',
  redirect: '/risk/dashboard',
  meta: { 
    title: '风控管理',
    requiresAuth: true,
    role: 'admin'
  },
  children: [
    // 风控首页
    {
      path: 'dashboard',
      name: 'risk-dashboard',
      component: () => import('../views/admin/risk/dashboard/index.vue'),
      meta: { title: '风控首页' },
    },
    
    // 交易风控模块
    {
      path: 'transaction/false-trade',
      name: 'risk-transaction-false-trade',
      component: () => import('../views/admin/risk/transaction/false-trade/index.vue'),
      meta: { title: '虚假交易检测' },
    },
    {
      path: 'transaction/malicious-order',
      name: 'risk-transaction-malicious-order',
      component: () => import('../views/admin/risk/transaction/malicious-order/index.vue'),
      meta: { title: '恶意下单识别' },
    },
    {
      path: 'transaction/brush-order',
      name: 'risk-transaction-brush-order',
      component: () => import('../views/admin/risk/transaction/brush-order/index.vue'),
      meta: { title: '刷单检测' },
    },
    {
      path: 'transaction/abnormal-warning',
      name: 'risk-transaction-abnormal-warning',
      component: () => import('../views/admin/risk/transaction/abnormal-warning/index.vue'),
      meta: { title: '交易异常预警' },
    },
    
    // 内容风控模块
    {
      path: 'content/user-content',
      name: 'risk-content-user-content',
      component: () => import('../views/admin/risk/content/user-content/index.vue'),
      meta: { title: '用户内容审核' },
    },
    {
      path: 'content/shop-content',
      name: 'risk-content-shop-content',
      component: () => import('../views/admin/risk/content/shop-content/index.vue'),
      meta: { title: '店铺宣传审核' },
    },
    {
      path: 'content/product-content',
      name: 'risk-content-product-content',
      component: () => import('../views/admin/risk/content/product-content/index.vue'),
      meta: { title: '商品描述审核' },
    },
    
    // 资质风控模块
    {
      path: 'qualification/shop',
      name: 'risk-qualification-shop',
      component: () => import('../views/admin/risk/qualification/shop/index.vue'),
      meta: { title: '店铺资质审核' },
    },
    {
      path: 'qualification/expiry-reminder',
      name: 'risk-qualification-expiry-reminder',
      component: () => import('../views/admin/risk/qualification/expiry-reminder/index.vue'),
      meta: { title: '资质到期提醒' },
    },
    {
      path: 'qualification/fake-detection',
      name: 'risk-qualification-fake-detection',
      component: () => import('../views/admin/risk/qualification/fake-detection/index.vue'),
      meta: { title: '虚假资质检测' },
    },
    
    // 数据风控模块
    {
      path: 'data/access-monitor',
      name: 'risk-data-access-monitor',
      component: () => import('../views/admin/risk/data/access-monitor/index.vue'),
      meta: { title: '数据访问监控' },
    },
    {
      path: 'data/anomaly-detection',
      name: 'risk-data-anomaly-detection',
      component: () => import('../views/admin/risk/data/anomaly-detection/index.vue'),
      meta: { title: '数据异常检测' },
    },
    {
      path: 'data/compliance',
      name: 'risk-data-compliance',
      component: () => import('../views/admin/risk/data/compliance/index.vue'),
      meta: { title: '数据合规管控' },
    },
    
    // 安全风控模块
    {
      path: 'security/account-security',
      name: 'risk-security-account-security',
      component: () => import('../views/admin/risk/security/account-security/index.vue'),
      meta: { title: '账号安全监控' },
    },
    {
      path: 'security/payment-security',
      name: 'risk-security-payment-security',
      component: () => import('../views/admin/risk/security/payment-security/index.vue'),
      meta: { title: '支付安全监控' },
    },
    {
      path: 'security/system-security',
      name: 'risk-security-system-security',
      component: () => import('../views/admin/risk/security/system-security/index.vue'),
      meta: { title: '系统安全监控' },
    },
    {
      path: 'security/attack-detection',
      name: 'risk-security-attack-detection',
      component: () => import('../views/admin/risk/security/attack-detection/index.vue'),
      meta: { title: '攻击检测拦截' },
    },
    
    // 规则管理模块
    {
      path: 'rule/rule-config',
      name: 'risk-rule-rule-config',
      component: () => import('../views/admin/risk/rule/rule-config/index.vue'),
      meta: { title: '风控规则管理' },
    },
    {
      path: 'rule/risk-model',
      name: 'risk-rule-risk-model',
      component: () => import('../views/admin/risk/rule/risk-model/index.vue'),
      meta: { title: '风控模型管理' },
    },
    
    // 预警管理模块
    {
      path: 'warning/config',
      name: 'risk-warning-config',
      component: () => import('../views/admin/risk/warning/config/index.vue'),
      meta: { title: '预警配置管理' },
    },
    {
      path: 'warning/record',
      name: 'risk-warning-record',
      component: () => import('../views/admin/risk/warning/record/index.vue'),
      meta: { title: '预警记录管理' },
    },
  ],
}

export default RiskRoutes
