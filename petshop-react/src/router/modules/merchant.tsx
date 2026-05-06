import type { RouteObject } from '../types'
import { lazy } from 'react'

const HomePage = lazy(() => import('../../views/merchant/HomePage'))
const ShopManage = lazy(() => import('../../views/merchant/ShopManage'))
const ServiceManage = lazy(() => import('../../views/merchant/ServiceManage'))
const ProductManage = lazy(() => import('../../views/merchant/ProductManage'))
const AppointmentManage = lazy(() => import('../../views/merchant/AppointmentManage'))
const OrderManage = lazy(() => import('../../views/merchant/OrderManage'))
const StaffManage = lazy(() => import('../../views/merchant/StaffManage'))
const StatsOverview = lazy(() => import('../../views/merchant/StatsOverview'))
const FinanceManage = lazy(() => import('../../views/merchant/FinanceManage'))
const Settings = lazy(() => import('../../views/merchant/Settings'))

const CRMIndex = lazy(() => import('../../views/merchant/crm/index'))
const CRMCustomers = lazy(() => import('../../views/merchant/crm/customers/index'))
const CRMCustomerDetail = lazy(() => import('../../views/merchant/crm/customers/detail'))
const CRMCustomerEdit = lazy(() => import('../../views/merchant/crm/customers/edit'))
const CRMFollowups = lazy(() => import('../../views/merchant/crm/followups/index'))
const CRMLevels = lazy(() => import('../../views/merchant/crm/levels/index'))
const CRMMembers = lazy(() => import('../../views/merchant/crm/members/index'))
const CRMMemberDetail = lazy(() => import('../../views/merchant/crm/members/detail'))
const CRMMemberEdit = lazy(() => import('../../views/merchant/crm/members/edit'))
const CRMMemberExpiring = lazy(() => import('../../views/merchant/crm/members/expiring'))
const CRMTags = lazy(() => import('../../views/merchant/crm/tags/index'))
const CRMPoints = lazy(() => import('../../views/merchant/crm/points/index'))
const CRMRepurchase = lazy(() => import('../../views/merchant/crm/repurchase/index'))
const CRMRepurchaseAnalysis = lazy(() => import('../../views/merchant/crm/repurchase/analysis/index'))
const CRMRepurchaseRecommendation = lazy(() => import('../../views/merchant/crm/repurchase/recommendation/index'))
const CRMRepurchaseReferrals = lazy(() => import('../../views/merchant/crm/repurchase/referrals/index'))
const CRMRepurchaseReminder = lazy(() => import('../../views/merchant/crm/repurchase/reminder/index'))
const CRMRepurchaseReminders = lazy(() => import('../../views/merchant/crm/repurchase/reminders/index'))
const CRMServiceComplaints = lazy(() => import('../../views/merchant/crm/service/complaints/index'))
const CRMServiceRequests = lazy(() => import('../../views/merchant/crm/service/requests/index'))
const CRMServiceRequestDetail = lazy(() => import('../../views/merchant/crm/service/requests/detail'))
const CRMServiceSatisfaction = lazy(() => import('../../views/merchant/crm/service/satisfaction/index'))
const CRMServiceSurveys = lazy(() => import('../../views/merchant/crm/service/surveys/index'))
const CRMMarketingCampaigns = lazy(() => import('../../views/merchant/crm/marketing/campaigns/index'))
const CRMMarketingCoupons = lazy(() => import('../../views/merchant/crm/marketing/coupons/index'))
const CRMMarketingPromotions = lazy(() => import('../../views/merchant/crm/marketing/promotions/index'))
const CRMMarketingStats = lazy(() => import('../../views/merchant/crm/marketing/stats/index'))

