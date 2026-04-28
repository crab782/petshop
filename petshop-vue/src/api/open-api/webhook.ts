import request from '../request'

export interface WebhookSubscription {
  id: number
  applicationId: number
  applicationName: string
  eventTypes: string[]
  callbackUrl: string
  secretKey: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export interface WebhookEvent {
  id: number
  eventType: string
  payload: any
  status: 'pending' | 'sent' | 'failed'
  attempts: number
  lastAttemptAt: string | null
  nextRetryAt: string | null
  createdAt: string
}

export interface WebhookDeliveryLog {
  id: number
  eventId: number
  url: string
  requestHeaders: any
  requestBody: any
  responseStatus: number | null
  responseHeaders: any | null
  responseBody: any | null
  errorMessage: string | null
  duration: number
  createdAt: string
}

export interface WebhookSubscriptionListParams {
  page?: number
  size?: number
  applicationId?: number
  status?: string
}

export interface WebhookEventListParams {
  page?: number
  size?: number
  eventType?: string
  status?: string
  startTime?: string
  endTime?: string
}

export interface CreateWebhookSubscriptionParams {
  applicationId: number
  eventTypes: string[]
  callbackUrl: string
  secretKey?: string
}

export const getWebhookSubscriptions = (params: WebhookSubscriptionListParams) => {
  return request.get<WebhookSubscription[]>('/api/open-api/v1/webhooks', { params })
}

export const getWebhookSubscriptionById = (id: number) => {
  return request.get<WebhookSubscription>(`/api/open-api/v1/webhooks/${id}`)
}

export const createWebhookSubscription = (data: CreateWebhookSubscriptionParams) => {
  return request.post<WebhookSubscription>('/api/open-api/v1/webhooks', data)
}

export const updateWebhookSubscription = (id: number, data: Partial<WebhookSubscription>) => {
  return request.put<WebhookSubscription>(`/api/open-api/v1/webhooks/${id}`, data)
}

export const deleteWebhookSubscription = (id: number) => {
  return request.delete<void>(`/api/open-api/v1/webhooks/${id}`)
}

export const getWebhookEvents = (params: WebhookEventListParams) => {
  return request.get<WebhookEvent[]>('/api/open-api/v1/webhook-events', { params })
}

export const getWebhookEventById = (id: number) => {
  return request.get<WebhookEvent>(`/api/open-api/v1/webhook-events/${id}`)
}

export const getWebhookDeliveryLogs = (eventId: number) => {
  return request.get<WebhookDeliveryLog[]>(`/api/open-api/v1/webhook-events/${eventId}/logs`)
}

export const retryWebhookEvent = (id: number) => {
  return request.post<WebhookEvent>(`/api/open-api/v1/webhook-events/${id}/retry`, {})
}

export const getWebhookEventTypes = () => {
  return request.get<string[]>('/api/open-api/v1/webhook-event-types')
}
