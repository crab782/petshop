// Vue Pinia 12 个 store 对应的 Zustand 实现（保持模块划分）
export { useUserStore } from './user'
export { useMerchantStore } from './merchant'
export { useAdminStore } from './admin'
export { useMemberStore } from './member'
export { useCounterStore } from './counter'
export { useAppointmentStore } from './appointment'
export { useBIStore } from './bi'
export { useBiDashboardStore } from './bi/dashboard'
export { useBIRealtimeStore } from './bi/realtime'
export { useBiReportsStore } from './bi/reports'
export { useCustomerServiceStore } from './crm/customer-service'
export { useMarketingStore } from './crm/marketing'

// React 侧应用配置与业务兼容 store
export { useAppStore } from './useAppStore'
export { useMemberInfoStore } from './useMemberStore'
export { useOrderStore } from './useOrderStore'
export { useCartStore, useCartSelectors } from './useCartStore'
