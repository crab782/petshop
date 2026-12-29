import { toast } from 'sonner'
import { api } from '@/api'
import { getUserInfo, logout as logoutApi } from '@/api/auth'
import { useAdminStore, useAppStore, useMerchantStore, useUserStore } from '@/stores'
import type { UserRole } from '@/router/types'
import {
  AUTH_ROLE_CONFIG,
  buildLoginRedirect,
  clearAllTokens,
  clearAuthByRole,
  getRoleFromStorage,
  getStoredUserInfo,
  getTokenByRole,
  isTokenExpired,
  normalizeRole,
  readStorage,
  removeStorage,
  setStoredUserInfo,
  setTokenByRole,
  type AuthRole,
} from './tokens'

export interface LoginCredentials {
  loginIdentifier: string
  password: string
}

export interface LoginResult {
  token: string
  user?: Record<string, any> | null
  role: AuthRole
}

export interface AuthSession {
  role?: AuthRole
  token: string | null
}

type AuthExpiredHandler = (role: AuthRole, fullPath: string) => void
let authExpiredHandler: AuthExpiredHandler | null = null

/** 由 App 注册基于 React Router 的跳转，避免 401 时整页刷新 */
export function setAuthExpiredHandler(handler: AuthExpiredHandler | null): void {
  authExpiredHandler = handler
}

const LOGIN_ENDPOINTS: Record<AuthRole, string> = {
  user: '/api/auth/login',
  merchant: '/api/auth/merchant/login',
  admin: '/api/auth/admin/login',
}

/** 将登录结果同步到持久化存储与三端 Zustand store */
export function applyLoginSession(
  role: AuthRole,
  session: { token: string; user?: any; permissions?: string[] }
): LoginResult {
  const { token, user, permissions } = session
  setTokenByRole(role, token)
  if (user) setStoredUserInfo(role, user)

  if (role === 'admin') {
    useAdminStore.getState().setToken(token)
    if (user) useAdminStore.getState().setAdminInfo(user)
  } else if (role === 'merchant') {
    useMerchantStore.getState().setToken(token)
    if (user) useMerchantStore.getState().setMerchantInfo(user)
  } else {
    useUserStore.getState().setToken(token)
    if (user) useUserStore.getState().setUserInfo(user)
    if (permissions) useUserStore.getState().setPermissions(permissions)
    else if (Array.isArray(user?.permissions)) useUserStore.getState().setPermissions(user.permissions)
  }

  useAppStore.getState().setToken(token)
  useAppStore.getState().setRole(role)
  return { token, user: user ?? null, role }
}

/** 对应 Vue 三端登录页：用户端带 role:'user'，商家/平台走各自登录接口 */
export async function loginByRole(role: AuthRole, credentials: LoginCredentials): Promise<LoginResult> {
  const endpoint = LOGIN_ENDPOINTS[role]
  const payload = role === 'user' ? { ...credentials, role: 'user' } : credentials
  const result = await api.post<{ token: string; user?: any; permissions?: string[] }>(endpoint, payload)
  if (!result?.token) throw new Error('登录失败，未获取到有效令牌')
  return applyLoginSession(role, result)
}

/** 拉取当前用户资料并同步到 store / 持久化（对应 Vue getUserInfo） */
export async function loadUserProfile(): Promise<any> {
  const info = await getUserInfo()
  if (info) {
    useUserStore.getState().setUserInfo(info)
    setStoredUserInfo('user', info)
    if (Array.isArray((info as any).permissions)) {
      useUserStore.getState().setPermissions((info as any).permissions)
    }
  }
  return info
}

export interface LogoutOptions {
  /** 是否调用 POST /api/auth/logout；Vue 布局退出默认不调用 */
  callApi?: boolean
  /** 是否显示「已退出登录」提示 */
  silent?: boolean
  /** 是否清理全部三端凭证（401 过期时使用） */
  clearAll?: boolean
}

