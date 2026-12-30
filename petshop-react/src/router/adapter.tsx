import { lazy, Suspense } from 'react'
import { Navigate, type RouteObject } from 'react-router-dom'
import LegacyView from '../components/LegacyView'
import { reactViewMap } from './views'
import { buildRouteTree, type ReactRouteHandle, type ReactRouteObject, type RouteTreeNode } from './tree'
import type { RouteMeta, VueRouteRecord } from './types'

export * from './tree'

const Loading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <div>加载中...</div>
  </div>
)

function normalizePath(p: string): string {
  return p.replace(/\/{2,}/g, '/').replace(/\/$/, '') || '/'
}

function renderElement(record: VueRouteRecord, fullPath = ''): RouteObject['element'] {
  if (record.redirect) {
    // Vue 路由表中存在父级 redirect 指向自身、由空路径子级承载真实页面的写法
    // （如 /merchant/pms/service-items -> /merchant/pms/service-items，
    // 子级 path:'' 才是列表页）。若直接渲染 <Navigate> 会造成自指重定向且子级永不渲染，
    // 故此处退化为无路径 Outlet 容器，由子节点渲染真实组件。
    if (normalizePath(record.redirect) !== normalizePath(fullPath)) {
      return <Navigate to={record.redirect} replace />
    }
  }

  const LazyComponent = record.component ? reactViewMap[record.component] : undefined
  const handle: ReactRouteHandle = {
    ...record.meta,
    name: record.name,
    view: record.component,
  }

  if (LazyComponent) {
    return (
      <Suspense fallback={<Loading />}>
        <LazyComponent />
      </Suspense>
    )
  }

  if (record.component) {
    return <LegacyView view={record.component} name={record.name} meta={record.meta} />
  }

  // 无 component 的分组路由由 React Router 自动渲染 <Outlet />
  return undefined
}

function decorate(nodes: RouteTreeNode[]): ReactRouteObject[] {
  return nodes.map((node) => {
    const { fullPath, record, children, ...rest } = node
    const decoratedChildren = children ? decorate(children) : undefined

    // Parent with a non-self redirect and children: keep the parent as an Outlet layout.
    // Put the redirect on an index child. A Navigate on the parent would block children.
    const isSelfRedirect = !!record.redirect && normalizePath(record.redirect) === normalizePath(fullPath)
    const hasChildren = !!decoratedChildren?.length
    if (record.redirect && !isSelfRedirect && hasChildren) {
      const hasIndexChild = decoratedChildren.some((c) => c.index || c.path === '' || c.path === undefined)
      const nextChildren = hasIndexChild
        ? decoratedChildren
        : [{ index: true, element: <Navigate to={record.redirect} replace /> }, ...decoratedChildren]
      return {
        ...rest,
        element: renderElement({ ...record, redirect: undefined }, fullPath),
        children: nextChildren,
      }
    }

    return {
      ...rest,
      element: renderElement(record, fullPath),
      children: decoratedChildren,
    }
  })
}

export function toReactRoutes(records: VueRouteRecord[], parentFullPath = ''): ReactRouteObject[] {
  return decorate(buildRouteTree(records, parentFullPath))
}

/** 保留 Vue 侧 Component 路径映射，供后续逐页替换 */
export { reactViewMap, lazy }
