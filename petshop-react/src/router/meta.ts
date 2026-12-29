import { matchRoutes } from 'react-router-dom'
import { buildRouteTree, joinPath } from './tree'
import { rootRoutes } from './root'
import type { VueRouteMeta, VueRouteRecord } from './types'

const routeTree = buildRouteTree(rootRoutes)

/**
 * 合并父链与当前路由的 meta，等价于 Vue Router 的 to.meta。
 * 使用 React Router 的 matchRoutes 对实际路由树做匹配（含 detached 子路由提升），
 * 避免按路径前缀粗暴匹配导致 /merchant/login、/admin/login 等顶层路由误继承布局路由的 requiresAuth / role。
 */
export function getMergedRouteMeta(pathname: string): VueRouteMeta {
  const matches = matchRoutes(routeTree, pathname)
  if (!matches?.length) return {}
  const meta: VueRouteMeta = {}
  for (const match of matches) {
    Object.assign(meta, match.route.handle)
  }
  delete meta.name
  delete meta.view
  delete meta.redirect
  return meta
}

export function getRouteByPath(path: string): VueRouteRecord | undefined {
  const find = (routes: VueRouteRecord[], parent = '', target = path): VueRouteRecord | undefined => {
    for (const route of routes) {
      const full = joinPath(parent, route.path)
      if (full === target) return route
      if (route.children) {
        const found = find(route.children, full, target)
        if (found) return found
      }
    }
    return undefined
  }
  return find(rootRoutes)
}