const ERPIndex = lazy(() => import('../../views/merchant/erp/finance/index'))
const ERPCost = lazy(() => import('../../views/merchant/erp/finance/cost'))
const ERPExpense = lazy(() => import('../../views/merchant/erp/finance/expense'))
const ERPInvoice = lazy(() => import('../../views/merchant/erp/finance/invoice'))
const ERPProfit = lazy(() => import('../../views/merchant/erp/finance/profit'))
const ERPReconciliation = lazy(() => import('../../views/merchant/erp/finance/reconciliation'))
const ERPReports = lazy(() => import('../../views/merchant/erp/finance/reports'))
const ERPInventory = lazy(() => import('../../views/merchant/erp/inventory/index'))
const ERPInventoryInRecords = lazy(() => import('../../views/merchant/erp/inventory/in-records'))
const ERPInventoryOutRecords = lazy(() => import('../../views/merchant/erp/inventory/out-records'))
const ERPInventoryTransfer = lazy(() => import('../../views/merchant/erp/inventory/transfer'))
const ERPInventoryWarning = lazy(() => import('../../views/merchant/erp/inventory/warning'))
const ERPPurchase = lazy(() => import('../../views/merchant/erp/purchase/index'))
const ERPPurchasePlan = lazy(() => import('../../views/merchant/erp/purchase/plan'))
const ERPPurchaseSuppliers = lazy(() => import('../../views/merchant/erp/purchase/suppliers'))
const ERPSales = lazy(() => import('../../views/merchant/erp/sales/index'))
const ERPSalesAnalysis = lazy(() => import('../../views/merchant/erp/sales/analysis'))
const ERPWarehouse = lazy(() => import('../../views/merchant/erp/warehouse/index'))
const ERPWarehouseLocation = lazy(() => import('../../views/merchant/erp/warehouse/location'))
const ERPWarehouseColdChain = lazy(() => import('../../views/merchant/erp/warehouse/cold-chain'))

const OAIndex = lazy(() => import('../../views/merchant/oa/approvals/index'))
const OAApprovals = lazy(() => import('../../views/merchant/oa/approvals/index'))
const OADocuments = lazy(() => import('../../views/merchant/oa/documents/index'))
const OAMaterials = lazy(() => import('../../views/merchant/oa/materials/index'))
const OAMeetings = lazy(() => import('../../views/merchant/oa/meetings/index'))
const OAStatistics = lazy(() => import('../../views/merchant/oa/statistics/index'))
const OATasks = lazy(() => import('../../views/merchant/oa/tasks/index'))

const PMSIndex = lazy(() => import('../../views/merchant/pms/service-items/index'))
const PMSServiceItems = lazy(() => import('../../views/merchant/pms/service-items/index'))
const PMSServiceItemsEdit = lazy(() => import('../../views/merchant/pms/service-items/edit'))
const PMSServicePackage = lazy(() => import('../../views/merchant/pms/service-package/index'))
const PMSServiceProcess = lazy(() => import('../../views/merchant/pms/service-process/index'))
const PMSServiceQuality = lazy(() => import('../../views/merchant/pms/service-quality/index'))
const PMSServiceRecords = lazy(() => import('../../views/merchant/pms/service-records/index'))
const PMSServiceStandard = lazy(() => import('../../views/merchant/pms/service-standard/index'))
const PMSTechnicians = lazy(() => import('../../views/merchant/pms/technicians/index'))
const PMSAnalysis = lazy(() => import('../../views/merchant/pms/analysis/index'))

