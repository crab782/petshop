import { createRouter, createWebHistory } from 'vue-router'
import OARoutes from './modules/oa'
import CRMRoutes from './modules/crm'
import ERPRoutes from './modules/erp'
import PMSRoutes from './modules/pms'
import HISRoutes from './modules/his'
import AdminOARoutes from './modules/admin-oa'
import BIRoutes from './modules/bi'
import RiskRoutes from './modules/risk'
import ComplianceRoutes from './modules/compliance'
import AuditRoutes from './modules/audit'
import FinanceUserRoutes from './modules/finance-user'
import FinanceAdminRoutes from './modules/finance-admin-new'
import InsuranceUserRoutes from './modules/insurance-user'
import WorkflowRoutes from './modules/workflow'
import OpenApiRoutes from './modules/open-api'
import DeveloperRoutes from './modules/developer'
import AdminERPRoutes from './modules/admin-erp'
import AdminPMSRoutes from './modules/admin-pms'

const DEFAULT_TITLE = '宠物服务平台'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/user/home',
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: { title: '关于我们' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login/Login.vue'),
      meta: { title: '用户登录' },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/login/Register.vue'),
      meta: { title: '用户注册' },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('../views/forgot-password/index.vue'),
      meta: { title: '忘记密码' },
    },
    {
      path: '/merchant/register',
      name: 'merchant-register',
      component: () => import('../views/merchant/Register.vue'),
      meta: { title: '商家入驻' },
    },
    {
      path: '/merchant/login',
      name: 'merchant-login',
      component: () => import('../views/merchant/Login.vue'),
      meta: { title: '商家登录' },
    },
    {
      path: '/admin/register',
      name: 'admin-register',
      component: () => import('../views/admin/Register.vue'),
      meta: { title: '平台注册' },
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('../views/admin/Login.vue'),
      meta: { title: '平台登录' },
    },
    {
      path: '/user',
      component: () => import('../views/user/UserLayout.vue'),
      meta: { requiresAuth: true, role: 'user' },
      children: [
        {
          path: '',
          redirect: '/user/home',
        },
        {
          path: 'home',
          name: 'user-home',
          component: () => import('../views/user/user-home/index.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'services',
          name: 'user-services',
          component: () => import('../views/user/user-services/index.vue'),
          meta: { title: '我的服务' },
        },
        {
          path: 'services/list',
          name: 'service-list',
          component: () => import('../views/user/service-list/index.vue'),
          meta: { title: '服务列表' },
        },
        {
          path: 'services/detail/:id',
          name: 'service-detail',
          component: () => import('../views/user/service-detail/index.vue'),
          meta: { title: '服务详情' },
        },
        {
          path: 'services/detail',
          redirect: '/user/services/detail/1',
        },
        {
          path: 'pets',
          name: 'user-pets',
          component: () => import('../views/user/user-pets/index.vue'),
          meta: { title: '我的宠物' },
        },
        {
          path: 'pets/add',
          name: 'pet-add',
          component: () => import('../views/user/pet-edit/index.vue'),
          meta: { title: '添加宠物' },
        },
        {
          path: 'pets/edit/:id',
          name: 'pet-edit',
          component: () => import('../views/user/pet-edit/index.vue'),
          meta: { title: '编辑宠物' },
        },
        {
          path: 'pets/edit',
          redirect: '/user/pets/add',
        },
        {
          path: 'appointments',
          name: 'user-appointments',
          component: () => import('../views/user/user-appointments/index.vue'),
          meta: { title: '我的预约' },
        },
        {
          path: 'appointments/book',
          name: 'user-book',
          component: () => import('../views/user/user-book/index.vue'),
          meta: { title: '预约服务' },
        },
        {
          path: 'appointments/confirm',
          name: 'appointment-confirm',
          component: () => import('../views/user/appointment-confirm/index.vue'),
          meta: { title: '确认预约' },
        },
        {
          path: 'profile',
          name: 'user-profile',
          component: () => import('../views/user/user-profile/index.vue'),
          meta: { title: '个人中心' },
        },
        {
          path: 'profile/edit',
          name: 'profile-edit',
          component: () => import('../views/user/profile-edit/index.vue'),
          meta: { title: '编辑资料' },
        },
        {
          path: 'announcements',
          name: 'user-announcements',
          component: () => import('../views/user/user-announcements/index.vue'),
          meta: { title: '公告列表' },
        },
        {
          path: 'announcements/detail/:id',
          name: 'announcement-detail',
          component: () => import('../views/user/announcement-detail/index.vue'),
          meta: { title: '公告详情' },
        },
        {
          path: 'announcements/detail',
          redirect: '/user/announcements/detail/1',
        },
        {
          path: 'shop/:id',
          name: 'user-shop',
          component: () => import('../views/user/user-shop/index.vue'),
          meta: { title: '店铺详情' },
        },
        {
          path: 'cart',
          name: 'user-cart',
          component: () => import('../views/user/user-cart/index.vue'),
          meta: { title: '购物车' },
        },
        {
          path: 'checkout',
          name: 'checkout',
          component: () => import('../views/user/checkout/index.vue'),
          meta: { title: '确认订单' },
        },
        {
          path: 'pay',
          name: 'pay',
          component: () => import('../views/user/pay/index.vue'),
          meta: { title: '支付页' },
        },
        {
          path: 'merchant/:id',
          name: 'user-merchant',
          component: () => import('../views/user/user-merchant/index.vue'),
          meta: { title: '商家详情' },
        },
        {
          path: 'merchant/',
          redirect: '/user/home',
        },
        {
          path: 'favorites',
          name: 'user-favorites',
          component: () => import('../views/user/user-favorites/index.vue'),
          meta: { title: '我的收藏' },
        },
        {
          path: 'reviews',
          name: 'user-reviews',
          component: () => import('../views/user/user-reviews/index.vue'),
          meta: { title: '服务评价' },
        },
        {
          path: 'reviews/my',
          name: 'my-reviews',
          component: () => import('../views/user/my-reviews/index.vue'),
          meta: { title: '我的评价' },
        },
        {
          path: 'orders',
          name: 'user-orders',
          component: () => import('../views/user/user-orders/index.vue'),
          meta: { title: '我的订单' },
        },
        {
          path: 'orders/detail/:id',
          name: 'order-detail',
          component: () => import('../views/user/order-detail/index.vue'),
          meta: { title: '订单详情' },
        },
        {
          path: 'orders/detail/',
          redirect: '/user/orders/detail/1',
        },
        {
          path: 'search',
          name: 'search',
          component: () => import('../views/user/search/index.vue'),
          meta: { title: '搜索页' },
        },
        {
          path: 'notifications',
          name: 'notifications',
          component: () => import('../views/user/notifications/index.vue'),
          meta: { title: '消息通知' },
        },
        {
          path: 'addresses',
          name: 'addresses',
          component: () => import('../views/user/addresses/index.vue'),
          meta: { title: '收货地址' },
        },
        {
          path: 'product/detail/:id',
          name: 'product-detail',
          component: () => import('../views/user/product-detail/index.vue'),
          meta: { title: '商品详情' },
        },
        {
          path: 'check-in',
          name: 'UserCheckIn',
          component: () => import('../views/user/check-in/index.vue'),
          meta: { title: '签到排队' },
        },
        {
          path: 'medical-record',
          name: 'user-medical-record',
          component: () => import('../views/user/medical-record/index.vue'),
          meta: { title: '医疗记录' },
        },
        {
          path: 'medical-record/detail/:id',
          name: 'medical-record-detail',
          component: () => import('../views/user/medical-record/detail.vue'),
          meta: { title: '医疗记录详情' },
        },
        {
          path: 'membership',
          name: 'user-membership',
          component: () => import('../views/user/membership/index.vue'),
          meta: { title: '会员中心' },
        },
        {
          path: 'health-package',
          name: 'user-health-package',
          component: () => import('../views/user/health-package/index.vue'),
          meta: { title: '健康套餐' },
        },
        {
          path: 'reminder',
          name: 'user-reminder',
          component: () => import('../views/user/reminder/index.vue'),
          meta: { title: '提醒管理' },
        },
        {
          path: 'insurance',
          name: 'user-insurance',
          component: () => import('../views/user/insurance/index.vue'),
          meta: { title: '保险管理' },
        },
        {
          path: 'finance/installment/plans',
          name: 'installment-plans',
          component: () => import('../views/user/finance/installment/plans.vue'),
          meta: { title: '分期方案' },
        },
        {
          path: 'finance/installment/calculator',
          name: 'installment-calculator',
          component: () => import('../views/user/finance/installment/calculator.vue'),
          meta: { title: '分期计算器' },
        },
        {
          path: 'finance/installment/orders',
          name: 'installment-orders',
          component: () => import('../views/user/finance/installment/my-orders.vue'),
          meta: { title: '我的分期' },
        },
        {
          path: 'finance/installment/order/:id',
          name: 'installment-order-detail',
          component: () => import('../views/user/finance/installment/order-detail.vue'),
          meta: { title: '分期详情' },
        },
        {
          path: 'pay-success',
          name: 'pay-success',
          component: () => import('../views/user/pay-success/index.vue'),
          meta: { title: '支付成功' },
        },
        {
          path: 'adoption-apply',
          name: 'adoption-apply',
          component: () => import('../views/user/adoption-apply/index.vue'),
          meta: { title: '领养申请' },
        },
        {
          path: 'auctions',
          name: 'auction-list',
          component: () => import('../views/user/auction-list/index.vue'),
          meta: { title: '拍卖专场' },
        },
        {
          path: 'auction/:id',
          name: 'auction-detail',
          component: () => import('../views/user/auction-detail/index.vue'),
          meta: { title: '拍卖详情' },
        },
        {
          path: 'adoptions',
          name: 'adoption-list',
          component: () => import('../views/user/adoption-list/index.vue'),
          meta: { title: '宠物领养' },
        },
        {
          path: 'adoption/:id',
          name: 'adoption-detail',
          component: () => import('../views/user/adoption-detail/index.vue'),
          meta: { title: '领养详情' },
        },
        {
          path: 'breeding',
          name: 'breeding-list',
          component: () => import('../views/user/breeding-list/index.vue'),
          meta: { title: '宠物配对' },
        },
        {
          path: 'breeding/:id',
          name: 'breeding-detail',
          component: () => import('../views/user/breeding-detail/index.vue'),
          meta: { title: '配对详情' },
        },
        {
          path: 'urgent-transfers',
          name: 'urgent-transfer-list',
          component: () => import('../views/user/urgent-transfer-list/index.vue'),
          meta: { title: '紧急转让' },
        },
        {
          path: 'urgent-transfer/:id',
          name: 'urgent-transfer-detail',
          component: () => import('../views/user/urgent-transfer-detail/index.vue'),
          meta: { title: '转让详情' },
        },
        ...FinanceUserRoutes,
        ...InsuranceUserRoutes,
      ],
    },
    {
      path: '/merchant',
      component: () => import('../views/merchant/MerchantLayout.vue'),
      meta: { requiresAuth: true, role: 'merchant' },
      children: [
        {
          path: '',
          redirect: '/merchant/home',
        },
        {
          path: 'home',
          name: 'merchant-home',
          component: () => import('../views/merchant/merchant-home/index.vue'),
          meta: { title: '商家首页' },
        },
        {
          path: 'services',
          name: 'merchant-services',
          component: () => import('../views/merchant/merchant-services/index.vue'),
          meta: { title: '服务管理' },
        },
        {
          path: 'services/add',
          name: 'service-add',
          component: () => import('../views/merchant/service-edit/index.vue'),
          meta: { title: '添加服务' },
        },
        {
          path: 'services/edit/:id',
          name: 'service-edit',
          component: () => import('../views/merchant/service-edit/index.vue'),
          meta: { title: '编辑服务' },
        },
        {
          path: 'orders',
          name: 'merchant-orders',
          component: () => import('../views/merchant/merchant-orders/index.vue'),
          meta: { title: '服务订单' },
        },
        {
          path: 'products',
          name: 'merchant-products',
          component: () => import('../views/merchant/merchant-products/index.vue'),
          meta: { title: '商品管理' },
        },
        {
          path: 'products/add',
          name: 'product-add',
          component: () => import('../views/merchant/product-edit/index.vue'),
          meta: { title: '添加商品' },
        },
        {
          path: 'products/edit/:id',
          name: 'product-edit',
          component: () => import('../views/merchant/product-edit/index.vue'),
          meta: { title: '编辑商品' },
        },
        {
          path: 'appointments',
          name: 'merchant-appointments',
          component: () => import('../views/merchant/merchant-appointments/index.vue'),
          meta: { title: '预约管理' },
        },
        {
          path: 'product-orders',
          name: 'merchant-product-orders',
          component: () => import('../views/merchant/merchant-product-orders/index.vue'),
          meta: { title: '商品订单' },
        },
        {
          path: 'reviews',
          name: 'merchant-reviews',
          component: () => import('../views/merchant/merchant-reviews/index.vue'),
          meta: { title: '评价管理' },
        },
        {
          path: 'categories',
          name: 'merchant-categories',
          component: () => import('../views/merchant/categories/index.vue'),
          meta: { title: '分类管理' },
        },
        // 店铺管理路由
        {
          path: 'shop',
          name: 'merchant-shop',
          redirect: '/merchant/shop/info',
          meta: { title: '店铺管理' },
          children: [
            {
              path: 'info',
              name: 'shop-info',
              component: () => import('../views/merchant/shop-info/index.vue'),
              meta: { title: '店铺信息' },
            },
            {
              path: 'staff',
              name: 'shop-staff',
              component: () => import('../views/merchant/shop-staff/index.vue'),
              meta: { title: '人员管理' },
            },
            {
              path: 'settings',
              name: 'shop-settings',
              component: () => import('../views/merchant/shop-settings/index.vue'),
              meta: { title: '店铺设置' },
            },
            {
              path: 'qualification',
              name: 'shop-qualification',
              component: () => import('../views/merchant/shop-info/qualification.vue'),
              meta: { title: '资质管理' },
            },
            {
              path: 'status',
              name: 'shop-status',
              component: () => import('../views/merchant/shop-info/status.vue'),
              meta: { title: '店铺状态管理' },
            },
            {
              path: 'statistics',
              name: 'shop-statistics',
              component: () => import('../views/merchant/shop-statistics/index.vue'),
              meta: { title: '数据统计' },
            },
          ],
        },
        // 保留旧的店铺信息路由，兼容现有链接
        {
          path: 'shop/edit',
          name: 'shop-edit',
          component: () => import('../views/merchant/shop-edit/index.vue'),
          meta: { title: '店铺信息' },
        },
        {
          path: 'application',
          name: 'merchant-application',
          component: () => import('../views/merchant/application/index.vue'),
          meta: { title: '入驻申请' },
        },
        {
          path: 'application/individual',
          name: 'merchant-application-individual',
          component: () => import('../views/merchant/application/individual.vue'),
          meta: { title: '个体工商户申请' },
        },
        {
          path: 'application/enterprise',
          name: 'merchant-application-enterprise',
          component: () => import('../views/merchant/application/enterprise.vue'),
          meta: { title: '企业商户申请' },
        },
        {
          path: 'application/chain',
          name: 'merchant-application-chain',
          component: () => import('../views/merchant/application/chain.vue'),
          meta: { title: '连锁品牌申请' },
        },
        {
          path: 'application/status',
          name: 'merchant-application-status',
          component: () => import('../views/merchant/application/status.vue'),
          meta: { title: '申请进度查询' },
        },
        {
          path: 'kyc',
          name: 'merchant-kyc',
          redirect: '/merchant/kyc/index',
          meta: { title: 'KYC 实名认证' },
          children: [
            {
              path: 'index',
              name: 'merchant-kyc-index',
              component: () => import('../views/merchant/kyc/index.vue'),
              meta: { title: 'KYC 认证首页' },
            },
            {
              path: 'legal',
              name: 'merchant-kyc-legal',
              component: () => import('../views/merchant/kyc/legal.vue'),
              meta: { title: '法人认证' },
            },
            {
              path: 'operator',
              name: 'merchant-kyc-operator',
              component: () => import('../views/merchant/kyc/operator.vue'),
              meta: { title: '运营管理员认证' },
            },
            {
              path: 'vet',
              name: 'merchant-kyc-vet',
              component: () => import('../views/merchant/kyc/vet.vue'),
              meta: { title: '兽医认证' },
            },
          ],
        },
        {
          path: 'stats/appointments',
          name: 'stats-appointments',
          component: () => import('../views/merchant/stats-appointments/index.vue'),
          meta: { title: '预约统计' },
        },
        {
          path: 'stats/revenue',
          name: 'stats-revenue',
          component: () => import('../views/merchant/stats-revenue/index.vue'),
          meta: { title: '营收统计' },
        },
        {
          path: 'queue',
          name: 'MerchantQueue',
          component: () => import('../views/merchant/queue/index.vue'),
          meta: { title: '排队叫号' },
        },
        {
          path: 'schedule',
          name: 'MerchantSchedule',
          component: () => import('../views/merchant/schedule/index.vue'),
          meta: { title: '排班管理' },
        },
        {
          path: 'schedule/edit/:id?',
          name: 'MerchantScheduleEdit',
          component: () => import('../views/merchant/schedule/edit.vue'),
          meta: { title: '编辑排班' },
        },
        // HIS 系统路由
        ...HISRoutes.children,
        // ERP 系统路由
        ...ERPRoutes.children,
        {
          path: 'medical-record',
          name: 'merchant-medical-record',
          component: () => import('../views/merchant/medical-record/index.vue'),
          meta: { title: '病历管理' },
        },
        {
          path: 'medical-record/edit/:id?',
          name: 'merchant-medical-record-edit',
          component: () => import('../views/merchant/medical-record/edit.vue'),
          meta: { title: '病历编辑' },
        },
        {
          path: 'medical-record/detail/:id',
          name: 'merchant-medical-record-detail',
          component: () => import('../views/merchant/medical-record/detail.vue'),
          meta: { title: '病历详情' },
        },
        {
          path: 'auctions',
          name: 'merchant-auctions',
          component: () => import('../views/merchant/auction-manage/index.vue'),
          meta: { title: '拍卖管理' },
        },
        ...OARoutes,
        ...PMSRoutes,
        CRMRoutes[1],
        // 商户贷款路由
        {
          path: 'finance/merchant-loan',
          name: 'merchant-loan',
          redirect: '/merchant/finance/merchant-loan/products',
          meta: { title: '商户贷款' },
          children: [
            {
              path: 'products',
              name: 'merchant-loan-products',
              component: () => import('../views/merchant/finance/merchant-loan/products.vue'),
              meta: { title: '贷款产品' },
            },
            {
              path: 'apply',
              name: 'merchant-loan-apply',
              component: () => import('../views/merchant/finance/merchant-loan/apply.vue'),
              meta: { title: '申请贷款' },
            },
            {
              path: 'my-loans',
              name: 'merchant-loan-my-loans',
              component: () => import('../views/merchant/finance/merchant-loan/my-loans.vue'),
              meta: { title: '我的贷款' },
            },
            {
              path: 'detail/:id',
              name: 'merchant-loan-detail',
              component: () => import('../views/merchant/finance/merchant-loan/loan-detail.vue'),
              meta: { title: '贷款详情' },
            },
          ],
        },
        // 商户信用路由
        {
          path: 'credit',
          name: 'merchant-credit',
          redirect: '/merchant/credit',
          meta: { title: '商户信用' },
          children: [
            {
              path: '',
              name: 'merchant-credit-index',
              component: () => import('../views/merchant/credit/index.vue'),
              meta: { title: '信用查看' },
            },
            {
              path: 'detail/:id',
              name: 'merchant-credit-detail',
              component: () => import('../views/merchant/credit/detail.vue'),
              meta: { title: '信用详情' },
            },
          ],
        },
        // 商户分层路由
        {
          path: 'tier',
          name: 'merchant-tier',
          redirect: '/merchant/tier',
          meta: { title: '商户分层' },
          children: [
            {
              path: '',
              name: 'merchant-tier-index',
              component: () => import('../views/merchant/tier/index.vue'),
              meta: { title: '分层查看' },
            },
            {
              path: 'benefits',
              name: 'merchant-tier-benefits',
              component: () => import('../views/merchant/tier/benefits.vue'),
              meta: { title: '分层权益' },
            },
          ],
        },
        {
          path: 'exit',
          name: 'merchant-exit',
          redirect: '/merchant/exit/status',
          meta: { title: '退出管理' },
          children: [
            {
              path: 'apply',
              name: 'merchant-exit-apply',
              component: () => import('../views/merchant/exit/apply.vue'),
              meta: { title: '申请退出' },
            },
            {
              path: 'status',
              name: 'merchant-exit-status',
              component: () => import('../views/merchant/exit/status.vue'),
              meta: { title: '退出进度' },
            },
          ],
        },
      ],
    },
    {
      path: '/admin',
      component: () => import('../views/admin/AdminLayout.vue'),
      meta: { requiresAuth: true, role: 'admin' },
      children: [
        {
          path: '',
          redirect: '/admin/dashboard',
        },
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('../views/admin/admin-dashboard/index.vue'),
          meta: { title: '管理后台' },
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('../views/admin/admin-users/index.vue'),
          meta: { title: '用户管理' },
        },
        {
          path: 'users/:id',
          name: 'admin-user-detail',
          component: () => import('../views/admin/user-detail/index.vue'),
          meta: { title: '用户详情' },
        },
        {
          path: 'merchants',
          name: 'admin-merchants',
          component: () => import('../views/admin/admin-merchants/index.vue'),
          meta: { title: '商家管理' },
        },
        {
          path: 'merchants/:id',
          name: 'merchant-detail',
          component: () => import('../views/admin/merchant-detail/index.vue'),
          meta: { title: '商家详情' },
        },
        {
          path: 'merchants/audit',
          name: 'merchant-audit',
          component: () => import('../views/admin/merchant-audit/index.vue'),
          meta: { title: '商家审核' },
        },
        {
          path: 'services',
          name: 'admin-services',
          component: () => import('../views/admin/admin-services/index.vue'),
          meta: { title: '服务管理' },
        },
        {
          path: 'service-categories',
          name: 'admin-service-categories',
          component: () => import('../views/admin/service-categories/index.vue'),
          meta: { title: '服务类目管理' },
        },
        {
          path: 'service-categories/edit',
          name: 'admin-service-category-edit',
          component: () => import('../views/admin/service-categories/edit.vue'),
          meta: { title: '编辑服务类目' },
        },
        {
          path: 'service-categories/import',
          name: 'admin-service-category-import',
          component: () => import('../views/admin/service-categories/import.vue'),
          meta: { title: '批量导入服务类目' },
        },
        {
          path: 'products',
          name: 'admin-products',
          component: () => import('../views/admin/admin-products/index.vue'),
          meta: { title: '商品管理' },
        },
        {
          path: 'products/manage',
          name: 'product-manage',
          component: () => import('../views/admin/product-manage/index.vue'),
          meta: { title: '商品详情' },
        },
        {
          path: 'adoption-pets',
          name: 'admin-adoption-pets',
          component: () => import('../views/admin/adoption-pets/index.vue'),
          meta: { title: '领养宠物管理' },
        },
        {
          path: 'product-categories',
          name: 'admin-product-categories',
          component: () => import('../views/admin/product-categories/index.vue'),
          meta: { title: '商品类目管理' },
        },
        {
          path: 'product-categories/attributes',
          name: 'admin-product-categories-attributes',
          component: () => import('../views/admin/product-categories/attributes.vue'),
          meta: { title: '商品类目属性配置' },
        },
        {
          path: 'announcements',
          name: 'admin-announcements',
          component: () => import('../views/admin/admin-announcements/index.vue'),
          meta: { title: '公告管理' },
        },
        {
          path: 'announcements/edit',
          name: 'announcement-edit',
          component: () => import('../views/admin/announcement-edit/index.vue'),
          meta: { title: '编辑公告' },
        },
        {
          path: 'announcements/edit/:id',
          name: 'announcement-edit-id',
          component: () => import('../views/admin/announcement-edit/index.vue'),
          meta: { title: '编辑公告' },
        },
        {
          path: 'system',
          name: 'admin-system',
          component: () => import('../views/admin/admin-system/index.vue'),
          meta: { title: '系统设置' },
        },
        {
          path: 'system/roles',
          name: 'roles',
          component: () => import('../views/admin/roles/index.vue'),
          meta: { title: '角色管理' },
        },
        {
          path: 'system/logs',
          name: 'logs',
          component: () => import('../views/admin/admin-audit-operation-log/index.vue'),
          meta: { title: '操作日志' },
        },
        {
          path: 'category-logs',
          name: 'category-logs',
          component: () => import('../views/admin/category-logs/index.vue'),
          meta: { title: '分类日志管理' },
        },
        {
          path: 'category-logs/detail',
          name: 'category-log-detail',
          component: () => import('../views/admin/category-logs/detail.vue'),
          meta: { title: '分类日志详情' },
        },
        {
          path: 'service-templates',
          name: 'admin-service-templates',
          component: () => import('../views/admin/service-templates/index.vue'),
          meta: { title: '服务模板库' },
        },
        {
          path: 'service-templates/edit',
          name: 'admin-service-template-edit',
          component: () => import('../views/admin/service-templates/edit.vue'),
          meta: { title: '编辑服务模板' },
        },
        {
          path: 'service-templates/detail',
          name: 'admin-service-template-detail',
          component: () => import('../views/admin/service-templates/detail.vue'),
          meta: { title: '模板详情' },
        },
        {
          path: 'service-templates/preview',
          name: 'admin-service-template-preview',
          component: () => import('../views/admin/service-templates/preview.vue'),
          meta: { title: '模板预览' },
        },
        // 异常管理路由
        {
          path: 'exceptions',
          name: 'exception-management',
          redirect: '/admin/exceptions/list',
          meta: { title: '异常管理' },
          children: [
            {
              path: 'list',
              name: 'exception-list',
              component: () => import('../views/admin/exception-management/list/index.vue'),
              meta: { title: '异常列表' },
            },
            {
              path: ':id',
              name: 'exception-detail',
              component: () => import('../views/admin/exception-management/detail/index.vue'),
              meta: { title: '异常详情' },
            },
            {
              path: 'statistics',
              name: 'exception-statistics',
              component: () => import('../views/admin/exception-management/statistics/index.vue'),
              meta: { title: '异常统计' },
            },
            {
              path: 'rules',
              name: 'exception-rules',
              component: () => import('../views/admin/exception-management/rules/index.vue'),
              meta: { title: '异常规则' },
            },
            {
              path: 'audit',
              name: 'exception-audit',
              component: () => import('../views/admin/exception-management/audit/index.vue'),
              meta: { title: '审计日志' },
            },
          ]
        },
        {
          path: 'reviews',
          name: 'admin-reviews',
          component: () => import('../views/admin/admin-reviews/index.vue'),
          meta: { title: '评价管理' },
        },
        {
          path: 'reviews/audit',
          name: 'review-audit',
          component: () => import('../views/admin/review-audit/index.vue'),
          meta: { title: '评价审核' },
        },
        {
          path: 'kyc/review',
          name: 'admin-kyc-review',
          component: () => import('../views/admin/kyc-review.vue'),
          meta: { title: 'KYC 认证审核' },
        },
        {
          path: 'shop/audit',
          name: 'shop-audit',
          component: () => import('../views/admin/shop-audit/index.vue'),
          meta: { title: '店铺审核' },
        },
        {
          path: 'activities',
          name: 'admin-activities',
          component: () => import('../views/admin/admin-activities/index.vue'),
          meta: { title: '活动管理' },
        },
        {
          path: 'tasks',
          name: 'admin-tasks',
          component: () => import('../views/admin/admin-tasks/index.vue'),
          meta: { title: '任务管理' },
        },
        {
          path: 'crm',
          name: 'admin-crm',
          redirect: '/admin/crm/reputation/reviews',
          meta: { title: 'CRM 管理' },
          children: CRMRoutes[0].children,
        },
        // 风控系统路由
        RiskRoutes,
        {
          path: 'category-config',
          name: 'admin-category-config',
          component: () => import('../views/admin/category-config/index.vue'),
          meta: { title: '分类配置管理' },
        },
        {
          path: 'pet-type-config',
          name: 'admin-pet-type-config',
          component: () => import('../views/admin/pet-type-config/index.vue'),
          meta: { title: '宠物类型配置' },
        },
        {
          path: 'trade-mode-config',
          name: 'admin-trade-mode-config',
          component: () => import('../views/admin/trade-mode-config/index.vue'),
          meta: { title: '交易模式配置' },
        },
        {
          path: 'delivery-method-config',
          name: 'admin-delivery-method-config',
          component: () => import('../views/admin/delivery-method-config/index.vue'),
          meta: { title: '交付方式配置' },
        },
        // 平台端 OA 系统路由
        ...AdminOARoutes,
        // BI 商业智能路由
        BIRoutes,
        // 平台端 ERP 与 PMS 路由
        AdminERPRoutes,
        AdminPMSRoutes,
        // 平台信息管理
        {
          path: 'platform/info',
          name: 'platform-info',
          component: () => import('../views/admin/platform-info/index.vue'),
          meta: { title: '平台信息管理' },
        },
        // 数据统计路由
        {
          path: 'data-statistics',
          name: 'data-statistics',
          redirect: '/admin/data-statistics',
          meta: { title: '数据统计' },
          children: [
            {
              path: '',
              name: 'data-statistics-home',
              component: () => import('../views/admin/data-statistics/index.vue'),
              meta: { title: '数据统计' },
            },
            {
              path: 'revenue',
              name: 'data-statistics-revenue',
              component: () => import('../views/admin/data-statistics/revenue.vue'),
              meta: { title: '营收统计' },
            },
            {
              path: 'orders',
              name: 'data-statistics-orders',
              component: () => import('../views/admin/data-statistics/orders.vue'),
              meta: { title: '订单统计' },
            },
            {
              path: 'users',
              name: 'data-statistics-users',
              component: () => import('../views/admin/data-statistics/users.vue'),
              meta: { title: '用户统计' },
            },
            {
              path: 'shops',
              name: 'data-statistics-shops',
              component: () => import('../views/admin/data-statistics/shops.vue'),
              meta: { title: '店铺统计' },
            },
            {
              path: 'products',
              name: 'data-statistics-products',
              component: () => import('../views/admin/data-statistics/products.vue'),
              meta: { title: '商品统计' },
            },
            {
              path: 'warning',
              name: 'data-statistics-warning',
              component: () => import('../views/admin/data-statistics/warning.vue'),
              meta: { title: '数据预警' },
            },
          ],
        },
        {
          path: 'exit',
          name: 'admin-exit',
          redirect: '/admin/exit/list',
          meta: { title: '退出管理' },
          children: [
            {
              path: 'list',
              name: 'admin-exit-list',
              component: () => import('../views/admin/exit/list.vue'),
              meta: { title: '退出管理列表' },
            },
            {
              path: 'review',
              name: 'admin-exit-review',
              component: () => import('../views/admin/exit/review.vue'),
              meta: { title: '退出审核' },
            },
          ],
        },
        {
          path: 'category-access-rules',
          name: 'category-access-rules',
          component: () => import('../views/admin/category-access-rules/index.vue'),
          meta: { title: '类目准入规则' },
        },
        {
          path: 'category-access-rules/edit',
          name: 'category-access-rules-edit',
          component: () => import('../views/admin/category-access-rules/edit.vue'),
          meta: { title: '编辑准入规则' },
        },
        {
          path: 'category-access-rules/validate',
          name: 'category-access-rules-validate',
          component: () => import('../views/admin/category-access-rules/validate.vue'),
          meta: { title: '资质校验' },
        },
        {
          path: 'category-access-rules/detail',
          name: 'category-access-rules-detail',
          component: () => import('../views/admin/category-access-rules/detail.vue'),
          meta: { title: '规则详情' },
        },
        {
          path: 'platform/announcement',
          name: 'platform-announcement',
          component: () => import('../views/admin/platform-announcement/index.vue'),
          meta: { title: '平台公告管理' },
        },
        {
          path: 'platform/rule',
          name: 'platform-rule',
          component: () => import('../views/admin/platform-rule/index.vue'),
          meta: { title: '规则政策管理' },
        },
        // 运营人员管理
        {
          path: 'operation/users',
          name: 'operation-users',
          component: () => import('../views/admin/operation-users/index.vue'),
          meta: { title: '运营人员管理' },
        },
        {
          path: 'operation/roles',
          name: 'operation-roles',
          component: () => import('../views/admin/operation-roles/index.vue'),
          meta: { title: '角色管理' },
        },
        {
          path: 'operation/attendance',
          name: 'operation-attendance',
          component: () => import('../views/admin/operation-attendance/index.vue'),
          meta: { title: '考勤管理' },
        },
        {
          path: 'operation/salary',
          name: 'operation-salary',
          component: () => import('../views/admin/operation-salary/index.vue'),
          meta: { title: '薪资管理' },
        },
        {
          path: 'operation/performance',
          name: 'operation-performance',
          component: () => import('../views/admin/operation-performance/index.vue'),
          meta: { title: '绩效考核' },
        },
        // 平台设置
        {
          path: 'platform/settings',
          name: 'platform-settings',
          component: () => import('../views/admin/platform-settings/index.vue'),
          meta: { title: '平台设置' },
        },
        {
          path: 'platform/pricing-rules',
          name: 'pricing-rules',
          component: () => import('../views/admin/pricing-rules/index.vue'),
          meta: { title: '定价规则' },
        },
        {
          path: 'platform/promotion-rules',
          name: 'promotion-rules',
          component: () => import('../views/admin/promotion-rules/index.vue'),
          meta: { title: '优惠规则' },
        },
        {
          path: 'platform/appointment-rules',
          name: 'appointment-rules',
          component: () => import('../views/admin/appointment-rules/index.vue'),
          meta: { title: '预约规则' },
        },
        {
          path: 'platform/transaction-rules',
          name: 'transaction-rules',
          component: () => import('../views/admin/transaction-rules/index.vue'),
          meta: { title: '交易规则' },
        },
        // 合规管理路由
        ...ComplianceRoutes,
        // 安全审计路由
        ...AuditRoutes,
        // 店铺运营管理
        {
          path: 'operations/qualifications',
          name: 'shop-qualification',
          component: () => import('../views/admin/operations/shop-qualification/index.vue'),
          meta: { title: '店铺资质管理' },
        },
        {
          path: 'operations/closures',
          name: 'shop-closure',
          component: () => import('../views/admin/operations/shop-closure/index.vue'),
          meta: { title: '店铺关闭管理' },
        },
        // 技师/兽医资质审核
        {
          path: 'operations/technician-qualification',
          name: 'technician-qualification',
          component: () => import('../views/admin/technician-qualification/index.vue'),
          meta: { title: '技师/兽医资质审核' },
        },
        // 服务纠纷处理
        {
          path: 'operations/service-dispute',
          name: 'service-dispute',
          component: () => import('../views/admin/service-dispute/index.vue'),
          meta: { title: '服务纠纷处理' },
        },
        // 营销运营
        {
          path: 'operations/marketing-activity',
          name: 'marketing-activity',
          component: () => import('../views/admin/marketing-activity/index.vue'),
          meta: { title: '营销活动管理' },
        },
        {
          path: 'operations/satisfaction-survey',
          name: 'satisfaction-survey',
          component: () => import('../views/admin/satisfaction-survey/index.vue'),
          meta: { title: '满意度调查管理' },
        },
        {
          path: 'operations/data-export',
          name: 'data-export',
          component: () => import('../views/admin/data-export/index.vue'),
          meta: { title: '数据导出' },
        },
        // 营销运营
        {
          path: 'operations/marketing-channel',
          name: 'marketingChannel',
          component: () => import('../views/admin/marketing-channel/index.vue'),
          meta: { title: '推广渠道管理', icon: 'TrendCharts', permission: 'admin:operations:marketing-channel' },
        },
        {
          path: 'operations/group-buying',
          name: 'groupBuying',
          component: () => import('../views/admin/group-buying/index.vue'),
          meta: { title: '拼团活动管理', icon: 'ShoppingCart', permission: 'admin:operations:group-buying' },
        },
        {
          path: 'operations/flash-sale',
          name: 'flashSale',
          component: () => import('../views/admin/flash-sale/index.vue'),
          meta: { title: '秒杀活动管理', icon: 'Timer', permission: 'admin:operations:flash-sale' },
        },
        {
          path: 'operations/distribution',
          name: 'distribution',
          component: () => import('../views/admin/distribution/index.vue'),
          meta: { title: '分销管理', icon: 'Share', permission: 'admin:operations:distribution' },
        },
        // 合规运营
        {
          path: 'operations/privacy-config',
          name: 'privacyConfig',
          component: () => import('../views/admin/privacy-config/index.vue'),
          meta: { title: '隐私保护配置', icon: 'Lock', permission: 'admin:operations:privacy-config' },
        },
        {
          path: 'operations/compliance-policy',
          name: 'compliancePolicy',
          component: () => import('../views/admin/compliance-policy/index.vue'),
          meta: { title: '合规政策管理', icon: 'Document', permission: 'admin:operations:compliance-policy' },
        },
        {
          path: 'operations/compliance-audit',
          name: 'complianceAudit',
          component: () => import('../views/admin/compliance-audit/index.vue'),
          meta: { title: '合规审核', icon: 'Checked', permission: 'admin:operations:compliance-audit' },
        },
        // 服务运营
        {
          path: 'operations/technician-qualification',
          name: 'technicianQualification',
          component: () => import('../views/admin/technician-qualification/index.vue'),
          meta: { title: '技师/兽医资质审核', icon: 'Medal', permission: 'admin:operations:technician-qualification' },
        },
        {
          path: 'operations/service-dispute',
          name: 'serviceDispute',
          component: () => import('../views/admin/service-dispute/index.vue'),
          meta: { title: '服务纠纷处理', icon: 'ChatDotRound', permission: 'admin:operations:service-dispute' },
        },
        // 店铺运营
        {
          path: 'operations/shop-qualification',
          name: 'shopQualification',
          component: () => import('../views/admin/operations/shop-qualification/index.vue'),
          meta: { title: '店铺资质管理', icon: 'Files', permission: 'admin:operations:shop-qualification' },
        },
        {
          path: 'operations/shop-closure',
          name: 'shopClosure',
          component: () => import('../views/admin/operations/shop-closure/index.vue'),
          meta: { title: '店铺关闭管理', icon: 'SwitchButton', permission: 'admin:operations:shop-closure' },
        },
        // 用户运营
        {
          path: 'operations/marketing-activity',
          name: 'marketingActivity',
          component: () => import('../views/admin/marketing-activity/index.vue'),
          meta: { title: '营销活动管理', icon: 'TrendCharts', permission: 'admin:operations:marketing-activity' },
        },
        {
          path: 'operations/satisfaction-survey',
          name: 'satisfactionSurvey',
          component: () => import('../views/admin/satisfaction-survey/index.vue'),
          meta: { title: '满意度调查管理', icon: 'ChatDotRound', permission: 'admin:operations:satisfaction-survey' },
        },
        {
          path: 'operations/data-export',
          name: 'dataExport',
          component: () => import('../views/admin/data-export/index.vue'),
          meta: { title: '数据导出', icon: 'Download', permission: 'admin:operations:data-export' },
        },
        // 信用管理路由
        {
          path: 'credit/statistics',
          name: 'admin-credit-statistics',
          component: () => import('../views/admin/credit/statistics.vue'),
          meta: { title: '信用统计' },
        },
        {
          path: 'credit/adjust/:id',
          name: 'admin-credit-adjust',
          component: () => import('../views/admin/credit/adjust.vue'),
          meta: { title: '信用调整' },
        },
        {
          path: 'tier/statistics',
          name: 'admin-tier-statistics',
          component: () => import('../views/admin/tier/statistics.vue'),
          meta: { title: '分层统计' },
        },
        ...FinanceAdminRoutes,
        ...WorkflowRoutes,
        OpenApiRoutes,
      ],
    },
    {
      path: '/developer',
      component: () => import('../views/developer/DeveloperLayout.vue'),
      meta: { requiresAuth: true, role: 'user' },
      children: [
        ...DeveloperRoutes.children,
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const title = to.meta.title as string
  if (title) {
    document.title = `${title} - ${DEFAULT_TITLE}`
  } else {
    document.title = DEFAULT_TITLE
  }
  next()
})

export default router
