import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Admin } from '../types'

interface AdminState {
  adminInfo: Admin | null
  setAdminInfo: (admin: Admin | null) => void
  updateAdminInfo: (data: Partial<Admin>) => void
  clearAdminInfo: () => void
}

const STORAGE_KEY = 'petshop_admin_info'

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      adminInfo: null,
      setAdminInfo: (admin) => set({ adminInfo: admin }),
      updateAdminInfo: (data) =>
        set((state) => ({
          adminInfo: state.adminInfo ? { ...state.adminInfo, ...data } : null,
        })),
      clearAdminInfo: () => set({ adminInfo: null }),
    }),
    {
      name: STORAGE_KEY,
    }
  )
)
