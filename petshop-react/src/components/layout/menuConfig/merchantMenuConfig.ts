import type { MenuItem } from '../Sidebar'

export const merchantMenuConfig: MenuItem[] = [
  {
    key: '/merchant',
    label: '首页',
    icon: 'HomeOutlined',
  },
  {
    key: '/merchant/shop',
    label: '店铺管理',
    icon: 'ShopOutlined',
  },
  {
    key: '/merchant/services',
    label: '服务管理',
    icon: 'ToolOutlined',
  },
  {
    key: '/merchant/products',
    label: '商品管理',
    icon: 'ShoppingOutlined',
  },
  {
    key: 'merchant-appointment',
    label: '预约管理',
    icon: 'CalendarOutlined',
    children: [
      {
        key: '/merchant/appointments',
        label: '预约列表',
      },
    ],
  },
  {
    key: '/merchant/orders',
    label: '订单管理',
    icon: 'FileTextOutlined',
  },
  {
    key: '/merchant/staff',
    label: '员工管理',
    icon: 'TeamOutlined',
  },
  {
    key: '/merchant/finance',
    label: '财务管理',
    icon: 'DollarOutlined',
  },
  {
    key: '/merchant/stats',
    label: '数据统计',
    icon: 'BarChartOutlined',
  },
  {
    key: '/merchant/settings',
    label: '设置',
    icon: 'SettingOutlined',
  },
]

export default merchantMenuConfig
