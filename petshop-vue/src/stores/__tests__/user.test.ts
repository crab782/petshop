import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '../user'
import type { UserInfo } from '../user'

const LOCAL_STORAGE_MOCK = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: () => { store = {} }
  }
})()

Object.defineProperty(global, 'localStorage', {
  value: LOCAL_STORAGE_MOCK,
  writable: true
})

describe('useUserStore', () => {
  beforeEach(() => {
    LOCAL_STORAGE_MOCK.clear()
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('初始状态', () => {
    it('应该正确初始化默认状态', () => {
      const userStore = useUserStore()
      expect(userStore.token).toBe('')
      expect(userStore.userInfo).toBeNull()
      expect(userStore.permissions).toEqual([])
      expect(userStore.isLoggedIn).toBe(false)
    })

    it('应该从 localStorage 恢复 token', () => {
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('test-token-123')
      const userStore = useUserStore()
      expect(userStore.token).toBe('test-token-123')
      expect(userStore.isLoggedIn).toBe(true)
    })
  })

  describe('登录状态', () => {
    it('应该能够设置 Token', () => {
      const userStore = useUserStore()
      userStore.setToken('new-jwt-token')
      expect(userStore.token).toBe('new-jwt-token')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenCalledWith('user_token', 'new-jwt-token')
    })

    it('登录后 isLoggedIn 应该为 true', () => {
      const userStore = useUserStore()
      userStore.setToken('logged-in-token')
      expect(userStore.isLoggedIn).toBe(true)
    })

    it('应该能够设置用户信息', () => {
      const userStore = useUserStore()
      const userInfo: UserInfo = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        phone: '13800138000',
        avatar: 'https://example.com/avatar.jpg'
      }
      userStore.setUserInfo(userInfo)
      expect(userStore.userInfo).toEqual(userInfo)
      expect(userStore.userInfo?.username).toBe('testuser')
    })

    it('应该能够设置权限', () => {
      const userStore = useUserStore()
      const permissions = ['user:read', 'user:write', 'admin:access']
      userStore.setPermissions(permissions)
      expect(userStore.permissions).toEqual(permissions)
      expect(userStore.permissions).toHaveLength(3)
    })

    it('登出后应该清除所有状态', () => {
      const userStore = useUserStore()
      userStore.setToken('token-to-logout')
      userStore.setUserInfo({ id: 1, username: 'user' })
      userStore.setPermissions(['read'])

      userStore.logout()

      expect(userStore.token).toBe('')
      expect(userStore.userInfo).toBeNull()
      expect(userStore.permissions).toEqual([])
      expect(userStore.isLoggedIn).toBe(false)
      expect(LOCAL_STORAGE_MOCK.removeItem).toHaveBeenCalledWith('user_token')
    })

    it('登出后 isLoggedIn 应该为 false', () => {
      const userStore = useUserStore()
      userStore.setToken('some-token')
      expect(userStore.isLoggedIn).toBe(true)

      userStore.logout()
      expect(userStore.isLoggedIn).toBe(false)
    })
  })

  describe('用户信息管理', () => {
    it('应该能够更新用户信息', () => {
      const userStore = useUserStore()
      const initialInfo: UserInfo = {
        id: 1,
        username: 'initial'
      }
      userStore.setUserInfo(initialInfo)

      const updatedInfo: UserInfo = {
        id: 1,
        username: 'updated',
        email: 'updated@example.com'
      }
      userStore.setUserInfo(updatedInfo)

      expect(userStore.userInfo?.username).toBe('updated')
      expect(userStore.userInfo?.email).toBe('updated@example.com')
    })

    it('应该能够扩展用户信息属性', () => {
      const userStore = useUserStore()
      const info: UserInfo = {
        id: 1,
        username: 'test',
        customField: 'custom-value',
        anotherField: 123
      }
      userStore.setUserInfo(info)
      expect(userStore.userInfo?.customField).toBe('custom-value')
      expect(userStore.userInfo?.anotherField).toBe(123)
    })

    it('用户 ID 应该正确设置', () => {
      const userStore = useUserStore()
      userStore.setUserInfo({ id: 42, username: 'user42' })
      expect(userStore.userInfo?.id).toBe(42)
    })
  })

  describe('Token 管理', () => {
    it('checkLogin 应该在有 token 时返回 true', () => {
      LOCAL_STORAGE_MOCK.clear()
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      setActivePinia(createPinia())
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('valid-token')
      const userStore = useUserStore()
      const result = userStore.checkLogin()
      expect(result).toBe(true)
      expect(userStore.token).toBe('valid-token')
    })

    it('checkLogin 应该在没有 token 时返回 false', () => {
      LOCAL_STORAGE_MOCK.clear()
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      setActivePinia(createPinia())
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      const userStore = useUserStore()
      const result = userStore.checkLogin()
      expect(result).toBe(false)
    })

    it('设置空 token 应该导致 isLoggedIn 为 false', () => {
      const userStore = useUserStore()
      userStore.setToken('')
      expect(userStore.isLoggedIn).toBe(false)
    })

    it('Token 变化时 localStorage 应该同步更新', () => {
      const userStore = useUserStore()
      userStore.setToken('token1')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenLastCalledWith('user_token', 'token1')

      userStore.setToken('token2')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenLastCalledWith('user_token', 'token2')
    })
  })

  describe('持久化', () => {
    it('Token 应该持久化到 localStorage', () => {
      const userStore = useUserStore()
      userStore.setToken('persistent-token')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenCalledWith('user_token', 'persistent-token')
    })

    it('登出时应该从 localStorage 移除 token', () => {
      const userStore = useUserStore()
      userStore.setToken('temp-token')
      userStore.logout()
      expect(LOCAL_STORAGE_MOCK.removeItem).toHaveBeenCalledWith('user_token')
    })

    it('页面刷新后应该恢复 token 状态', () => {
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('restored-token')
      const userStore = useUserStore()
      expect(userStore.token).toBe('restored-token')
      expect(userStore.isLoggedIn).toBe(true)
    })

    it('多次调用 setToken 应该只保留最新的值', () => {
      const userStore = useUserStore()
      userStore.setToken('first-token')
      userStore.setToken('second-token')
      userStore.setToken('final-token')
      expect(userStore.token).toBe('final-token')
    })
  })

  describe('计算属性', () => {
    it('isLoggedIn 应该基于 token 计算', () => {
      const userStore = useUserStore()
      expect(userStore.isLoggedIn).toBe(false)

      userStore.token = 'has-token'
      expect(userStore.isLoggedIn).toBe(true)

      userStore.token = ''
      expect(userStore.isLoggedIn).toBe(false)
    })

    it('isLoggedIn 应该正确处理各种 token 格式', () => {
      const userStore = useUserStore()

      userStore.setToken('jwt.token.here')
      expect(userStore.isLoggedIn).toBe(true)

      userStore.setToken('simple-token')
      expect(userStore.isLoggedIn).toBe(true)

      userStore.setToken('a')
      expect(userStore.isLoggedIn).toBe(true)

      userStore.setToken('')
      expect(userStore.isLoggedIn).toBe(false)
    })
  })

  describe('权限管理', () => {
    it('应该能够清空权限', () => {
      const userStore = useUserStore()
      userStore.setPermissions(['read', 'write'])
      expect(userStore.permissions).toHaveLength(2)

      userStore.setPermissions([])
      expect(userStore.permissions).toEqual([])
    })

    it('应该能够添加新权限', () => {
      const userStore = useUserStore()
      userStore.setPermissions(['read'])
      userStore.setPermissions([...userStore.permissions, 'write'])
      expect(userStore.permissions).toContain('read')
      expect(userStore.permissions).toContain('write')
    })

    it('登出时权限应该被清空', () => {
      const userStore = useUserStore()
      userStore.setPermissions(['admin', 'user'])
      expect(userStore.permissions).toHaveLength(2)

      userStore.logout()
      expect(userStore.permissions).toEqual([])
    })
  })

  describe('边界情况', () => {
    it('应该处理 null 用户信息', () => {
      const userStore = useUserStore()
      userStore.setUserInfo({ id: 1, username: 'test' })
      userStore.setUserInfo(null as unknown as UserInfo)
      expect(userStore.userInfo).toBeNull()
    })

    it('应该处理空字符串权限数组', () => {
      const userStore = useUserStore()
      userStore.setPermissions([])
      expect(userStore.permissions).toEqual([])
      expect(userStore.permissions).toHaveLength(0)
    })

    it('应该处理特殊字符的 token', () => {
      const userStore = useUserStore()
      const specialToken = 'token!@#$%^&*()_+-=[]{}|;:,.<>?'
      userStore.setToken(specialToken)
      expect(userStore.token).toBe(specialToken)
    })

    it('连续登录登出应该正确处理', () => {
      const userStore = useUserStore()

      userStore.setToken('token1')
      userStore.setUserInfo({ id: 1, username: 'user1' })
      expect(userStore.isLoggedIn).toBe(true)

      userStore.logout()
      expect(userStore.isLoggedIn).toBe(false)

      userStore.setToken('token2')
      userStore.setUserInfo({ id: 2, username: 'user2' })
      expect(userStore.isLoggedIn).toBe(true)
      expect(userStore.userInfo?.id).toBe(2)
    })
  })
})
