import request from '../request'

export interface KeyMetrics {
  totalUsers: number
  totalRevenue: number
  totalOrders: number
  totalMerchants: number
  totalServices?: number
  totalProducts?: number
  userGrowthRate?: number
  revenueGrowthRate?: number
  orderGrowthRate?: number
  merchantGrowthRate?: number
  avgOrderValue?: number
  conversionRate?: number
  customerSatisfaction?: number
  todayOrders?: number
  pendingAppointments?: number
  todayRevenue?: number
  averageRating?: number
  growthRate?: number
  monthOverMonthGrowth?: number
  lastUpdated?: string
  [key: string]: any
}

export interface TrendDataPoint {
  date: string
  value: number
  comparedToPrevious: number
  trend: 'up' | 'down' | 'stable'
}

export interface TrendAnalysis {
  metric: string
  currentPeriod: number
  previousPeriod: number
  growthRate: number
  trend: 'up' | 'down' | 'stable'
  data: TrendDataPoint[]
  [key: string]: any
}

export interface RankingItem {
  rank: number
  id: number
  name: string
  value: number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  comparedToPrevious?: number
  merchantName?: string
  categoryName?: string
  [key: string]: any
}

export interface AlertInfo {
  id: number
  type: string
  level: 'low' | 'medium' | 'high' | 'critical' | string
  title: string
  message: string
  relatedId?: number
  relatedType?: string
  createdAt: string
  status: string
  [key: string]: any
}

export interface QuickAccess {
  name: string
  path: string
  icon: string
  description?: string
  count?: number
}

/** 获取 BI 首页概览指标 */
export const getKeyMetrics = (params?: { refresh?: boolean }) => {
  return request.get<KeyMetrics>('/api/admin/bi/dashboard/overview', { params })
}

const getTrend = (
  metricType: 'revenue' | 'orders' | 'users' | 'appointments',
  params?: { startDate?: string; endDate?: string },
) => request.get<Record<string, any>>('/api/admin/bi/dashboard/trends', {
  params: { ...params, metricType },
})

/** 营收趋势 */
export const getRevenueTrend = (params?: { startDate?: string; endDate?: string }) =>
  getTrend('revenue', params) as Promise<any>

/** 订单趋势 */
export const getOrderTrend = (params?: { startDate?: string; endDate?: string }) =>
  getTrend('orders', params) as Promise<any>

/** 用户趋势 */
export const getUserTrend = (params?: { startDate?: string; endDate?: string }) =>
  getTrend('users', params) as Promise<any>

/** 商家趋势（后端 trends 支持 appointments，这里复用 orders 指标并保留函数以兼容 store） */
export const getMerchantTrend = (params?: { startDate?: string; endDate?: string }) =>
  getTrend('orders', params) as Promise<any>

const getRanking = (rankingType: 'shops' | 'products' | 'services' | 'users', params?: { limit?: number }) =>
  request.get<Record<string, any>>('/api/admin/bi/dashboard/rankings', {
    params: { rankingType, limit: params?.limit ?? 10 },
  })

export const getServiceRanking = (params?: { limit?: number }) =>
  getRanking('services', params) as Promise<any>

export const getProductRanking = (params?: { limit?: number }) =>
  getRanking('products', params) as Promise<any>

export const getMerchantRanking = (params?: { limit?: number }) =>
  getRanking('shops', params) as Promise<any>

/** 首页告警 */
export const getAlerts = (params?: { limit?: number }) => {
  return request.get<Record<string, any>>('/api/admin/bi/dashboard/alerts', { params })
}

/** 首页实时数据 */
export const getRealtimeData = () => {
  return request.get<Record<string, any>>('/api/admin/bi/dashboard/realtime')
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const exportDashboardData = (params?: {
  startDate?: string
  endDate?: string
  format?: 'excel' | 'pdf' | 'csv'
  includeCharts?: boolean
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>('/api/bi/dashboard/export', params)
}

export const getAlertStatistics = () => {
  return request.get<{
    totalAlerts: number
    activeAlerts: number
    criticalAlerts: number
    highAlerts: number
    mediumAlerts: number
    lowAlerts: number
    byType: Array<{
      type: string
      count: number
      activeCount: number
    }>
  }>('/api/bi/dashboard/alerts/statistics')
}

export const getQuickAccess = () => {
  return request.get<QuickAccess[]>('/api/bi/dashboard/quick-access')
}
