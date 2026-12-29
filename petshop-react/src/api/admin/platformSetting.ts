import request from '../request'

export interface PlatformSettings {
  basicSettings: BasicSettings
  messageSettings: MessageSettings
  auditSettings: AuditSettings
}

export interface BasicSettings {
  platformName: string
  platformDescription: string
  platformLogo: string
  customerServicePhone: string
  customerServiceEmail: string
  businessHours: string
  enableMerchantAudit: boolean
  enableReviewAudit: boolean
  enableAppointmentAudit: boolean
}

export interface MessageSettings {
  enableEmailNotification: boolean
  enableSmsNotification: boolean
  enableAppPush: boolean
  emailNotificationTypes: string[]
  smsNotificationTypes: string[]
  pushChannels: PushChannel[]
  notificationTemplates: NotificationTemplate[]
}

export interface PushChannel {
  id: number
  name: string
  type: 'jpush' | 'gepush' | 'umeng' | 'firebase'
  appKey: string
  masterSecret: string
  enabled: boolean
}

export interface NotificationTemplate {
  id: number
  name: string
  type: 'appointment' | 'order' | 'review' | 'system' | 'merchant_audit'
  title: string
  content: string
  enabled: boolean
}

export interface AuditSettings {
  merchantAuditRules: MerchantAuditRule[]
  reviewAuditRules: ReviewAuditRule[]
  appointmentAuditRules: AppointmentAuditRule[]
}

export interface MerchantAuditRule {
  id: number
  name: string
  description: string
  requiredDocuments: string[]
  autoApprove: boolean
  autoApproveConditions: AutoApproveConditions
  enabled: boolean
}

export interface AutoApproveConditions {
  minRegisteredDays: number
  minCapital: number
  requiredCertifications: string[]
}

export interface ReviewAuditRule {
  id: number
  name: string
  description: string
  autoApprove: boolean
  sensitiveWordFilter: boolean
  minReviewLength: number
  maxReviewLength: number
  enabled: boolean
}

export interface AppointmentAuditRule {
  id: number
  name: string
  description: string
  requireMerchantConfirm: boolean
  autoCancelTimeout: number
  maxAdvanceDays: number
  minAdvanceHours: number
  enabled: boolean
}

export interface PricingRule {
  id: number
  name: string
  description?: string
  applicableCategories: number[]
  categoryNames?: string[]
  priceRange: PriceRange
  markupRate: number
  minPrice: number
  maxPrice: number
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
}

export interface PriceRange {
  min: number
  max: number
}

export interface PromotionRule {
  id: number
  name: string
  description?: string
  type: 'full_reduction' | 'discount' | 'coupon'
  condition: PromotionCondition
  discount: DiscountConfig
  startTime: string
  endTime: string
  applicableCategories?: number[]
  applicableProducts?: number[]
  applicableServices?: number[]
  usageLimit?: number
  usedCount?: number
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
}

export interface PromotionCondition {
  minAmount: number
  minQuantity?: number
  firstOrderOnly?: boolean
  userLevelLimit?: number
}

export interface DiscountConfig {
  type: 'reduction' | 'discount' | 'coupon'
  value: number
  maxDiscount?: number
  couponAmount?: number
}

export interface AppointmentRule {
  id: number
  name: string
  description?: string
  timeGranularity: 15 | 30 | 60
  cancelPolicy: CancelPolicy
  appointmentLimits: AppointmentLimits
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
}

export interface CancelPolicy {
  freeCancelHours: number
  partialRefundHours: number
  partialRefundRate: number
}

export interface AppointmentLimits {
  maxPerDay: number
  maxPerUser: number
  minIntervalMinutes: number
}

export interface TransactionRule {
  id: number
  name: string
  description?: string
  paymentMethods: PaymentMethod[]
  refundPolicy: RefundPolicy
  transactionLimits: TransactionLimits
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
}

