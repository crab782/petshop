import request from '../request'

export interface RealtimeMetrics {
  gmv: number
  gmvGrowthRate: number
  orders: number
  ordersGrowthRate: number
  activeMerchants: number
  merchantsGrowthRate: number
  retentionRate: number
  retentionGrowthRate: number
  lastUpdated: string
}

export interface TrendDataPoint {
  time: string
  gmv: number
  orders: number
  users?: number
}

export interface RegionData {
  name: string
  value: number
  growth: number
  orders: number
  sales: number
  users: number
}

export interface AlertAction {
  id: number
  alertId: number
  alertTitle: string
  alertType: string
  alertLevel: string
  actionType: string
  target: string
  result: string
  operatorName: string
  actionTime: string
  notes?: string
}

export interface AlertActionStats {
  manualCount: number
  autoCount: number
  resolvedCount: number
  escalatedCount: number
}

export interface MerchantWeight {
  id: number
  merchantId: number
  merchantName: string
  weightScore: number
  searchWeight: number
  recommendWeight: number
  status: string
  lastAdjustTime: string
}

export interface WeightHistory {
  adjustTime: string
  operatorName: string
  beforeScore: number
  afterScore: number
  beforeSearchWeight: number
  afterSearchWeight: number
  reason: string
}

export const getRealtimeMetrics = () => {
  return request.get<RealtimeMetrics>('/api/bi/realtime/metrics')
}

export const getTrendData = (params?: {
  timeUnit?: 'hour' | 'day' | 'week' | 'month'
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    data: TrendDataPoint[]
  }>('/api/bi/realtime/trend', { params })
}

export const getRegionData = (params?: {
  dataType?: 'orders' | 'sales' | 'users' | 'products'
  timeDimension?: 'realtime' | 'today' | 'week' | 'custom'
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    regions: RegionData[]
    stats: {
      topRegion: string
      topValue: number
      bottomRegion: string
      bottomValue: number
      average: number
      total: number
    }
  }>('/api/bi/region/data', { params })
}

export const getAnomalies = (params?: {
  threshold?: number
  limit?: number
}) => {
  return request.get<{
    anomalies: Array<{
      region: string
      metric: string
      surgePercentage: number
      analysis: string
    }>
  }>('/api/bi/region/anomalies', { params })
}

export const getAlertActions = (params?: {
  actionType?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AlertAction[]
  }>('/api/bi/alerts/actions', { params })
}

export const getAlertActionStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<AlertActionStats>('/api/bi/alerts/actions/statistics', { params })
}

export const exportAlertActions = (params?: {
  actionType?: string
  startDate?: string
  endDate?: string
  format?: 'excel' | 'csv' | 'pdf'
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>('/api/bi/alerts/actions/export', params)
}

export const getMerchantWeights = (params?: {
  merchantName?: string
  status?: 'normal' | 'demoted' | 'frozen'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: MerchantWeight[]
  }>('/api/bi/merchant-weights', { params })
}

export const adjustMerchantWeight = (data: {
  merchantId: number
  weightScore: number
  searchWeight: number
  recommendWeight: number
  reason: string
  effectiveTime?: 'immediate' | 'scheduled'
  scheduledTime?: string
}) => {
  return request.post<MerchantWeight>('/api/bi/merchant-weights/adjust', data)
}

export const batchAdjustMerchantWeights = (data: {
  merchantIds: number[]
  type: 'increase' | 'decrease' | 'custom'
  percentage?: number
  targetScore?: number
  reason: string
}) => {
  return request.post<{
    successCount: number
    failCount: number
  }>('/api/bi/merchant-weights/batch-adjust', data)
}

export const getWeightHistory = (merchantId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: WeightHistory[]
  }>(`/api/bi/merchant-weights/${merchantId}/history`, { params })
}

export const freezeMerchant = (merchantId: number, reason: string) => {
  return request.post('/api/bi/merchant-weights/freeze', { merchantId, reason })
}

export const unfreezeMerchant = (merchantId: number) => {
  return request.post('/api/bi/merchant-weights/unfreeze', { merchantId })
}
