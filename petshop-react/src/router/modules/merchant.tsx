import type { RouteObject } from '../types'
import { lazy } from 'react'

const HomePage = lazy(() => import('../../views/merchant/HomePage'))
const ShopManage = lazy(() => import('../../views/merchant/ShopManage').then(module => ({ default: module.ShopManage })))
const ServiceManage = lazy(() => import('../../views/merchant/ServiceManage'))
const ProductManage = lazy(() => import('../../views/merchant/ProductManage'))
const AppointmentManage = lazy(() => import('../../views/merchant/AppointmentManage'))
const OrderManage = lazy(() => import('../../views/merchant/OrderManage'))
const StaffManage = lazy(() => import('../../views/merchant/StaffManage'))
const StatsOverview = lazy(() => import('../../views/merchant/StatsOverview'))
const FinanceManage = lazy(() => import('../../views/merchant/FinanceManage'))
const Settings = lazy(() => import('../../views/merchant/Settings'))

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
    }
  ]
}

export default merchantRoutes
