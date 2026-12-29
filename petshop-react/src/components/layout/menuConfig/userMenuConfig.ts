import {
  User,
  Maximize2,
  Calendar,
  Settings,
  Package,
  Ticket,
  FileText,
  Star,
  Pencil,
  BookOpen,
  ShoppingCart,
  MessageCircle,
  Search,
  Bell,
  MapPin,
  Store,
  List
} from 'lucide-react'
import type { MenuItem } from './types'

/** 与 Vue UserLayout.vue menuItems 逐项对齐 */
export const userMenuConfig: MenuItem[] = [
  { key: '/user/home', icon: Store, label: '商店浏览' },
  { key: '/user/services', icon: Maximize2, label: '服务浏览' },
  { key: '/user/services/list', icon: List, label: '服务列表' },
  { key: '/user/appointments/book', icon: Calendar, label: '预约服务' },
  { key: '/user/pets', icon: Package, label: '宠物管理' },
  { key: '/user/appointments', icon: Ticket, label: '预约管理' },
  { key: '/user/orders', icon: FileText, label: '订单管理' },
  { key: '/user/favorites', icon: Star, label: '收藏评价' },
  { key: '/user/profile', icon: Settings, label: '个人中心' },
  { key: '/user/profile/edit', icon: Pencil, label: '编辑资料' },
  { key: '/user/announcements', icon: BookOpen, label: '公告列表' },
  { key: '/user/cart', icon: ShoppingCart, label: '购物车' },
  { key: '/user/reviews', icon: MessageCircle, label: '服务评价' },
  { key: '/user/reviews/my', icon: Star, label: '我的评价' },
  { key: '/user/search', icon: Search, label: '搜索页' },
  { key: '/user/notifications', icon: Bell, label: '消息通知' },
  { key: '/user/addresses', icon: MapPin, label: '收货地址' }
]

export default userMenuConfig
