import type { RouteObject } from '../types'
import { lazy } from 'react'

const UserLayout = lazy(() => import('../../views/user/UserLayout'))
const UserHome = lazy(() => import('../../views/user/UserHome'))
const ServiceList = lazy(() => import('../../views/user/ServiceList'))
const ServiceDetail = lazy(() => import('../../views/user/ServiceDetail'))
const UserAppointments = lazy(() => import('../../views/user/UserAppointments'))
const AppointmentCreate = lazy(() => import('../../views/user/AppointmentCreate'))
const AppointmentDetail = lazy(() => import('../../views/user/AppointmentDetail'))
const UserOrders = lazy(() => import('../../views/user/UserOrders'))
const OrderDetail = lazy(() => import('../../views/user/OrderDetail'))
const UserProfile = lazy(() => import('../../views/user/UserProfile'))
const UserPets = lazy(() => import('../../views/user/UserPets'))
const UserCart = lazy(() => import('../../views/user/UserCart'))
const ProductDetail = lazy(() => import('../../views/user/ProductDetail'))
const Settings = lazy(() => import('../../views/user/Settings'))
const MessageList = lazy(() => import('../../views/user/MessageList'))
const Favorites = lazy(() => import('../../views/user/Favorites'))
const AddressList = lazy(() => import('../../views/user/AddressList'))
const AddressEdit = lazy(() => import('../../views/user/AddressEdit'))
const ReviewList = lazy(() => import('../../views/user/ReviewList'))
const ReviewCreate = lazy(() => import('../../views/user/ReviewCreate'))
const RefundList = lazy(() => import('../../views/user/RefundList'))
const RefundDetail = lazy(() => import('../../views/user/RefundDetail'))
const CouponList = lazy(() => import('../../views/user/CouponList'))
const Wallet = lazy(() => import('../../views/user/Wallet'))

export const userRoutes: RouteObject = {
  path: '/user',
  element: <UserLayout />,
  meta: {
    title: '用户端',
    requiresAuth: true,
    roles: ['user']
  },
  children: [
    {
      path: '',
      element: <UserHome />,
      meta: {
        title: '首页',
        icon: 'HomeOutlined',
        requiresAuth: false
      }
    },
    {
      path: 'services',
      element: <ServiceList />,
      meta: {
        title: '服务列表',
        icon: 'ShopOutlined',
        requiresAuth: false
      }
    },
    {
      path: 'services/:id',
      element: <ServiceDetail />,
      meta: {
        title: '服务详情',
        requiresAuth: false
      }
    },
    {
      path: 'products/:id',
      element: <ProductDetail />,
      meta: {
        title: '商品详情',
        requiresAuth: false
      }
    },
    {
      path: 'appointments',
      children: [
        {
          path: '',
          element: <UserAppointments />,
          meta: {
            title: '我的预约',
            icon: 'CalendarOutlined'
          }
        },
        {
          path: 'create',
          element: <AppointmentCreate />,
          meta: {
            title: '创建预约'
          }
        },
        {
          path: ':id',
          element: <AppointmentDetail />,
          meta: {
            title: '预约详情'
          }
        }
      ]
    },
    {
      path: 'orders',
      children: [
        {
          path: '',
          element: <UserOrders />,
          meta: {
            title: '我的订单',
            icon: 'FileTextOutlined'
          }
        },
        {
          path: ':id',
          element: <OrderDetail />,
          meta: {
            title: '订单详情'
          }
        }
      ]
    },
    {
      path: 'cart',
      element: <UserCart />,
      meta: {
        title: '购物车',
        icon: 'ShoppingCartOutlined'
      }
    },
    {
      path: 'pets',
      element: <UserPets />,
      meta: {
        title: '我的宠物',
        icon: 'UserOutlined'
      }
    },
    {
      path: 'profile',
      element: <UserProfile />,
      meta: {
        title: '个人中心',
        icon: 'UserOutlined'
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
      path: 'messages',
      element: <MessageList />,
      meta: {
        title: '消息中心',
        icon: 'BellOutlined'
      }
    },
    {
      path: 'favorites',
      element: <Favorites />,
      meta: {
        title: '我的收藏',
        icon: 'StarOutlined'
      }
    },
    {
      path: 'addresses',
      children: [
        {
          path: '',
          element: <AddressList />,
          meta: {
            title: '地址管理',
            icon: 'EnvironmentOutlined'
          }
        },
        {
          path: 'edit/:id?',
          element: <AddressEdit />,
          meta: {
            title: '编辑地址'
          }
        }
      ]
    },
    {
      path: 'reviews',
      children: [
        {
          path: '',
          element: <ReviewList />,
          meta: {
            title: '我的评价',
            icon: 'CommentOutlined'
          }
        },
        {
          path: 'create/:orderId',
          element: <ReviewCreate />,
          meta: {
            title: '发表评价'
          }
        }
      ]
    },
    {
      path: 'refunds',
      children: [
        {
          path: '',
          element: <RefundList />,
          meta: {
            title: '退款/售后',
            icon: 'UndoOutlined'
          }
        },
        {
          path: ':id',
          element: <RefundDetail />,
          meta: {
            title: '退款详情'
          }
        }
      ]
    },
    {
      path: 'coupons',
      element: <CouponList />,
      meta: {
        title: '优惠券',
        icon: 'TicketOutlined'
      }
    },
    {
      path: 'wallet',
      element: <Wallet />,
      meta: {
        title: '我的钱包',
        icon: 'WalletOutlined'
      }
    }
  ]
}

export default userRoutes
