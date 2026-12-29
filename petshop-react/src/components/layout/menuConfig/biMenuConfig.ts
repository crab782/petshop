import {
  LayoutDashboard,
  Archive,
  LineChart,
  Files,
  NotebookPen,
  TrendingUp,
  Bell
} from 'lucide-react'
import type { MenuItem } from './types'

/** 与 Vue BILayout.vue menuItems 对齐 */
export const biMenuConfig: MenuItem[] = [
  { key: '/admin/bi/dashboard', icon: LayoutDashboard, label: 'BI 首页' },
  { key: '/admin/bi/collection', icon: Archive, label: '数据采集' },
  { key: '/admin/bi/analysis', icon: LineChart, label: '数据分析' },
  { key: '/admin/bi/reports', icon: Files, label: '报表中心' },
  { key: '/admin/bi/recommendations', icon: NotebookPen, label: '决策支持' },
  { key: '/admin/bi/predictions', icon: TrendingUp, label: '预测分析' },
  { key: '/admin/bi/alerts', icon: Bell, label: '预警中心' }
]

export default biMenuConfig
