import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

/** 支持 Lucide 图标组件、ReactNode 以及旧 AntD 图标名称字符串 */
export type LayoutMenuIcon = LucideIcon | ReactNode | string

export interface MenuItem {
  key: string
  label: string
  icon?: LayoutMenuIcon
  /** 与路由 meta.permission 对齐的权限码，支持字符串或数组 */
  permission?: string | string[]
  permissions?: string[]
  permissionMode?: 'any' | 'all'
  roles?: Array<string | 'user' | 'member' | 'merchant' | 'admin'>
  role?: string
  hidden?: boolean
  children?: MenuItem[]
}

export interface HeaderUserMenuItem {
  key: string
  label: string
  icon?: LayoutMenuIcon
  path?: string
  onClick?: () => void
}
