import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MerchantInfo as ApiMerchantInfo } from '@/api/merchant'

/**
 * 商家信息接口
 */
export interface MerchantInfo extends ApiMerchantInfo {
  shopName?: string
  shopLogo?: string
  shopDescription?: string
  businessHours?: string
  permissions?: string[]
}

/**
 * 店铺信息接口
 */
export interface ShopInfo {
  id: number
  name: string
  logo?: string
  description?: string
  status: 'open' | 'closed' | 'resting'
  rating: number
  address?: string
  phone?: string
  businessLicense?: string
  [key: string]: any
}

/**
 * 商家状态管理 State
 */
export interface MerchantState {
  merchantInfo: MerchantInfo | null
  shopInfo: ShopInfo | null
  permissions: string[]
  token: string
}

const MERCHANT_TOKEN_KEY = 'merchant_token'
const MERCHANT_INFO_KEY = 'merchant_info'
const SHOP_INFO_KEY = 'shop_info'
const MERCHANT_PERMISSIONS_KEY = 'merchant_permissions'

export const useMerchantStore = defineStore('merchant', () => {
  const merchantInfo = ref<MerchantInfo | null>(
    uni.getStorageSync(MERCHANT_INFO_KEY) || null
  )
  const shopInfo = ref<ShopInfo | null>(
    uni.getStorageSync(SHOP_INFO_KEY) || null
  )
  const permissions = ref<string[]>(
    uni.getStorageSync(MERCHANT_PERMISSIONS_KEY) || []
  )
  const token = ref<string>(
    uni.getStorageSync(MERCHANT_TOKEN_KEY) || ''
  )

  /**
   * 判断商家是否已登录
   */
  const isLogin = computed(() => !!token.value)

  /**
   * 获取店铺营业状态
   */
  const shopStatus = computed(() => shopInfo.value?.status || 'closed')

  /**
   * 获取商家角色
   */
  const merchantRole = computed(() => merchantInfo.value?.role || 'merchant')

  /**
   * 商家登录
   * @param newToken - JWT token
   * @param info - 商家信息
   */
  function login(newToken: string, info?: MerchantInfo) {
    token.value = newToken
    uni.setStorageSync(MERCHANT_TOKEN_KEY, newToken)
    
    if (info) {
      merchantInfo.value = info
      uni.setStorageSync(MERCHANT_INFO_KEY, info)
    }
  }

  /**
   * 商家登出
   */
  function logout() {
    token.value = ''
    merchantInfo.value = null
    shopInfo.value = null
    permissions.value = []
    uni.removeStorageSync(MERCHANT_TOKEN_KEY)
    uni.removeStorageSync(MERCHANT_INFO_KEY)
    uni.removeStorageSync(SHOP_INFO_KEY)
    uni.removeStorageSync(MERCHANT_PERMISSIONS_KEY)
  }

  /**
   * 更新商家信息
   * @param info - 商家信息
   */
  function updateMerchantInfo(info: MerchantInfo) {
    merchantInfo.value = info
    uni.setStorageSync(MERCHANT_INFO_KEY, info)
  }

  /**
   * 更新店铺信息
   * @param info - 店铺信息
   */
  function updateShopInfo(info: ShopInfo) {
    shopInfo.value = info
    uni.setStorageSync(SHOP_INFO_KEY, info)
  }

  /**
   * 获取商家信息（从服务器）
   * @description 实际使用时需要调用 API 获取商家信息
   */
  async function fetchMerchantInfo() {
    if (!token.value) {
      throw new Error('未登录')
    }
    
    try {
      const { getMerchantInfo } = await import('@/api/merchant')
      const response = await getMerchantInfo()
      if (response.data) {
        updateMerchantInfo(response.data as MerchantInfo)
      }
      return response
    } catch (error) {
      console.error('获取商家信息失败:', error)
      throw error
    }
  }

  /**
   * 更新权限列表
   * @param perms - 权限列表
   */
  function updatePermissions(perms: string[]) {
    permissions.value = perms
    uni.setStorageSync(MERCHANT_PERMISSIONS_KEY, perms)
  }

  /**
   * 检查是否有指定权限
   * @param permission - 权限标识
   */
  function hasPermission(permission: string): boolean {
    return permissions.value.includes(permission)
  }

  /**
   * 检查登录状态
   */
  function checkLogin(): boolean {
    const storedToken = uni.getStorageSync(MERCHANT_TOKEN_KEY)
    if (storedToken) {
      token.value = storedToken
      const storedInfo = uni.getStorageSync(MERCHANT_INFO_KEY)
      if (storedInfo) {
        merchantInfo.value = storedInfo
      }
      return true
    }
    return false
  }

  return {
    merchantInfo,
    shopInfo,
    permissions,
    token,
    isLogin,
    shopStatus,
    merchantRole,
    login,
    logout,
    updateMerchantInfo,
    updateShopInfo,
    fetchMerchantInfo,
    updatePermissions,
    hasPermission,
    checkLogin
  }
})
