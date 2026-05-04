import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserRole } from '../types'

interface AppConfig {
  theme: 'light' | 'dark'
  language: 'zh' | 'en'
  sidebarCollapsed: boolean
}

interface AppState {
  token: string | null
  role: UserRole | null
  config: AppConfig
  setToken: (token: string | null) => void
  setRole: (role: UserRole | null) => void
  clearAuth: () => void
  setTheme: (theme: 'light' | 'dark') => void
  setLanguage: (language: 'zh' | 'en') => void
  toggleSidebar: () => void
}

const STORAGE_KEY = 'petshop_app_state'

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      role: null,
      config: {
        theme: 'light',
        language: 'zh',
        sidebarCollapsed: false,
      },
      setToken: (token) => set({ token }),
      setRole: (role) => set({ role }),
      clearAuth: () => set({ token: null, role: null }),
      setTheme: (theme) =>
        set((state) => ({
          config: { ...state.config, theme },
        })),
      setLanguage: (language) =>
        set((state) => ({
          config: { ...state.config, language },
        })),
      toggleSidebar: () =>
        set((state) => ({
          config: {
            ...state.config,
            sidebarCollapsed: !state.config.sidebarCollapsed,
          },
        })),
    }),
    {
      name: STORAGE_KEY,
    }
  )
)
