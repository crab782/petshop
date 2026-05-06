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
