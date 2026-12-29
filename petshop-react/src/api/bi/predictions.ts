import request from '../request'

/**
 * 预测模型类型
 */
export interface PredictionModel {
  id: number
  name: string
  type: 'revenue' | 'order' | 'user' | 'inventory' | 'demand' | 'churn'
  algorithm: 'linear_regression' | 'time_series' | 'random_forest' | 'neural_network' | 'ensemble'
  description?: string
  status: 'training' | 'active' | 'inactive' | 'deprecated'
  accuracy?: number
  mae?: number
  rmse?: number
  r2Score?: number
  trainingDataSize?: number
  lastTrainedAt?: string
  lastPredictedAt?: string
  config?: Record<string, any>
  createdAt: string
  updatedAt: string
}

/**
 * 预测结果类型
 */
export interface PredictionResult {
  id: number
  modelId: number
  modelName: string
  predictionType: string
  predictedAt: string
  horizon: {
    start: string
    end: string
    steps: number
  }
  predictions: PredictionPoint[]
  confidence: number
  metrics?: {
    mae: number
    rmse: number
    mape: number
    r2: number
  }
  insights: string[]
  recommendations: string[]
}

/**
 * 预测点类型
 */
export interface PredictionPoint {
  timestamp: string
  predicted: number
  lower?: number
  upper?: number
  confidence?: number
  actual?: number
  deviation?: number
}

/**
 * 预测对比类型
 */
export interface PredictionComparison {
  period: string
  predicted: number
  actual: number
  deviation: number
  deviationPercentage: number
  accuracy: number
}

/**
 * 营收预测数据类型
 */
export interface RevenueForecast {
  total: {
    current: number
    predicted: number
    growth: number
    confidence: number
  }
  byMonth: Array<{
    month: string
    actual?: number
    predicted: number
    lower: number
    upper: number
    confidence: number
  }>
  byCategory: Array<{
    category: string
    current: number
    predicted: number
    growth: number
  }>
  byMerchant: Array<{
    merchantId: number
    merchantName: string
    current: number
    predicted: number
    growth: number
  }>
  drivers: Array<{
    factor: string
    impact: number
    direction: 'positive' | 'negative'
    description: string
  }>
}

/**
 * 订单预测数据类型
 */
export interface OrderForecast {
  total: {
    current: number
    predicted: number
    growth: number
    confidence: number
  }
  byDay: Array<{
    date: string
    actual?: number
    predicted: number
    lower: number
    upper: number
  }>
  byServiceType: Array<{
    serviceType: string
    current: number
    predicted: number
    growth: number
  }>
  byProductCategory: Array<{
    category: string
    current: number
    predicted: number
    growth: number
  }>
  seasonality: {
    peakDays: string[]
    lowDays: string[]
    patterns: string[]
  }
}

/**
 * 用户增长预测数据类型
 */
export interface UserGrowthForecast {
  total: {
    current: number
    predicted: number
    growth: number
    newUsers: number
    churnUsers: number
  }
  byMonth: Array<{
    month: string
    total: number
    new: number
    churn: number
    active: number
  }>
  churnPrediction: {
    overall: number
    bySegment: Array<{
      segment: string
      churnRate: number
      atRiskUsers: number
    }>
    topChurnFactors: Array<{
      factor: string
      impact: number
    }>
  }
  growthDrivers: Array<{
    driver: string
    impact: number
    cost: number
    roi: number
  }>
}

/**
 * 库存预测数据类型
 */
export interface InventoryForecast {
  products: Array<{
    productId: number
    productName: string
    currentStock: number
    predictedDemand: number
    recommendedStock: number
    reorderPoint: number
    daysUntilStockout: number
    stockoutRisk: 'low' | 'medium' | 'high'
    holdingCost: number
  }>
  summary: {
    totalProducts: number
    atRiskProducts: number
    overstockProducts: number
    totalHoldingCost: number
    predictedStockoutCost: number
  }
  recommendations: Array<{
    productId: number
    productName: string
    action: 'reorder' | 'reduce' | 'maintain'
    quantity?: number
    reason: string
    urgency: 'low' | 'medium' | 'high'
  }>
}

/**
 * 需求预测数据类型
 */
export interface DemandForecast {
  services: Array<{
    serviceId: number
    serviceName: string
    currentDemand: number
    predictedDemand: number
    growth: number
    peakTimes: string[]
    capacityUtilization: number
    recommendation: string
  }>
  products: Array<{
    productId: number
    productName: string
    currentDemand: number
    predictedDemand: number
    growth: number
    seasonality: string
    priceElasticity?: number
  }>
  trends: Array<{
    trend: string
    direction: 'up' | 'down' | 'stable'
    strength: number
    description: string
  }>
}

/**
 * 获取预测模型列表
 * @param params - 查询参数
 * @returns 预测模型列表
 */
export const getPredictionModels = (params?: {
  type?: 'revenue' | 'order' | 'user' | 'inventory' | 'demand' | 'churn'
  status?: 'training' | 'active' | 'inactive' | 'deprecated'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: PredictionModel[]
  }>('/api/bi/predictions/models', { params })
}

/**
 * 获取预测模型详情
 * @param id - 模型 ID
 * @returns 预测模型详情
 */
export const getPredictionModelDetail = (id: number) => {
  return request.get<PredictionModel>(`/api/bi/predictions/models/${id}`)
}

/**
 * 创建预测模型
 * @param data - 预测模型信息
 * @returns 创建的预测模型
 */
export const createPredictionModel = (data: Partial<PredictionModel>) => {
  return request.post<PredictionModel>('/api/bi/predictions/models', data)
}

/**
 * 更新预测模型
 * @param id - 模型 ID
 * @param data - 预测模型信息
 * @returns 更新后的预测模型
 */
