import request from './request'
import { useUserStore } from '@/stores/useUserStore'
import { loadUserProfile } from '@/auth'

/** 开发者端：应用 */
export interface DeveloperApplication {
  id: number
  name: string
  description?: string
  appType: string
  ownerId?: number
  ownerType?: string
  status: string
  callbackUrl?: string
  icon?: string
  website?: string
  contactName?: string
  contactEmail?: string
  contactPhone?: string
  auditorId?: number
  auditedAt?: string
  auditRemark?: string
  accessKey?: string
  createdAt?: string
  updatedAt?: string
}

export interface DeveloperApplicationPayload {
  name: string
  description?: string
  appType: string
  callbackUrl?: string
  icon?: string
  website?: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  ownerType?: string
}

/** 开发者端：API 密钥 */
export interface DeveloperApiKey {
  id: number
  appId: number
  accessKey: string
  keyName: string
  status: string
  expiresAt?: string
  lastUsedAt?: string
  ipWhitelist?: string
  dailyLimit?: number
  rateLimit?: number
  remark?: string
  createdAt?: string
  updatedAt?: string
  secretKey?: string
}

export interface DeveloperApiKeyCreatePayload {
  appId: number
  keyName: string
  ipWhitelist?: string
  dailyLimit?: number
  rateLimit?: number
  expiresAt?: string
  remark?: string
}

/** 开发者端：Webhook 订阅 */
export interface DeveloperWebhookSubscription {
  id: number
  appId: number
  eventType: string
  callbackUrl: string
  enabled: boolean
  retryCount?: number
  timeoutSeconds?: number
  lastTriggeredAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface DeveloperWebhookCreatePayload {
  appId: number
  eventType: string
  callbackUrl: string
  enabled?: boolean
  retryCount?: number
  timeoutSeconds?: number
}

/** 开发者端：API 调用统计 */
export interface DeveloperApiStats {
  appId: number
  totalCalls: number
  successCalls: number
  failedCalls: number
  successRate: number
  avgResponseTime: number
  startTime?: string
  endTime?: string
  callTrend?: string
}

/** 开发者端：SDK 版本 */
export interface DeveloperSdkVersion {
  id: number
  sdkName?: string
  version: string
  language: string
  downloadUrl?: string
  docUrl?: string
  changelog?: string
  isLatest?: boolean
  enabled?: boolean
  downloadCount?: number
  releasedAt?: string
  createdAt?: string
  updatedAt?: string
}

const APPLICATIONS = '/api/v1/developer/applications'
const API_KEYS = '/api/v1/developer/api-keys'
const WEBHOOKS = '/api/v1/developer/webhook-subscriptions'
const API_STATS = '/api/v1/developer/api-stats'
const SDK = '/api/v1/developer/sdk'

export function getDeveloperApplications(developerId: number, ownerType?: string) {
  return request.get<DeveloperApplication[]>(APPLICATIONS, {
    params: { developerId, ownerType },
  })
}

export function getDeveloperApplication(id: number) {
  return request.get<DeveloperApplication>(`${APPLICATIONS}/${id}`)
}

export function createDeveloperApplication(
  data: DeveloperApplicationPayload,
  developerId: number,
  ownerType = 'user'
) {
  return request.post<DeveloperApplication>(APPLICATIONS, data, {
    params: { developerId, ownerType },
  })
}

export function updateDeveloperApplication(id: number, data: DeveloperApplicationPayload) {
  return request.put<DeveloperApplication>(`${APPLICATIONS}/${id}`, data)
}

export function deleteDeveloperApplication(id: number) {
  return request.delete<boolean>(`${APPLICATIONS}/${id}`)
}

export function getDeveloperApiKeysByAppId(appId: number) {
  return request.get<DeveloperApiKey[]>(`${API_KEYS}/app/${appId}`)
}

export function getDeveloperApiKey(id: number) {
  return request.get<DeveloperApiKey>(`${API_KEYS}/${id}`)
}

export function createDeveloperApiKey(data: DeveloperApiKeyCreatePayload) {
  return request.post<DeveloperApiKey>(API_KEYS, data)
}

export function updateDeveloperApiKeyPermissions(
  id: number,
  params: { ipWhitelist?: string; dailyLimit?: number; rateLimit?: number }
) {
  return request.put<DeveloperApiKey>(`${API_KEYS}/${id}/permissions`, null, { params })
}

export function rotateDeveloperApiKey(id: number) {
  return request.post<DeveloperApiKey>(`${API_KEYS}/${id}/rotate`)
}

export function revokeDeveloperApiKey(id: number) {
  return request.delete<boolean>(`${API_KEYS}/${id}`)
}

export function getDeveloperWebhookSubscriptions(appId: number) {
  return request.get<DeveloperWebhookSubscription[]>(`${WEBHOOKS}/app/${appId}`)
}

export function getDeveloperWebhookSubscription(id: number) {
  return request.get<DeveloperWebhookSubscription>(`${WEBHOOKS}/${id}`)
}

export function createDeveloperWebhookSubscription(data: DeveloperWebhookCreatePayload) {
  return request.post<DeveloperWebhookSubscription>(WEBHOOKS, data)
}

export function enableDeveloperWebhookSubscription(id: number) {
  return request.put<boolean>(`${WEBHOOKS}/${id}/enable`)
}

export function disableDeveloperWebhookSubscription(id: number) {
  return request.put<boolean>(`${WEBHOOKS}/${id}/disable`)
}

export function deleteDeveloperWebhookSubscription(id: number) {
  return request.delete<boolean>(`${WEBHOOKS}/${id}`)
}

export function getDeveloperApiStats(
  appId: number,
  params?: { startTime?: string; endTime?: string }
) {
  return request.get<DeveloperApiStats>(`${API_STATS}/app/${appId}`, { params })
}

export function getDeveloperDailyApiStats(appId: number, date: string) {
  return request.get<DeveloperApiStats>(`${API_STATS}/app/${appId}/daily`, {
    params: { date },
  })
}

export function getDeveloperSdkVersions(language: string) {
  return request.get<DeveloperSdkVersion[]>(`${SDK}/versions`, {
    params: { language },
  })
}

export function getDeveloperLatestSdk(language: string) {
  return request.get<DeveloperSdkVersion>(`${SDK}/latest`, {
    params: { language },
  })
}

export function getDeveloperSdkVersion(id: number) {
  return request.get<DeveloperSdkVersion>(`${SDK}/${id}`)
}

export function recordDeveloperSdkDownload(id: number) {
  return request.post<boolean>(`${SDK}/${id}/download`)
}

/** 解析当前登录用户 ID（后端开发者接口要求显式传 developerId） */
export async function resolveDeveloperId(): Promise<number> {
  const stored = useUserStore.getState().userInfo?.id
  const storedId = Number(stored)
  if (Number.isFinite(storedId) && storedId > 0) {
    return storedId
  }
  const info = await loadUserProfile()
  const loadedId = Number(info?.id)
  if (!Number.isFinite(loadedId) || loadedId <= 0) {
    throw new Error('无法获取当前登录用户信息')
  }
  return loadedId
}
