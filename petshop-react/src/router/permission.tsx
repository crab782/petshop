import type { Location, NavigateFunction } from 'react-router-dom'
import { toast } from 'sonner'
import { useAdminStore, useAppStore, useMerchantStore, useUserStore } from '../stores'
import {
  getActivePermissions,
  getActiveRole,
  getRoutePermission,
  hasPermissionCode,
  hasRoutePermission,
  isRouteAuthorized,
  type PermissionContext,
} from '../permissions/core'
import { AUTH_ROLE_CONFIG, buildLoginRedirect, isTokenExpired, normalizeRole, readStorage } from '../auth/tokens'
import { getMergedRouteMeta } from './meta'
import { resolveRoute } from './navigation'
import type { UserRole, VueRouteMeta } from './types'

interface AuthState {
  isAuthenticated: boolean
  userRole?: UserRole
  token?: string
}

interface PermissionConfig {
  auth: AuthState
  navigate: NavigateFunction
  location: Location
  meta?: VueRouteMeta
}

const LOGIN_ROUTES: Record<string, { login: string; home: string }> = {
  user: { login: 'login', home: 'user-home' },
  merchant: { login: 'merchant-login', home: 'merchant-home' },
  admin: { login: 'admin-login', home: 'admin-dashboard' },
}

const rolePaths: Record<UserRole, string> = {
  user: '/user/home',
  member: '/user/home',
  merchant: '/merchant/home',
  admin: '/admin/dashboard',
}

const publicPaths = [
  '/login',
  '/register',
  '/forgot-password',
  '/merchant/login',
  '/merchant/register',
  '/admin/login',
  '/admin/register',
  '/about',
]

function getStoredToken(key: string): string | null {
  return readStorage(key)
}

function isRoleTokenValid(role: 'admin' | 'merchant' | 'user'): boolean {
  const storeToken =
    role === 'admin'
      ? useAdminStore.getState().token
      : role === 'merchant'
        ? useMerchantStore.getState().token
        : useUserStore.getState().token
  const token = storeToken || getStoredToken(AUTH_ROLE_CONFIG[role].tokenKey)
  return !!token && !isTokenExpired(token)
}

/** 对应 Vue 侧按 meta.role 选择 user/merchant/admin store 判断 isLoggedIn（含 JWT 过期校验） */
export function isRoleLoggedIn(role?: string): boolean {
  if (role === 'admin') return isRoleTokenValid('admin')
  if (role === 'merchant') return isRoleTokenValid('merchant')
  return isRoleTokenValid('user')
}

export const checkAuth = (auth: AuthState): boolean => {
  return auth.isAuthenticated && !!auth.token && !isTokenExpired(auth.token)
}

export const checkRole = (auth: AuthState, requiredRole?: UserRole): boolean => {
  if (!requiredRole) return true
  return auth.userRole === requiredRole
}

export const getRoleFromPath = (pathname: string): UserRole | undefined => {
  if (pathname.startsWith('/user')) return 'user'
  if (pathname.startsWith('/merchant')) return 'merchant'
  if (pathname.startsWith('/admin')) return 'admin'
  return undefined
}

