import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as storage from '@/utils/storage'

describe('storage.ts', () => {
  const mockData = {
    token: 'mock-token-123',
    userInfo: { id: 1, name: 'Test User' },
    settings: { theme: 'dark', language: 'zh-CN' },
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('setStorage', () => {
    it('should set string value to storage', () => {
      const setSpy = vi.spyOn(uni, 'setStorageSync').mockReturnValue(undefined as any)
      
      storage.setStorage('token', mockData.token)
      
      expect(setSpy).toHaveBeenCalledWith('token', mockData.token)
      expect(setSpy).toHaveBeenCalledTimes(1)
    })

    it('should set object value to storage', () => {
      const setSpy = vi.spyOn(uni, 'setStorageSync').mockReturnValue(undefined as any)
      
      storage.setStorage('userInfo', mockData.userInfo)
      
      expect(setSpy).toHaveBeenCalledWith('userInfo', mockData.userInfo)
    })

    it('should handle error when setStorage fails', () => {
      vi.spyOn(uni, 'setStorageSync').mockImplementation(() => {
        throw new Error('Storage error')
      })

      expect(() => {
        storage.setStorage('token', mockData.token)
      }).toThrow()
    })
  })

  describe('getStorage', () => {
    it('should get value from storage', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue(mockData.token)
      
      const result = storage.getStorage<string>('token')
      
      expect(result).toBe(mockData.token)
      expect(uni.getStorageSync).toHaveBeenCalledWith('token')
    })

    it('should return null when key not exists', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue(null)
      
      const result = storage.getStorage('nonexistent')
      
      expect(result).toBeNull()
    })

    it('should get object from storage', () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue(mockData.userInfo)
      
      const result = storage.getStorage<typeof mockData.userInfo>('userInfo')
      
      expect(result).toEqual(mockData.userInfo)
    })
  })

  describe('removeStorage', () => {
    it('should remove value from storage', () => {
      const removeSpy = vi.spyOn(uni, 'removeStorageSync').mockReturnValue(undefined as any)
      
      storage.removeStorage('token')
      
      expect(removeSpy).toHaveBeenCalledWith('token')
      expect(removeSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('clearStorage', () => {
    it('should clear all storage', () => {
      const clearSpy = vi.spyOn(uni, 'clearStorageSync').mockReturnValue(undefined as any)
      
      storage.clearStorage()
      
      expect(clearSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('getStorageInfo', () => {
    it('should get storage info', () => {
      const mockInfo = {
        keys: ['token', 'userInfo'],
        currentSize: 1024,
        limitSize: 10240,
      }
      vi.spyOn(uni, 'getStorageInfoSync').mockReturnValue(mockInfo as any)
      
      const result = storage.getStorageInfo()
      
      expect(result).toEqual(mockInfo)
    })
  })
})
