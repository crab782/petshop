import type { UserRole } from '@/router/types'

export type AuthRole = 'user' | 'merchant' | 'admin'

export interface AuthRoleConfig {
  tokenKey: string
  infoKey: string
  loginPath: string
  homePath: string
}

/** 与 Vue 登录页、Pinia store、request.ts 保持一致的持久化键与跳转路径 */
export const AUTH_ROLE_CONFIG: Record<AuthRole, AuthRoleConfig> = {
  user: {
    tokenKey: 'user_token',
    infoKey: 'userInfo',
    loginPath: '/login',
    homePath: '/user/home',
  },
  merchant: {
    tokenKey: 'merchant_token',
    infoKey: 'merchantInfo',
    loginPath: '/merchant/login',
    homePath: '/merchant/home',
  },
  admin: {
    tokenKey: 'admin_token',
    infoKey: 'adminInfo',
    loginPath: '/admin/login',
    homePath: '/admin/dashboard',
  },
}

export const ALL_TOKEN_KEYS = Object.values(AUTH_ROLE_CONFIG).map((item) => item.tokenKey)
export const ALL_INFO_KEYS = Object.values(AUTH_ROLE_CONFIG).map((item) => item.infoKey)

const LOGIN_PATHS = new Set(Object.values(AUTH_ROLE_CONFIG).map((item) => item.loginPath))

function getStorage(kind: 'local' | 'session'): Storage | undefined {
  try {
    return kind === 'local' ? localStorage : sessionStorage
  } catch {
    return undefined
  }
}

export function readStorage(key: string): string | null {
  return getStorage('local')?.getItem(key) ?? getStorage('session')?.getItem(key) ?? null
}

export function writeStorage(key: string, value: string): void {
  getStorage('local')?.setItem(key, value)
}

export function removeStorage(key: string): void {
  getStorage('local')?.removeItem(key)
  getStorage('session')?.removeItem(key)
}

export function clearAllTokens(): void {
  for (const key of [...ALL_TOKEN_KEYS, ...ALL_INFO_KEYS]) removeStorage(key)
}

/** 对应 Vue request.ts：按路径前缀选择三端 token */
export function getTokenForPath(pathname: string): string | null {
  if (pathname.startsWith('/merchant/')) return getTokenByRole('merchant')
  if (pathname.startsWith('/admin/')) return getTokenByRole('admin')
  return getTokenByRole('user')
}

export function getTokenByRole(role: AuthRole): string | null {
  return readStorage(AUTH_ROLE_CONFIG[role].tokenKey)
}

export function setTokenByRole(role: AuthRole, token: string): void {
  writeStorage(AUTH_ROLE_CONFIG[role].tokenKey, token)
}

export function getStoredUserInfo<T = any>(role: AuthRole): T | null {
  const raw = readStorage(AUTH_ROLE_CONFIG[role].infoKey)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function setStoredUserInfo(role: AuthRole, info: unknown): void {
  writeStorage(AUTH_ROLE_CONFIG[role].infoKey, JSON.stringify(info))
}

export function clearAuthByRole(role: AuthRole): void {
  removeStorage(AUTH_ROLE_CONFIG[role].tokenKey)
  removeStorage(AUTH_ROLE_CONFIG[role].infoKey)
}

/** 按 admin → merchant → user 顺序探测当前已登录角色，与 init.ts 水合顺序一致 */
export function getRoleFromStorage(): AuthRole | undefined {
  for (const role of ['admin', 'merchant', 'user'] as const) {
    if (getTokenByRole(role)) return role
  }
  return undefined
}

function decodeBinaryUtf8(binary: string, bytes?: number[]): string {
  if (typeof TextDecoder === 'function') {
    const source = bytes ?? Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return new TextDecoder().decode(Uint8Array.from(source))
  }
  return decodeURIComponent(escape(binary))
}

function decodeBase64Url(input: string): string | null {
  try {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    if (typeof atob === 'function') return decodeBinaryUtf8(atob(padded))
    // 无 atob 环境（如精简 Node 运行时）使用纯 JS base64 解码
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
    const bytes: number[] = []
    for (let i = 0; i < padded.length; i += 4) {
      const c0 = alphabet.indexOf(padded[i])
      const c1 = alphabet.indexOf(padded[i + 1])
      const c2 = padded[i + 2] === '=' ? -1 : alphabet.indexOf(padded[i + 2])
      const c3 = padded[i + 3] === '=' ? -1 : alphabet.indexOf(padded[i + 3])
      if (c0 < 0 || c1 < 0 || c2 < -1 || c3 < -1) return null
      bytes.push((c0 << 2) | (c1 >> 4))
      if (c2 >= 0) bytes.push(((c1 & 15) << 4) | (c2 >> 2))
      if (c3 >= 0) bytes.push(((c2 & 3) << 6) | c3)
    }
    return decodeBinaryUtf8(String.fromCharCode(...bytes), bytes)
  } catch {
    return null
  }
}

/** 解析 JWT exp（秒）；非 JWT 或无法解析时返回 null */
export function getTokenExpiresAt(token: string | null | undefined): number | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const payload = decodeBase64Url(parts[1])
  if (!payload) return null
  try {
    const parsed = JSON.parse(payload)
    const exp = typeof parsed?.exp === 'number' ? parsed.exp : Number(parsed?.exp)
    return Number.isFinite(exp) ? exp * 1000 : null
  } catch {
    return null
  }
}

/** 登录过期判定：仅对带 exp 的 JWT 生效，兼容无过期信息的 opaque token */
export function isTokenExpired(token: string | null | undefined, now = Date.now()): boolean {
  const expiresAt = getTokenExpiresAt(token)
  return expiresAt !== null && expiresAt <= now
}

/** 清理 URL 中的 redirect 参数，防止开放重定向及回跳登录页 */
export function resolveSafeRedirect(search: string, role: AuthRole): string {
  const params = new URLSearchParams(search)
  const redirect = params.get('redirect')
  if (!redirect || !redirect.startsWith('/') || redirect.startsWith('//') || redirect.startsWith('/\\')) {
    return AUTH_ROLE_CONFIG[role].homePath
  }
  if (LOGIN_PATHS.has(redirect.split('?')[0])) {
    return AUTH_ROLE_CONFIG[role].homePath
  }
  return redirect
}

/** 构造登录跳转地址并携带 redirect */
export function buildLoginRedirect(role: AuthRole, fullPath?: string): string {
  const { loginPath } = AUTH_ROLE_CONFIG[role]
  if (!fullPath || fullPath.startsWith(loginPath)) return loginPath
  return `${loginPath}?redirect=${encodeURIComponent(fullPath)}`
}

export function normalizeRole(role?: UserRole | AuthRole | string | null): AuthRole {
  if (role === 'admin' || role === 'merchant') return role
  return 'user'
}