export const isPublicPath = (pathname: string): boolean => {
  return publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

function navigateToLogin(navigate: NavigateFunction, role?: string, redirect?: string) {
  const loginName = LOGIN_ROUTES[role || 'user']?.login || 'login'
  let target: string
  try {
    target = resolveRoute(loginName).pathname
  } catch {
    target = '/login'
  }
  navigate(buildLoginRedirect(normalizeRole(role), redirect || target), { replace: true })
}

/** 命中 meta.permission 但缺少权限码时的兜底跳转（保持 Vue 路由表不新增 /403） */
function navigateToForbidden(navigate: NavigateFunction, role?: string): void {
  const home = rolePaths[role as UserRole] || rolePaths[getActiveRole() || 'user'] || '/user/home'
  try {
    const forbidden = resolveRoute('403')
    navigate(`${forbidden.pathname}?redirect=${encodeURIComponent(home)}`, { replace: true })
    return
  } catch {
    // 当前路由表未定义 403 页面，回退到对应端首页
  }
  toast.error('无权限访问该页面')
  navigate(home, { replace: true })
}

/** 对应 Vue router.beforeEach：角色鉴权 + meta.permission 权限码 + 已登录访问登录页重定向 */
export const permissionGuard = ({ auth, navigate, location, meta }: PermissionConfig): void => {
  const effectiveMeta = meta ?? getMergedRouteMeta(location.pathname)
  const role = effectiveMeta.role
  const fullPath = `${location.pathname}${location.search}${location.hash}`

  if (effectiveMeta.requiresAuth && !isRoleLoggedIn(role)) {
    navigateToLogin(navigate, role, fullPath)
    return
  }

  for (const [roleKey, routes] of Object.entries(LOGIN_ROUTES)) {
    let loginPath: string | undefined
    try {
      loginPath = resolveRoute(routes.login).pathname
    } catch {
      continue
    }
    if (location.pathname === loginPath && isRoleLoggedIn(roleKey)) {
      try {
        navigate(resolveRoute(routes.home).pathname, { replace: true })
      } catch {
        navigate(rolePaths[roleKey as UserRole] || '/user/home', { replace: true })
      }
      return
    }
  }

  if (getRoutePermission(effectiveMeta) && !hasRoutePermission(effectiveMeta, getActivePermissions())) {
    navigateToForbidden(navigate, role)
    return
  }

  if (!effectiveMeta.requiresAuth && !isPublicPath(location.pathname) && !checkAuth(auth)) {
    navigateToLogin(navigate, getRoleFromPath(location.pathname), fullPath)
  }
}

export const createAuthGuard =
  (auth: AuthState, meta?: VueRouteMeta) =>
  ({ navigate, location }: { navigate: NavigateFunction; location: Location }) => {
    permissionGuard({ auth, navigate, location, meta: meta ?? getMergedRouteMeta(location.pathname) })
  }

export const getLoginRedirectUrl = (role?: UserRole): string => {
  if (!role) return '/user/home'
  return rolePaths[role] || '/user/home'
}

export const hasPermission = (auth: AuthState, requiredRole?: UserRole): boolean => {
  if (!auth.isAuthenticated || !auth.token) return false
  if (!requiredRole) return true
  return auth.userRole === requiredRole
}

export const validateRouteMeta = (
  _pathname: string,
  auth: AuthState,
  routeMeta?: VueRouteMeta
): boolean => {
  if (!routeMeta) return true
  if (routeMeta.requiresAuth && !checkAuth(auth)) return false
  if (routeMeta.role && !isRoleLoggedIn(routeMeta.role)) return false
  if (routeMeta.roles && routeMeta.roles.length > 0) {
    if (!auth.userRole || !routeMeta.roles.includes(auth.userRole)) return false
  }
  if (getRoutePermission(routeMeta) && !hasRoutePermission(routeMeta, getActivePermissions())) {
    return false
  }
  return true
}

export const canAccessRoute = (meta: VueRouteMeta | undefined, context: PermissionContext): boolean =>
  isRouteAuthorized(meta, context)

export { hasPermissionCode, getActivePermissions, getRoutePermission }

export const getUnauthorizedRedirect = (auth: AuthState, pathname: string): string => {
  if (!auth.isAuthenticated || !auth.token) return '/login'
  const userRole = auth.userRole
  if (!userRole) return '/user/home'
  if (pathname.startsWith('/admin') && userRole !== 'admin') return rolePaths[userRole]
  if (pathname.startsWith('/merchant') && userRole !== 'merchant') return rolePaths[userRole]
  return rolePaths[userRole] || '/user/home'
}

export { useAppStore }
