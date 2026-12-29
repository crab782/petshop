import request from '../request'

/**
 * 分析模型类型
 */
export interface AnalysisModel {
  id: number
  name: string
  type: 'descriptive' | 'diagnostic' | 'predictive' | 'prescriptive'
  category: 'user' | 'order' | 'revenue' | 'product' | 'service' | 'merchant'
  description?: string
  status: 'active' | 'inactive'
  config?: Record<string, any>
  lastRunTime?: string
  nextRunTime?: string
  accuracy?: number
  createdAt: string
  updatedAt: string
}

/**
 * 分析结果类型
 */
export interface AnalysisResult {
  id: number
  modelId: number
  modelName: string
  runTime: string
  status: 'success' | 'partial' | 'failed'
  metrics: Record<string, any>
  insights: Insight[]
  recommendations?: Recommendation[]
  duration: number
}

/**
 * 洞察类型
 */
export interface Insight {
  id: string
  type: 'trend' | 'anomaly' | 'pattern' | 'correlation' | 'segmentation'
  title: string
  description: string
  confidence: number
  impact: 'low' | 'medium' | 'high'
  data?: Record<string, any>
  visualizations?: Visualization[]
}

/**
 * 可视化类型
 */
export interface Visualization {
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'heatmap' | 'table'
  title: string
  data: Record<string, any>
  config?: Record<string, any>
}

/**
 * 推荐类型
 */
export interface Recommendation {
  id: string
  type: 'action' | 'optimization' | 'alert' | 'opportunity'
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  expectedImpact?: string
  implementationSteps?: string[]
  relatedData?: Record<string, any>
}

/**
 * 用户分析数据类型
 */
export interface UserAnalysis {
  totalUsers: number
  activeUsers: number
  newUsers: number
  churnUsers: number
  activeRate: number
  churnRate: number
  retentionRate: number
  byRegion: Array<{
    region: string
    count: number
    percentage: number
  }>
  byAgeGroup: Array<{
    ageGroup: string
    count: number
    percentage: number
  }>
  userSegments: Array<{
    segment: string
    count: number
    percentage: number
    characteristics: string[]
  }>
  cohortAnalysis: {
    cohorts: Array<{
      period: string
      size: number
      retentionRates: number[]
    }>
  }
}

/**
 * 订单分析数据类型
 */
export interface OrderAnalysis {
  totalOrders: number
  completedOrders: number
  cancelledOrders: number
  completionRate: number
  cancellationRate: number
  avgOrderValue: number
  avgFulfillmentTime: number
  byStatus: Array<{
    status: string
    count: number
    percentage: number
  }>
  byTimeOfDay: Array<{
    hour: number
    count: number
    percentage: number
  }>
  byDayOfWeek: Array<{
    day: string
    count: number
    percentage: number
  }>
  peakHours: number[]
  conversionFunnel: {
    views: number
    cartAdditions: number
    checkoutInitiated: number
    completed: number
    conversionRate: number
  }
}

/**
 * 营收分析数据类型
 */
export interface RevenueAnalysis {
  totalRevenue: number
  serviceRevenue: number
  productRevenue: number
  avgDailyRevenue: number
  revenueGrowth: number
  profitMargin: number
  byMerchant: Array<{
    merchantId: number
    merchantName: string
    revenue: number
    percentage: number
    growth: number
  }>
  byCategory: Array<{
    categoryId: number
    categoryName: string
    revenue: number
    percentage: number
    growth: number
  }>
  revenueTrend: Array<{
    date: string
    revenue: number
    orders: number
    avgOrderValue: number
  }>
  forecast: Array<{
    date: string
    predictedRevenue: number
    confidenceInterval: {
      lower: number
      upper: number
    }
  }>
}

/**
 * 商品分析数据类型
 */
export interface ProductAnalysis {
  totalProducts: number
  activeProducts: number
  outOfStockProducts: number
  totalSales: number
  totalRevenue: number
  avgPrice: number
  avgRating: number
  topSellingProducts: Array<{
    productId: number
    productName: string
    sales: number
    revenue: number
    rating: number
    growth: number
  }>
  lowStockProducts: Array<{
    productId: number
    productName: string
    currentStock: number
    warningLevel: number
    salesVelocity: number
    daysUntilStockout: number
  }>
  categoryPerformance: Array<{
    categoryId: number
    categoryName: string
    productsCount: number
    sales: number
    revenue: number
    growth: number
  }>
  priceElasticity: {
    productId: number
    productName: string
    elasticity: number
    optimalPrice?: number
  }[]
}

/**
 * 服务分析数据类型
 */
export interface ServiceAnalysis {
  totalServices: number
  activeServices: number
  totalAppointments: number
  totalRevenue: number
  avgPrice: number
  avgRating: number
  avgDuration: number
  topServices: Array<{
    serviceId: number
    serviceName: string
    appointments: number
    revenue: number
    rating: number
    completionRate: number
    growth: number
  }>
  underperformingServices: Array<{
    serviceId: number
    serviceName: string
    appointments: number
    revenue: number
    rating: number
    cancellationRate: number
  }>
  categoryPerformance: Array<{
    categoryId: number
    categoryName: string
    servicesCount: number
    appointments: number
    revenue: number
    avgRating: number
  }>
  capacityUtilization: {
    avgUtilization: number
    byTimeSlot: Array<{
      timeSlot: string
      utilization: number
      demand: number
    }>
  }
}

/**
 * 商家分析数据类型
 */
