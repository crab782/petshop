import { create } from 'zustand'
import type { UserInfo as ApiUserInfo } from '../api/auth'

export interface UserInfo extends ApiUserInfo {
  [key: string]: any
}

interface UserCore {
  token: string
  userInfo: UserInfo | null
  permissions: string[]
}

export interface UserState extends UserCore {
  isLoggedIn: boolean
  setToken: (newToken: string) => void
  setUserInfo: (info: UserInfo | null) => void
  setPermissions: (perms: string[]) => void
  logout: () => void
  checkLogin: () => boolean
  /** React 侧兼容别名 */
  updateUserInfo: (data: Partial<UserInfo>) => void
  clearUserInfo: () => void
}

const TOKEN_KEY = 'user_token'

const core = (state: UserCore): UserCore => ({
  token: state.token,
  userInfo: state.userInfo,
  permissions: state.permissions,
})

const derive = (state: UserCore): UserCore & { isLoggedIn: boolean } => ({
  ...state,
  isLoggedIn: !!state.token,
})

/** 对应 Pinia useUserStore('user')，持久化键 user_token 保持一致 */
export const useUserStore = create<UserState>()((set, get) => {
  const update = (patch: Partial<UserCore>) => set(derive({ ...core(get()), ...patch }))

  return {
    ...derive({
      token: localStorage.getItem(TOKEN_KEY) || '',
      userInfo: null,
      permissions: [],
    }),
    setToken: (newToken) => {
      localStorage.setItem(TOKEN_KEY, newToken)
      update({ token: newToken })
    },
    setUserInfo: (info) => update({ userInfo: info }),
    setPermissions: (perms) => update({ permissions: perms }),
    logout: () => {
      localStorage.removeItem(TOKEN_KEY)
      update({ token: '', userInfo: null, permissions: [] })
    },
    checkLogin: () => {
      const storedToken = localStorage.getItem(TOKEN_KEY)
      if (storedToken) {
        update({ token: storedToken })
        return true
      }
      return false
    },
    updateUserInfo: (data) => {
      const info = get().userInfo
      if (info) update({ userInfo: { ...info, ...data } })
    },
    clearUserInfo: () => update({ userInfo: null }),
  }
})
