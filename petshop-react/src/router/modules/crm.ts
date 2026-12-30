import type { VueRouteRecord } from '../types'

const CRMRoutes: VueRouteRecord[] = [
  {
    path: '/admin/crm',
    name: 'AdminCRM',
    redirect: '/admin/crm/users',
    meta: {
      title: 'CRM 客户管理',
      requiresAuth: true
    },
    children: [
      {
        path: 'users',
        name: 'AdminCRMUsers',
        redirect: '/admin/crm/users',
        meta: {
          title: '用户管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'admin-crm-users',
            component: "@/views/admin/crm/user-management/index.vue",
            meta: {
              title: '用户列表',
              requiresAuth: true
            }
          },
          {
            path: ':id',
            name: 'admin-crm-users-detail',
            component: "@/views/admin/crm/user-management/detail.vue",
            meta: {
              title: '用户详情',
              requiresAuth: true
            }
          },
          {
            path: 'risks',
            name: 'admin-crm-users-risks',
            component: "@/views/admin/crm/user-management/risk.vue",
            meta: {
              title: '用户风险',
              requiresAuth: true
            }
          },
          {
            path: 'churn',
            name: 'admin-crm-users-churn',
            component: "@/views/admin/crm/user-management/churn.vue",
            meta: {
              title: '流失预警',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'member-management',
        name: 'AdminCRMMemberManagement',
        redirect: '/admin/crm/member-management',
        meta: {
          title: '会员管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'admin-crm-member-management',
            component: "@/views/admin/crm/member-management/index.vue",
            meta: {
              title: '会员列表',
              requiresAuth: true
            }
          },
          {
            path: 'level',
            name: 'admin-crm-member-level',
            component: "@/views/admin/crm/member-management/level.vue",
            meta: {
              title: '等级管理',
              requiresAuth: true
            }
          },
          {
            path: 'statistics',
            name: 'admin-crm-member-statistics',
            component: "@/views/admin/crm/member-management/statistics.vue",
            meta: {
              title: '会员统计',
              requiresAuth: true
            }
          },
          {
            path: 'complaints',
            name: 'admin-crm-member-complaints',
            component: "@/views/admin/crm/member-management/complaints.vue",
            meta: {
              title: '投诉处理',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'marketing',
        name: 'AdminCRMMarketing',
        redirect: '/admin/crm/marketing/campaigns',
        meta: {
          title: '营销管理',
          requiresAuth: true
        },
        children: [
          {
            path: 'campaigns',
            name: 'admin-crm-marketing-campaigns',
            component: "@/views/admin/crm/marketing/campaigns.vue",
            meta: {
              title: '营销活动',
              requiresAuth: true
            }
          },
          {
            path: 'campaign-edit',
            name: 'admin-crm-marketing-campaign-edit',
            component: "@/views/admin/crm/marketing/campaign-edit.vue",
            meta: {
              title: '活动编辑',
              requiresAuth: true
            }
          },
          {
            path: 'coupons',
            name: 'admin-crm-marketing-coupons',
            component: "@/views/admin/crm/marketing/coupons.vue",
            meta: {
              title: '优惠券管理',
              requiresAuth: true
            }
          },
          {
            path: 'analytics',
            name: 'admin-crm-marketing-analytics',
            component: "@/views/admin/crm/marketing/analytics.vue",
            meta: {
              title: '营销效果分析',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'service',
        name: 'AdminCRMService',
        redirect: '/admin/crm/service/tickets',
        meta: {
          title: '客户服务',
          requiresAuth: true
        },
        children: [
          {
            path: 'tickets',
            name: 'admin-crm-tickets',
            component: "@/views/admin/crm/customer-service/tickets.vue",
            meta: {
              title: '客服工单',
              requiresAuth: true
            }
          },
          {
            path: 'tickets/:id',
            name: 'admin-crm-ticket-detail',
            component: "@/views/admin/crm/customer-service/ticket-detail.vue",
            meta: {
              title: '工单详情',
              requiresAuth: true
            }
          },
          {
            path: 'agents',
            name: 'admin-crm-agents',
            component: "@/views/admin/crm/customer-service/agents.vue",
            meta: {
              title: '客服团队',
              requiresAuth: true
            }
          },
          {
            path: 'performance',
            name: 'admin-crm-performance',
            component: "@/views/admin/crm/customer-service/performance.vue",
            meta: {
              title: '客服绩效',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'reputation',
        name: 'AdminCRMReputation',
        redirect: '/admin/crm/reputation/reviews',
        meta: {
          title: '口碑管理',
          requiresAuth: true
        },
        children: [
          {
            path: 'reviews',
            name: 'admin-crm-reviews',
            component: "@/views/admin/crm/reputation/reviews.vue",
            meta: {
              title: '评价管理',
              requiresAuth: true
            }
          },
          {
            path: 'statistics',
            name: 'admin-crm-statistics',
            component: "@/views/admin/crm/reputation/statistics.vue",
            meta: {
              title: '口碑统计',
              requiresAuth: true
            }
          },
          {
            path: 'incentives',
            name: 'admin-crm-incentives',
            component: "@/views/admin/crm/reputation/incentives.vue",
            meta: {
              title: '好评激励',
              requiresAuth: true
            }
          }
        ]
      }
    ]
  },
  {
    path: '/merchant/crm',
    name: 'MerchantCRM',
    redirect: '/merchant/crm/dashboard',
    meta: {
      title: 'CRM 客户管理',
      requiresAuth: true,
      icon: 'data-analysis'
    },
    children: [
      {
        path: 'dashboard',
        name: 'CRMDashboard',
        component: "@/views/merchant/crm/dashboard/index.vue",
        meta: {
          title: 'CRM 数据看板',
          requiresAuth: true
        }
      },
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
            component: "@/views/merchant/crm/customers/index.vue",
            meta: {
              title: '客户列表',
              requiresAuth: true
            }
          },
          {
            path: 'detail',
            name: 'CRMCustomerDetail',
            component: "@/views/merchant/crm/customers/detail.vue",
            meta: {
              title: '客户详情',
              requiresAuth: true
            }
          },
          {
            path: 'edit',
            name: 'CRMCustomerEdit',
            component: "@/views/merchant/crm/customers/edit.vue",
            meta: {
              title: '客户编辑',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'members',
        name: 'CRMMembers',
        redirect: '/merchant/crm/members',
        meta: {
          title: '会员管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'CRMMembersList',
            component: "@/views/merchant/crm/members/index.vue",
            meta: {
              title: '会员列表',
              requiresAuth: true
            }
          },
          {
            path: 'detail/:id?',
            name: 'CRMMemberDetail',
            component: "@/views/merchant/crm/members/detail.vue",
            meta: {
              title: '会员详情',
              requiresAuth: true
            }
          },
          {
            path: 'edit/:id?',
            name: 'CRMMemberEdit',
            component: "@/views/merchant/crm/members/edit.vue",
            meta: {
              title: '会员编辑',
              requiresAuth: true
            }
          },
          {
            path: 'expiring',
            name: 'CRMMembersExpiring',
            component: "@/views/merchant/crm/members/expiring.vue",
            meta: {
              title: '即将过期',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'levels',
        name: 'CRMLevels',
        component: "@/views/merchant/crm/levels/index.vue",
        meta: {
          title: '会员等级',
          requiresAuth: true
        }
      },
      {
        path: 'points',
        name: 'CRMPoints',
        component: "@/views/merchant/crm/points/index.vue",
        meta: {
          title: '积分管理',
          requiresAuth: true
        }
      },
      {
        path: 'tags',
        name: 'CRMTags',
        component: "@/views/merchant/crm/tags/index.vue",
        meta: {
          title: '标签管理',
          requiresAuth: true
        }
      },
      {
        path: 'followups',
        name: 'CRMFollowups',
        component: "@/views/merchant/crm/followups/index.vue",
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
            component: "@/views/merchant/crm/marketing/campaigns/index.vue",
            meta: {
              title: '营销活动',
              requiresAuth: true
            }
          },
          {
            path: 'campaigns/edit',
            name: 'MarketingCampaignEdit',
            component: "@/views/merchant/crm/marketing/campaigns/edit.vue",
            meta: {
              title: '编辑活动',
              requiresAuth: true
            }
          },
          {
            path: 'coupons',
            name: 'MarketingCoupons',
            component: "@/views/merchant/crm/marketing/coupons/index.vue",
            meta: {
              title: '优惠券管理',
              requiresAuth: true
            }
          },
          {
            path: 'coupons/edit',
            name: 'MarketingCouponEdit',
            component: "@/views/merchant/crm/marketing/coupons/edit.vue",
            meta: {
              title: '编辑优惠券',
              requiresAuth: true
            }
          },
          {
            path: 'stats',
            name: 'MarketingStats',
            component: "@/views/merchant/crm/marketing/stats/index.vue",
            meta: {
              title: '营销统计',
              requiresAuth: true
            }
          },
          {
            path: 'promotions',
            name: 'MarketingPromotions',
            component: "@/views/merchant/crm/marketing/promotions/index.vue",
            meta: {
              title: '促销活动',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'service',
        name: 'CRMService',
        redirect: '/merchant/crm/service/requests',
        meta: {
          title: '客户服务',
          requiresAuth: true
        },
        children: [
          {
            path: 'requests',
            name: 'CRMServiceRequests',
            component: "@/views/merchant/crm/service/requests/index.vue",
            meta: {
              title: '服务请求',
              requiresAuth: true
            }
          },
          {
            path: 'requests/:id',
            name: 'CRMServiceRequestDetail',
            component: "@/views/merchant/crm/service/requests/detail.vue",
            meta: {
              title: '服务请求详情',
              requiresAuth: true
            }
          },
          {
            path: 'satisfaction',
            name: 'CRMSatisfaction',
            component: "@/views/merchant/crm/service/satisfaction/index.vue",
            meta: {
              title: '满意度调查',
              requiresAuth: true
            }
          },
          {
            path: 'complaints',
            name: 'CRMComplaints',
            component: "@/views/merchant/crm/service/complaints/index.vue",
            meta: {
              title: '投诉处理',
              requiresAuth: true
            }
          },
          {
            path: 'surveys',
            name: 'CRMSurveys',
            component: "@/views/merchant/crm/service/surveys/index.vue",
            meta: {
              title: '调查问卷',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'repurchase',
        name: 'CRMRepurchase',
        redirect: '/merchant/crm/repurchase/analysis',
        meta: {
          title: '复购管理',
          requiresAuth: true
        },
        children: [
          {
            path: 'analysis',
            name: 'CRMRepurchaseAnalysis',
            component: "@/views/merchant/crm/repurchase/analysis/index.vue",
            meta: {
              title: '复购分析',
              requiresAuth: true
            }
          },
          {
            path: 'reminder',
            name: 'CRMRepurchaseReminder',
            component: "@/views/merchant/crm/repurchase/reminder/index.vue",
            meta: {
              title: '复购提醒',
              requiresAuth: true
            }
          },
          {
            path: 'recommendation',
            name: 'CRMRepurchaseRecommendation',
            component: "@/views/merchant/crm/repurchase/recommendation/index.vue",
            meta: {
              title: '推荐管理',
              requiresAuth: true
            }
          },
          {
            path: 'referrals',
            name: 'CRMRepurchaseReferrals',
            component: "@/views/merchant/crm/repurchase/referrals/index.vue",
            meta: {
              title: '推荐奖励',
              requiresAuth: true
            }
          },
          {
            path: 'reminders',
            name: 'CRMRepurchaseReminders',
            component: "@/views/merchant/crm/repurchase/reminders/index.vue",
            meta: {
              title: '提醒记录',
              requiresAuth: true
            }
          }
        ]
      }
    ]
  }
]

export default CRMRoutes
