import request from '../request'

export interface ApiStats {
  applicationId: number
  applicationName: string
  totalCalls: number
  successfulCalls: number
  failedCalls: number
  successRate: number
  avgResponseTime: number
  period: string
}

export interface ApiStatsTrend {
  date: string
  calls: number
  successRate: number
  avgResponseTime: number
}

export interface ApiStatsByEndpoint {
  endpoint: string
  method: string
  calls: number
  avgResponseTime: number
  errorRate: number
}

export interface ApiStatsByStatusCode {
  statusCode: number
  count: number
  percentage: number
}

export interface StatsQueryParams {
  applicationId?: number
  startTime: string
  endTime: string
  granularity?: 'hour' | 'day' | 'week' | 'month'
}

export const getApiStats = (params: StatsQueryParams) => {
  return request.get<ApiStats>('/api/open-api/v1/stats', { params })
}

export const getApiStatsTrend = (params: StatsQueryParams) => {
  return request.get<ApiStatsTrend[]>('/api/open-api/v1/stats/trend', { params })
}

export const getApiStatsByEndpoint = (params: StatsQueryParams) => {
  return request.get<ApiStatsByEndpoint[]>('/api/open-api/v1/stats/endpoints', { params })
}

export const getApiStatsByStatusCode = (params: StatsQueryParams) => {
  return request.get<ApiStatsByStatusCode[]>('/api/open-api/v1/stats/status-codes', { params })
}

export const getMyApiStats = (params: StatsQueryParams) => {
  return request.get<ApiStats>('/api/open-api/v1/my-stats', { params })
}

export const getMyApiStatsTrend = (params: StatsQueryParams) => {
  return request.get<ApiStatsTrend[]>('/api/open-api/v1/my-stats/trend', { params })
}
