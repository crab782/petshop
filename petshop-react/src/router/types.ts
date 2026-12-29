import type { ComponentType, LazyExoticComponent, ReactNode } from 'react'

export type UserRole = 'user' | 'member' | 'merchant' | 'admin'

export interface RouteMeta {
  title: string
  icon?: string
  requiresAuth?: boolean
  roles?: UserRole[]
  keepAlive?: boolean
  hidden?: boolean
}

/** 与 Vue Router meta 字段一一对应 */
export interface VueRouteMeta {
  title?: string
  icon?: string
  requiresAuth?: boolean
  role?: 'admin' | 'merchant' | 'user'
  roles?: UserRole[]
  /** 与 Vue 运营模块 meta.permission 对齐，支持权限码或权限码数组 */
  permission?: string | string[]
  permissions?: string[]
  permissionMode?: 'any' | 'all'
  keepAlive?: boolean
  hidden?: boolean
  [key: string]: unknown
}

/** 从 Vue Router 模块迁移的静态路由描述（component 保留原始 Vue 视图路径） */
export interface VueRouteRecord {
  path: string
  name?: string
  redirect?: string
  component?: string
  meta?: VueRouteMeta
  children?: VueRouteRecord[]
}

export interface RouteObject {
  path: string
  element?: ReactNode
  children?: RouteObject[]
  meta?: RouteMeta
}

export interface MenuRoute extends RouteObject {
  key: string
  label: string
  icon?: string
  children?: MenuRoute[]
}

export type LazyComponent = () => Promise<{ default: ComponentType }>
