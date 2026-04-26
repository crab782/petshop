import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export interface UserInfo {
  id: number
  username: string
  email?: string
  phone?: string
  avatar?: string
  [key: string]: any
}

export interface UserState {
  token: string
  userInfo: UserInfo | null
  permissions: string[]
  isLoggedIn: boolean
}

const TOKEN_KEY = 'user_token'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref<UserInfo | null>(null)
  const permissions = ref<string[]>([])

  const isLoggedIn = computed(() => !!token.value)

  function setToken(newToken: string) {
    token.value = newToken
    localStorage.setItem(TOKEN_KEY, newToken)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
  }

  function setPermissions(perms: string[]) {
    permissions.value = perms
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    permissions.value = []
    localStorage.removeItem(TOKEN_KEY)
  }

  function checkLogin() {
    const storedToken = localStorage.getItem(TOKEN_KEY)
    if (storedToken) {
      token.value = storedToken
      return true
    }
    return false
  }

  return {
    token,
    userInfo,
    permissions,
    isLoggedIn,
    setToken,
    setUserInfo,
    setPermissions,
    logout,
    checkLogin
  }
})
