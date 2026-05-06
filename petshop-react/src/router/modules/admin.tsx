import type { RouteObject } from '../types'
import { lazy } from 'react'

const HomePage = lazy(() => import('../../views/admin/HomePage'))
const Dashboard = lazy(() => import('../../views/admin/Dashboard'))
const UserManage = lazy(() => import('../../views/admin/UserManage'))
const MerchantManage = lazy(() => import('../../views/admin/MerchantManage'))
const ServiceManage = lazy(() => import('../../views/admin/ServiceManage'))
const OrderManage = lazy(() => import('../../views/admin/OrderManage'))
const RoleManage = lazy(() => import('../../views/admin/RoleManage'))
const FinanceManage = lazy(() => import('../../views/admin/FinanceManage'))
const StatsOverview = lazy(() => import('../../views/admin/StatsOverview'))
const SystemConfig = lazy(() => import('../../views/admin/SystemConfig'))
const Settings = lazy(() => import('../../views/admin/Settings'))

const ERPSupply = lazy(() => import('../../views/admin/erp/supply/SupplierManagement'))
const ERPPurchase = lazy(() => import('../../views/admin/erp/supply/PurchaseManagement'))
const ERPLogistics = lazy(() => import('../../views/admin/erp/supply/LogisticsManagement'))
const ERPColdChain = lazy(() => import('../../views/admin/erp/supply/ColdChainManagement'))
const ERPShopQualification = lazy(() => import('../../views/admin/erp/shop/ShopQualification'))
const ERPShopLevel = lazy(() => import('../../views/admin/erp/shop/ShopLevel'))
const ERPShopClosure = lazy(() => import('../../views/admin/erp/shop/ShopClosure'))
const ERPShopViolation = lazy(() => import('../../views/admin/erp/shop/ShopViolation'))
const ERPProductAudit = lazy(() => import('../../views/admin/erp/product/ProductAudit'))
const ERPProductCategory = lazy(() => import('../../views/admin/erp/product/ProductCategory'))
const ERPProductPrice = lazy(() => import('../../views/admin/erp/product/ProductPrice'))
const ERPProductQuality = lazy(() => import('../../views/admin/erp/product/ProductQuality'))
const ERPInventoryWarning = lazy(() => import('../../views/admin/erp/inventory/InventoryWarning'))
const ERPInventoryTransfer = lazy(() => import('../../views/admin/erp/inventory/InventoryTransfer'))
const ERPInventorySummary = lazy(() => import('../../views/admin/erp/inventory/InventorySummary'))
const ERPExpiringInventory = lazy(() => import('../../views/admin/erp/inventory/ExpiringInventory'))
const ERPSlowMovingInventory = lazy(() => import('../../views/admin/erp/inventory/SlowMovingInventory'))
const ERPFinancialStatement = lazy(() => import('../../views/admin/erp/finance/FinancialStatement'))
const ERPRevenueStatistics = lazy(() => import('../../views/admin/erp/finance/RevenueStatistics'))
const ERPRefundManagement = lazy(() => import('../../views/admin/erp/finance/RefundManagement'))
const ERPDepositManagement = lazy(() => import('../../views/admin/erp/finance/DepositManagement'))
const ERPCommissionSettlement = lazy(() => import('../../views/admin/erp/finance/CommissionSettlement'))

const PMSAppointmentOverview = lazy(() => import('../../views/admin/pms/appointment/AppointmentOverview'))
const PMSAppointmentMonitor = lazy(() => import('../../views/admin/pms/appointment/AppointmentMonitor'))
const PMSAppointmentException = lazy(() => import('../../views/admin/pms/appointment/AppointmentException'))
const PMSAppointmentResource = lazy(() => import('../../views/admin/pms/appointment/AppointmentResource'))
const PMSProjectList = lazy(() => import('../../views/admin/pms/project/ProjectList'))
const PMSProjectEdit = lazy(() => import('../../views/admin/pms/project/ProjectEdit'))
const PMSProjectMonitor = lazy(() => import('../../views/admin/pms/project/ProjectMonitor'))
const PMSProjectStatistics = lazy(() => import('../../views/admin/pms/project/ProjectStatistics'))
const PMSQualityException = lazy(() => import('../../views/admin/pms/quality/QualityException'))
const PMSQualityScore = lazy(() => import('../../views/admin/pms/quality/QualityScore'))
const PMSQualityReviewSummary = lazy(() => import('../../views/admin/pms/quality/QualityReviewSummary'))
const PMSQualityStandardOptimize = lazy(() => import('../../views/admin/pms/quality/QualityStandardOptimize'))
const PMSQualityTraining = lazy(() => import('../../views/admin/pms/quality/QualityTraining'))
const PMSServiceAuditList = lazy(() => import('../../views/admin/pms/service/ServiceAuditList'))
const PMSServiceCategory = lazy(() => import('../../views/admin/pms/service/ServiceCategory'))
const PMSServicePriceGuide = lazy(() => import('../../views/admin/pms/service/ServicePriceGuide'))
const PMSServiceQualityMonitor = lazy(() => import('../../views/admin/pms/service/ServiceQualityMonitor'))
const PMSServiceStandard = lazy(() => import('../../views/admin/pms/service/ServiceStandard'))
const PMSServiceSuggestion = lazy(() => import('../../views/admin/pms/service/ServiceSuggestion'))
const PMSServiceViolation = lazy(() => import('../../views/admin/pms/service/ServiceViolation'))

