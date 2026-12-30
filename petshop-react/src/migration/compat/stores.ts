import {
  useUserStore,
  useMerchantStore,
  useAdminStore,
  useMemberStore,
  useCounterStore,
  useAppointmentStore,
  useBIStore,
  useBiDashboardStore,
  useBIRealtimeStore,
  useBiReportsStore,
  useCustomerServiceStore,
  useMarketingStore,
  useAppStore,
  useMemberInfoStore,
  useOrderStore,
  useCartStore,
} from '@/stores'

type StoreHook = (() => any) & { subscribe?: (listener: () => void) => () => void }

const storeHooks: StoreHook[] = [
  useUserStore, useMerchantStore, useAdminStore, useMemberStore, useCounterStore,
  useAppointmentStore, useBIStore, useBiDashboardStore, useBIRealtimeStore,
  useBiReportsStore, useCustomerServiceStore, useMarketingStore,
  useAppStore, useMemberInfoStore, useOrderStore, useCartStore,
]

/** 非 Hook 的 store 状态读取，供 Vue setup 兼容层调用 */
export const getStoreState = <T extends StoreHook>(store: T): ReturnType<T> => (store as any).getState()

export const useUserStoreCompat = () => useUserStore.getState()
export const useMerchantStoreCompat = () => useMerchantStore.getState()
export const useAdminStoreCompat = () => useAdminStore.getState()
export const useMemberStoreCompat = () => useMemberStore.getState()
export const useCounterStoreCompat = () => useCounterStore.getState()
export const useAppointmentStoreCompat = () => useAppointmentStore.getState()
export const useBIStoreCompat = () => useBIStore.getState()
export const useBiDashboardStoreCompat = () => useBiDashboardStore.getState()
export const useBIRealtimeStoreCompat = () => useBIRealtimeStore.getState()
export const useBiReportsStoreCompat = () => useBiReportsStore.getState()
export const useCustomerServiceStoreCompat = () => useCustomerServiceStore.getState()
export const useMarketingStoreCompat = () => useMarketingStore.getState()
export const useAppStoreCompat = () => useAppStore.getState()
export const useMemberInfoStoreCompat = () => useMemberInfoStore.getState()
export const useOrderStoreCompat = () => useOrderStore.getState()
export const useCartStoreCompat = () => useCartStore.getState()

/** 订阅所有 store 变化，用于兼容层在 store 更新时触发重渲染 */
export function subscribeAllStores(listener: () => void): () => void {
  const unsubs = storeHooks
    .map((hook) => hook.subscribe?.(listener))
    .filter((u): u is () => void => Boolean(u))
  return () => unsubs.forEach((unsubscribe) => unsubscribe())
}

export const getUserStore = useUserStoreCompat
export const getMerchantStore = useMerchantStoreCompat
export const getAdminStore = useAdminStoreCompat
export const getMemberStore = useMemberStoreCompat
export const getCounterStore = useCounterStoreCompat
export const getAppointmentStore = useAppointmentStoreCompat
export const getBIStore = useBIStoreCompat
export const getBiDashboardStore = useBiDashboardStoreCompat
export const getBIRealtimeStore = useBIRealtimeStoreCompat
export const getBiReportsStore = useBiReportsStoreCompat
export const getCustomerServiceStore = useCustomerServiceStoreCompat
export const getMarketingStore = useMarketingStoreCompat
export const getAppStore = useAppStoreCompat
export const getMemberInfoStore = useMemberInfoStoreCompat
export const getOrderStore = useOrderStoreCompat
export const getCartStore = useCartStoreCompat
