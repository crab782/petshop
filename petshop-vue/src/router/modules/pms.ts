import type { RouteRecordRaw } from 'vue-router'

const PMSRoutes: RouteRecordRaw[] = [
  {
    path: '/merchant/pms',
    name: 'MerchantPMS',
    redirect: '/merchant/pms/service-items',
    meta: {
      title: 'PMS 服务管理',
      requiresAuth: true,
      role: 'merchant'
    },
    children: [
      {
        path: 'service-items',
        name: 'pms-service-items',
        redirect: '/merchant/pms/service-items',
        meta: {
          title: '服务项目管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'pms-service-items-list',
            component: () => import('@/views/merchant/pms/service-items/index.vue'),
            meta: {
              title: '服务项目列表',
              requiresAuth: true
            }
          },
          {
            path: 'edit',
            name: 'pms-service-items-edit',
            component: () => import('@/views/merchant/pms/service-items/edit.vue'),
            meta: {
              title: '编辑服务项目',
              requiresAuth: true
            }
          },
          {
            path: 'process',
            name: 'pms-service-process',
            component: () => import('@/views/merchant/pms/service-process/index.vue'),
            meta: {
              title: '服务流程管理',
              requiresAuth: true
            }
          },
          {
            path: 'standard',
            name: 'pms-service-standard',
            component: () => import('@/views/merchant/pms/service-standard/index.vue'),
            meta: {
              title: '服务标准管理',
              requiresAuth: true
            }
          },
          {
            path: 'package',
            name: 'pms-service-package',
            component: () => import('@/views/merchant/pms/service-package/index.vue'),
            meta: {
              title: '服务套餐管理',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'appointments',
        name: 'pms-appointments',
        redirect: '/merchant/pms/appointments',
        meta: {
          title: '预约管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'pms-appointments-list',
            component: () => import('@/views/merchant/pms/appointments/index.vue'),
            meta: {
              title: '预约列表',
              requiresAuth: true
            }
          },
          {
            path: 'calendar',
            name: 'pms-appointments-calendar',
            component: () => import('@/views/merchant/pms/appointments/calendar.vue'),
            meta: {
              title: '预约日历',
              requiresAuth: true
            }
          },
          {
            path: 'edit/:id?',
            name: 'pms-appointments-edit',
            component: () => import('@/views/merchant/pms/appointments/edit.vue'),
            meta: {
              title: '预约编辑',
              requiresAuth: true
            }
          },
          {
            path: 'queue',
            name: 'pms-appointments-queue',
            component: () => import('@/views/merchant/pms/appointments/queue.vue'),
            meta: {
              title: '预约排队',
              requiresAuth: true
            }
          },
          {
            path: 'allocation',
            name: 'pms-appointments-allocation',
            component: () => import('@/views/merchant/pms/appointments/allocation.vue'),
            meta: {
              title: '预约分配',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'service-records',
        name: 'pms-service-records',
        redirect: '/merchant/pms/service-records',
        meta: {
          title: '服务过程管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'pms-service-records-list',
            component: () => import('@/views/merchant/pms/service-records/index.vue'),
            meta: {
              title: '服务记录列表',
              requiresAuth: true
            }
          },
          {
            path: ':id',
            name: 'pms-service-records-detail',
            component: () => import('@/views/merchant/pms/service-records/detail.vue'),
            meta: {
              title: '服务记录详情',
              requiresAuth: true
            }
          },
          {
            path: 'feedback',
            name: 'pms-service-feedback',
            component: () => import('@/views/merchant/pms/service-feedback/index.vue'),
            meta: {
              title: '服务反馈',
              requiresAuth: true
            }
          },
          {
            path: 'quality',
            name: 'pms-service-quality',
            component: () => import('@/views/merchant/pms/service-quality/index.vue'),
            meta: {
              title: '质量监控',
              requiresAuth: true
            }
          },
          {
            path: 'exceptions',
            name: 'pms-service-exceptions',
            component: () => import('@/views/merchant/pms/service-exceptions/index.vue'),
            meta: {
              title: '服务异常',
              requiresAuth: true
            }
          },
          {
            path: 'process-monitor',
            name: 'pms-service-process-monitor',
            component: () => import('@/views/merchant/pms/service-process-monitor/index.vue'),
            meta: {
              title: '服务过程监控',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'technicians',
        name: 'pms-technicians',
        redirect: '/merchant/pms/technicians',
        meta: {
          title: '技师管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'pms-technicians-list',
            component: () => import('@/views/merchant/pms/technicians/index.vue'),
            meta: {
              title: '技师列表',
              requiresAuth: true
            }
          },
          {
            path: 'edit',
            name: 'pms-technicians-edit',
            component: () => import('@/views/merchant/pms/technicians/edit.vue'),
            meta: {
              title: '技师编辑',
              requiresAuth: true
            }
          },
          {
            path: 'schedule',
            name: 'pms-technicians-schedule',
            component: () => import('@/views/merchant/pms/technicians/schedule/index.vue'),
            meta: {
              title: '排班管理',
              requiresAuth: true
            }
          },
          {
            path: 'schedule/stats',
            name: 'pms-technicians-schedule-stats',
            component: () => import('@/views/merchant/pms/technicians/schedule/stats.vue'),
            meta: {
              title: '排班统计',
              requiresAuth: true
            }
          },
          {
            path: 'leave',
            name: 'pms-technicians-leave',
            component: () => import('@/views/merchant/pms/technicians/leave/index.vue'),
            meta: {
              title: '请假管理',
              requiresAuth: true
            }
          },
          {
            path: 'assessment',
            name: 'pms-technicians-assessment',
            component: () => import('@/views/merchant/pms/technicians/assessment.vue'),
            meta: {
              title: '考核管理',
              requiresAuth: true
            }
          },
          {
            path: 'commission',
            name: 'pms-technicians-commission',
            component: () => import('@/views/merchant/pms/technicians/commission.vue'),
            meta: {
              title: '佣金管理',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'staff',
        name: 'pms-staff',
        redirect: '/merchant/pms/staff',
        meta: {
          title: '人员管理',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'pms-staff-list',
            component: () => import('@/views/merchant/staff/index.vue'),
            meta: {
              title: '员工列表',
              requiresAuth: true
            }
          },
          {
            path: 'edit',
            name: 'pms-staff-edit',
            component: () => import('@/views/merchant/staff/edit.vue'),
            meta: {
              title: '员工编辑',
              requiresAuth: true
            }
          },
          {
            path: 'detail',
            name: 'pms-staff-detail',
            component: () => import('@/views/merchant/staff/detail.vue'),
            meta: {
              title: '员工详情',
              requiresAuth: true
            }
          },
          {
            path: 'attendance',
            name: 'pms-staff-attendance',
            component: () => import('@/views/merchant/staff/attendance.vue'),
            meta: {
              title: '考勤管理',
              requiresAuth: true
            }
          },
          {
            path: 'salary',
            name: 'pms-staff-salary',
            component: () => import('@/views/merchant/staff/salary.vue'),
            meta: {
              title: '薪资绩效',
              requiresAuth: true
            }
          }
        ]
      },
      {
        path: 'analysis',
        name: 'pms-analysis',
        redirect: '/merchant/pms/analysis',
        meta: {
          title: '数据分析',
          requiresAuth: true
        },
        children: [
          {
            path: '',
            name: 'pms-analysis-overview',
            component: () => import('@/views/merchant/pms/analysis/index.vue'),
            meta: {
              title: '数据分析概览',
              requiresAuth: true
            }
          },
          {
            path: 'service-volume',
            name: 'pms-analysis-service-volume',
            component: () => import('@/views/merchant/pms/analysis/service-volume.vue'),
            meta: {
              title: '服务量分析',
              requiresAuth: true
            }
          },
          {
            path: 'revenue',
            name: 'pms-analysis-revenue',
            component: () => import('@/views/merchant/pms/analysis/revenue.vue'),
            meta: {
              title: '营收分析',
              requiresAuth: true
            }
          },
          {
            path: 'satisfaction',
            name: 'pms-analysis-satisfaction',
            component: () => import('@/views/merchant/pms/analysis/satisfaction.vue'),
            meta: {
              title: '满意度分析',
              requiresAuth: true
            }
          },
          {
            path: 'performance',
            name: 'pms-analysis-performance',
            component: () => import('@/views/merchant/pms/analysis/performance.vue'),
            meta: {
              title: '技师绩效',
              requiresAuth: true
            }
          },
          {
            path: 'popularity',
            name: 'pms-analysis-popularity',
            component: () => import('@/views/merchant/pms/analysis/popularity.vue'),
            meta: {
              title: '项目热度',
              requiresAuth: true
            }
          }
        ]
      }
    ]
  }
]

export default PMSRoutes
