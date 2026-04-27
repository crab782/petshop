import request from './request'

/**
 * 价格监控类型
 */
export type PriceMonitorType = 'flash_sale' | 'low_price' | 'high_price' | 'price_fluctuation' | 'price_warning'

/**
 * 价格监控状态
 */
export type PriceMonitorStatus = 'pending' | 'processing' | 'resolved' | 'ignored' | 'false_alarm'

/**
 * 价格监控级别
 */
export type PriceMonitorLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 价格监控记录
 */
export interface PriceMonitor {
  id: number
  productId: number
  productName: string
  productImage?: string
  merchantId: number
  merchantName: string
  monitorType: PriceMonitorType
  currentPrice: number
  originalPrice: number
  minPrice?: number
  maxPrice?: number
  avgPrice?: number
  priceChangeRate?: number
  monitorLevel: PriceMonitorLevel
  status: PriceMonitorStatus
  triggerReason: string
  description?: string
  processorId?: number
  processorName?: string
  processResult?: string
  processTime?: string
  createTime: string
  updateTime: string
}

/**
 * 价格监控列表响应
 */
export interface PriceMonitorListResponse {
  list: PriceMonitor[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface PriceMonitorQueryParams {
  page?: number
  pageSize?: number
  monitorType?: string
  status?: string
  monitorLevel?: string
  merchantId?: number
  productId?: number
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 价格检测请求
 */
export interface PriceDetectionRequest {
  productId: number
  currentPrice: number
  originalPrice?: number
  merchantId?: number
}

/**
 * 价格检测结果
 */
export interface PriceDetectionResult {
  isAbnormal: boolean
  abnormalType?: PriceMonitorType
  abnormalLevel?: PriceMonitorLevel
  currentPrice: number
  referencePrice: number
  priceChangeRate: number
  triggerReasons: string[]
  suggestions: string[]
}

/**
 * 处理价格监控请求
 */
export interface HandlePriceMonitorRequest {
  status: PriceMonitorStatus
  processResult: string
  adjustment?: {
    type: 'adjust_price' | 'warning' | 'restrict' | 'remove'
    description: string
    targetPrice?: number
    duration?: number
  }
  notifyMerchant?: boolean
}

/**
 * 1 元秒杀记录
 */
export interface FlashSale {
  id: number
  productId: number
  productName: string
  productImage?: string
  merchantId: number
  merchantName: string
  flashPrice: number
  originalPrice: number
  discount: number
  totalStock: number
  remainingStock: number
  startTime: string
  endTime: string
  status: 'pending' | 'active' | 'ended' | 'abnormal'
  orderCount: number
  buyerCount: number
  isAbnormal: boolean
  abnormalReason?: string
  createTime: string
  updateTime: string
}

/**
 * 价格监控统计
 */
export interface PriceMonitorStatistics {
  totalMonitors: number
  todayMonitors: number
  pendingMonitors: number
  resolvedMonitors: number
  falseAlarmMonitors: number
  
  // 监控类型分布
  typeDistribution: Record<string, number>
  
  // 级别分布
  levelDistribution: Record<string, number>
  
  // 状态分布
  statusDistribution: Record<string, number>
  
  // 趋势数据
  trendData: Array<{
    date: string
    totalCount: number
    resolvedCount: number
    falseAlarmCount: number
  }>
  
  // 常见异常类型 TOP10
  topAbnormalTypes: Array<{
    type: PriceMonitorType
    typeName: string
    count: number
    percentage: number
  }>
}

/**
 * 获取价格监控列表
 * @param params 查询参数
 * @returns 价格监控列表
 */
export const getPriceMonitors = (params?: PriceMonitorQueryParams) => {
  return request.get<PriceMonitorListResponse>('/api/admin/risk-control/price-monitors', { params })
}

/**
 * 获取价格监控详情
 * @param id 监控 ID
 * @returns 价格监控详情
 */
export const getPriceMonitor = (id: number) => {
  return request.get<PriceMonitor>(`/api/admin/risk-control/price-monitors/${id}`)
}

/**
 * 检测商品价格
 * @param data 价格检测数据
 * @returns 检测结果
 */
export const detectPrice = (data: PriceDetectionRequest) => {
  return request.post<PriceDetectionResult>('/api/admin/risk-control/price-monitors/detect', data)
}

/**
 * 处理价格监控
 * @param id 监控 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handlePriceMonitor = (id: number, data: HandlePriceMonitorRequest) => {
  return request.post<PriceMonitor>(`/api/admin/risk-control/price-monitors/${id}/handle`, data)
}

/**
 * 批量处理价格监控
 * @param ids 监控 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchHandlePriceMonitors = (ids: number[], data: {
  status: PriceMonitorStatus
  processResult: string
}) => {
  return request.post('/api/admin/risk-control/price-monitors/batch/handle', { ids, ...data })
}

/**
 * 获取 1 元秒杀记录
 * @param params 查询参数
 * @returns 1 元秒杀记录列表
 */
export const getFlashSales = (params?: {
  page?: number
  pageSize?: number
  status?: string
  isAbnormal?: boolean
  keyword?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    list: FlashSale[]
    total: number
  }>('/api/admin/risk-control/price-monitors/flash-sales', { params })
}

/**
 * 获取 1 元秒杀详情
 * @param id 秒杀 ID
 * @returns 秒杀详情
 */
export const getFlashSale = (id: number) => {
  return request.get<FlashSale>(`/api/admin/risk-control/price-monitors/flash-sales/${id}`)
}

/**
 * 标记秒杀异常
 * @param id 秒杀 ID
 * @param reason 异常原因
 * @returns 处理结果
 */
export const markFlashSaleAsAbnormal = (id: number, reason: string) => {
  return request.post<FlashSale>(`/api/admin/risk-control/price-monitors/flash-sales/${id}/mark-abnormal`, { reason })
}

/**
 * 获取价格监控统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getPriceMonitorStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<PriceMonitorStatistics>('/api/admin/risk-control/price-monitors/statistics', { params })
}

/**
 * 获取商品价格历史
 * @param productId 商品 ID
 * @param days 天数（默认 30 天）
 * @returns 价格历史数据
 */
export const getProductPriceHistory = (productId: number, days: number = 30) => {
  return request.get<Array<{
    date: string
    price: number
    originalPrice?: number
    promotion?: string
  }>>(`/api/admin/risk-control/products/${productId}/price-history`, {
    params: { days }
  })
}

/**
 * 导出价格监控记录
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportPriceMonitors = (params?: PriceMonitorQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/price-monitors/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 设置价格监控阈值
 * @param data 阈值配置
 * @returns 配置结果
 */
export const setPriceMonitorThresholds = (data: {
  flashSaleThreshold: number
  lowPriceThreshold: number
  highPriceThreshold: number
  fluctuationThreshold: number
}) => {
  return request.post('/api/admin/risk-control/price-monitors/thresholds', data)
}

/**
 * 获取价格监控阈值配置
 * @returns 阈值配置
 */
export const getPriceMonitorThresholds = () => {
  return request.get<{
    flashSaleThreshold: number
    lowPriceThreshold: number
    highPriceThreshold: number
    fluctuationThreshold: number
    updateTime: string
  }>('/api/admin/risk-control/price-monitors/thresholds')
}