const RiskContentModeration = lazy(() => import('../../views/admin/risk/content/ContentModeration'))
const RiskDataSecurity = lazy(() => import('../../views/admin/risk/data/DataSecurity'))
const RiskQualificationManagement = lazy(() => import('../../views/admin/risk/qualification/QualificationManagement'))
const RiskRuleManagement = lazy(() => import('../../views/admin/risk/rule/RuleManagement'))
const RiskSecurityMonitor = lazy(() => import('../../views/admin/risk/security/SecurityMonitor'))
const RiskTransactionRisk = lazy(() => import('../../views/admin/risk/transaction/TransactionRisk'))
const RiskWarningManagement = lazy(() => import('../../views/admin/risk/warning/WarningManagement'))

export const adminRoutes: RouteObject = {
  path: '/admin',
  meta: {
    title: '平台端',
    requiresAuth: true,
    roles: ['admin']
  },
  children: [
    {
      path: '',
      element: <HomePage />,
      meta: {
        title: '平台首页',
        icon: 'HomeOutlined',
        requiresAuth: false
      }
    },
    {
      path: 'dashboard',
      element: <Dashboard />,
      meta: {
        title: '数据看板',
        icon: 'DashboardOutlined'
      }
    },
    {
      path: 'users',
      element: <UserManage />,
      meta: {
        title: '用户管理',
        icon: 'UserOutlined'
      }
    },
    {
      path: 'merchants',
      element: <MerchantManage />,
      meta: {
        title: '商家管理',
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
      path: 'orders',
      element: <OrderManage />,
      meta: {
        title: '订单管理',
        icon: 'FileTextOutlined'
      }
    },
    {
      path: 'roles',
      element: <RoleManage />,
      meta: {
        title: '角色管理',
        icon: 'TeamOutlined'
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
      path: 'stats',
      element: <StatsOverview />,
      meta: {
        title: '数据统计',
        icon: 'BarChartOutlined'
      }
    },
    {
      path: 'system',
      element: <SystemConfig />,
      meta: {
        title: '系统配置',
        icon: 'SettingOutlined'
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
      path: 'erp',
      meta: {
        title: 'ERP 系统',
        icon: 'SettingOutlined'
      },
      children: [
        {
          path: 'supply',
          children: [
            {
              path: 'suppliers',
              element: <ERPSupply />,
              meta: {
                title: '供应商管理'
              }
            },
            {
              path: 'purchase',
              element: <ERPPurchase />,
              meta: {
                title: '采购管理'
              }
            },
            {
              path: 'logistics',
              element: <ERPLogistics />,
              meta: {
                title: '物流管理'
              }
            },
            {
              path: 'cold-chain',
              element: <ERPColdChain />,
              meta: {
                title: '冷链管理'
              }
            }
          ]
        },
        {
          path: 'shop',
          children: [
            {
              path: 'qualification',
              element: <ERPShopQualification />,
              meta: {
                title: '店铺资质'
              }
            },
            {
              path: 'level',
              element: <ERPShopLevel />,
              meta: {
                title: '店铺等级'
              }
            },
            {
              path: 'closure',
              element: <ERPShopClosure />,
              meta: {
                title: '店铺关闭'
              }
            },
            {
              path: 'violation',
              element: <ERPShopViolation />,
              meta: {
                title: '店铺违规'
              }
            }
          ]
        },
        {
          path: 'product',
          children: [
            {
              path: 'audit',
              element: <ERPProductAudit />,
              meta: {
                title: '商品审核'
              }
            },
            {
              path: 'category',
              element: <ERPProductCategory />,
              meta: {
                title: '商品类目'
              }
            },
            {
              path: 'price',
              element: <ERPProductPrice />,
              meta: {
                title: '商品价格'
              }
            },
            {
              path: 'quality',
              element: <ERPProductQuality />,
              meta: {
                title: '商品质量'
              }
            }
          ]
        },
        {
          path: 'inventory',
          children: [
            {
              path: 'warning',
              element: <ERPInventoryWarning />,
              meta: {
                title: '库存预警'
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
              path: 'summary',
              element: <ERPInventorySummary />,
              meta: {
                title: '库存汇总'
              }
            },
            {
              path: 'expiring',
              element: <ERPExpiringInventory />,
              meta: {
                title: '临期库存'
              }
            },
            {
              path: 'slow-moving',
              element: <ERPSlowMovingInventory />,
              meta: {
                title: '滞销库存'
              }
            }
          ]
        },
        {
          path: 'finance',
          children: [
            {
              path: 'statement',
              element: <ERPFinancialStatement />,
              meta: {
                title: '财务报表'
              }
            },
            {
              path: 'revenue',
              element: <ERPRevenueStatistics />,
              meta: {
                title: '营收统计'
              }
            },
            {
              path: 'refund',
              element: <ERPRefundManagement />,
              meta: {
                title: '退款管理'
              }
            },
            {
              path: 'deposit',
              element: <ERPDepositManagement />,
              meta: {
                title: '保证金管理'
              }
            },
            {
              path: 'commission',
              element: <ERPCommissionSettlement />,
              meta: {
                title: '佣金结算'
              }
            }
          ]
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
          path: 'appointment',
          children: [
            {
              path: 'overview',
              element: <PMSAppointmentOverview />,
              meta: {
                title: '预约概览'
              }
            },
            {
              path: 'monitor',
              element: <PMSAppointmentMonitor />,
              meta: {
                title: '预约监控'
              }
            },
            {
              path: 'exception',
              element: <PMSAppointmentException />,
              meta: {
                title: '预约异常'
              }
            },
            {
              path: 'resource',
              element: <PMSAppointmentResource />,
              meta: {
                title: '预约资源'
              }
            }
          ]
        },
        {
          path: 'project',
          children: [
            {
              path: 'list',
              element: <PMSProjectList />,
              meta: {
                title: '项目列表'
              }
            },
            {
              path: 'edit/:id?',
              element: <PMSProjectEdit />,
              meta: {
                title: '编辑项目'
              }
            },
            {
              path: 'monitor',
              element: <PMSProjectMonitor />,
              meta: {
                title: '项目监控'
              }
            },
            {
              path: 'statistics',
              element: <PMSProjectStatistics />,
              meta: {
                title: '项目统计'
              }
            }
          ]
        },
        {
          path: 'quality',
          children: [
            {
              path: 'exception',
              element: <PMSQualityException />,
              meta: {
                title: '质量异常'
              }
            },
            {
              path: 'score',
              element: <PMSQualityScore />,
              meta: {
                title: '质量评分'
              }
            },
            {
              path: 'review-summary',
              element: <PMSQualityReviewSummary />,
              meta: {
                title: '评价汇总'
              }
            },
            {
              path: 'standard-optimize',
              element: <PMSQualityStandardOptimize />,
              meta: {
                title: '标准优化'
              }
            },
            {
              path: 'training',
              element: <PMSQualityTraining />,
              meta: {
                title: '质量培训'
              }
            }
          ]
        },
        {
          path: 'service',
          children: [
            {
              path: 'audit',
              element: <PMSServiceAuditList />,
              meta: {
                title: '服务审核'
              }
            },
            {
              path: 'category',
              element: <PMSServiceCategory />,
              meta: {
                title: '服务分类'
              }
            },
            {
              path: 'price-guide',
              element: <PMSServicePriceGuide />,
              meta: {
                title: '价格指导'
              }
            },
            {
              path: 'quality-monitor',
              element: <PMSServiceQualityMonitor />,
              meta: {
                title: '质量监控'
              }
            },
            {
              path: 'standard',
              element: <PMSServiceStandard />,
              meta: {
                title: '服务标准'
              }
            },
            {
              path: 'suggestion',
              element: <PMSServiceSuggestion />,
              meta: {
                title: '服务建议'
              }
            },
            {
              path: 'violation',
              element: <PMSServiceViolation />,
              meta: {
                title: '服务违规'
              }
            }
          ]
        }
      ]
    },
    {
      path: 'risk',
      meta: {
        title: '风控管理',
        icon: 'SafetyOutlined'
      },
      children: [
        {
          path: 'content',
          element: <RiskContentModeration />,
          meta: {
            title: '内容审核'
          }
        },
        {
          path: 'data',
          element: <RiskDataSecurity />,
          meta: {
            title: '数据安全'
          }
        },
        {
          path: 'qualification',
          element: <RiskQualificationManagement />,
          meta: {
            title: '资质管理'
          }
        },
        {
          path: 'rule',
          element: <RiskRuleManagement />,
          meta: {
            title: '规则管理'
          }
        },
        {
          path: 'security',
          element: <RiskSecurityMonitor />,
          meta: {
            title: '安全监控'
          }
        },
        {
          path: 'transaction',
          element: <RiskTransactionRisk />,
          meta: {
            title: '交易风控'
          }
        },
        {
          path: 'warning',
          element: <RiskWarningManagement />,
          meta: {
            title: '预警管理'
          }
        }
      ]
    }
  ]
}

export default adminRoutes
