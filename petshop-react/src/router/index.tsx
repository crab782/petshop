import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { userRoutes } from './modules/user'
import { merchantRoutes } from './modules/merchant'
import { adminRoutes } from './modules/admin'
import type { UserRole } from './types'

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

const getUserRoutes = (role?: UserRole): RouteObject[] => {
  const routes: RouteObject[] = [...publicRoutes]

  if (role) {
    switch (role) {
      case 'user':
        routes.push(...flattenRoutes(userRoutes))
        break
      case 'merchant':
        routes.push(...flattenRoutes(merchantRoutes))
        break
      case 'admin':
        routes.push(...flattenRoutes(adminRoutes))
        break
    }
  }

  routes.push(homeRedirect)

  routes.push({
    path: '*',
    element: (
      <Suspense fallback={<Loading />}>
        <NotFound />
      </Suspense>
    )
  })

  return routes
}

export const createAppRouter = (role?: UserRole) => {
  const routes = getUserRoutes(role)
  return createBrowserRouter(routes)
}

export { userRoutes, merchantRoutes, adminRoutes }
export type { UserRole }
