import { matchRoutes } from 'react-router-dom'
import { router } from '@/router'
import { buildRouteTree } from '@/router/tree'
import { resolveRoute, type RouteParams, type RouteQuery } from '@/router/navigation'
import { getMergedRouteMeta } from '@/router/meta'
import { rootRoutes } from '@/router/root'

export interface VueRouterLocation {
  path?: string
  name?: string
  params?: Record<string, any>
  query?: Record<string, any>
  hash?: string
  replace?: boolean
}

const matchTree = buildRouteTree(rootRoutes)

function normalizeHash(hash?: string): string {
  if (!hash) return ''
  return hash.startsWith('#') ? hash : `#${hash}`
}

function buildSearch(query?: Record<string, any>): string {
  if (!query) return ''
  const sp = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    if (Array.isArray(value)) value.forEach((item) => sp.append(key, String(item)))
    else sp.set(key, String(value))
  })
  const str = sp.toString()
  return str ? `?${str}` : ''
}

/** 将 Vue 的 path + params 中的 :id / :id? 占位符替换为真实值 */
function fillPathParams(path: string, params?: Record<string, any>): string {
  if (!params) return path.replace(/\/:([A-Za-z0-9_]+)\?/g, '')
  return path.replace(/\/:([A-Za-z0-9_]+)(\?)?/g, (match, key: string, optional?: string) => {
    const value = params[key]
    if (value !== undefined && value !== null && value !== '') {
      return `/${encodeURIComponent(String(value))}`
    }
    return optional ? '' : match
  })
}

/** 对应 Vue Router 的 router.resolve({ name, params, query }) */
export function resolveLocation(to: string | VueRouterLocation): string {
  if (typeof to === 'string') return to
  const hash = normalizeHash(to.hash)
  if (to.name) {
    const resolved = resolveRoute(
      to.name,
      to.params as RouteParams | undefined,
      to.query as RouteQuery | undefined,
      hash
    )
    return resolved.fullPath
  }
  const path = fillPathParams(to.path || '/', to.params)
  return `${path}${buildSearch(to.query)}${hash}`
}

function getRouterState() {
  return router?.state ?? { location: { pathname: '/', search: '', hash: '' }, matches: [] }
}

/** 从 React Router 的 matches 中提取当前路由 name / params，等价于 Vue 的 route.name / route.params */
function getCurrentMatch(pathname: string): { name?: string; params: Record<string, string> } {
  const state = getRouterState() as any
  const matches = state?.matches?.length
    ? state.matches
    : matchRoutes(matchTree, pathname) ?? []
  const last = matches.at(-1)
  return {
    name: last?.route?.handle?.name,
    params: (last?.params ?? {}) as Record<string, string>,
  }
}

/**
 * 对应 Vue useRouter()：非 React Hook，可在 Vue setup 中安全调用一次，
 * 由 useCompatSetup 订阅 router.subscribe 触发导航后的重渲染。
 */
export function useRouter() {
  return {
    push: (to: string | VueRouterLocation) => router?.navigate(resolveLocation(to)),
    replace: (to: string | VueRouterLocation) => router?.navigate(resolveLocation(to), { replace: true }),
    back: () => router?.navigate(-1),
    forward: () => router?.navigate(1),
    go: (delta: number) => router?.navigate(delta),
    get currentRoute() {
      return getRouterState().location
    },
    resolve: (to: string | VueRouterLocation) => {
      const fullPath = resolveLocation(to)
      const hashIdx = fullPath.indexOf('#')
      const hash = hashIdx >= 0 ? fullPath.slice(hashIdx) : ''
      const beforeHash = hashIdx >= 0 ? fullPath.slice(0, hashIdx) : fullPath
      const searchIdx = beforeHash.indexOf('?')
      const search = searchIdx >= 0 ? beforeHash.slice(searchIdx) : ''
      const pathname = searchIdx >= 0 ? beforeHash.slice(0, searchIdx) : beforeHash
      const query: Record<string, string> = {}
      new URLSearchParams(search).forEach((value, key) => {
        query[key] = value
      })
      if (typeof to !== 'string' && to.name) {
        const resolved = resolveRoute(to.name, to.params as RouteParams | undefined, to.query as RouteQuery | undefined, hash)
        return {
          ...resolved,
          href: fullPath,
          params: (to.params ?? {}) as Record<string, string>,
          query,
        }
      }
      return {
        name: undefined,
        path: pathname,
        pathname,
        fullPath,
        href: fullPath,
        search,
        hash,
        params: (typeof to !== 'string' ? to.params ?? {} : {}) as Record<string, string>,
        query,
        meta: getMergedRouteMeta(pathname),
      }
    },
  }
}

/** 对应 Vue useRoute()：非 React Hook，读取当前路由信息 */
export function useRoute() {
  const state = getRouterState()
  const location = state.location
  const searchParams = new URLSearchParams(location.search || '')
  const query: Record<string, string> = {}
  searchParams.forEach((value, key) => { query[key] = value })
  const { name, params } = getCurrentMatch(location.pathname)
  return {
    path: location.pathname,
    fullPath: `${location.pathname}${location.search}${location.hash}`,
    name,
    params,
    query,
    hash: location.hash || '',
    meta: getMergedRouteMeta(location.pathname),
  }
}

export function onBeforeRouteLeave(): void {}
export function onBeforeRouteUpdate(): void {}

/** 非 Hook 命名别名，避免在 Vue setup 回调中触发 rules-of-hooks 误报 */
export const getRouter = useRouter
export const getRoute = useRoute
