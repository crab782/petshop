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
    },
    {
      path: 'membership',
      element: <Membership />,
      meta: {
        title: '会员中心',
        icon: 'CrownOutlined'
      }
    },
    {
      path: 'health-package',
      element: <HealthPackage />,
      meta: {
        title: '健康套餐',
        icon: 'HeartOutlined'
      }
    },
    {
      path: 'medical-records',
      children: [
        {
          path: '',
          element: <MedicalRecordList />,
          meta: {
            title: '医疗记录',
            icon: 'FileMedicalOutlined'
          }
        },
        {
          path: ':id',
          element: <MedicalRecordDetail />,
          meta: {
            title: '医疗记录详情'
          }
        }
      ]
    },
    {
      path: 'insurance',
      element: <Insurance />,
      meta: {
        title: '保险管理',
        icon: 'SafetyOutlined'
      }
    },
    {
      path: 'reminder',
      element: <Reminder />,
      meta: {
        title: '提醒管理',
        icon: 'BellOutlined'
      }
    },
    {
      path: 'check-in',
      element: <CheckIn />,
      meta: {
        title: '签到排队',
        icon: 'CheckCircleOutlined'
      }
    },
    {
      path: 'search',
      element: <Search />,
      meta: {
        title: '搜索',
        icon: 'SearchOutlined'
      }
    },
    {
      path: 'announcements',
      children: [
        {
          path: '',
          element: <UserAnnouncements />,
          meta: {
            title: '公告列表',
            icon: 'BellOutlined'
          }
        },
        {
          path: ':id',
          element: <AnnouncementDetail />,
          meta: {
            title: '公告详情'
          }
        }
      ]
    },
    {
      path: 'shop/:id',
      element: <UserShop />,
      meta: {
        title: '店铺详情',
        requiresAuth: false
      }
    },
    {
      path: 'merchant/:id',
      element: <UserMerchant />,
      meta: {
        title: '商家详情',
        requiresAuth: false
      }
    },
    {
      path: 'adoptions',
      children: [
        {
          path: '',
          element: <AdoptionList />,
          meta: {
            title: '宠物领养',
            icon: 'HomeOutlined'
          }
        },
        {
          path: ':id',
          element: <AdoptionDetail />,
          meta: {
            title: '领养详情'
          }
        },
        {
          path: 'apply/:id',
          element: <AdoptionApply />,
          meta: {
            title: '领养申请'
          }
        }
      ]
    },
    {
      path: 'auctions',
      children: [
        {
          path: '',
          element: <AuctionList />,
          meta: {
            title: '拍卖专场',
            icon: 'DollarOutlined'
          }
        },
        {
          path: ':id',
          element: <AuctionDetail />,
          meta: {
            title: '拍卖详情'
          }
        }
      ]
    },
    {
      path: 'breeding',
      children: [
        {
          path: '',
          element: <BreedingList />,
          meta: {
            title: '宠物配对',
            icon: 'HeartOutlined'
          }
        },
        {
          path: ':id',
          element: <BreedingDetail />,
          meta: {
            title: '配对详情'
          }
        }
      ]
    },
    {
      path: 'urgent-transfers',
      children: [
        {
          path: '',
          element: <UrgentTransferList />,
          meta: {
            title: '紧急转让',
            icon: 'ExclamationCircleOutlined'
          }
        },
        {
          path: ':id',
          element: <UrgentTransferDetail />,
          meta: {
            title: '转让详情'
          }
        }
      ]
    },
    {
      path: 'finance/installment',
      children: [
        {
          path: 'plans',
          element: <InstallmentPlans />,
          meta: {
            title: '分期方案',
            icon: 'CalculatorOutlined'
          }
        },
        {
          path: 'calculator',
          element: <InstallmentCalculator />,
          meta: {
            title: '分期计算器'
          }
        },
        {
          path: 'orders',
          element: <InstallmentMyOrders />,
          meta: {
            title: '我的分期'
          }
        },
        {
          path: 'order/:id',
          element: <InstallmentOrderDetail />,
          meta: {
            title: '分期详情'
          }
        }
      ]
    }
  ]
}

export default userRoutes
