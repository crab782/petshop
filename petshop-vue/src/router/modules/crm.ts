import type { RouteRecordRaw } from 'vue-router'

const CRMRoutes: RouteRecordRaw[] = [
  {
    path: '/merchant/crm',
    name: 'MerchantCRM',
    component: () => import('@/views/merchant/crm/index.vue'),
    meta: {
      title: 'CRM 客户管理',
      requiresAuth: true,
      icon: 'data-analysis'
    },
    children: [
      {
        path: 'customers',
        name: 'CRMCustomers',
        redirect: '/merchant/crm/customers',
        meta: {
          title: '客户管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'CRMCustomersList',
            component: () => import('@/views/merchant/crm/customers/index.vue'),
            meta: {
              title: '客户列表',
              requiresAuth: true
            }
          },
          {
            path: 'detail',
            name: 'CRMCustomerDetail',
            component: () => import('@/views/merchant/crm/customers/detail.vue'),
            meta: {
              title: '客户详情',
              requiresAuth: true
            }
          },
          {
            path: 'edit',
            name: 'CRMCustomerEdit',
            component: () => import('@/views/merchant/crm/customers/edit.vue'),
            meta: {
              title: '客户编辑',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'tags',
        name: 'CRMTags',
        component: () => import('@/views/merchant/crm/tags/index.vue'),
        meta: {
          title: '标签管理',
          requiresAuth: true
        }
      },
      {
        path: 'followups',
        name: 'CRMFollowups',
        component: () => import('@/views/merchant/crm/followups/index.vue'),
        meta: {
          title: '跟进记录',
          requiresAuth: true
        }
      },
      {
        path: 'marketing',
        name: 'Marketing',
        redirect: '/merchant/crm/marketing/campaigns',
        meta: {
          title: '营销管理',
          requiresAuth: true
        },
        children: [
          {
            path: 'campaigns',
            name: 'MarketingCampaigns',
            component: () => import('@/views/merchant/crm/marketing/campaigns/index.vue'),
            meta: {
              title: '营销活动',
              requiresAuth: true
            }
          },
          {
            path: 'campaigns/edit',
            name: 'MarketingCampaignEdit',
            component: () => import('@/views/merchant/crm/marketing/campaigns/edit.vue'),
            meta: {
              title: '编辑活动',
              requiresAuth: true
            }
          },
          {
            path: 'coupons',
            name: 'MarketingCoupons',
            component: () => import('@/views/merchant/crm/marketing/coupons/index.vue'),
            meta: {
              title: '优惠券管理',
              requiresAuth: true
            }
          },
          {
            path: 'coupons/edit',
            name: 'MarketingCouponEdit',
            component: () => import('@/views/merchant/crm/marketing/coupons/edit.vue'),
            meta: {
              title: '编辑优惠券',
              requiresAuth: true
            }
          },
          {
            path: 'stats',
            name: 'MarketingStats',
            component: () => import('@/views/merchant/crm/marketing/stats/index.vue'),
            meta: {
              title: '营销统计',
              requiresAuth: true
            }
          }
        ]
      }
    ]
  }
]

export default CRMRoutes
