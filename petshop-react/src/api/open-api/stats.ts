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

const unavailable = (name: string): Promise<never> =>
  Promise.reject(new Error(`接口「${name}」后端未提供，暂不可用`))

/** @deprecated 管理端无 API 统计接口（仅开发者端 /api/v1/developer/api-stats 提供），平台端不可用 */
export const getApiStats = (_params?: StatsQueryParams) => unavailable('API 统计')
export const getApiStatsTrend = (_params?: StatsQueryParams) => unavailable('API 统计趋势')
export const getApiStatsByEndpoint = (_params?: StatsQueryParams) => unavailable('API 端点统计')
export const getApiStatsByStatusCode = (_params?: StatsQueryParams) => unavailable('API 状态码统计')
export const getMyApiStats = (_params?: StatsQueryParams) => unavailable('我的 API 统计')
export const getMyApiStatsTrend = (_params?: StatsQueryParams) => unavailable('我的 API 统计趋势')