export interface MerchantAnalysis {
  totalMerchants: number
  activeMerchants: number
  avgRevenue: number
  avgRating: number
  avgOrderFulfillmentTime: number
  topMerchants: Array<{
    merchantId: number
    merchantName: string
    revenue: number
    orders: number
    rating: number
    growth: number
  }>
  underperformingMerchants: Array<{
    merchantId: number
    merchantName: string
    revenue: number
    orders: number
    rating: number
    issues: string[]
  }>
  complianceRate: number
  violationRate: number
  satisfactionTrend: Array<{
    period: string
    avgRating: number
    complaintRate: number
  }>
}

/**
 * 获取分析模型列表
 * @param params - 查询参数
 * @returns 分析模型列表
 */
export const getAnalysisModels = (params?: {
  type?: 'descriptive' | 'diagnostic' | 'predictive' | 'prescriptive'
  category?: 'user' | 'order' | 'revenue' | 'product' | 'service' | 'merchant'
  status?: 'active' | 'inactive'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AnalysisModel[]
  }>('/api/bi/analysis/models', { params })
}

/**
 * 获取分析模型详情
 * @param id - 模型 ID
 * @returns 分析模型详情
 */
export const getAnalysisModelDetail = (id: number) => {
  return request.get<AnalysisModel>(`/api/bi/analysis/models/${id}`)
}

/**
 * 创建分析模型
 * @param data - 分析模型信息
 * @returns 创建的分析模型
 */
export const createAnalysisModel = (data: Partial<AnalysisModel>) => {
  return request.post<AnalysisModel>('/api/bi/analysis/models', data)
}

/**
 * 更新分析模型
 * @param id - 模型 ID
 * @param data - 分析模型信息
 * @returns 更新后的分析模型
 */
export const updateAnalysisModel = (id: number, data: Partial<AnalysisModel>) => {
  return request.put<AnalysisModel>(`/api/bi/analysis/models/${id}`, data)
}

/**
 * 删除分析模型
 * @param id - 模型 ID
 * @returns 删除结果
 */
export const deleteAnalysisModel = (id: number) => {
  return request.delete(`/api/bi/analysis/models/${id}`)
}

/**
 * 运行分析模型
 * @param id - 模型 ID
 * @param params - 运行参数
 * @returns 分析结果
 */
export const runAnalysisModel = (id: number, params?: {
  startDate?: string
  endDate?: string
  includeInsights?: boolean
  includeRecommendations?: boolean
}) => {
  return request.post<AnalysisResult>(`/api/bi/analysis/models/${id}/run`, params)
}

/**
 * 获取分析结果历史
 * @param modelId - 模型 ID
 * @param params - 查询参数
 * @returns 分析结果历史
 */
export const getAnalysisHistory = (modelId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AnalysisResult[]
  }>(`/api/bi/analysis/models/${modelId}/history`, { params })
}

/**
 * 获取用户分析
 * @param params - 查询参数
 * @returns 用户分析数据
 */
export const getUserAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeSegments?: boolean
  includeCohort?: boolean
}) => {
  return request.get<UserAnalysis>('/api/bi/analysis/users', { params })
}

/**
 * 获取订单分析
 * @param params - 查询参数
 * @returns 订单分析数据
 */
export const getOrderAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeFunnel?: boolean
}) => {
  return request.get<OrderAnalysis>('/api/bi/analysis/orders', { params })
}

/**
 * 获取营收分析
 * @param params - 查询参数
 * @returns 营收分析数据
 */
export const getRevenueAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeForecast?: boolean
  forecastDays?: number
}) => {
  return request.get<RevenueAnalysis>('/api/bi/analysis/revenue', { params })
}

/**
 * 获取商品分析
 * @param params - 查询参数
 * @returns 商品分析数据
 */
export const getProductAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeElasticity?: boolean
}) => {
  return request.get<ProductAnalysis>('/api/bi/analysis/products', { params })
}

/**
 * 获取服务分析
 * @param params - 查询参数
 * @returns 服务分析数据
 */
export const getServiceAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeCapacity?: boolean
}) => {
  return request.get<ServiceAnalysis>('/api/bi/analysis/services', { params })
}

/**
 * 获取商家分析
 * @param params - 查询参数
 * @returns 商家分析数据
 */
export const getMerchantAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeCompliance?: boolean
}) => {
  return request.get<MerchantAnalysis>('/api/bi/analysis/merchants', { params })
}

/**
 * 获取综合分析报告
 * @param params - 报告参数
 * @returns 综合分析报告
 */
export const getComprehensiveAnalysis = (params?: {
  startDate?: string
  endDate?: string
  categories?: ('user' | 'order' | 'revenue' | 'product' | 'service' | 'merchant')[]
  includeInsights?: boolean
  includeRecommendations?: boolean
}) => {
  return request.get<{
    summary: {
      totalUsers: number
      totalOrders: number
      totalRevenue: number
      totalMerchants: number
      growthRate: number
    }
    analyses: {
      users?: UserAnalysis
      orders?: OrderAnalysis
      revenue?: RevenueAnalysis
      products?: ProductAnalysis
      services?: ServiceAnalysis
      merchants?: MerchantAnalysis
    }
    insights: Insight[]
    recommendations: Recommendation[]
    generatedAt: string
  }>('/api/bi/analysis/comprehensive', { params })
}

/**
 * 导出分析结果
 * @param modelId - 模型 ID
 * @param resultId - 结果 ID
 * @param params - 导出参数
 * @returns 导出结果
 */
export const exportAnalysisResult = (modelId: number, resultId: number, params?: {
  format?: 'pdf' | 'excel' | 'csv'
  includeCharts?: boolean
  includeRawData?: boolean
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>(`/api/bi/analysis/models/${modelId}/results/${resultId}/export`, params)
}
