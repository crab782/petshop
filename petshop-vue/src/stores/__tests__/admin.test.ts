import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAdminStore } from '../admin'
import type { AdminInfo } from '../admin'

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

describe('useAdminStore', () => {
  beforeEach(() => {
    LOCAL_STORAGE_MOCK.clear()
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('初始状态', () => {
    it('应该正确初始化默认状态', () => {
      const adminStore = useAdminStore()
      expect(adminStore.token).toBe('')
      expect(adminStore.adminInfo).toBeNull()
      expect(adminStore.isLoggedIn).toBe(false)
    })

    it('应该从 localStorage 恢复 token', () => {
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('admin-token-789')
      const adminStore = useAdminStore()
      expect(adminStore.token).toBe('admin-token-789')
      expect(adminStore.isLoggedIn).toBe(true)
    })

    it('初始状态时 isLoggedIn 应该为 false', () => {
      const adminStore = useAdminStore()
      expect(adminStore.isLoggedIn).toBe(false)
    })
  })

  describe('管理员信息管理', () => {
    it('应该能够设置管理员信息', () => {
      const adminStore = useAdminStore()
      const adminInfo: AdminInfo = {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        role: 'super_admin',
        avatar: 'https://example.com/admin.jpg'
      }
      adminStore.setAdminInfo(adminInfo)
      expect(adminStore.adminInfo).toEqual(adminInfo)
      expect(adminStore.adminInfo?.username).toBe('admin')
    })

    it('应该能够更新管理员信息', () => {
      const adminStore = useAdminStore()
      const initialInfo: AdminInfo = {
        id: 1,
        username: 'initial-admin'
      }
      adminStore.setAdminInfo(initialInfo)

      const updatedInfo: AdminInfo = {
        id: 1,
        username: 'updated-admin',
        email: 'updated@example.com'
      }
      adminStore.setAdminInfo(updatedInfo)

      expect(adminStore.adminInfo?.username).toBe('updated-admin')
      expect(adminStore.adminInfo?.email).toBe('updated@example.com')
    })

    it('应该能够扩展管理员信息属性', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'test',
        permissions: ['user:manage', 'system:config'],
        lastLoginTime: '2024-01-01 10:00:00'
      }
      adminStore.setAdminInfo(info)
      expect(adminStore.adminInfo?.permissions).toEqual(['user:manage', 'system:config'])
      expect(adminStore.adminInfo?.lastLoginTime).toBe('2024-01-01 10:00:00')
    })

    it('管理员 ID 应该正确设置', () => {
      const adminStore = useAdminStore()
      adminStore.setAdminInfo({ id: 100, username: 'admin100' })
      expect(adminStore.adminInfo?.id).toBe(100)
    })

    it('应该能够设置管理员角色', () => {
      const adminStore = useAdminStore()
      adminStore.setAdminInfo({ id: 1, username: 'admin', role: 'content_manager' })
      expect(adminStore.adminInfo?.role).toBe('content_manager')
    })

    it('处理 null 管理员信息', () => {
      const adminStore = useAdminStore()
      adminStore.setAdminInfo({ id: 1, username: 'test' })
      adminStore.setAdminInfo(null as unknown as AdminInfo)
      expect(adminStore.adminInfo).toBeNull()
    })
  })

  describe('权限管理', () => {
    it('管理员信息应该包含权限相关字段', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'admin',
        permissions: [
          'user:read',
          'user:write',
          'user:delete',
          'system:config',
          'merchant:approve'
        ]
      }
      adminStore.setAdminInfo(info)
      expect(adminStore.adminInfo?.permissions).toHaveLength(5)
      expect(adminStore.adminInfo?.permissions).toContain('system:config')
    })

    it('应该能够管理多个权限', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'admin',
        permissions: ['user:read', 'user:write', 'admin:access']
      }
      adminStore.setAdminInfo(info)
      expect(info.permissions).toContain('user:read')
      expect(info.permissions).toContain('admin:access')
    })

    it('应该能够区分不同级别的管理员', () => {
      const superAdmin: AdminInfo = {
        id: 1,
        username: 'super',
        role: 'super_admin',
        permissions: ['*']
      }
      const contentAdmin: AdminInfo = {
        id: 2,
        username: 'content',
        role: 'content_admin',
        permissions: ['content:read', 'content:write']
      }

      const adminStore = useAdminStore()
      adminStore.setAdminInfo(superAdmin)
      expect(adminStore.adminInfo?.permissions).toContain('*')

      adminStore.setAdminInfo(contentAdmin)
      expect(adminStore.adminInfo?.role).toBe('content_admin')
    })

    it('应该能够扩展权限字段', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'test',
        role: 'admin',
        accessibleMenus: ['dashboard', 'users', 'merchants', 'settings']
      }
      adminStore.setAdminInfo(info)
      expect(adminStore.adminInfo?.accessibleMenus).toEqual(['dashboard', 'users', 'merchants', 'settings'])
    })
  })

  describe('系统配置', () => {
    it('管理员信息应该包含系统配置相关字段', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'admin',
        systemConfig: {
          maintenanceMode: false,
          registrationEnabled: true,
          maxUploadSize: 10485760
        }
      }
      adminStore.setAdminInfo(info)
      expect(adminStore.adminInfo?.systemConfig?.maintenanceMode).toBe(false)
      expect(adminStore.adminInfo?.systemConfig?.registrationEnabled).toBe(true)
    })

    it('应该能够扩展系统配置字段', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'test',
        emailNotification: true,
        auditEnabled: true,
        logRetentionDays: 90
      }
      adminStore.setAdminInfo(info)
      expect(adminStore.adminInfo?.emailNotification).toBe(true)
      expect(adminStore.adminInfo?.auditEnabled).toBe(true)
      expect(adminStore.adminInfo?.logRetentionDays).toBe(90)
    })

    it('应该能够处理复杂配置对象', () => {
      const adminStore = useAdminStore()
      const info: AdminInfo = {
        id: 1,
        username: 'admin',
        platformSettings: {
          commissionRate: 0.05,
          minimumWithdraw: 100,
          maximumWithdraw: 50000,
          cashbackEnabled: true
        }
      }
      adminStore.setAdminInfo(info)
      expect(adminStore.adminInfo?.platformSettings?.commissionRate).toBe(0.05)
      expect(adminStore.adminInfo?.platformSettings?.maximumWithdraw).toBe(50000)
    })
  })

  describe('登录状态', () => {
    it('isLoggedIn 应该正确反映登录状态', () => {
      const adminStore = useAdminStore()
      expect(adminStore.isLoggedIn).toBe(false)

      adminStore.setToken('admin-logged-in-token')
      expect(adminStore.isLoggedIn).toBe(true)

      adminStore.logout()
      expect(adminStore.isLoggedIn).toBe(false)
    })

    it('登录后应该设置有效的 token', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('valid-admin-token')
      expect(adminStore.token).toBe('valid-admin-token')
      expect(adminStore.isLoggedIn).toBe(true)
    })

    it('空 token 应该表示未登录', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('')
      expect(adminStore.isLoggedIn).toBe(false)
    })
  })

  describe('Token 管理', () => {
    it('应该能够设置 Token', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('new-admin-token')
      expect(adminStore.token).toBe('new-admin-token')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenCalledWith('admin_token', 'new-admin-token')
    })

    it('checkLogin 应该在有 token 时返回 true', () => {
      LOCAL_STORAGE_MOCK.clear()
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      setActivePinia(createPinia())
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('valid-admin-token')
      const adminStore = useAdminStore()
      const result = adminStore.checkLogin()
      expect(result).toBe(true)
      expect(adminStore.token).toBe('valid-admin-token')
    })

    it('checkLogin 应该在没有 token 时返回 false', () => {
      LOCAL_STORAGE_MOCK.clear()
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      setActivePinia(createPinia())
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      const adminStore = useAdminStore()
      const result = adminStore.checkLogin()
      expect(result).toBe(false)
    })

    it('Token 变化时 localStorage 应该同步更新', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('token1')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenLastCalledWith('admin_token', 'token1')

      adminStore.setToken('token2')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenLastCalledWith('admin_token', 'token2')
    })

    it('设置空 token 应该导致 isLoggedIn 为 false', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('')
      expect(adminStore.isLoggedIn).toBe(false)
    })
  })

  describe('持久化', () => {
    it('Token 应该持久化到 localStorage', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('persistent-admin-token')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenCalledWith('admin_token', 'persistent-admin-token')
    })

    it('登出时应该从 localStorage 移除 token', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('temp-admin-token')
      adminStore.logout()
      expect(LOCAL_STORAGE_MOCK.removeItem).toHaveBeenCalledWith('admin_token')
    })

    it('页面刷新后应该恢复 token 状态', () => {
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('restored-admin-token')
      const adminStore = useAdminStore()
      expect(adminStore.token).toBe('restored-admin-token')
      expect(adminStore.isLoggedIn).toBe(true)
    })
  })

  describe('登出功能', () => {
    it('登出后应该清除所有状态', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('admin-logout-token')
      adminStore.setAdminInfo({ id: 1, username: 'logout-admin' })

      adminStore.logout()

      expect(adminStore.token).toBe('')
      expect(adminStore.adminInfo).toBeNull()
      expect(adminStore.isLoggedIn).toBe(false)
      expect(LOCAL_STORAGE_MOCK.removeItem).toHaveBeenCalledWith('admin_token')
    })

    it('登出后 isLoggedIn 应该为 false', () => {
      const adminStore = useAdminStore()
      adminStore.setToken('some-admin-token')
      expect(adminStore.isLoggedIn).toBe(true)

      adminStore.logout()
      expect(adminStore.isLoggedIn).toBe(false)
    })
  })

  describe('计算属性', () => {
    it('isLoggedIn 应该基于 token 计算', () => {
      const adminStore = useAdminStore()
      expect(adminStore.isLoggedIn).toBe(false)

      adminStore.token = 'has-admin-token'
      expect(adminStore.isLoggedIn).toBe(true)

      adminStore.token = ''
      expect(adminStore.isLoggedIn).toBe(false)
    })

    it('isLoggedIn 应该正确处理各种 token 格式', () => {
      const adminStore = useAdminStore()

      adminStore.setToken('jwt.admin.token.here')
      expect(adminStore.isLoggedIn).toBe(true)

      adminStore.setToken('simple-admin-token')
      expect(adminStore.isLoggedIn).toBe(true)

      adminStore.setToken('')
      expect(adminStore.isLoggedIn).toBe(false)
    })
  })

  describe('边界情况', () => {
    it('应该处理特殊字符的 token', () => {
      const adminStore = useAdminStore()
      const specialToken = 'admin!@#$%^&*()_+-=[]{}|;:,.<>?'
      adminStore.setToken(specialToken)
      expect(adminStore.token).toBe(specialToken)
    })

    it('连续登录登出应该正确处理', () => {
      const adminStore = useAdminStore()

      adminStore.setToken('token1')
      adminStore.setAdminInfo({ id: 1, username: 'admin1' })
      expect(adminStore.isLoggedIn).toBe(true)

      adminStore.logout()
      expect(adminStore.isLoggedIn).toBe(false)

      adminStore.setToken('token2')
      adminStore.setAdminInfo({ id: 2, username: 'admin2' })
      expect(adminStore.isLoggedIn).toBe(true)
      expect(adminStore.adminInfo?.id).toBe(2)
    })

    it('应该处理长用户名', () => {
      const adminStore = useAdminStore()
      const longUsername = 'A'.repeat(100)
      adminStore.setAdminInfo({ id: 1, username: longUsername })
      expect(adminStore.adminInfo?.username).toHaveLength(100)
    })

    it('应该处理空用户名', () => {
      const adminStore = useAdminStore()
      adminStore.setAdminInfo({ id: 1, username: '' })
      expect(adminStore.adminInfo?.username).toBe('')
    })

    it('应该处理空字符串权限数组', () => {
      const adminStore = useAdminStore()
      adminStore.setAdminInfo({
        id: 1,
        username: 'test',
        permissions: []
      })
      expect(adminStore.adminInfo?.permissions).toEqual([])
    })
  })
})
