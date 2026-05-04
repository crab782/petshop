import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMerchantStore } from '../merchant'
import type { MerchantInfo } from '../merchant'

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

describe('useMerchantStore', () => {
  beforeEach(() => {
    LOCAL_STORAGE_MOCK.clear()
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('初始状态', () => {
    it('应该正确初始化默认状态', () => {
      const merchantStore = useMerchantStore()
      expect(merchantStore.token).toBe('')
      expect(merchantStore.merchantInfo).toBeNull()
      expect(merchantStore.isLoggedIn).toBe(false)
    })

    it('应该从 localStorage 恢复 token', () => {
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('merchant-token-456')
      const merchantStore = useMerchantStore()
      expect(merchantStore.token).toBe('merchant-token-456')
      expect(merchantStore.isLoggedIn).toBe(true)
    })
  })

  describe('商家信息管理', () => {
    it('应该能够设置商家信息', () => {
      const merchantStore = useMerchantStore()
      const merchantInfo: MerchantInfo = {
        id: 1,
        merchantName: '测试宠物店',
        businessLicense: 'BL123456789',
        contactPhone: '13800138000',
        address: '北京市朝阳区某街道',
        avatar: 'https://example.com/merchant.jpg'
      }
      merchantStore.setMerchantInfo(merchantInfo)
      expect(merchantStore.merchantInfo).toEqual(merchantInfo)
      expect(merchantStore.merchantInfo?.merchantName).toBe('测试宠物店')
    })

    it('应该能够更新商家信息', () => {
      const merchantStore = useMerchantStore()
      const initialInfo: MerchantInfo = {
        id: 1,
        merchantName: '初始名称'
      }
      merchantStore.setMerchantInfo(initialInfo)

      const updatedInfo: MerchantInfo = {
        id: 1,
        merchantName: '更新后的名称',
        address: '新地址'
      }
      merchantStore.setMerchantInfo(updatedInfo)

      expect(merchantStore.merchantInfo?.merchantName).toBe('更新后的名称')
      expect(merchantStore.merchantInfo?.address).toBe('新地址')
    })

    it('应该能够扩展商家信息属性', () => {
      const merchantStore = useMerchantStore()
      const info: MerchantInfo = {
        id: 1,
        merchantName: 'test',
        customField: 'custom-value',
        rating: 4.8
      }
      merchantStore.setMerchantInfo(info)
      expect(merchantStore.merchantInfo?.customField).toBe('custom-value')
      expect(merchantStore.merchantInfo?.rating).toBe(4.8)
    })

    it('商家 ID 应该正确设置', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setMerchantInfo({ id: 99, merchantName: 'shop99' })
      expect(merchantStore.merchantInfo?.id).toBe(99)
    })

    it('处理 null 商家信息', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setMerchantInfo({ id: 1, merchantName: 'test' })
      merchantStore.setMerchantInfo(null as unknown as MerchantInfo)
      expect(merchantStore.merchantInfo).toBeNull()
    })
  })

  describe('店铺状态', () => {
    it('isLoggedIn 应该正确反映登录状态', () => {
      const merchantStore = useMerchantStore()
      expect(merchantStore.isLoggedIn).toBe(false)

      merchantStore.setToken('shop-token')
      expect(merchantStore.isLoggedIn).toBe(true)

      merchantStore.logout()
      expect(merchantStore.isLoggedIn).toBe(false)
    })

    it('登录后应该设置有效的 token', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('valid-merchant-token')
      expect(merchantStore.token).toBe('valid-merchant-token')
      expect(merchantStore.isLoggedIn).toBe(true)
    })

    it('空 token 应该表示未登录', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('')
      expect(merchantStore.isLoggedIn).toBe(false)
    })
  })

  describe('Token 管理', () => {
    it('应该能够设置 Token', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('new-merchant-token')
      expect(merchantStore.token).toBe('new-merchant-token')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenCalledWith('merchant_token', 'new-merchant-token')
    })

    it('checkLogin 应该在有 token 时返回 true', () => {
      LOCAL_STORAGE_MOCK.clear()
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      setActivePinia(createPinia())
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('valid-merchant-token')
      const merchantStore = useMerchantStore()
      const result = merchantStore.checkLogin()
      expect(result).toBe(true)
      expect(merchantStore.token).toBe('valid-merchant-token')
    })

    it('checkLogin 应该在没有 token 时返回 false', () => {
      LOCAL_STORAGE_MOCK.clear()
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      setActivePinia(createPinia())
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce(null)
      const merchantStore = useMerchantStore()
      const result = merchantStore.checkLogin()
      expect(result).toBe(false)
    })

    it('Token 变化时 localStorage 应该同步更新', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('token1')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenLastCalledWith('merchant_token', 'token1')

      merchantStore.setToken('token2')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenLastCalledWith('merchant_token', 'token2')
    })
  })

  describe('员工列表', () => {
    it('商家信息应该包含员工相关字段', () => {
      const merchantStore = useMerchantStore()
      const info: MerchantInfo = {
        id: 1,
        merchantName: '测试商家',
        employees: [
          { id: 1, name: '员工A', role: '美容师' },
          { id: 2, name: '员工B', role: '兽医' }
        ]
      }
      merchantStore.setMerchantInfo(info)
      expect(merchantStore.merchantInfo?.employees).toHaveLength(2)
      expect(merchantStore.merchantInfo?.employees?.[0].name).toBe('员工A')
    })

    it('应该能够扩展员工列表字段', () => {
      const merchantStore = useMerchantStore()
      const info: MerchantInfo = {
        id: 1,
        merchantName: 'test',
        staffCount: 10,
        technicianCount: 5
      }
      merchantStore.setMerchantInfo(info)
      expect(merchantStore.merchantInfo?.staffCount).toBe(10)
      expect(merchantStore.merchantInfo?.technicianCount).toBe(5)
    })
  })

  describe('预约列表', () => {
    it('商家信息应该包含预约相关字段', () => {
      const merchantStore = useMerchantStore()
      const info: MerchantInfo = {
        id: 1,
        merchantName: '测试商家',
        todayAppointments: 15,
        pendingAppointments: 3
      }
      merchantStore.setMerchantInfo(info)
      expect(merchantStore.merchantInfo?.todayAppointments).toBe(15)
      expect(merchantStore.merchantInfo?.pendingAppointments).toBe(3)
    })

    it('应该能够扩展预约相关字段', () => {
      const merchantStore = useMerchantStore()
      const info: MerchantInfo = {
        id: 1,
        merchantName: 'test',
        appointmentCapacity: 50,
        bookedAppointments: 30
      }
      merchantStore.setMerchantInfo(info)
      expect(merchantStore.merchantInfo?.appointmentCapacity).toBe(50)
      expect(merchantStore.merchantInfo?.bookedAppointments).toBe(30)
    })
  })

  describe('持久化', () => {
    it('Token 应该持久化到 localStorage', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('persistent-merchant-token')
      expect(LOCAL_STORAGE_MOCK.setItem).toHaveBeenCalledWith('merchant_token', 'persistent-merchant-token')
    })

    it('登出时应该从 localStorage 移除 token', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('temp-token')
      merchantStore.logout()
      expect(LOCAL_STORAGE_MOCK.removeItem).toHaveBeenCalledWith('merchant_token')
    })

    it('页面刷新后应该恢复 token 状态', () => {
      LOCAL_STORAGE_MOCK.getItem.mockReturnValueOnce('restored-merchant-token')
      const merchantStore = useMerchantStore()
      expect(merchantStore.token).toBe('restored-merchant-token')
      expect(merchantStore.isLoggedIn).toBe(true)
    })
  })

  describe('登出功能', () => {
    it('登出后应该清除所有状态', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('merchant-logout-token')
      merchantStore.setMerchantInfo({ id: 1, merchantName: 'logout-shop' })

      merchantStore.logout()

      expect(merchantStore.token).toBe('')
      expect(merchantStore.merchantInfo).toBeNull()
      expect(merchantStore.isLoggedIn).toBe(false)
      expect(LOCAL_STORAGE_MOCK.removeItem).toHaveBeenCalledWith('merchant_token')
    })

    it('登出后 isLoggedIn 应该为 false', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setToken('some-merchant-token')
      expect(merchantStore.isLoggedIn).toBe(true)

      merchantStore.logout()
      expect(merchantStore.isLoggedIn).toBe(false)
    })
  })

  describe('边界情况', () => {
    it('应该处理特殊字符的 token', () => {
      const merchantStore = useMerchantStore()
      const specialToken = 'merchant!@#$%^&*()_+-=[]{}|;:,.<>?'
      merchantStore.setToken(specialToken)
      expect(merchantStore.token).toBe(specialToken)
    })

    it('连续登录登出应该正确处理', () => {
      const merchantStore = useMerchantStore()

      merchantStore.setToken('token1')
      merchantStore.setMerchantInfo({ id: 1, merchantName: 'shop1' })
      expect(merchantStore.isLoggedIn).toBe(true)

      merchantStore.logout()
      expect(merchantStore.isLoggedIn).toBe(false)

      merchantStore.setToken('token2')
      merchantStore.setMerchantInfo({ id: 2, merchantName: 'shop2' })
      expect(merchantStore.isLoggedIn).toBe(true)
      expect(merchantStore.merchantInfo?.id).toBe(2)
    })

    it('应该处理长商家名称', () => {
      const merchantStore = useMerchantStore()
      const longName = 'A'.repeat(100)
      merchantStore.setMerchantInfo({ id: 1, merchantName: longName })
      expect(merchantStore.merchantInfo?.merchantName).toHaveLength(100)
    })

    it('应该处理空商家名称', () => {
      const merchantStore = useMerchantStore()
      merchantStore.setMerchantInfo({ id: 1, merchantName: '' })
      expect(merchantStore.merchantInfo?.merchantName).toBe('')
    })
  })
})
