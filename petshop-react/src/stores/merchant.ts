import { create } from 'zustand'

export interface MerchantInfo {
  id: number
  merchantName: string
  businessLicense?: string
  contactPhone?: string
  address?: string
  avatar?: string
  [key: string]: any
}

interface MerchantCore {
  token: string
  merchantInfo: MerchantInfo | null
}

export interface MerchantState extends MerchantCore {
  isLoggedIn: boolean
  setToken: (newToken: string) => void
  setMerchantInfo: (info: MerchantInfo | null) => void
  logout: () => void
  checkLogin: () => boolean
  /** React 侧兼容别名 */
  updateMerchantInfo: (data: Partial<MerchantInfo>) => void
  clearMerchantInfo: () => void
}

const TOKEN_KEY = 'merchant_token'

const core = (state: MerchantCore): MerchantCore => ({
  token: state.token,
  merchantInfo: state.merchantInfo,
})

const derive = (state: MerchantCore): MerchantCore & { isLoggedIn: boolean } => ({
  ...state,
  isLoggedIn: !!state.token,
})

/** 对应 Pinia useMerchantStore('merchant')，持久化键 merchant_token */
export const useMerchantStore = create<MerchantState>()((set, get) => {
  const update = (patch: Partial<MerchantCore>) => set(derive({ ...core(get()), ...patch }))

  return {
    ...derive({
      token: localStorage.getItem(TOKEN_KEY) || '',
      merchantInfo: null,
    }),
    setToken: (newToken) => {
      localStorage.setItem(TOKEN_KEY, newToken)
      update({ token: newToken })
    },
    setMerchantInfo: (info) => update({ merchantInfo: info }),
    logout: () => {
      localStorage.removeItem(TOKEN_KEY)
      update({ token: '', merchantInfo: null })
    },
    checkLogin: () => {
      const storedToken = localStorage.getItem(TOKEN_KEY)
      if (storedToken) {
        update({ token: storedToken })
        return true
      }
      return false
    },
    updateMerchantInfo: (data) => {
      const info = get().merchantInfo
      if (info) update({ merchantInfo: { ...info, ...data } })
    },
    clearMerchantInfo: () => update({ merchantInfo: null }),
  }
})
