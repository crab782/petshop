import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore } from '@/stores/user'

describe('user.ts store', () => {
  let pinia: ReturnType<typeof createPinia>
  let userStore: ReturnType<typeof useUserStore>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()
  })

  describe('initial state', () => {
    it('should initialize with empty token and null userInfo', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('')
      userStore = useUserStore()

      expect(userStore.token).toBe('')
      expect(userStore.userInfo).toBeNull()
      expect(userStore.isLoggedIn).toBe(false)
    })

    it('should initialize with token from storage', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('test-token')
      userStore = useUserStore()

      expect(userStore.token).toBe('test-token')
      expect(userStore.isLoggedIn).toBe(true)
    })
  })

  describe('setToken', () => {
    it('should set token and save to storage', () => {
      const setSpy = vi.spyOn(uni, 'setStorageSync').mockReturnValue(undefined as any)
      userStore = useUserStore()

      userStore.setToken('new-token')

      expect(userStore.token).toBe('new-token')
      expect(setSpy).toHaveBeenCalledWith('user_token', 'new-token')
    })
  })

  describe('setUserInfo', () => {
    it('should set user info', () => {
      userStore = useUserStore()
      const userInfo = {
        id: 1,
        username: 'testuser',
        nickname: 'Test User',
        avatar: 'https://example.com/avatar.jpg',
        phone: '13812345678',
      }

      userStore.setUserInfo(userInfo)

      expect(userStore.userInfo).toEqual(userInfo)
    })
  })

  describe('logout', () => {
    it('should clear token and user info', () => {
      const removeSpy = vi.spyOn(uni, 'removeStorageSync').mockReturnValue(undefined as any)
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('test-token')
      userStore = useUserStore()
      userStore.setUserInfo({
        id: 1,
        username: 'testuser',
        nickname: 'Test User',
        avatar: '',
        phone: '',
      })

      userStore.logout()

      expect(userStore.token).toBe('')
      expect(userStore.userInfo).toBeNull()
      expect(userStore.isLoggedIn).toBe(false)
      expect(removeSpy).toHaveBeenCalledWith('user_token')
    })
  })

  describe('checkLogin', () => {
    it('should return true if token exists in storage', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('test-token')
      userStore = useUserStore()

      const result = userStore.checkLogin()

      expect(result).toBe(true)
      expect(userStore.token).toBe('test-token')
    })

    it('should return false if token does not exist in storage', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('')
      userStore = useUserStore()

      const result = userStore.checkLogin()

      expect(result).toBe(false)
    })
  })

  describe('isLoggedIn computed', () => {
    it('should be true when token exists', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('token')
      userStore = useUserStore()

      expect(userStore.isLoggedIn).toBe(true)
    })

    it('should be false when token is empty', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('')
      userStore = useUserStore()

      expect(userStore.isLoggedIn).toBe(false)
    })

    it('should update when token changes', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('')
      vi.spyOn(uni, 'setStorageSync').mockReturnValue(undefined as any)
      userStore = useUserStore()

      expect(userStore.isLoggedIn).toBe(false)

      userStore.setToken('new-token')

      expect(userStore.isLoggedIn).toBe(true)
    })
  })
})
