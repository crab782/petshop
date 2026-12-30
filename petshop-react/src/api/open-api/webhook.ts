import request from '../request'

/** Webhook 事件实体，对应 AdminWebhookEventController */
export interface WebhookEvent {
  id: number
  subscriptionId?: number
  eventType?: string
  eventData?: string
  status: 'pending' | 'success' | 'failed' | string
  httpStatus?: number
  responseBody?: string
  retryCount?: number
  maxRetries?: number
  nextRetryAt?: string
  sentAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface WebhookEventListParams {
  subscriptionId?: number
  status?: string
  page?: number
  size?: number
}

const BASE = '/api/v1/admin/webhook-events'

/** 获取事件列表：GET ?subscriptionId=&status=&page=&size= */
export const getWebhookEvents = (params?: WebhookEventListParams) => {
  return request.get<WebhookEvent[]>(BASE, { params })
}

/** 获取事件详情：GET /{id} */
export const getWebhookEventById = (id: number) => {
  return request.get<WebhookEvent>(`${BASE}/${id}`)
}

/** 获取失败事件：GET /failed?limit= */
export const getFailedWebhookEvents = (limit = 50) => {
  return request.get<WebhookEvent[]>(`${BASE}/failed`, { params: { limit } })
}

/** 重试事件：POST /{id}/retry */
export const retryWebhookEvent = (id: number) => {
  return request.post<boolean>(`${BASE}/${id}/retry`)
}

const unavailable = (name: string): Promise<never> =>
  Promise.reject(new Error(`接口「${name}」后端未提供，暂不可用`))

/** @deprecated 后端无管理端订阅列表接口 */
export const getWebhookSubscriptions = (_params?: unknown) => unavailable('Webhook 订阅列表')
/** @deprecated 后端无管理端订阅详情接口 */
export const getWebhookSubscriptionById = (_id: number) => unavailable('Webhook 订阅详情')
/** @deprecated 后端无管理端创建订阅接口 */
export const createWebhookSubscription = (_data?: unknown) => unavailable('创建 Webhook 订阅')
/** @deprecated 后端无管理端更新订阅接口 */
export const updateWebhookSubscription = (_id: number, _data?: unknown) => unavailable('更新 Webhook 订阅')
/** @deprecated 后端无管理端删除订阅接口 */
export const deleteWebhookSubscription = (_id: number) => unavailable('删除 Webhook 订阅')
/** @deprecated 后端无推送日志接口 */
export const getWebhookDeliveryLogs = (_eventId: number) => unavailable('Webhook 推送日志')
/** @deprecated 后端无事件类型列表接口 */
export const getWebhookEventTypes = () => unavailable('Webhook 事件类型')
