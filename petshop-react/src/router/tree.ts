import type { IndexRouteObject, NonIndexRouteObject } from 'react-router-dom'
import type { RouteMeta, VueRouteRecord } from './types'

export interface ReactRouteHandle extends RouteMeta {
  name?: string
  view?: string
  redirect?: string
}

export type ReactRouteObject =
  | (Omit<NonIndexRouteObject, 'handle' | 'children'> & {
      handle?: ReactRouteHandle
      children?: ReactRouteObject[]
    })
  | (Omit<IndexRouteObject, 'handle'> & {
      handle?: ReactRouteHandle
    })

export interface NamedRouteInfo {
  name: string
  path: string
  meta: RouteMeta
  redirect?: string
  component?: string
}

export const routeNameMap = new Map<string, NamedRouteInfo>()

/**
 * Vue 视图中遗留的命名路由别名 -> 路由表实际名称。
 * 保持路由表与 Vue 1:1 的同时，让 router.push({ name, params }) 不会因历史拼写差异而失败。
 */
export const ROUTE_NAME_ALIASES: Record<string, string> = {
  'admin-crm-user-detail': 'admin-crm-users-detail',
  'admin-crm-member-detail': 'admin-crm-member-management',
  'admin-crm-campaigns': 'admin-crm-marketing-campaigns',
  'admin-crm-campaign-edit': 'admin-crm-marketing-campaign-edit',
}

export function getNamedRouteInfo(name: string): NamedRouteInfo | undefined {
  return routeNameMap.get(name) ?? routeNameMap.get(ROUTE_NAME_ALIASES[name] ?? '')
}

export function joinPath(parent: string, child: string): string {
  if (!child) return parent || '/'
  if (child.startsWith('/')) return child
  const base = parent.replace(/\/$/, '')
  return `${base}/${child}`.replace(/\/{2,}/g, '/')
}

export function collectNamedRoutes(records: VueRouteRecord[], parentPath = ''): void {
  for (const record of records) {
    const fullPath = joinPath(parentPath, record.path)
    if (record.name) {
      if (routeNameMap.has(record.name)) {
        console.warn(`[router] 重复路由名称: ${record.name}`)
      } else {
        routeNameMap.set(record.name, {
          name: record.name,
          path: fullPath,
          meta: record.meta || {},
          redirect: record.redirect,
          component: record.component,
        })
      }
    }
    if (record.children) collectNamedRoutes(record.children, fullPath)
  }
}

/** 纯路由树节点：保留 Vue 原始记录与完整路径，供 adapter 与 meta 共用 */
export type RouteTreeNode = ReactRouteObject & {
  path?: string
  handle?: ReactRouteHandle
  children?: RouteTreeNode[]
  fullPath: string
  record: VueRouteRecord
}

/**
 * 将 Vue 路由记录转换为 React Router v6 兼容的树结构（不含 element）。
 * Vue Router 允许绝对子路径脱离父路径（如 /admin 下的 /pms、/admin/erp/supply 下的 /admin/erp/supplier）；
 * React Router v6 要求绝对子路径以所有父路径为前缀，因此将其提升到最近的公共父级，
 * 并用无路径布局包装保留父级 layout component（不继承 redirect）。
 */
export function buildRouteTree(records: VueRouteRecord[], parentFullPath = ''): RouteTreeNode[] {
  const result: RouteTreeNode[] = []
  for (const record of records) {
    const fullPath = joinPath(parentFullPath, record.path)
    const handle: ReactRouteHandle = {
      ...record.meta,
      name: record.name,
      view: record.component,
      redirect: record.redirect,
    }
    const node: RouteTreeNode = {
      path: record.path,
      fullPath,
      record,
      handle,
    }

    if (record.children?.length) {
      const nested: RouteTreeNode[] = []
      const detached: VueRouteRecord[] = []
      for (const child of record.children) {
        const isDetached =
          child.path.startsWith('/') &&
          fullPath &&
          child.path !== fullPath &&
          !child.path.startsWith(`${fullPath.replace(/\/$/, '')}/`)
        if (isDetached) detached.push(child)
        else nested.push(...buildRouteTree([child], fullPath))
      }
      node.children = nested
      result.push(node)

      for (const child of detached) {
        result.push({
          path: undefined,
          fullPath,
          record,
          handle,
          children: buildRouteTree([child], parentFullPath),
        })
      }
    } else {
      result.push(node)
    }
  }
  return result
}
