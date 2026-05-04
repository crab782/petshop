import type { MenuItem } from '../Sidebar'

export const adminMenuConfig: MenuItem[] = [
  {
    key: '/admin',
    label: '首页',
    icon: 'HomeOutlined',
  },
  {
    key: '/admin/users',
    label: '用户管理',
    icon: 'UserOutlined',
  },
  {
    key: '/admin/merchants',
    label: '商家管理',
    icon: 'ShopOutlined',
  },
  {
    key: '/admin/services',
    label: '服务管理',
    icon: 'ToolOutlined',
  },
  {
    key: '/admin/orders',
    label: '订单管理',
    icon: 'FileTextOutlined',
  },
  {
    key: '/admin/finance',
    label: '财务管理',
    icon: 'DollarOutlined',
  },
  {
    key: '/admin/stats',
    label: '数据统计',
    icon: 'BarChartOutlined',
  },
  {
    key: '/admin/system',
    label: '系统配置',
    icon: 'SettingOutlined',
  },
  {
    key: '/admin/settings',
    label: '设置',
    icon: 'SettingOutlined',
  },
]

export default adminMenuConfig