export const updatePredictionModel = (id: number, data: Partial<PredictionModel>) => {
  return request.put<PredictionModel>(`/api/bi/predictions/models/${id}`, data)
}

/**
 * 删除预测模型
 * @param id - 模型 ID
 * @returns 删除结果
 */
export const deletePredictionModel = (id: number) => {
  return request.delete(`/api/bi/predictions/models/${id}`)
}

/**
 * 训练预测模型
 * @param id - 模型 ID
 * @param params - 训练参数
 * @returns 训练结果
 */
export const trainPredictionModel = (id: number, params?: {
  startDate?: string
  endDate?: string
  validationSplit?: number
  crossValidation?: number
}) => {
  return request.post<{
    jobId: string
    status: string
    message: string
    estimatedTime: number
  }>(`/api/bi/predictions/models/${id}/train`, params)
}

/**
 * 获取训练状态
 * @param jobId - 任务 ID
 * @returns 训练状态
 */
export const getTrainingStatus = (jobId: string) => {
  return request.get<{
    jobId: string
    modelId: number
    status: 'pending' | 'training' | 'completed' | 'failed'
    progress: number
    metrics?: {
      accuracy?: number
      mae?: number
      rmse?: number
      r2?: number
    }
    startedAt: string
    completedAt?: string
    errorMessage?: string
  }>(`/api/bi/predictions/training/${jobId}/status`)
}

/**
 * 生成预测
 * @param modelId - 模型 ID
 * @param params - 预测参数
 * @returns 预测结果
 */
export const generatePrediction = (modelId: number, params?: {
  horizon?: number
  horizonUnit?: 'day' | 'week' | 'month' | 'quarter' | 'year'
  confidenceLevel?: number
  includeInsights?: boolean
}) => {
  return request.post<PredictionResult>(`/api/bi/predictions/models/${modelId}/predict`, params)
}

/**
 * 获取预测结果历史
 * @param modelId - 模型 ID
 * @param params - 查询参数
 * @returns 预测结果历史
 */
export const getPredictionHistory = (modelId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: PredictionResult[]
  }>(`/api/bi/predictions/models/${modelId}/history`, { params })
}

/**
 * 获取营收预测
 * @param params - 查询参数
 * @returns 营收预测数据
 */
export const getRevenueForecast = (params?: {
  horizon?: number
  horizonUnit?: 'month' | 'quarter' | 'year'
  includeByCategory?: boolean
  includeByMerchant?: boolean
  confidenceLevel?: number
}) => {
  return request.get<RevenueForecast>('/api/bi/predictions/revenue', { params })
}

/**
 * 获取订单预测
 * @param params - 查询参数
 * @returns 订单预测数据
 */
export const getOrderForecast = (params?: {
  horizon?: number
  horizonUnit?: 'day' | 'week' | 'month'
  includeByType?: boolean
  confidenceLevel?: number
}) => {
  return request.get<OrderForecast>('/api/bi/predictions/orders', { params })
}

/**
 * 获取用户增长预测
 * @param params - 查询参数
 * @returns 用户增长预测数据
 */
export const getUserGrowthForecast = (params?: {
  horizon?: number
  horizonUnit?: 'month' | 'quarter'
  includeChurn?: boolean
  includeSegments?: boolean
}) => {
  return request.get<UserGrowthForecast>('/api/bi/predictions/users', { params })
}

/**
 * 获取库存预测
 * @param params - 查询参数
 * @returns 库存预测数据
 */
export const getInventoryForecast = (params?: {
  productIds?: number[]
  horizon?: number
  horizonUnit?: 'day' | 'week'
  includeRecommendations?: boolean
}) => {
  return request.get<InventoryForecast>('/api/bi/predictions/inventory', { params })
}

/**
 * 获取需求预测
 * @param params - 查询参数
 * @returns 需求预测数据
 */
export const getDemandForecast = (params?: {
  serviceIds?: number[]
  productIds?: number[]
  horizon?: number
  horizonUnit?: 'week' | 'month'
}) => {
  return request.get<DemandForecast>('/api/bi/predictions/demand', { params })
}

/**
 * 获取预测准确性分析
 * @param modelId - 模型 ID
 * @param params - 查询参数
 * @returns 预测准确性分析数据
 */
export const getPredictionAccuracy = (modelId: number, params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    modelId: number
    modelName: string
    overallAccuracy: number
    mae: number
    rmse: number
    mape: number
    r2: number
    byPeriod: Array<{
      period: string
      predicted: number
      actual: number
      deviation: number
      accuracy: number
    }>
    trends: {
      accuracyTrend: 'improving' | 'stable' | 'declining'
      biasTrend: 'over' | 'under' | 'balanced'
    }
  }>(`/api/bi/predictions/models/${modelId}/accuracy`, { params })
}

/**
 * 对比预测与实际
 * @param predictionId - 预测 ID
 * @returns 对比结果
 */
export const comparePredictionWithActual = (predictionId: number) => {
  return request.get<{
    predictionId: number
    modelName: string
    predictedAt: string
    comparisons: PredictionComparison[]
    overallAccuracy: number
    avgDeviation: number
    insights: string[]
  }>(`/api/bi/predictions/results/${predictionId}/compare`)
}

/**
 * 导出预测结果
 * @param modelId - 模型 ID
 * @param resultId - 结果 ID
 * @param params - 导出参数
 * @returns 导出结果
 */
export const exportPrediction = (modelId: number, resultId: number, params?: {
  format?: 'excel' | 'csv' | 'pdf'
  includeCharts?: boolean
  includeInsights?: boolean
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>(`/api/bi/predictions/models/${modelId}/results/${resultId}/export`, params)
}
