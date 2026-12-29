// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

const { mockPost, mockGet } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  mockGet: vi.fn(),
}))

vi.mock(import('@/api/axios'), async (importOriginal) => {
  const actual = await importOriginal()
  const mockedApi = {
    post: mockPost,
    get: mockGet,
    put: vi.fn(),
    delete: vi.fn(),
  }
  return { ...actual, api: mockedApi, default: mockedApi }
})

import {
  AUTH_ROLE_CONFIG,
  buildLoginRedirect,
  clearAllTokens,
  getRoleFromStorage,
  getTokenByRole,
  getTokenExpiresAt,
  getTokenForPath,
  isTokenExpired,
  normalizeRole,
  resolveSafeRedirect,
  setStoredUserInfo,
  setTokenByRole,
} from '../tokens'
import {
  applyLoginSession,
  handleAuthExpired,
  loadUserProfile,
  loginByRole,
  logoutByRole,
  restoreAuthFromStorage,
  setAuthExpiredHandler,
} from '../service'
import { useAuth } from '../useAuth'
import { useAdminStore, useAppStore, useMerchantStore, useUserStore } from '@/stores'
import { handleResponseError } from '@/api/interceptors'

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (value: string) =>
    btoa(unescape(encodeURIComponent(value))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${encode('{"alg":"HS256"}')}.${encode(JSON.stringify(payload))}.signature`
}

describe('认证 Token 管理与登录过期处理', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    clearAllTokens()
    useUserStore.getState().logout()
    useMerchantStore.getState().logout()
    useAdminStore.getState().logout()
    useAppStore.getState().clearAuth()
    setAuthExpiredHandler(null)
  })

  afterEach(() => {
    setAuthExpiredHandler(null)
  })

  it('三端持久化键与首页/登录路径保持 Vue 原配置', () => {
    expect(AUTH_ROLE_CONFIG.user).toEqual({
      tokenKey: 'user_token',
      infoKey: 'userInfo',
      loginPath: '/login',
      homePath: '/user/home',
    })
    expect(AUTH_ROLE_CONFIG.merchant).toEqual({
      tokenKey: 'merchant_token',
      infoKey: 'merchantInfo',
      loginPath: '/merchant/login',
      homePath: '/merchant/home',
    })
    expect(AUTH_ROLE_CONFIG.admin).toEqual({
      tokenKey: 'admin_token',
      infoKey: 'adminInfo',
      loginPath: '/admin/login',
      homePath: '/admin/dashboard',
    })
  })

  it('按路径前缀选择 user/merchant/admin token，兼容 sessionStorage', () => {
    setTokenByRole('user', 'user-t')
    sessionStorage.setItem('merchant_token', 'merchant-t')
    setTokenByRole('admin', 'admin-t')

    expect(getTokenForPath('/user/profile')).toBe('user-t')
    expect(getTokenForPath('/merchant/home')).toBe('merchant-t')
    expect(getTokenForPath('/admin/dashboard')).toBe('admin-t')
    expect(getTokenForPath('/')).toBe('user-t')
    expect(getRoleFromStorage()).toBe('admin')
    expect(normalizeRole('merchant')).toBe('merchant')
    expect(normalizeRole('unknown')).toBe('user')
  })

  it('解析 JWT exp 并判定过期，兼容无 exp 的 opaque token', () => {
    const now = 1_700_000_000_000
    const valid = makeJwt({ exp: Math.floor(now / 1000) + 3600, name: '张三' })
    const expired = makeJwt({ exp: Math.floor(now / 1000) - 10 })

    expect(getTokenExpiresAt(valid)).toBe(Math.floor(now / 1000) * 1000 + 3600 * 1000)
    expect(isTokenExpired(valid, now)).toBe(false)
    expect(isTokenExpired(expired, now)).toBe(true)
    expect(getTokenExpiresAt('opaque-token')).toBeNull()
    expect(isTokenExpired('opaque-token', now)).toBe(false)
    expect(isTokenExpired(null, now)).toBe(false)
  })

  it('resolveSafeRedirect 防止开放重定向与登录页循环', () => {
    expect(resolveSafeRedirect('?redirect=%2Fuser%2Forders', 'user')).toBe('/user/orders')
    expect(resolveSafeRedirect('', 'merchant')).toBe('/merchant/home')
    expect(resolveSafeRedirect('?redirect=https://evil.com', 'user')).toBe('/user/home')
    expect(resolveSafeRedirect('?redirect=//evil.com', 'admin')).toBe('/admin/dashboard')
    expect(resolveSafeRedirect('?redirect=%2Flogin', 'user')).toBe('/user/home')
    expect(resolveSafeRedirect('?redirect=%2Fadmin%2Flogin', 'admin')).toBe('/admin/dashboard')
    expect(buildLoginRedirect('admin', '/admin/erp/inventory')).toBe(
      '/admin/login?redirect=%2Fadmin%2Ferp%2Finventory'
    )
    expect(buildLoginRedirect('user', '/login?redirect=%2Fuser')).toBe('/login')
  })

  it('loginByRole("user") 调用用户端接口并写入 user_token/userInfo', async () => {
    mockPost.mockResolvedValue({
      token: 'user-jwt',
      user: { id: 1, username: 'xiaoming', permissions: ['user:profile:view'] },
    })

    const result = await loginByRole('user', { loginIdentifier: '13800138000', password: '123456' })

    expect(mockPost).toHaveBeenCalledWith('/api/auth/login', {
      loginIdentifier: '13800138000',
      password: '123456',
      role: 'user',
    })
    expect(result).toMatchObject({ token: 'user-jwt', role: 'user' })
    expect(localStorage.getItem('user_token')).toBe('user-jwt')
    expect(JSON.parse(localStorage.getItem('userInfo')!)).toMatchObject({ id: 1 })
    expect(useUserStore.getState().isLoggedIn).toBe(true)
    expect(useUserStore.getState().permissions).toEqual(['user:profile:view'])
    expect(useAppStore.getState().token).toBe('user-jwt')
    expect(useAppStore.getState().role).toBe('user')
  })

  it('loginByRole("merchant"/"admin") 调用各自登录接口并写入对应凭证', async () => {
    mockPost.mockResolvedValueOnce({ token: 'merchant-jwt', user: { id: 7, merchantName: '宠物店' } })
    const merchant = await loginByRole('merchant', { loginIdentifier: '13900139000', password: '123456' })

    expect(mockPost).toHaveBeenLastCalledWith('/api/auth/merchant/login', {
      loginIdentifier: '13900139000',
      password: '123456',
    })
    expect(merchant.role).toBe('merchant')
    expect(localStorage.getItem('merchant_token')).toBe('merchant-jwt')
    expect(useMerchantStore.getState().merchantInfo?.merchantName).toBe('宠物店')

    mockPost.mockResolvedValueOnce({ token: 'admin-jwt', user: { id: 9, username: 'admin' } })
    const admin = await loginByRole('admin', { loginIdentifier: 'admin', password: '123456' })

    expect(mockPost).toHaveBeenLastCalledWith('/api/auth/admin/login', {
      loginIdentifier: 'admin',
      password: '123456',
    })
    expect(admin.role).toBe('admin')
    expect(localStorage.getItem('admin_token')).toBe('admin-jwt')
    expect(useAdminStore.getState().adminInfo?.username).toBe('admin')
    expect(useAppStore.getState().role).toBe('admin')
  })

  it('登录响应缺少 token 时抛出错误', async () => {
    mockPost.mockResolvedValue({ code: 200, user: { id: 1 } })
    await expect(loginByRole('user', { loginIdentifier: '13800138000', password: '123456' }))
      .rejects.toThrow('登录失败，未获取到有效令牌')
  })

  it('applyLoginSession 同步权限码与三端 store', () => {
    applyLoginSession('user', { token: 't', user: { id: 2 }, permissions: ['erp:inventory:view'] })
    expect(useUserStore.getState().permissions).toEqual(['erp:inventory:view'])
    expect(useAppStore.getState().token).toBe('t')
  })

  it('logoutByRole 仅清理对应端凭证，可选调用退出接口', async () => {
    applyLoginSession('user', { token: 'u', user: { id: 1 } })
    applyLoginSession('merchant', { token: 'm', user: { id: 2 } })
    applyLoginSession('admin', { token: 'a', user: { id: 3 } })

    const loginPath = await logoutByRole('merchant', { callApi: true })

    expect(mockPost).toHaveBeenCalledWith('/api/auth/logout')
    expect(loginPath).toBe('/merchant/login')
    expect(localStorage.getItem('merchant_token')).toBeNull()
    expect(localStorage.getItem('merchantInfo')).toBeNull()
    expect(useMerchantStore.getState().isLoggedIn).toBe(false)
    expect(localStorage.getItem('user_token')).toBe('u')
    expect(localStorage.getItem('admin_token')).toBe('a')
    expect(useAppStore.getState().token).toBeNull()
  })

  it('restoreAuthFromStorage 恢复三端用户信息并清理过期 token', () => {
    const now = Date.now()
    const expired = makeJwt({ exp: Math.floor(now / 1000) - 60 })
    const valid = makeJwt({ exp: Math.floor(now / 1000) + 3600 })

    localStorage.setItem('admin_token', expired)
    localStorage.setItem('adminInfo', JSON.stringify({ id: 3, username: 'expired-admin' }))
    localStorage.setItem('merchant_token', valid)
    localStorage.setItem('merchantInfo', JSON.stringify({ id: 2, merchantName: 'active-shop' }))
    localStorage.setItem('user_token', valid)
    localStorage.setItem('userInfo', JSON.stringify({ id: 1, permissions: ['a', 'b'] }))

    const session = restoreAuthFromStorage()

    expect(session.role).toBe('merchant')
    expect(localStorage.getItem('admin_token')).toBeNull()
    expect(localStorage.getItem('adminInfo')).toBeNull()
    expect(useAdminStore.getState().isLoggedIn).toBe(false)
    expect(useMerchantStore.getState().merchantInfo?.merchantName).toBe('active-shop')
    expect(useUserStore.getState().permissions).toEqual(['a', 'b'])
    expect(useAppStore.getState().role).toBe('merchant')
  })

  it('handleAuthExpired 清理全部凭证并调用 React Router 跳转 handler', () => {
    applyLoginSession('user', { token: 'u' })
    applyLoginSession('merchant', { token: 'm' })
    applyLoginSession('admin', { token: 'a' })

    const handler = vi.fn()
    setAuthExpiredHandler(handler)
    handleAuthExpired('admin')

    expect(handler).toHaveBeenCalledWith('admin', expect.stringContaining(window.location.pathname))
    expect(localStorage.getItem('user_token')).toBeNull()
    expect(localStorage.getItem('merchant_token')).toBeNull()
    expect(localStorage.getItem('admin_token')).toBeNull()
    expect(useAdminStore.getState().isLoggedIn).toBe(false)
    expect(useUserStore.getState().isLoggedIn).toBe(false)
    expect(useMerchantStore.getState().isLoggedIn).toBe(false)
  })

  it('响应拦截器 401 触发登录过期处理', async () => {
    const handler = vi.fn()
    setAuthExpiredHandler(handler)
    setTokenByRole('admin', 'admin-jwt')

    const error = { response: { status: 401, data: { message: 'Unauthorized' } }, message: 'Request failed' }
    await expect(handleResponseError(error as any)).rejects.toBe(error)
    expect(handler).toHaveBeenCalledWith('user', expect.any(String))
    expect(getTokenByRole('admin')).toBeNull()
  })

  it('loadUserProfile 拉取用户资料并同步权限', async () => {
    mockGet.mockResolvedValue({ id: 1, username: 'xiaoming', permissions: ['p:1'] })
    const info = await loadUserProfile()
    expect(mockGet).toHaveBeenCalledWith('/api/auth/userinfo')
    expect(info).toMatchObject({ id: 1 })
    expect(useUserStore.getState().permissions).toEqual(['p:1'])
    expect(JSON.parse(localStorage.getItem('userInfo')!)).toMatchObject({ username: 'xiaoming' })
  })

  it('useAuth 暴露认证状态、登录、退出与恢复方法', async () => {
    mockPost.mockResolvedValue({ token: 'hook-jwt', user: { id: 1, username: 'xiaoming' } })
    const { result } = renderHook(() => useAuth())
    expect(result.current.isAuthenticated).toBe(false)

    await act(async () => {
      await result.current.login('user', { loginIdentifier: '13800138000', password: '123456' })
    })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.role).toBe('user')
    expect(result.current.user).toMatchObject({ id: 1 })

    await act(async () => {
      await result.current.logout()
    })
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.token).toBeNull()
  })

  it('setStoredUserInfo 支持恢复用户信息', () => {
    setStoredUserInfo('admin', { id: 5, username: 'root' })
    expect(JSON.parse(localStorage.getItem('adminInfo')!)).toEqual({ id: 5, username: 'root' })
    expect(restoreAuthFromStorage().role).toBeUndefined()
  })
})