/** 对应 Vue 三个 Layout 的 handleLogout：清理对应端 token/info 并重置 store */
export async function logoutByRole(role: AuthRole, options: LogoutOptions = {}): Promise<string> {
  const { callApi = false, silent = false, clearAll = false } = options
  if (callApi) {
    try {
      await logoutApi()
    } catch {
      // 退出接口失败时仍需清理本地状态
    }
  }

  if (clearAll) {
    clearAllTokens()
    useAdminStore.getState().logout()
    useMerchantStore.getState().logout()
    useUserStore.getState().logout()
  } else {
    clearAuthByRole(role)
    if (role === 'admin') useAdminStore.getState().logout()
    else if (role === 'merchant') useMerchantStore.getState().logout()
    else useUserStore.getState().logout()
  }

  useAppStore.getState().clearAuth()
  if (!silent && role !== 'user') toast.success('已退出登录')
  return AUTH_ROLE_CONFIG[role].loginPath
}

/**
 * 应用启动时恢复登录态（对应 Vue Pinia token 初始化 + checkLogin + init.ts hydrateAuthFromStorage）。
 * 检测到 JWT 过期时自动清理对应端凭证。
 */
export function restoreAuthFromStorage(): AuthSession {
  useUserStore.getState().checkLogin()
  useMerchantStore.getState().checkLogin()
  useAdminStore.getState().checkLogin()

  for (const role of ['admin', 'merchant', 'user'] as const) {
    const stored = readStorage(AUTH_ROLE_CONFIG[role].tokenKey)
    if (stored && isTokenExpired(stored)) {
      removeStorage(AUTH_ROLE_CONFIG[role].tokenKey)
      removeStorage(AUTH_ROLE_CONFIG[role].infoKey)
      if (role === 'admin') useAdminStore.getState().logout()
      else if (role === 'merchant') useMerchantStore.getState().logout()
      else useUserStore.getState().logout()
      continue
    }

    const info = getStoredUserInfo(role)
    if (info) {
      if (role === 'admin') useAdminStore.getState().setAdminInfo(info)
      else if (role === 'merchant') useMerchantStore.getState().setMerchantInfo(info)
      else {
        useUserStore.getState().setUserInfo(info)
        if (Array.isArray(info.permissions)) useUserStore.getState().setPermissions(info.permissions)
      }
    }
  }

  const role = getRoleFromStorage()
  const token = role ? getTokenByRole(role) : null
  if (role && token) {
    useAppStore.getState().setToken(token)
    useAppStore.getState().setRole(role)
  } else {
    useAppStore.getState().clearAuth()
  }
  return { role, token }
}

/** 401 / 登录过期：清理全部三端凭证并跳转对应登录页（携带 redirect） */
export function handleAuthExpired(roleOrPath?: AuthRole | UserRole | string): void {
  toast.error('未授权，请重新登录')
  void logoutByRole('user', { silent: true, clearAll: true })

  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/'
  const fullPath = typeof window !== 'undefined'
    ? `${window.location.pathname}${window.location.search}${window.location.hash}`
    : '/'
  const role =
    roleOrPath === 'admin' || roleOrPath === 'merchant' || roleOrPath === 'user'
      ? roleOrPath
      : pathname.startsWith('/admin/')
        ? 'admin'
        : pathname.startsWith('/merchant/')
          ? 'merchant'
          : 'user'

  const target = buildLoginRedirect(role, fullPath)
  if (authExpiredHandler) {
    authExpiredHandler(role, fullPath)
  } else if (typeof window !== 'undefined' && window.location.pathname !== AUTH_ROLE_CONFIG[role].loginPath) {
    window.location.href = target
  }
}

export function getRoleFromPathname(pathname: string): AuthRole {
  if (pathname.startsWith('/admin/')) return 'admin'
  if (pathname.startsWith('/merchant/')) return 'merchant'
  return 'user'
}

export { normalizeRole }