export interface PaymentMethod {
  type: 'wechat' | 'alipay' | 'bank_card' | 'balance'
  enabled: boolean
  config?: Record<string, any>
}

export interface RefundPolicy {
  autoRefundDays: number
  manualRefundDays: number
  refundFeeRate: number
  allowPartialRefund: boolean
}

export interface TransactionLimits {
  minAmount: number
  maxAmount: number
  dailyLimit: number
}

export const getPlatformSettings = () => {
  return request.get<PlatformSettings>('/api/admin/platform/settings')
}

export const updatePlatformSettings = (data: PlatformSettings) => {
  return request.put<PlatformSettings>('/api/admin/platform/settings', data)
}

export const getPricingRules = (params?: any) => {
  return request.get<PricingRule[]>('/api/admin/pricing-rules', { params })
}

export const createPricingRule = (data: Partial<PricingRule>) => {
  return request.post<PricingRule>('/api/admin/pricing-rules', data)
}

export const updatePricingRule = (id: number, data: Partial<PricingRule>) => {
  return request.put<PricingRule>(`/api/admin/pricing-rules/${id}`, data)
}

export const deletePricingRule = (id: number) => {
  return request.delete(`/api/admin/pricing-rules/${id}`)
}

export const togglePricingRule = (id: number) => {
  return request.put<PricingRule>(`/api/admin/pricing-rules/${id}/toggle`)
}

export const getPromotionRules = (params?: any) => {
  return request.get<PromotionRule[]>('/api/admin/promotion-rules', { params })
}

export const createPromotionRule = (data: Partial<PromotionRule>) => {
  return request.post<PromotionRule>('/api/admin/promotion-rules', data)
}

export const updatePromotionRule = (id: number, data: Partial<PromotionRule>) => {
  return request.put<PromotionRule>(`/api/admin/promotion-rules/${id}`, data)
}

export const deletePromotionRule = (id: number) => {
  return request.delete(`/api/admin/promotion-rules/${id}`)
}

export const togglePromotionRule = (id: number) => {
  return request.put<PromotionRule>(`/api/admin/promotion-rules/${id}/toggle`)
}

export const getAppointmentRules = (params?: any) => {
  return request.get<AppointmentRule[]>('/api/admin/appointment-rules', { params })
}

export const createAppointmentRule = (data: Partial<AppointmentRule>) => {
  return request.post<AppointmentRule>('/api/admin/appointment-rules', data)
}

export const updateAppointmentRule = (id: number, data: Partial<AppointmentRule>) => {
  return request.put<AppointmentRule>(`/api/admin/appointment-rules/${id}`, data)
}

export const deleteAppointmentRule = (id: number) => {
  return request.delete(`/api/admin/appointment-rules/${id}`)
}

export const toggleAppointmentRule = (id: number) => {
  return request.put<AppointmentRule>(`/api/admin/appointment-rules/${id}/toggle`)
}

export const getTransactionRules = (params?: any) => {
  return request.get<TransactionRule[]>('/api/admin/transaction-rules', { params })
}

export const createTransactionRule = (data: Partial<TransactionRule>) => {
  return request.post<TransactionRule>('/api/admin/transaction-rules', data)
}

export const updateTransactionRule = (id: number, data: Partial<TransactionRule>) => {
  return request.put<TransactionRule>(`/api/admin/transaction-rules/${id}`, data)
}

export const deleteTransactionRule = (id: number) => {
  return request.delete(`/api/admin/transaction-rules/${id}`)
}

export const toggleTransactionRule = (id: number) => {
  return request.put<TransactionRule>(`/api/admin/transaction-rules/${id}/toggle`)
}

export const updatePlatformSetting = (data: Partial<PlatformSettings>) => {
  return request.put<PlatformSettings>('/api/admin/platform/settings', data)
}

export const resetPlatformSetting = () => {
  return request.post('/api/admin/platform/settings/reset')
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type PlatformSetting = any
