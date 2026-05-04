import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../types'

interface UserState {
  userInfo: User | null
  setUserInfo: (user: User | null) => void
  updateUserInfo: (data: Partial<User>) => void
  clearUserInfo: () => void
}

const STORAGE_KEY = 'petshop_user_info'

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      userInfo: null,
      setUserInfo: (user) => set({ userInfo: user }),
      updateUserInfo: (data) =>
        set((state) => ({
          userInfo: state.userInfo ? { ...state.userInfo, ...data } : null,
        })),
      clearUserInfo: () => set({ userInfo: null }),
    }),
    {
      name: STORAGE_KEY,
    }
  )
)
