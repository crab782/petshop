import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Merchant } from '../types'

interface MerchantState {
  merchantInfo: Merchant | null
  setMerchantInfo: (merchant: Merchant | null) => void
  updateMerchantInfo: (data: Partial<Merchant>) => void
  clearMerchantInfo: () => void
}

const STORAGE_KEY = 'petshop_merchant_info'

export const useMerchantStore = create<MerchantState>()(
  persist(
    (set) => ({
      merchantInfo: null,
      setMerchantInfo: (merchant) => set({ merchantInfo: merchant }),
      updateMerchantInfo: (data) =>
        set((state) => ({
          merchantInfo: state.merchantInfo
            ? { ...state.merchantInfo, ...data }
            : null,
        })),
      clearMerchantInfo: () => set({ merchantInfo: null }),
    }),
    {
      name: STORAGE_KEY,
    }
  )
)
