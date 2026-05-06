import type { NavigateFunction, Location } from 'react-router-dom'
import type { UserRole } from './types'

interface AuthState {
  isAuthenticated: boolean
  userRole?: UserRole
  token?: string
}

interface PermissionConfig {
  auth: AuthState
  navigate: NavigateFunction
  location: Location
}

const publicPaths = [
  '/login',
  '/register',
  '/user',
  '/user/services',
  '/user/services/*',
  '/user/products/*',
  '/user/shop/*',
  '/user/merchant/*',
  '/user/adoptions',
  '/user/adoptions/*',
  '/user/auctions',
  '/user/auctions/*',
  '/user/breeding',
  '/user/breeding/*',
  '/user/urgent-transfers',
  '/user/urgent-transfers/*'
]

const rolePaths: Record<UserRole, string> = {
  user: '/user',
  member: '/user',
  merchant: '/merchant',
  admin: '/admin'
}

export const checkAuth = (auth: AuthState): boolean => {
  return auth.isAuthenticated && !!auth.token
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
  return publicPaths.some((path) => {
    if (path.endsWith('*')) {
      return pathname.startsWith(path.slice(0, -1))
    }
    return pathname === path || pathname.startsWith(`${path}/`)
  })
}

export const permissionGuard = ({ auth, navigate, location }: PermissionConfig): void => {
  const { pathname } = location

  if (isPublicPath(pathname)) {
    if (pathname === '/login' || pathname === '/register') {
      if (checkAuth(auth)) {
        const targetPath = rolePaths[auth.userRole!] || '/user'
        navigate(targetPath, { replace: true })
      }
    }
    return
  }

  if (!checkAuth(auth)) {
    navigate('/login', {
      replace: true,
      state: { from: location }
    })
    return
  }

  const requiredRole = getRoleFromPath(pathname)
  if (requiredRole && !checkRole(auth, requiredRole)) {
    const targetPath = rolePaths[auth.userRole!] || '/user'
    navigate(targetPath, { replace: true })
    return
  }
}

export const createAuthGuard =
  (auth: AuthState) =>
  ({ navigate, location }: { navigate: NavigateFunction; location: Location }) => {
    permissionGuard({ auth, navigate, location })
  }

export const getLoginRedirectUrl = (role?: UserRole): string => {
  if (!role) return '/user'
  return rolePaths[role] || '/user'
}

export const hasPermission = (auth: AuthState, requiredRole?: UserRole): boolean => {
  if (!auth.isAuthenticated || !auth.token) {
    return false
  }

  if (!requiredRole) {
    return true
  }

  return auth.userRole === requiredRole
}

export const validateRouteMeta = (
  pathname: string,
  auth: AuthState,
  routeMeta?: {
    requiresAuth?: boolean
    roles?: UserRole[]
  }
): boolean => {
  if (!routeMeta) return true

  if (routeMeta.requiresAuth && !checkAuth(auth)) {
    return false
  }

  if (routeMeta.roles && routeMeta.roles.length > 0) {
    if (!auth.userRole || !routeMeta.roles.includes(auth.userRole)) {
      return false
    }
  }

  return true
}

export const getUnauthorizedRedirect = (
  auth: AuthState,
  pathname: string
): string => {
  if (!auth.isAuthenticated || !auth.token) {
    return '/login'
  }

  const userRole = auth.userRole
  if (!userRole) {
    return '/user'
  }

  if (pathname.startsWith('/admin') && userRole !== 'admin') {
    return '/user'
  }

  if (pathname.startsWith('/merchant') && userRole !== 'merchant') {
    return '/user'
  }

  return rolePaths[userRole] || '/user'
}
