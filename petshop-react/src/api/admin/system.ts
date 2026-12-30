import request from '@/api/request'

export interface SystemConfig {
  id?: number
  websiteName: string
  websiteLogo: string
  contactEmail: string
  contactPhone: string
  copyright: string
  siteDescription?: string
  siteKeywords?: string
  footerText?: string
  appointmentOpenTime?: string
  minAdvanceHours?: number
  maxAdvanceDays?: number
  enableReview?: boolean
  reviewCharLimit?: number
  [key: string]: any
}

export type SystemConfigPayload = Partial<SystemConfig>

export interface SystemSettings {
  id?: number
  emailSmtp?: string
  emailPort?: number | null
  emailUsername?: string
  emailPassword?: string
  emailFrom?: string
  smsProvider?: string
  smsApiKey?: string
  smsApiSecret?: string
  smsSignName?: string
  wechatAppId?: string
  wechatAppSecret?: string
  wechatMchId?: string
  wechatPayKey?: string
  wechatPayCert?: string
  alipayAppId?: string
  alipayPrivateKey?: string
  alipayPublicKey?: string
  alipayNotifyUrl?: string
  uploadPath?: string
  maxFileSize?: number | null
  allowedFileTypes?: string
  [key: string]: any
}

/** 获取站点基础配置 GET /api/admin/system/config */
export const getSystemConfig = () =>
  request.get<SystemConfig>('/api/admin/system/config')

/** 更新站点基础配置 PUT /api/admin/system/config */
export const updateSystemConfig = (data: SystemConfigPayload) =>
  request.put<SystemConfig>('/api/admin/system/config', data)

/** 获取完整系统设置（邮件/短信/支付等）GET /api/admin/system/settings */
export const getSystemSettings = () =>
  request.get<SystemSettings>('/api/admin/system/settings')

/** 更新完整系统设置 PUT /api/admin/system/settings */
export const updateSystemSettings = (data: SystemSettings) =>
  request.put<SystemSettings>('/api/admin/system/settings', data)
