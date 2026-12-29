import { Box, Key, Bell, BarChart3, Download } from 'lucide-react'
import type { MenuItem } from './types'

/** 与 Vue DeveloperLayout.vue 侧栏菜单对齐 */
export const developerMenuConfig: MenuItem[] = [
  { key: '/developer/applications', icon: Box, label: '我的应用' },
  { key: '/developer/api-keys', icon: Key, label: '密钥管理' },
  { key: '/developer/webhook-subscriptions', icon: Bell, label: 'Webhook 订阅' },
  { key: '/developer/api-stats', icon: BarChart3, label: '调用统计' },
  { key: '/developer/sdks', icon: Download, label: 'SDK 下载' }
]

export default developerMenuConfig
