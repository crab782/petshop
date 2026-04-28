import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '../api/auth'
import type { User, LoginParams } from '../types'
import { StorageKeys, setStorage, getStorage, removeStorage } from '../utils/index'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(getStorage<string>(StorageKeys.TOKEN))
  const refreshToken = ref<string | null>(getStorage<string>(StorageKeys.REFRESH_TOKEN))
  const userInfo = ref<User | null>(getStorage<User>(StorageKeys.USER_INFO))
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)

  async function login(params: LoginParams) {
    try {
      const result = await authApi.login(params)
      setToken(result.token, result.refreshToken, result.expiresIn)
      userInfo.value = result.user
      setStorage(StorageKeys.USER_INFO, result.user)
      return result
    } catch (error) {
      throw error
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('logout error:', error)
    } finally {
      clearAuth()
    }
  }

  function setToken(newToken: string, newRefreshToken: string, expiresIn: number) {
    token.value = newToken
    refreshToken.value = newRefreshToken
    setStorage(StorageKeys.TOKEN, newToken)
    setStorage(StorageKeys.REFRESH_TOKEN, newRefreshToken)
    setStorage(StorageKeys.TOKEN_EXPIRE, Date.now() + expiresIn * 1000)
  }

  function clearAuth() {
    token.value = null
    refreshToken.value = null
    userInfo.value = null
    removeStorage(StorageKeys.TOKEN)
    removeStorage(StorageKeys.REFRESH_TOKEN)
    removeStorage(StorageKeys.USER_INFO)
    removeStorage(StorageKeys.TOKEN_EXPIRE)
  }

  async function getUserInfo() {
    try {
      const user = await authApi.getUserInfo()
      userInfo.value = user
      setStorage(StorageKeys.USER_INFO, user)
      return user
    } catch (error) {
      throw error
    }
  }

  async function updateUserInfo(data: Partial<User>) {
    try {
      const user = await authApi.updateUserInfo(data)
      userInfo.value = user
      setStorage(StorageKeys.USER_INFO, user)
      return user
    } catch (error) {
      throw error
    }
  }

  async function refreshAccessToken() {
    if (!refreshToken.value) {
      throw new Error('No refresh token')
    }
    try {
      const result = await authApi.refreshToken(refreshToken.value)
      setToken(result.token, result.refreshToken, result.expiresIn)
      return result.token
    } catch (error) {
      clearAuth()
      throw error
    }
  }

  return {
    token,
    refreshToken,
    userInfo,
    isLoggedIn,
    login,
    logout,
    setToken,
    clearAuth,
    getUserInfo,
    updateUserInfo,
    refreshAccessToken,
  }
})