export const merchantRoutes: RouteObject = {
  path: '/merchant',
  meta: {
    title: '商家端',
    requiresAuth: true,
    roles: ['merchant']
  },
  children: [
    {
      path: '',
      element: <HomePage />,
      meta: {
        title: '商家首页',
        icon: 'HomeOutlined',
        requiresAuth: false
      }
    },
    {
      path: 'shop',
      element: <ShopManage />,
      meta: {
        title: '店铺管理',
        icon: 'ShopOutlined'
      }
    },
    {
      path: 'services',
      element: <ServiceManage />,
      meta: {
        title: '服务管理',
        icon: 'ToolOutlined'
      }
    },
    {
      path: 'products',
      element: <ProductManage />,
      meta: {
        title: '商品管理',
        icon: 'ShoppingOutlined'
      }
    },
    {
      path: 'appointments',
      element: <AppointmentManage />,
      meta: {
        title: '预约管理',
        icon: 'CalendarOutlined'
      }
    },
    {
      path: 'orders',
      element: <OrderManage />,
      meta: {
        title: '订单管理',
        icon: 'FileTextOutlined'
      }
    },
    {
      path: 'staff',
      element: <StaffManage />,
      meta: {
        title: '员工管理',
        icon: 'TeamOutlined'
      }
    },
    {
      path: 'stats',
      element: <StatsOverview />,
      meta: {
        title: '数据统计',
        icon: 'BarChartOutlined'
      }
    },
    {
      path: 'finance',
      element: <FinanceManage />,
      meta: {
        title: '财务管理',
        icon: 'DollarOutlined'
      }
    },
    {
      path: 'settings',
      element: <Settings />,
      meta: {
        title: '设置',
        icon: 'SettingOutlined'
      }
    },
    {
      path: 'crm',
      meta: {
        title: 'CRM 客户管理',
        icon: 'TeamOutlined'
      },
      children: [
        {
          path: '',
          element: <CRMIndex />,
          meta: {
            title: 'CRM 首页'
          }
        },
        {
          path: 'customers',
          children: [
            {
              path: '',
              element: <CRMCustomers />,
              meta: {
                title: '客户列表'
              }
            },
            {
              path: 'detail/:id',
              element: <CRMCustomerDetail />,
              meta: {
                title: '客户详情'
              }
            },
            {
              path: 'edit/:id',
              element: <CRMCustomerEdit />,
              meta: {
                title: '客户编辑'
              }
            }
          ]
        },
        {
          path: 'members',
          children: [
            {
              path: '',
              element: <CRMMembers />,
              meta: {
                title: '会员列表'
              }
            },
            {
              path: 'detail/:id',
              element: <CRMMemberDetail />,
              meta: {
                title: '会员详情'
              }
            },
            {
              path: 'edit/:id',
              element: <CRMMemberEdit />,
              meta: {
                title: '会员编辑'
              }
            },
            {
              path: 'expiring',
              element: <CRMMemberExpiring />,
              meta: {
                title: '即将到期会员'
              }
            }
          ]
        },
        {
          path: 'tags',
          element: <CRMTags />,
          meta: {
            title: '标签管理'
          }
        },
        {
          path: 'levels',
          element: <CRMLevels />,
          meta: {
            title: '等级管理'
          }
        },
        {
          path: 'points',
          element: <CRMPoints />,
          meta: {
            title: '积分管理'
          }
        },
        {
          path: 'followups',
          element: <CRMFollowups />,
          meta: {
            title: '跟进记录'
          }
        },
        {
          path: 'repurchase',
          children: [
            {
              path: '',
              element: <CRMRepurchase />,
              meta: {
                title: '复购管理'
              }
            },
            {
              path: 'analysis',
              element: <CRMRepurchaseAnalysis />,
              meta: {
                title: '复购分析'
              }
            },
            {
              path: 'recommendation',
              element: <CRMRepurchaseRecommendation />,
              meta: {
                title: '推荐管理'
              }
            },
            {
              path: 'referrals',
              element: <CRMRepurchaseReferrals />,
              meta: {
                title: '推荐管理'
              }
            },
            {
              path: 'reminder',
              element: <CRMRepurchaseReminder />,
              meta: {
                title: '复购提醒'
              }
            },
            {
              path: 'reminders',
              element: <CRMRepurchaseReminders />,
              meta: {
                title: '提醒列表'
              }
            }
          ]
        },
        {
          path: 'service',
          children: [
            {
              path: 'requests',
              children: [
                {
                  path: '',
                  element: <CRMServiceRequests />,
                  meta: {
                    title: '服务请求'
                  }
                },
                {
                  path: 'detail/:id',
                  element: <CRMServiceRequestDetail />,
                  meta: {
                    title: '请求详情'
                  }
                }
              ]
            },
            {
              path: 'complaints',
              element: <CRMServiceComplaints />,
              meta: {
                title: '投诉处理'
              }
            },
            {
              path: 'satisfaction',
              element: <CRMServiceSatisfaction />,
              meta: {
                title: '满意度调查'
              }
            },
            {
              path: 'surveys',
              element: <CRMServiceSurveys />,
              meta: {
                title: '调查问卷'
              }
            }
          ]
        },
        {
          path: 'marketing',
          children: [
            {
              path: 'campaigns',
              element: <CRMMarketingCampaigns />,
              meta: {
                title: '营销活动'
              }
            },
            {
              path: 'coupons',
              element: <CRMMarketingCoupons />,
              meta: {
                title: '优惠券管理'
              }
            },
            {
              path: 'promotions',
              element: <CRMMarketingPromotions />,
              meta: {
                title: '促销活动'
              }
            },
            {
              path: 'stats',
              element: <CRMMarketingStats />,
              meta: {
                title: '营销统计'
              }
            }
          ]
        }
      ]
    },
    {
      path: 'erp',
      meta: {
        title: 'ERP 系统',
        icon: 'SettingOutlined'
      },
      children: [
        {
          path: 'finance',
          children: [
            {
              path: '',
              element: <ERPIndex />,
              meta: {
                title: '财务管理'
              }
            },
            {
              path: 'cost',
              element: <ERPCost />,
              meta: {
                title: '成本管理'
              }
            },
            {
              path: 'expense',
              element: <ERPExpense />,
              meta: {
                title: '费用管理'
              }
            },
            {
              path: 'invoice',
              element: <ERPInvoice />,
              meta: {
                title: '发票管理'
              }
            },
            {
              path: 'profit',
              element: <ERPProfit />,
              meta: {
                title: '利润统计'
              }
            },
            {
              path: 'reconciliation',
              element: <ERPReconciliation />,
              meta: {
                title: '对账管理'
              }
            },
            {
              path: 'reports',
              element: <ERPReports />,
              meta: {
                title: '财务报表'
              }
            }
          ]
        },
        {
          path: 'inventory',
          children: [
            {
              path: '',
              element: <ERPInventory />,
              meta: {
                title: '库存管理'
              }
            },
            {
              path: 'in-records',
              element: <ERPInventoryInRecords />,
              meta: {
                title: '入库记录'
              }
            },
            {
              path: 'out-records',
              element: <ERPInventoryOutRecords />,
              meta: {
                title: '出库记录'
              }
            },
            {
              path: 'transfer',
              element: <ERPInventoryTransfer />,
              meta: {
                title: '库存调拨'
              }
            },
            {
              path: 'warning',
              element: <ERPInventoryWarning />,
              meta: {
                title: '库存预警'
              }
            }
          ]
        },
        {
          path: 'purchase',
          children: [
            {
              path: '',
              element: <ERPPurchase />,
              meta: {
                title: '采购管理'
              }
            },
            {
              path: 'plan',
              element: <ERPPurchasePlan />,
              meta: {
                title: '采购计划'
              }
            },
            {
              path: 'suppliers',
              element: <ERPPurchaseSuppliers />,
              meta: {
                title: '供应商管理'
              }
            }
          ]
        },
        {
          path: 'sales',
          children: [
            {
              path: '',
              element: <ERPSales />,
              meta: {
                title: '销售管理'
              }
            },
            {
              path: 'analysis',
              element: <ERPSalesAnalysis />,
              meta: {
                title: '销售分析'
              }
            }
          ]
        },
        {
          path: 'warehouse',
          children: [
            {
              path: '',
              element: <ERPWarehouse />,
              meta: {
                title: '仓库管理'
              }
            },
            {
              path: 'location',
              element: <ERPWarehouseLocation />,
              meta: {
                title: '库位管理'
              }
            },
            {
              path: 'cold-chain',
              element: <ERPWarehouseColdChain />,
              meta: {
                title: '冷链管理'
              }
            }
          ]
        }
      ]
    },
    {
      path: 'oa',
      meta: {
        title: 'OA 办公',
        icon: 'FileOutlined'
      },
      children: [
        {
          path: 'approvals',
          element: <OAApprovals />,
          meta: {
            title: '审批管理'
          }
        },
        {
          path: 'documents',
          element: <OADocuments />,
          meta: {
            title: '文档管理'
          }
        },
        {
          path: 'materials',
          element: <OAMaterials />,
          meta: {
            title: '资料管理'
          }
        },
        {
          path: 'meetings',
          element: <OAMeetings />,
          meta: {
            title: '会议管理'
          }
        },
        {
          path: 'tasks',
          element: <OATasks />,
          meta: {
            title: '任务管理'
          }
        },
        {
          path: 'statistics',
          element: <OAStatistics />,
          meta: {
            title: '统计报表'
          }
        }
      ]
    },
    {
      path: 'pms',
      meta: {
        title: 'PMS 服务管理',
        icon: 'ToolOutlined'
      },
      children: [
        {
          path: 'service-items',
          children: [
            {
              path: '',
              element: <PMSServiceItems />,
              meta: {
                title: '服务项目'
              }
            },
            {
              path: 'edit/:id?',
              element: <PMSServiceItemsEdit />,
              meta: {
                title: '编辑服务项目'
              }
            }
          ]
        },
        {
          path: 'service-package',
          element: <PMSServicePackage />,
          meta: {
            title: '服务套餐'
          }
        },
        {
          path: 'service-process',
          element: <PMSServiceProcess />,
          meta: {
            title: '服务流程'
          }
        },
        {
          path: 'service-quality',
          element: <PMSServiceQuality />,
          meta: {
            title: '服务质量'
          }
        },
        {
          path: 'service-records',
          element: <PMSServiceRecords />,
          meta: {
            title: '服务记录'
          }
        },
        {
          path: 'service-standard',
          element: <PMSServiceStandard />,
          meta: {
            title: '服务标准'
          }
        },
        {
          path: 'technicians',
          element: <PMSTechnicians />,
          meta: {
            title: '技师管理'
          }
        },
        {
          path: 'analysis',
          element: <PMSAnalysis />,
          meta: {
            title: '服务分析'
          }
        }
      ]
    }
  ]
}

export default merchantRoutes
