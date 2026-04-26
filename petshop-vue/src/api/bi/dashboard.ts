import request from '../request'

/**
 * 关键指标数据类型
 */
export interface KeyMetrics {
  totalUsers: number
  totalRevenue: number
  totalOrders: number
  totalMerchants: number
  totalServices: number
  totalProducts: number
  userGrowthRate: number
  revenueGrowthRate: number
  orderGrowthRate: number
  merchantGrowthRate: number
  avgOrderValue: number
  conversionRate: number
  customerSatisfaction: number
  lastUpdated: string
}

/**
 * 趋势数据类型
 */
export interface TrendDataPoint {
  date: string
  value: number
  comparedToPrevious: number
  trend: 'up' | 'down' | 'stable'
}

/**
 * 趋势分析数据类型
 */
export interface TrendAnalysis {
  metric: string
  currentPeriod: number
  previousPeriod: number
  growthRate: number
  trend: 'up' | 'down' | 'stable'
  data: TrendDataPoint[]
}

/**
 * 排行榜项类型
 */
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
}

/**
 * 预警信息类型
 */
export interface AlertInfo {
  id: number
  type: 'revenue' | 'order' | 'inventory' | 'quality' | 'compliance'
  level: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  relatedId?: number
  relatedType?: string
  createdAt: string
  status: 'active' | 'acknowledged' | 'resolved'
}

/**
 * 快捷入口类型
 */
export interface QuickAccess {
  name: string
  path: string
  icon: string
  description?: string
  count?: number
}

/**
 * 获取 BI 首页关键指标
 * @param params - 查询参数
 * @returns 关键指标数据
 */
export const getKeyMetrics = (params?: {
  startDate?: string
  endDate?: string
  comparePeriod?: boolean
}) => {
  return request.get<KeyMetrics>('/api/bi/dashboard/metrics', { params })
}

/**
 * 获取营收趋势分析
 * @param params - 查询参数
 * @returns 营收趋势数据
 */
export const getRevenueTrend = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month' | 'quarter' | 'year'
  includePrediction?: boolean
}) => {
  return request.get<{
    totalRevenue: TrendAnalysis
    serviceRevenue: TrendAnalysis
    productRevenue: TrendAnalysis
    byMerchant: TrendAnalysis[]
    byCategory: TrendAnalysis[]
  }>('/api/bi/dashboard/revenue-trend', { params })
}

/**
 * 获取订单趋势分析
 * @param params - 查询参数
 * @returns 订单趋势数据
 */
export const getOrderTrend = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month'
  includePrediction?: boolean
}) => {
  return request.get<{
    totalOrders: TrendAnalysis
    completedOrders: TrendAnalysis
    cancelledOrders: TrendAnalysis
    avgOrderValue: TrendAnalysis
    byServiceType: TrendAnalysis[]
    byProductCategory: TrendAnalysis[]
  }>('/api/bi/dashboard/order-trend', { params })
}

/**
 * 获取用户趋势分析
 * @param params - 查询参数
 * @returns 用户趋势数据
 */
export const getUserTrend = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month'
}) => {
  return request.get<{
    totalUsers: TrendAnalysis
    activeUsers: TrendAnalysis
    newUsers: TrendAnalysis
    churnRate: TrendAnalysis
    byRegion: TrendAnalysis[]
  }>('/api/bi/dashboard/user-trend', { params })
}

/**
 * 获取商家趋势分析
 * @param params - 查询参数
 * @returns 商家趋势数据
 */
export const getMerchantTrend = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month'
}) => {
  return request.get<{
    totalMerchants: TrendAnalysis
    activeMerchants: TrendAnalysis
    newMerchants: TrendAnalysis
    avgRevenue: TrendAnalysis
    byCategory: TrendAnalysis[]
  }>('/api/bi/dashboard/merchant-trend', { params })
}

/**
 * 获取服务排行榜
 * @param params - 查询参数
 * @returns 服务排行榜数据
 */
export const getServiceRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
  sortBy?: 'appointments' | 'revenue' | 'rating'
}) => {
  return request.get<RankingItem[]>('/api/bi/dashboard/ranking/services', { params })
}

/**
 * 获取商品排行榜
 * @param params - 查询参数
 * @returns 商品排行榜数据
 */
export const getProductRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
  sortBy?: 'sales' | 'revenue' | 'rating'
}) => {
  return request.get<RankingItem[]>('/api/bi/dashboard/ranking/products', { params })
}

/**
 * 获取商家排行榜
 * @param params - 查询参数
 * @returns 商家排行榜数据
 */
export const getMerchantRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
  sortBy?: 'revenue' | 'orders' | 'rating'
}) => {
  return request.get<RankingItem[]>('/api/bi/dashboard/ranking/merchants', { params })
}

/**
 * 获取预警信息列表
 * @param params - 查询参数
 * @returns 预警信息列表
 */
export const getAlerts = (params?: {
  level?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'active' | 'acknowledged' | 'resolved'
  limit?: number
}) => {
  return request.get<AlertInfo[]>('/api/bi/dashboard/alerts', { params })
}

/**
 * 获取预警统计
 * @returns 预警统计数据
 */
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

/**
 * 获取快捷入口
 * @returns 快捷入口列表
 */
export const getQuickAccess = () => {
  return request.get<QuickAccess[]>('/api/bi/dashboard/quick-access')
}

/**
 * 获取实时数据更新
 * @returns 实时数据
 */
export const getRealtimeData = () => {
  return request.get<{
    currentOnlineUsers: number
    currentOrders: number
    currentRevenue: number
    pendingAppointments: number
    lastUpdated: string
  }>('/api/bi/dashboard/realtime')
}

/**
 * 导出 Dashboard 数据
 * @param params - 导出参数
 * @returns 导出结果
 */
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
