import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getNamedRouteInfo, routeNameMap, type NamedRouteInfo } from './tree'

export interface ResolvedRoute {
  name: string
  path: string
  pathname: string
  search: string
  hash: string
  fullPath: string
  meta: NamedRouteInfo['meta']
  redirect?: string
}

export type RouteParams = Record<string, string | number | undefined | null>
export type RouteQuery = Record<string, string | number | boolean | Array<string | number> | undefined | null>

function buildSearch(query?: RouteQuery): string {
  if (!query) return ''
  const sp = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      for (const item of value) sp.append(key, String(item))
    } else {
      sp.set(key, String(value))
    }
  }
  const str = sp.toString()
  return str ? `?${str}` : ''
}

function normalizeHash(hash?: string): string {
  if (!hash) return ''
  return hash.startsWith('#') ? hash : `#${hash}`
}

/** 对应 Vue Router 的 router.resolve({ name, params, query, hash }) */
export function resolveRoute(
  name: string,
  params?: RouteParams,
  query?: RouteQuery,
  hash?: string
): ResolvedRoute {
  const info = getNamedRouteInfo(name)
  if (!info) throw new Error(`[router] 未找到命名路由: ${name}`)

  const segments = info.path.split('/').map((segment) => {
    if (!segment.startsWith(':')) return segment
    const optional = segment.endsWith('?')
    const key = segment.slice(1, optional ? -1 : undefined)
    const value = params?.[key]
    if (value !== undefined && value !== null && value !== '') {
      return encodeURIComponent(String(value))
    }
    if (optional) return ''
    throw new Error(`[router] 命名路由 ${name} 缺少必填参数: ${key}`)
  })

  const joined = segments.filter(Boolean).join('/')
  const pathname = info.path.startsWith('/') ? `/${joined}` : joined
  const search = buildSearch(query)
  const normalizedHash = normalizeHash(hash)
  return {
    name,
    path: info.path,
    pathname,
    search,
    hash: normalizedHash,
    fullPath: `${pathname}${search}${normalizedHash}`,
    meta: info.meta,
    redirect: info.redirect,
  }
}

export function getRouteByName(name: string): NamedRouteInfo | undefined {
  return getNamedRouteInfo(name)
}

export function getRouteMetaByName(name: string): NamedRouteInfo['meta'] | undefined {
  return getNamedRouteInfo(name)?.meta
}

export function getAllNamedRoutes(): NamedRouteInfo[] {
  return Array.from(routeNameMap.values())
}

export interface AppNavigateTarget {
  name: string
  params?: RouteParams
  query?: RouteQuery
  hash?: string
}

/** 对应 Vue 的 router.push / router.replace 命名导航 */
export function useAppNavigate() {
  const navigate = useNavigate()

  const pushByName = useCallback(
    (name: string, params?: RouteParams, query?: RouteQuery, replace = false, hash?: string) => {
      navigate(resolveRoute(name, params, query, hash).fullPath, { replace })
    },
    [navigate]
  )

  const push = useCallback(
    (to: string | AppNavigateTarget, replace = false) => {
      if (typeof to === 'string') {
        navigate(to, { replace })
      } else {
        pushByName(to.name, to.params, to.query, replace, to.hash)
      }
    },
    [navigate, pushByName]
  )

  return { navigate, push, pushByName, replace: (to: string | AppNavigateTarget) => push(to, true) }
}
