import { api } from './axios'

/**
 * 追踪事件类型
 */
export interface TrackingEvent {
  eventType: string
  userId?: number
  merchantId?: number
  orderId?: number
  productId?: number
  serviceId?: number
  page?: string
  action?: string
  timestamp?: string
  metadata?: Record<string, any>
}

/**
 * 追踪事件查询参数
 */
export interface TrackingEventQuery {
  eventType?: string
  userId?: number
  merchantId?: number
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}

/**
 * 追踪事件统计参数
 */
export interface TrackingStatsQuery {
  eventType?: string
  startDate?: string
  endDate?: string
  groupBy?: 'day' | 'week' | 'month'
}

/**
 * 追踪事件列表响应
 */
export interface TrackingEventListResponse {
  content: TrackingEvent[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

/**
 * 追踪事件统计数据
 */
export interface TrackingStats {
  totalEvents: number
  uniqueUsers: number
  eventTypes: Array<{
    type: string
    count: number
  }>
  trendData: Array<{
    date: string
    count: number
  }>
}

/**
 * 发送单个追踪事件
 */
export const sendTrackingEvent = (event: TrackingEvent) => {
  return api.post<void>('/api/tracking/events', event)
}

/**
 * 批量发送追踪事件
 */
export const sendTrackingEvents = (events: TrackingEvent[]) => {
  if (events.length === 1) {
    return sendTrackingEvent(events[0])
  }
  return api.post<void>('/api/tracking/events/batch', { events })
}

/**
 * 查询追踪事件列表
 */
export const queryTrackingEvents = (params?: TrackingEventQuery) => {
  return api.get<TrackingEventListResponse>('/api/tracking/events', { params })
}

/**
 * 获取追踪事件统计数据
 */
export const getTrackingStats = (params?: TrackingStatsQuery) => {
  return api.get<TrackingStats>('/api/tracking/events/stats', { params })
}

/**
 * 兼容从 Vue @/api/tracking 迁移的 useTracking 调用方式
 */
export async function sendEvent(event: import('@/tracking/types').TrackingEvent): Promise<void> {
  await api.post('/api/tracking/events', event)
}

export async function sendEvents(events: import('@/tracking/types').TrackingEvent[]): Promise<void> {
  if (events.length === 1) {
    await sendEvent(events[0])
  } else {
    await api.post('/api/tracking/events/batch', { events })
  }
}

/** 对应 Vue src/api/tracking.ts 同名导出（响应再次取 .data） */
export const queryEvents = async (params?: any) => {
  const response = await api.get('/api/tracking/events', { params })
  return response.data
}
export const getEventStats = async (params?: any) => {
  const response = await api.get('/api/tracking/events/stats', { params })
  return response.data
}
