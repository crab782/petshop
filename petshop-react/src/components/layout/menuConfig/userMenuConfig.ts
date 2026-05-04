import type { MenuItem } from '../Sidebar'

export const userMenuConfig: MenuItem[] = [
  {
    key: '/user',
    label: '首页',
    icon: 'HomeOutlined',
  },
  {
    key: '/user/services',
    label: '服务列表',
    icon: 'ShopOutlined',
  },
  {
    key: 'user-appointment',
    label: '预约服务',
    icon: 'CalendarOutlined',
    children: [
      {
        key: '/user/appointments',
        label: '我的预约',
      },
      {
        key: '/user/appointments/create',
        label: '创建预约',
      },
    ],
  },
  {
    key: 'user-order',
    label: '订单管理',
    icon: 'FileTextOutlined',
    children: [
      {
        key: '/user/orders',
        label: '我的订单',
      },
    ],
  },
  {
    key: 'user-profile',
    label: '个人中心',
    icon: 'UserOutlined',
    children: [
      {
        key: '/user/profile',
        label: '个人资料',
      },
      {
        key: '/user/wallet',
        label: '我的钱包',
      },
      {
        key: '/user/coupons',
        label: '优惠券',
      },
    ],
  },
  {
    key: 'user-favorite',
    label: '收藏与地址',
    icon: 'StarOutlined',
    children: [
      {
        key: '/user/favorites',
        label: '我的收藏',
      },
      {
        key: '/user/addresses',
        label: '地址管理',
      },
    ],
  },
  {
    key: 'user-review',
    label: '评价与售后',
    icon: 'CommentOutlined',
    children: [
      {
        key: '/user/reviews',
        label: '我的评价',
      },
      {
        key: '/user/refunds',
        label: '退款/售后',
      },
    ],
  },
  {
    key: 'user-message',
    label: '消息中心',
    icon: 'BellOutlined',
    children: [
      {
        key: '/user/messages',
        label: '消息列表',
      },
    ],
  },
  {
    key: '/user/settings',
    label: '设置',
    icon: 'SettingOutlined',
  },
]

export default userMenuConfig
