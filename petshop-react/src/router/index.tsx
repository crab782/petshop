/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { rootRoutes } from './root'
import { collectNamedRoutes, joinPath, routeNameMap, toReactRoutes, type ReactRouteObject } from './adapter'
import { getMergedRouteMeta, getRouteByPath } from './meta'
import type { RouteObject as MenuRouteObject, UserRole, RouteMeta, VueRouteRecord } from './types'

const NotFound = lazy(() => import('../views/error/NotFound'))

collectNamedRoutes(rootRoutes)

export const reactRoutes: ReactRouteObject[] = [
  ...toReactRoutes(rootRoutes),
  {
    path: '*',
    element: (
      <Suspense fallback={<div>加载中...</div>}>
        <NotFound />
      </Suspense>
    ),
  },
]

export const createAppRouter = () => createBrowserRouter(reactRoutes)

/** 保持与 Vue createRouter 对应的默认实例 */
export const router = createAppRouter()

export { rootRoutes, routeNameMap, joinPath }
export type { MenuRouteObject, UserRole, RouteMeta, VueRouteRecord }
export * from './navigation'
export * from './permission'

export { getMergedRouteMeta, getRouteByPath }

import {
  filterMenuByPermission,
  getActivePermissions,
  isRouteAuthorized,
  type PermissionMenuNode,
} from '../permissions/core'

export const hasPermission = (
  route: VueRouteRecord,
  userRole?: UserRole,
  permissions: string[] = getActivePermissions()
): boolean => {
  const meta = route.meta
  if (!meta) return true
  if (meta.role && userRole && meta.role !== userRole) return false
  return isRouteAuthorized(meta, { role: userRole, permissions })
}

export const filterRoutesByRole = (
  routes: VueRouteRecord[],
  role?: UserRole,
  permissions?: string[]
): VueRouteRecord[] => {
  return routes
    .filter((route) => hasPermission(route, role, permissions))
    .map((route) => ({
      ...route,
      children: route.children ? filterRoutesByRole(route.children, role, permissions) : undefined,
    }))
}

export interface GeneratedMenuRoute extends PermissionMenuNode {
  key: string
  label: string
  icon?: string
  children?: GeneratedMenuRoute[]
}

export interface GenerateMenuOptions {
  role?: UserRole
  permissions?: string[]
  strictRole?: boolean
  applyPermission?: boolean
}

export const generateMenuRoutes = (
  routes: VueRouteRecord[],
  parentPath = '',
  options: GenerateMenuOptions = {}
): GeneratedMenuRoute[] => {
  const nodes: GeneratedMenuRoute[] = routes
    .filter((route) => route.meta?.icon || route.children)
    .map((route) => {
      const key = route.path.startsWith('/') ? route.path : joinPath(parentPath, route.path) || 'root'
      const children = route.children?.length
        ? generateMenuRoutes(route.children, key, options)
        : undefined
      return {
        key,
        label: route.meta?.title || route.path || 'Unnamed',
        icon: route.meta?.icon,
        permission: route.meta?.permission,
        permissions: route.meta?.permissions,
        roles: route.meta?.roles,
        role: route.meta?.role,
        permissionMode: route.meta?.permissionMode,
        hidden: route.meta?.hidden,
        children,
      }
    })

  if (!options.applyPermission) return nodes
  return filterMenuByPermission(nodes, {
    role: options.role,
    permissions: options.permissions,
    strictRole: options.strictRole,
  }) as GeneratedMenuRoute[]
}
