import request from '../request'

/**
 * 店铺设置相关 API
 */

/**
 * 店铺设置接口
 */
export interface ShopSettings {
  // 基础设置
  shopName: string
  shopLogo?: string
  shopDescription?: string
  businessLicense?: string
  businessScope?: string
  
  // 联系方式
  contactPerson: string
  contactPhone: string
  contactEmail: string
  customerServicePhone?: string
  customerServiceEmail?: string
  
  // 地址信息
  province: string
  city: string
  district: string
  detailAddress: string
  location?: {
    latitude: number
    longitude: number
  }
  
  // 营业时间
  openingHours: {
    monday: { open: string; close: string; isOpen: boolean }
    tuesday: { open: string; close: string; isOpen: boolean }
    wednesday: { open: string; close: string; isOpen: boolean }
    thursday: { open: string; close: string; isOpen: boolean }
    friday: { open: string; close: string; isOpen: boolean }
    saturday: { open: string; close: string; isOpen: boolean }
    sunday: { open: string; close: string; isOpen: boolean }
  }
  
  // 通知设置
  notificationSettings: {
    appointmentReminder: boolean
    orderReminder: boolean
    reviewReminder: boolean
    systemNotification: boolean
    notifyViaSms: boolean
    notifyViaEmail: boolean
    notifyViaWechat: boolean
  }
  
  // 预约设置
  appointmentSettings: {
    minAdvanceHours: number
    maxAdvanceDays: number
    cancellationHours: number
    autoConfirm: boolean
    maxAppointmentsPerSlot: number
  }
  
  // 支付设置
  paymentSettings: {
    wechatPayEnabled: boolean
    alipayEnabled: boolean
    bankCardEnabled: boolean
    cashEnabled: boolean
    creditPayEnabled: boolean
  }
  
  // 配送设置
  deliverySettings: {
    deliveryEnabled: boolean
    pickupEnabled: boolean
    deliveryFee: number
    freeDeliveryThreshold: number
    deliveryRadius: number
  }
  
  createdAt?: string
  updatedAt?: string
}

/**
 * 店铺设置更新数据
 */
export type ShopSettingsUpdateData = Partial<ShopSettings>

/**
 * 获取店铺设置
 */
export const getShopSettings = () => {
  return request.get<ShopSettings>('/api/merchant/shop/settings')
}

/**
 * 更新店铺设置
 */
export const updateShopSettings = (data: ShopSettingsUpdateData) => {
  return request.put<ShopSettings>('/api/merchant/shop/settings', data)
}

/**
 * 获取通知设置
 */
export const getNotificationSettings = () => {
  return request.get<ShopSettings['notificationSettings']>('/api/merchant/shop/settings/notifications')
}

/**
 * 更新通知设置
 */
export const updateNotificationSettings = (data: ShopSettings['notificationSettings']) => {
  return request.put<ShopSettings['notificationSettings']>('/api/merchant/shop/settings/notifications', data)
}

/**
 * 获取预约设置
 */
export const getAppointmentSettings = () => {
  return request.get<ShopSettings['appointmentSettings']>('/api/merchant/shop/settings/appointments')
}

/**
 * 更新预约设置
 */
export const updateAppointmentSettings = (data: ShopSettings['appointmentSettings']) => {
  return request.put<ShopSettings['appointmentSettings']>('/api/merchant/shop/settings/appointments', data)
}

/**
 * 获取支付设置
 */
export const getPaymentSettings = () => {
  return request.get<ShopSettings['paymentSettings']>('/api/merchant/shop/settings/payments')
}

/**
 * 更新支付设置
 */
export const updatePaymentSettings = (data: ShopSettings['paymentSettings']) => {
  return request.put<ShopSettings['paymentSettings']>('/api/merchant/shop/settings/payments', data)
}

/**
 * 获取配送设置
 */
export const getDeliverySettings = () => {
  return request.get<ShopSettings['deliverySettings']>('/api/merchant/shop/settings/delivery')
}

/**
 * 更新配送设置
 */
export const updateDeliverySettings = (data: ShopSettings['deliverySettings']) => {
  return request.put<ShopSettings['deliverySettings']>('/api/merchant/shop/settings/delivery', data)
}

/**
 * 测试通知
 */
export const testNotification = (type: 'sms' | 'email' | 'wechat') => {
  return request.post('/api/merchant/shop/settings/test-notification', { type })
}
