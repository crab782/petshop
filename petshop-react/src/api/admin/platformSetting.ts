import request from '../request'

export interface PlatformSetting {
  id: number
  settingKey: string
  settingValue: string
  settingType?: string
  settingGroup?: string
  settingName?: string
  settingDescription?: string
  isPublic?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface PlatformSettingRequest {
  settingKey: string
  settingValue?: string
  settingType?: string
  settingGroup?: string
  settingName?: string
  settingDescription?: string
  isPublic?: boolean
}

export interface PricingRule {
  id: number
  ruleName: string
  ruleType?: string
  applicableScope?: string
  pricingMethod?: string
  basePrice?: number
  minPrice?: number
  maxPrice?: number
  priceUnit?: string
  commissionRate?: number
  status?: string
  effectiveDate?: string
  expiryDate?: string
  createdAt?: string
  updatedAt?: string
}

export interface PromotionRule {
  id: number
  ruleName: string
  promotionType?: string
  discountValue?: number
  discountType?: string
  minPurchaseAmount?: number
  maxDiscountAmount?: number
  applicableScope?: string
  usageLimit?: number
  perUserLimit?: number
  startTime?: string
  endTime?: string
  status?: string
  createdAt?: string
  updatedAt?: string
}

export interface AppointmentRule {
  id: number
  ruleName: string
  ruleType?: string
  minAdvanceTime?: number
  maxAdvanceTime?: number
  cancelDeadline?: number
  cancelPenaltyRate?: number
  autoConfirmTimeout?: number
  autoCompleteTimeout?: number
  timeSlotDuration?: number
  maxAppointmentsPerSlot?: number
  status?: string
  createdAt?: string
  updatedAt?: string
}

export interface TransactionRule {
  id: number
  ruleName: string
  ruleType?: string
  paymentMethods?: string
  minPaymentAmount?: number
  maxPaymentAmount?: number
  refundDeadline?: number
  refundFeeRate?: number
  settlementCycle?: number
  settlementMinAmount?: number
  escrowPeriod?: number
  autoConfirmDays?: number
  status?: string
  createdAt?: string
  updatedAt?: string
}

/* ---------------- 平台设置 ---------------- */
export const getPlatformSettings = () =>
  request.get<PlatformSetting[]>('/api/admin/platform/settings')

export const getPlatformSettingDetail = (id: number) =>
  request.get<PlatformSetting>(`/api/admin/platform/settings/${id}`)

export const createPlatformSetting = (data: PlatformSettingRequest) =>
  request.post<PlatformSetting>('/api/admin/platform/settings', data)

export const updatePlatformSetting = (data: PlatformSettingRequest) =>
  request.put<PlatformSetting>('/api/admin/platform/settings', data)

export const deletePlatformSetting = (id: number) =>
  request.delete(`/api/admin/platform/settings/${id}`)

/* ---------------- 定价规则 ---------------- */
export const getPricingRules = () =>
  request.get<PricingRule[]>('/api/admin/platform/pricing-rules')

export const createPricingRule = (data: Partial<PricingRule>) =>
  request.post<PricingRule>('/api/admin/platform/pricing-rules', data)

export const updatePricingRule = (id: number, data: Partial<PricingRule>) =>
  request.put<PricingRule>(`/api/admin/platform/pricing-rules/${id}`, data)

export const deletePricingRule = (id: number) =>
  request.delete(`/api/admin/platform/pricing-rules/${id}`)

export const batchUpdatePricingRuleStatus = (ids: number[], status: string) =>
  request.put<number>('/api/admin/platform/pricing-rules/batch/status', { ids, status })

/* ---------------- 优惠规则 ---------------- */
export const getPromotionRules = () =>
  request.get<PromotionRule[]>('/api/admin/platform/promotion-rules')

export const createPromotionRule = (data: Partial<PromotionRule>) =>
  request.post<PromotionRule>('/api/admin/platform/promotion-rules', data)

export const updatePromotionRule = (id: number, data: Partial<PromotionRule>) =>
  request.put<PromotionRule>(`/api/admin/platform/promotion-rules/${id}`, data)

export const deletePromotionRule = (id: number) =>
  request.delete(`/api/admin/platform/promotion-rules/${id}`)

/* ---------------- 预约规则 ---------------- */
export const getAppointmentRules = () =>
  request.get<AppointmentRule[]>('/api/admin/platform/appointment-rules')

export const updateAppointmentRule = (data: Partial<AppointmentRule>) =>
  request.put<AppointmentRule>('/api/admin/platform/appointment-rules', data)

/* ---------------- 交易规则 ---------------- */
export const getTransactionRules = () =>
  request.get<TransactionRule[]>('/api/admin/platform/transaction-rules')

export const updateTransactionRule = (data: Partial<TransactionRule>) =>
  request.put<TransactionRule>('/api/admin/platform/transaction-rules', data)

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const createAppointmentRule = (data: Partial<AppointmentRule>) => {
  return request.post<AppointmentRule>('/api/admin/appointment-rules', data)
}

export const createTransactionRule = (data: Partial<TransactionRule>) => {
  return request.post<TransactionRule>('/api/admin/transaction-rules', data)
}

export const deleteAppointmentRule = (id: number) => {
  return request.delete(`/api/admin/appointment-rules/${id}`)
}

export const deleteTransactionRule = (id: number) => {
  return request.delete(`/api/admin/transaction-rules/${id}`)
}

export const resetPlatformSetting = () => {
  return request.post('/api/admin/platform/settings/reset')
}

export const toggleAppointmentRule = (id: number) => {
  return request.put<AppointmentRule>(`/api/admin/appointment-rules/${id}/toggle`)
}

export const togglePricingRule = (id: number) => {
  return request.put<PricingRule>(`/api/admin/pricing-rules/${id}/toggle`)
}

export const togglePromotionRule = (id: number) => {
  return request.put<PromotionRule>(`/api/admin/promotion-rules/${id}/toggle`)
}

export const toggleTransactionRule = (id: number) => {
  return request.put<TransactionRule>(`/api/admin/transaction-rules/${id}/toggle`)
}

export const updatePlatformSettings = (data: PlatformSettings) => {
  return request.put<PlatformSettings>('/api/admin/platform/settings', data)
}
