import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import Store from 'electron-store'

vi.mock('electron-store', () => {
  const mockStore: Record<string, unknown> = {}
  return {
    default: vi.fn().mockImplementation(() => ({
      get: vi.fn((key: string) => mockStore[key]),
      set: vi.fn((key: string, value: unknown) => {
        mockStore[key] = value
      }),
      delete: vi.fn((key: string) => {
        delete mockStore[key]
      }),
      clear: vi.fn(() => {
        Object.keys(mockStore).forEach(key => delete mockStore[key])
      }),
      store: mockStore,
    })),
  }
})

describe('Cache Utils', () => {
  let cacheStore: InstanceType<typeof Store>

  beforeEach(async () => {
    vi.clearAllMocks()
    const module = await import('../cache')
    cacheStore = new Store({ name: 'cache' })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('setCache', () => {
    it('should set cache with default duration', async () => {
      const { setCache } = await import('../cache')
      const data = { name: 'test' }

      setCache('test-key', data)

      expect(cacheStore.set).toHaveBeenCalled()
      const setCall = vi.mocked(cacheStore.set).mock.calls[0]
      const cacheItem = setCall[1] as { data: typeof data; timestamp: number; expiresAt: number }
      
      expect(cacheItem.data).toEqual(data)
      expect(cacheItem.timestamp).toBeDefined()
      expect(cacheItem.expiresAt).toBeGreaterThan(cacheItem.timestamp)
    })

    it('should set cache with custom duration', async () => {
      const { setCache } = await import('../cache')
      const data = { name: 'test' }
      const customDuration = 10000

      setCache('test-key', data, customDuration)

      const setCall = vi.mocked(cacheStore.set).mock.calls[0]
      const cacheItem = setCall[1] as { data: typeof data; timestamp: number; expiresAt: number }
      
      expect(cacheItem.expiresAt - cacheItem.timestamp).toBe(customDuration)
    })

    it('should handle set error', async () => {
      const { setCache } = await import('../cache')
      vi.mocked(cacheStore.set).mockImplementationOnce(() => {
        throw new Error('Set failed')
      })

      expect(() => setCache('test-key', 'data')).toThrow('Set failed')
    })
  })

  describe('getCache', () => {
    it('should return cached data', async () => {
      const { setCache, getCache } = await import('../cache')
      const data = { name: 'test' }

      setCache('test-key', data)
      const result = getCache('test-key')

      expect(result).toEqual(data)
    })

    it('should return null for non-existent key', async () => {
      const { getCache } = await import('../cache')
      vi.mocked(cacheStore.get).mockReturnValueOnce(undefined)

      const result = getCache('non-existent-key')

      expect(result).toBeNull()
    })

    it('should return null for expired cache', async () => {
      const { getCache } = await import('../cache')
      const expiredCache = {
        data: { name: 'test' },
        timestamp: Date.now() - 10000,
        expiresAt: Date.now() - 1000,
      }

      vi.mocked(cacheStore.get).mockReturnValueOnce(expiredCache)
      const result = getCache('expired-key')

      expect(result).toBeNull()
      expect(cacheStore.delete).toHaveBeenCalledWith('expired-key')
    })
  })

  describe('removeCache', () => {
    it('should remove cache successfully', async () => {
      const { removeCache } = await import('../cache')

      removeCache('test-key')

      expect(cacheStore.delete).toHaveBeenCalledWith('test-key')
    })

    it('should handle remove error', async () => {
      const { removeCache } = await import('../cache')
      vi.mocked(cacheStore.delete).mockImplementationOnce(() => {
        throw new Error('Remove failed')
      })

      expect(() => removeCache('test-key')).toThrow('Remove failed')
    })
  })

  describe('clearCache', () => {
    it('should clear all cache', async () => {
      const { clearCache } = await import('../cache')

      clearCache()

      expect(cacheStore.clear).toHaveBeenCalled()
    })
  })

  describe('hasCache', () => {
    it('should return true for existing cache', async () => {
      const { hasCache } = await import('../cache')
      const validCache = {
        data: { name: 'test' },
        timestamp: Date.now(),
        expiresAt: Date.now() + 10000,
      }

      vi.mocked(cacheStore.get).mockReturnValueOnce(validCache)
      const result = hasCache('test-key')

      expect(result).toBe(true)
    })

    it('should return false for non-existent cache', async () => {
      const { hasCache } = await import('../cache')
      vi.mocked(cacheStore.get).mockReturnValueOnce(undefined)

      const result = hasCache('non-existent-key')

      expect(result).toBe(false)
    })

    it('should return false for expired cache', async () => {
      const { hasCache } = await import('../cache')
      const expiredCache = {
        data: { name: 'test' },
        timestamp: Date.now() - 10000,
        expiresAt: Date.now() - 1000,
      }

      vi.mocked(cacheStore.get).mockReturnValueOnce(expiredCache)
      const result = hasCache('expired-key')

      expect(result).toBe(false)
    })
  })

  describe('getCacheTimestamp', () => {
    it('should return cache timestamp', async () => {
      const { getCacheTimestamp } = await import('../cache')
      const timestamp = Date.now()
      const cache = {
        data: { name: 'test' },
        timestamp,
        expiresAt: Date.now() + 10000,
      }

      vi.mocked(cacheStore.get).mockReturnValueOnce(cache)
      const result = getCacheTimestamp('test-key')

      expect(result).toBe(timestamp)
    })

    it('should return null for non-existent cache', async () => {
      const { getCacheTimestamp } = await import('../cache')
      vi.mocked(cacheStore.get).mockReturnValueOnce(undefined)

      const result = getCacheTimestamp('non-existent-key')

      expect(result).toBeNull()
    })
  })

  describe('getCacheExpiry', () => {
    it('should return cache expiry', async () => {
      const { getCacheExpiry } = await import('../cache')
      const expiresAt = Date.now() + 10000
      const cache = {
        data: { name: 'test' },
        timestamp: Date.now(),
        expiresAt,
      }

      vi.mocked(cacheStore.get).mockReturnValueOnce(cache)
      const result = getCacheExpiry('test-key')

      expect(result).toBe(expiresAt)
    })

    it('should return null for non-existent cache', async () => {
      const { getCacheExpiry } = await import('../cache')
      vi.mocked(cacheStore.get).mockReturnValueOnce(undefined)

      const result = getCacheExpiry('non-existent-key')

      expect(result).toBeNull()
    })
  })

  describe('getAllCacheKeys', () => {
    it('should return all cache keys', async () => {
      const { getAllCacheKeys } = await import('../cache')
      const mockStore = {
        'key1': { data: 'value1', timestamp: Date.now() },
        'key2': { data: 'value2', timestamp: Date.now() },
      }

      vi.mocked(cacheStore.store, 'get').mockReturnValue(mockStore)
      Object.defineProperty(cacheStore, 'store', {
        get: () => mockStore,
        configurable: true,
      })

      const result = getAllCacheKeys()

      expect(result).toEqual(['key1', 'key2'])
    })

    it('should return empty array on error', async () => {
      const { getAllCacheKeys } = await import('../cache')
      Object.defineProperty(cacheStore, 'store', {
        get: () => {
          throw new Error('Store error')
        },
        configurable: true,
      })

      const result = getAllCacheKeys()

      expect(result).toEqual([])
    })
  })

  describe('getCacheSize', () => {
    it('should return cache size', async () => {
      const { getCacheSize } = await import('../cache')
      const mockStore = {
        'key1': { data: 'value1', timestamp: Date.now() },
        'key2': { data: 'value2', timestamp: Date.now() },
      }

      Object.defineProperty(cacheStore, 'store', {
        get: () => mockStore,
        configurable: true,
      })

      const result = getCacheSize()

      expect(result).toBe(2)
    })

    it('should return 0 on error', async () => {
      const { getCacheSize } = await import('../cache')
      Object.defineProperty(cacheStore, 'store', {
        get: () => {
          throw new Error('Store error')
        },
        configurable: true,
      })

      const result = getCacheSize()

      expect(result).toBe(0)
    })
  })

  describe('cleanExpiredCache', () => {
    it('should clean expired cache items', async () => {
      const { cleanExpiredCache } = await import('../cache')
      const mockStore = {
        'key1': {
          data: 'value1',
          timestamp: Date.now() - 10000,
          expiresAt: Date.now() - 1000,
        },
        'key2': {
          data: 'value2',
          timestamp: Date.now(),
          expiresAt: Date.now() + 10000,
        },
      }

      Object.defineProperty(cacheStore, 'store', {
        get: () => mockStore,
        configurable: true,
      })

      vi.mocked(cacheStore.get).mockImplementation((key: string) => mockStore[key])

      const result = cleanExpiredCache()

      expect(result).toBe(1)
      expect(cacheStore.delete).toHaveBeenCalledWith('key1')
    })

    it('should return 0 on error', async () => {
      const { cleanExpiredCache } = await import('../cache')
      Object.defineProperty(cacheStore, 'store', {
        get: () => {
          throw new Error('Store error')
        },
        configurable: true,
      })

      const result = cleanExpiredCache()

      expect(result).toBe(0)
    })
  })
})
