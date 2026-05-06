import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { userRoutes } from './modules/user'
import { merchantRoutes } from './modules/merchant'
import { adminRoutes } from './modules/admin'
import type { UserRole } from './types'
import { isPublicPath, getUnauthorizedRedirect } from './permission'

const Loading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <div>加载中...</div>
  </div>
)

const Login = lazy(() => import('../views/auth/Login'))
const Register = lazy(() => import('../views/auth/Register'))
const NotFound = lazy(() => import('../views/error/NotFound'))

const publicRoutes: RouteObject[] = [
  {
    path: '/login',
    element: (
      <Suspense fallback={<Loading />}>
        <Login />
      </Suspense>
    )
  },
  {
    path: '/register',
    element: (
      <Suspense fallback={<Loading />}>
        <Register />
      </Suspense>
    )
  }
]

const homeRedirect: RouteObject = {
  path: '/',
  element: <Navigate to="/user" replace />
}

const errorElement: RouteObject = {
  path: '*',
  element: (
    <Suspense fallback={<Loading />}>
      <NotFound />
    </Suspense>
  )
}

const flattenRoutes = (route: RouteObject, parentPath = ''): RouteObject[] => {
  const routes: RouteObject[] = []
  const currentPath = route.path ? `${parentPath}/${route.path}` : parentPath

  if (route.element || route.index) {
    routes.push({
      ...route,
      path: currentPath || '/'
    })
  }

  if (route.children) {
    route.children.forEach((child) => {
      const flattened = flattenRoutes(child, currentPath)
      routes.push(...flattened)
    })
  }

  return routes
}

const mergeMeta = (
  parentMeta?: { title?: string; icon?: string; requiresAuth?: boolean; roles?: UserRole[]; keepAlive?: boolean },
  childMeta?: { title?: string; icon?: string; requiresAuth?: boolean; roles?: UserRole[]; keepAlive?: boolean }
) => {
  return {
    ...parentMeta,
    ...childMeta,
    requiresAuth: childMeta?.requiresAuth ?? parentMeta?.requiresAuth,
    roles: childMeta?.roles || parentMeta?.roles
  }
}

const processRoutes = (
  routes: RouteObject[],
  parentMeta?: { title?: string; icon?: string; requiresAuth?: boolean; roles?: UserRole[]; keepAlive?: boolean }
): RouteObject[] => {
  return routes.map((route) => {
    const mergedMeta = mergeMeta(parentMeta, route.meta)
    const processedRoute: RouteObject = {
      ...route,
      meta: mergedMeta
    }

    if (route.children) {
      processedRoute.children = processRoutes(route.children, mergedMeta)
    }

    return processedRoute
  })
}

const getUserRoutes = (role?: UserRole): RouteObject[] => {
  const routes: RouteObject[] = [...publicRoutes]

  if (role) {
    switch (role) {
      case 'user':
        routes.push(...processRoutes([userRoutes]))
        break
      case 'merchant':
        routes.push(...processRoutes([merchantRoutes]))
        break
      case 'admin':
        routes.push(...processRoutes([adminRoutes]))
        break
    }
  } else {
    routes.push(...processRoutes([userRoutes]))
  }

  routes.push(homeRedirect)
  routes.push(errorElement)

  return routes
}

export const createAppRouter = (role?: UserRole) => {
  const routes = getUserRoutes(role)
  return createBrowserRouter(routes)
}

export { userRoutes, merchantRoutes, adminRoutes }
export type { UserRole }

export const getRouteTree = () => {
  return {
    user: userRoutes,
    merchant: merchantRoutes,
    admin: adminRoutes
  }
}

export const getRouteByPath = (path: string): RouteObject | undefined => {
  const findRoute = (routes: RouteObject[], targetPath: string): RouteObject | undefined => {
    for (const route of routes) {
      if (route.path === targetPath) {
        return route
      }
      if (route.children) {
        const found = findRoute(route.children, targetPath)
        if (found) return found
      }
    }
    return undefined
  }

  const allRoutes = [userRoutes, merchantRoutes, adminRoutes]
  return findRoute(allRoutes, path)
}

export const hasPermission = (
  route: RouteObject,
  userRole?: UserRole
): boolean => {
  const meta = route.meta
  if (!meta) return true

  if (meta.roles && meta.roles.length > 0 && userRole) {
    return meta.roles.includes(userRole)
  }

  return true
}

export const filterRoutesByRole = (
  routes: RouteObject[],
  role?: UserRole
): RouteObject[] => {
  return routes
    .filter((route) => hasPermission(route, role))
    .map((route) => {
      if (route.children) {
        return {
          ...route,
          children: filterRoutesByRole(route.children, role)
        }
      }
      return route
    })
}

export const generateMenuRoutes = (
  routes: RouteObject[],
  parentKey = ''
): Array<{
    key: string
    label: string
    icon?: string
    children?: Array<{ key: string; label: string; icon?: string }>
  }> => {
  return routes
    .filter((route) => route.meta?.icon || route.children)
    .map((route) => {
      const key = parentKey ? `${parentKey}-${route.path}` : route.path || 'root'
      const label = route.meta?.title || route.path || 'Unnamed'

      if (route.children && route.children.length > 0) {
        const children = generateMenuRoutes(route.children, key)
        return {
          key,
          label,
          icon: route.meta?.icon,
          children
        }
      }

      return {
        key,
        label,
        icon: route.meta?.icon
      }
    })
}
