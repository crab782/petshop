/**
 * 封装 uni.setStorageSync
 * 支持 JSON 对象自动序列化
 * @param key 存储键名
 * @param value 存储值（任意类型）
 */
export function setItem<T = any>(key: string, value: T): void {
  try {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value)
    uni.setStorageSync(key, stringValue)
  } catch (error) {
    console.error(`[Storage] setItem error: ${key}`, error)
  }
}

/**
 * 封装 uni.getStorageSync
 * 支持 JSON 对象自动反序列化
 * @param key 存储键名
 * @param defaultValue 默认值
 * @returns 存储值
 */
export function getItem<T = any>(key: string, defaultValue?: T): T {
  try {
    const value = uni.getStorageSync(key)
    
    if (value === undefined || value === null || value === '') {
      return defaultValue as T
    }
    
    if (typeof value === 'string') {
      try {
        return JSON.parse(value) as T
      } catch {
        return value as T
      }
    }
    
    return value as T
  } catch (error) {
    console.error(`[Storage] getItem error: ${key}`, error)
    return defaultValue as T
  }
}

/**
 * 封装 uni.removeStorageSync
 * 移除指定键名的存储
 * @param key 存储键名
 */
export function removeItem(key: string): void {
  try {
    uni.removeStorageSync(key)
  } catch (error) {
    console.error(`[Storage] removeItem error: ${key}`, error)
  }
}

/**
 * 封装 uni.clearStorageSync
 * 清空所有存储
 */
export function clear(): void {
  try {
    uni.clearStorageSync()
  } catch (error) {
    console.error('[Storage] clear error', error)
  }
}

/**
 * 检查存储中是否存在指定键名
 * @param key 存储键名
 * @returns 是否存在
 */
export function hasItem(key: string): boolean {
  try {
    const value = uni.getStorageSync(key)
    return value !== undefined && value !== null && value !== ''
  } catch (error) {
    console.error(`[Storage] hasItem error: ${key}`, error)
    return false
  }
}

/**
 * 获取存储中所有键名
 * @returns 键名数组
 */
export function keys(): string[] {
  try {
    const info = uni.getStorageInfoSync()
    return info.keys || []
  } catch (error) {
    console.error('[Storage] keys error', error)
    return []
  }
}

/**
 * 获取存储信息
 * @returns 存储信息（包含 keys 和 currentSize/limitSize）
 */
export function getInfo(): { keys: string[], currentSize?: number, limitSize?: number } {
  try {
    return uni.getStorageInfoSync()
  } catch (error) {
    console.error('[Storage] getInfo error', error)
    return { keys: [] }
  }
}

export default {
  setItem,
  getItem,
  removeItem,
  clear,
  hasItem,
  keys,
  getInfo
}
