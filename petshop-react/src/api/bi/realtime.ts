import request from '../request'

export type AnyMap = Record<string, any>

export interface RealtimeMetrics {
  gmv?: number
  orderCount?: number
  activeMerchants?: number
  userRetention?: number
  paymentAmount?: number
  refundAmount?: number
  newUserCount?: number
  newOrderCount?: number
  conversionRate?: number
  averageOrderValue?: number
  timestamp?: number
  [key: string]: any
}

interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [key: string]: any
}

/* ---------------- 实时指标 ---------------- */
export const getRealtimeMetrics = () =>
  request.get<RealtimeMetrics>('/api/admin/bi/realtime/metrics')

export const getRealtimeGmv = (params?: { period?: string }) =>
  request.get<AnyMap>('/api/admin/bi/realtime/gmv', { params })

export const getRealtimeOrders = (params?: { limit?: number }) =>
  request.get<AnyMap[]>('/api/admin/bi/realtime/orders', { params })

export const getActiveMerchants = () =>
  request.get<AnyMap>('/api/admin/bi/realtime/merchants')

export const getUserRetention = () =>
  request.get<AnyMap>('/api/admin/bi/realtime/users')

export const refreshRealtimeCache = () =>
  request.post('/api/admin/bi/realtime/cache/refresh')

/* ---------------- 区域 ---------------- */
export const getRegionStats = (params?: {
  startDate?: string
  endDate?: string
  regionLevel?: string
}) => request.get<AnyMap[]>('/api/admin/bi/regions/stats', { params })

export const getRegionAnomalies = (params?: {
  startDate?: string
  endDate?: string
  regionCode?: string
  isHandled?: boolean
}) => request.get<AnyMap[]>('/api/admin/bi/regions/anomalies', { params })

export const getRegionHeatmap = (params?: {
  date?: string
  metricType?: string
  regionLevel?: string
}) => request.get<AnyMap[]>('/api/admin/bi/regions/heatmap', { params })

export const regionDrillDown = (data: AnyMap) =>
  request.post<AnyMap>('/api/admin/bi/regions/drill-down', data)

export const detectRegionAnomalies = (date: string) =>
  request.post('/api/admin/bi/regions/detect-anomalies', undefined, { params: { date } })

export const refreshRegionCache = () =>
  request.post('/api/admin/bi/regions/cache/refresh')

/* ---------------- 预警处置 ---------------- */
export const getAlertActions = (params?: {
  current?: number
  size?: number
  actionType?: string
  targetType?: string
  isConfirmed?: boolean
  isUndone?: boolean
}) => request.get<PageResult<AnyMap>>('/api/admin/bi/alert-actions', { params })

export const getAlertActionDetail = (id: number) =>
  request.get<AnyMap>(`/api/admin/bi/alert-actions/${id}`)

export const confirmAlertAction = (id: number, remark?: string) =>
  request.post(`/api/admin/bi/alert-actions/${id}/confirm`, undefined, { params: { remark } })

export const undoAlertAction = (id: number, reason: string) =>
  request.post(`/api/admin/bi/alert-actions/${id}/undo`, undefined, { params: { reason } })

export const executeAlertAction = (params: {
  alertId: number
  actionType: string
  targetType: string
  targetId: number
}) => request.post('/api/admin/bi/alert-actions', undefined, { params })

export const getAlertActionStats = (params?: { startDate?: string; endDate?: string }) =>
  request.get<AnyMap>('/api/admin/bi/alert-actions/stats', { params })

/* ---------------- 商家权重 ---------------- */
export const getMerchantWeights = (params?: {
  isActive?: boolean
  weightLevel?: string
  isDemoted?: boolean
}) => request.get<AnyMap[]>('/api/admin/bi/merchants/weights', { params })

export const getMerchantWeightStats = () =>
  request.get<AnyMap>('/api/admin/bi/merchants/stats')

export const updateMerchantWeight = (merchantId: number, weightScore: number, reason?: string) =>
  request.put<AnyMap>(`/api/admin/bi/merchants/${merchantId}/weight`, undefined, {
    params: { weightScore, reason },
  })

export const demoteMerchantWeight = (merchantId: number, rate: number, reason: string, days?: number) =>
  request.post(`/api/admin/bi/merchants/${merchantId}/demote`, undefined, {
    params: { rate, reason, days },
  })

export const restoreMerchantWeight = (merchantId: number) =>
  request.post(`/api/admin/bi/merchants/${merchantId}/restore`)

export const batchUpdateMerchantWeights = (params: {
  merchantIds: string
  adjustment: number
  reason: string
}) => request.post('/api/admin/bi/merchants/weights/batch-update', undefined, { params })
