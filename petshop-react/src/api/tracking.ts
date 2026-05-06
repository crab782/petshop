import { api } from './index'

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
