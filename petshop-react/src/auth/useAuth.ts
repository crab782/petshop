import { useCallback } from 'react'
import { useAdminStore, useAppStore, useMerchantStore, useUserStore } from '@/stores'
import {
  loginByRole,
  loadUserProfile,
  logoutByRole,
  restoreAuthFromStorage,
  type LoginCredentials,
  type LogoutOptions,
} from './service'
import { isTokenExpired, resolveSafeRedirect, resolveSafeRedirect as getRedirectTarget, type AuthRole } from './tokens'

export function useAuth() {
  const token = useAppStore((state) => state.token)
  const role = useAppStore((state) => state.role)
  const userInfo = useUserStore((state) => state.userInfo)
  const merchantInfo = useMerchantStore((state) => state.merchantInfo)
  const adminInfo = useAdminStore((state) => state.adminInfo)

  const login = useCallback(
    (targetRole: AuthRole, credentials: LoginCredentials) => loginByRole(targetRole, credentials),
    []
  )
  const logout = useCallback(
    (targetRole?: AuthRole, options?: LogoutOptions) =>
      logoutByRole(targetRole ?? (role === 'admin' || role === 'merchant' ? role : 'user'), options),
    [role]
  )
  const refreshProfile = useCallback(() => loadUserProfile(), [])

  const user = role === 'admin' ? adminInfo : role === 'merchant' ? merchantInfo : userInfo

  return {
    token,
    role,
    user,
    isAuthenticated: !!token && !isTokenExpired(token),
    login,
    logout,
    refreshProfile,
    restore: restoreAuthFromStorage,
    getRedirectTarget: (search: string, targetRole?: AuthRole) =>
      getRedirectTarget(search, targetRole ?? (role === 'admin' || role === 'merchant' ? role : 'user')),
    resolveSafeRedirect,
  }
}

export default useAuth
