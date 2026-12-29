import { create } from 'zustand'

export interface AdminInfo {
  id: number
  username: string
  email?: string
  role?: string
  avatar?: string
  [key: string]: any
}

interface AdminCore {
  token: string
  adminInfo: AdminInfo | null
}

export interface AdminState extends AdminCore {
  isLoggedIn: boolean
  setToken: (newToken: string) => void
  setAdminInfo: (info: AdminInfo | null) => void
  logout: () => void
  checkLogin: () => boolean
  /** React 侧兼容别名 */
  updateAdminInfo: (data: Partial<AdminInfo>) => void
  clearAdminInfo: () => void
}

const TOKEN_KEY = 'admin_token'

const core = (state: AdminCore): AdminCore => ({
  token: state.token,
  adminInfo: state.adminInfo,
})

const derive = (state: AdminCore): AdminCore & { isLoggedIn: boolean } => ({
  ...state,
  isLoggedIn: !!state.token,
})

/** 对应 Pinia useAdminStore('admin')，持久化键 admin_token */
export const useAdminStore = create<AdminState>()((set, get) => {
  const update = (patch: Partial<AdminCore>) => set(derive({ ...core(get()), ...patch }))

  return {
    ...derive({
      token: localStorage.getItem(TOKEN_KEY) || '',
      adminInfo: null,
    }),
    setToken: (newToken) => {
      localStorage.setItem(TOKEN_KEY, newToken)
      update({ token: newToken })
    },
    setAdminInfo: (info) => update({ adminInfo: info }),
    logout: () => {
      localStorage.removeItem(TOKEN_KEY)
      update({ token: '', adminInfo: null })
    },
    checkLogin: () => {
      const storedToken = localStorage.getItem(TOKEN_KEY)
      if (storedToken) {
        update({ token: storedToken })
        return true
      }
      return false
    },
    updateAdminInfo: (data) => {
      const info = get().adminInfo
      if (info) update({ adminInfo: { ...info, ...data } })
    },
    clearAdminInfo: () => update({ adminInfo: null }),
  }
})
