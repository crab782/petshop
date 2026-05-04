import type { RouteObject } from '../types'
import { lazy } from 'react'

const HomePage = lazy(() => import('../../views/admin/HomePage'))
const UserManage = lazy(() => import('../../views/admin/UserManage'))
const MerchantManage = lazy(() => import('../../views/admin/MerchantManage'))
const ServiceManage = lazy(() => import('../../views/admin/ServiceManage'))
const OrderManage = lazy(() => import('../../views/admin/OrderManage'))
const FinanceManage = lazy(() => import('../../views/admin/FinanceManage'))
const StatsOverview = lazy(() => import('../../views/admin/StatsOverview'))
const SystemConfig = lazy(() => import('../../views/admin/SystemConfig'))
const Settings = lazy(() => import('../../views/admin/Settings'))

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
    }
  ]
}

export default adminRoutes
