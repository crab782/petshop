import type { RouteObject } from '../types'
import { lazy } from 'react'

const UserLayout = lazy(() => import('../../views/user/UserLayout'))
const UserHome = lazy(() => import('../../views/user/HomePage'))
const ServiceList = lazy(() => import('../../views/user/ServiceList'))
const ServiceDetail = lazy(() => import('../../views/user/ServiceDetail'))
const ProductDetail = lazy(() => import('../../views/user/ProductDetail'))
const UserAppointments = lazy(() => import('../../views/user/UserAppointments'))
const AppointmentCreate = lazy(() => import('../../views/user/AppointmentCreate'))
const AppointmentDetail = lazy(() => import('../../views/user/AppointmentDetail'))
const AppointmentConfirm = lazy(() => import('../../views/user/AppointmentConfirm'))
const UserOrders = lazy(() => import('../../views/user/UserOrders'))
const OrderDetail = lazy(() => import('../../views/user/OrderDetail'))
const UserProfile = lazy(() => import('../../views/user/UserProfile'))
const ProfileEdit = lazy(() => import('../../views/user/ProfileEdit'))
const UserPets = lazy(() => import('../../views/user/UserPets'))
const PetEdit = lazy(() => import('../../views/user/PetEdit'))
const UserCart = lazy(() => import('../../views/user/UserCart'))
const Checkout = lazy(() => import('../../views/user/Checkout'))
const Pay = lazy(() => import('../../views/user/Pay'))
const PaySuccess = lazy(() => import('../../views/user/PaySuccess'))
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
const Membership = lazy(() => import('../../views/user/Membership'))
const HealthPackage = lazy(() => import('../../views/user/HealthPackage'))
const MedicalRecordList = lazy(() => import('../../views/user/MedicalRecordList'))
const MedicalRecordDetail = lazy(() => import('../../views/user/MedicalRecordDetail'))
const Insurance = lazy(() => import('../../views/user/Insurance'))
const Reminder = lazy(() => import('../../views/user/Reminder'))
const CheckIn = lazy(() => import('../../views/user/CheckIn'))
const Search = lazy(() => import('../../views/user/Search'))
const UserAnnouncements = lazy(() => import('../../views/user/UserAnnouncements'))
const AnnouncementDetail = lazy(() => import('../../views/user/AnnouncementDetail'))
const UserShop = lazy(() => import('../../views/user/UserShop'))
const UserMerchant = lazy(() => import('../../views/user/UserMerchant'))
const AdoptionList = lazy(() => import('../../views/user/AdoptionList'))
const AdoptionDetail = lazy(() => import('../../views/user/AdoptionDetail'))
const AdoptionApply = lazy(() => import('../../views/user/AdoptionApply'))
const AuctionList = lazy(() => import('../../views/user/AuctionList'))
const AuctionDetail = lazy(() => import('../../views/user/AuctionDetail'))
const BreedingList = lazy(() => import('../../views/user/BreedingList'))
const BreedingDetail = lazy(() => import('../../views/user/BreedingDetail'))
const UrgentTransferList = lazy(() => import('../../views/user/UrgentTransferList'))
const UrgentTransferDetail = lazy(() => import('../../views/user/UrgentTransferDetail'))
const InstallmentPlans = lazy(() => import('../../views/user/finance/InstallmentPlans'))
const InstallmentCalculator = lazy(() => import('../../views/user/finance/InstallmentCalculator'))
const InstallmentMyOrders = lazy(() => import('../../views/user/finance/InstallmentMyOrders'))
const InstallmentOrderDetail = lazy(() => import('../../views/user/finance/InstallmentOrderDetail'))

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
      children: [
        {
          path: '',
          element: <ServiceList />,
          meta: {
            title: '服务列表',
            icon: 'ShopOutlined',
            requiresAuth: false
          }
        },
        {
          path: ':id',
          element: <ServiceDetail />,
          meta: {
            title: '服务详情',
            requiresAuth: false
          }
        }
      ]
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
        },
        {
          path: 'confirm',
          element: <AppointmentConfirm />,
          meta: {
            title: '确认预约'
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
      path: 'checkout',
      element: <Checkout />,
      meta: {
        title: '确认订单'
      }
    },
    {
      path: 'pay',
      element: <Pay />,
      meta: {
        title: '支付'
      }
    },
    {
      path: 'pay-success',
      element: <PaySuccess />,
      meta: {
        title: '支付成功'
      }
    },
    {
      path: 'pets',
      children: [
        {
          path: '',
          element: <UserPets />,
          meta: {
            title: '我的宠物',
            icon: 'UserOutlined'
          }
        },
        {
          path: 'add',
          element: <PetEdit />,
          meta: {
            title: '添加宠物'
          }
        },
        {
          path: 'edit/:id',
          element: <PetEdit />,
          meta: {
            title: '编辑宠物'
          }
        }
      ]
    },
    {
      path: 'profile',
      children: [
        {
          path: '',
          element: <UserProfile />,
          meta: {
            title: '个人中心',
            icon: 'UserOutlined'
          }
        },
        {
          path: 'edit',
          element: <ProfileEdit />,
          meta: {
            title: '编辑资料'
          }
        }
      ]
    },