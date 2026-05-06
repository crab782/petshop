import Store from 'electron-store'

interface CacheItem<T = unknown> {
  data: T
  timestamp: number
  expiresAt?: number
}

interface CacheStore {
  [key: string]: CacheItem
}

const cacheStore = new Store<CacheStore>({
  name: 'cache',
  defaults: {},
})

const DEFAULT_CACHE_DURATION = 5 * 60 * 1000

export function setCache<T>(key: string, data: T, duration?: number): void {
  try {
    const timestamp = Date.now()
    const expiresAt = duration ? timestamp + duration : timestamp + DEFAULT_CACHE_DURATION

    const cacheItem: CacheItem<T> = {
      data,
      timestamp,
      expiresAt,
    }

    cacheStore.set(key, cacheItem as unknown as CacheItem)
    console.log(`Cache set for key: ${key}`)
  } catch (error) {
    console.error('Failed to set cache:', error)
    throw error
  }
}

export function getCache<T>(key: string): T | null {
  try {
    const cacheItem = cacheStore.get(key) as CacheItem<T> | undefined

    if (!cacheItem) {
      return null
    }

    if (cacheItem.expiresAt && Date.now() > cacheItem.expiresAt) {
      console.log(`Cache expired for key: ${key}`)
      removeCache(key)
      return null
    }

    console.log(`Cache hit for key: ${key}`)
    return cacheItem.data
  } catch (error) {
    console.error('Failed to get cache:', error)
    return null
  }
}

export function removeCache(key: string): void {
  try {
    cacheStore.delete(key)
    console.log(`Cache removed for key: ${key}`)
  } catch (error) {
    console.error('Failed to remove cache:', error)
    throw error
  }
}

export function clearCache(): void {
  try {
    cacheStore.clear()
    console.log('All cache cleared')
  } catch (error) {
    console.error('Failed to clear cache:', error)
    throw error
  }
}

export function hasCache(key: string): boolean {
  try {
    const cacheItem = cacheStore.get(key) as CacheItem | undefined

    if (!cacheItem) {
      return false
    }

    if (cacheItem.expiresAt && Date.now() > cacheItem.expiresAt) {
      removeCache(key)
      return false
    }

    return true
  } catch (error) {
    console.error('Failed to check cache:', error)
    return false
  }
}

export function getCacheTimestamp(key: string): number | null {
  try {
    const cacheItem = cacheStore.get(key) as CacheItem | undefined
    return cacheItem?.timestamp || null
  } catch (error) {
    console.error('Failed to get cache timestamp:', error)
    return null
  }
}

export function getCacheExpiry(key: string): number | null {
  try {
    const cacheItem = cacheStore.get(key) as CacheItem | undefined
    return cacheItem?.expiresAt || null
  } catch (error) {
    console.error('Failed to get cache expiry:', error)
    return null
  }
}

export function getAllCacheKeys(): string[] {
  try {
    return Object.keys(cacheStore.store)
  } catch (error) {
    console.error('Failed to get all cache keys:', error)
    return []
  }
}

export function getCacheSize(): number {
  try {
    return Object.keys(cacheStore.store).length
  } catch (error) {
    console.error('Failed to get cache size:', error)
    return 0
  }
}

export function cleanExpiredCache(): number {
  try {
    const keys = getAllCacheKeys()
    let cleanedCount = 0

    for (const key of keys) {
      const cacheItem = cacheStore.get(key) as CacheItem | undefined
      if (cacheItem?.expiresAt && Date.now() > cacheItem.expiresAt) {
        removeCache(key)
        cleanedCount++
      }
    }

    console.log(`Cleaned ${cleanedCount} expired cache items`)
    return cleanedCount
  } catch (error) {
    console.error('Failed to clean expired cache:', error)
    return 0
  }
}
