import request from '../request'

export type PredictionMap = Record<string, any>

export const predictSalesTrend = (params: {
  startDate: string
  endDate: string
  period: string
}) => request.get<PredictionMap>('/api/admin/bi/predictions/sales', { params })

export const predictUserDemand = (params: {
  category: string
  months: number
}) => request.get<PredictionMap>('/api/admin/bi/predictions/demand', { params })

export const predictMarketTrend = (params: { industry: string }) =>
  request.get<PredictionMap>('/api/admin/bi/predictions/trend', { params })

export const predictSeasonalFluctuation = (params: { productType: string }) =>
  request.get<PredictionMap>('/api/admin/bi/predictions/seasonal', { params })

export const trainPredictionModel = () =>
  request.post('/api/admin/bi/predictions/train')

export const getPredictionModelStatus = () =>
  request.get<PredictionMap>('/api/admin/bi/predictions/model/status')

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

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

export const createPredictionModel = (data: Partial<PredictionModel>) => {
  return request.post<PredictionModel>('/api/bi/predictions/models', data)
}

export const deletePredictionModel = (id: number) => {
  return request.delete(`/api/bi/predictions/models/${id}`)
}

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

export const generatePrediction = (modelId: number, params?: {
  horizon?: number
  horizonUnit?: 'day' | 'week' | 'month' | 'quarter' | 'year'
  confidenceLevel?: number
  includeInsights?: boolean
}) => {
  return request.post<PredictionResult>(`/api/bi/predictions/models/${modelId}/predict`, params)
}

export const getDemandForecast = (params?: {
  serviceIds?: number[]
  productIds?: number[]
  horizon?: number
  horizonUnit?: 'week' | 'month'
}) => {
  return request.get<DemandForecast>('/api/bi/predictions/demand', { params })
}

export const getInventoryForecast = (params?: {
  productIds?: number[]
  horizon?: number
  horizonUnit?: 'day' | 'week'
  includeRecommendations?: boolean
}) => {
  return request.get<InventoryForecast>('/api/bi/predictions/inventory', { params })
}

export const getOrderForecast = (params?: {
  horizon?: number
  horizonUnit?: 'day' | 'week' | 'month'
  includeByType?: boolean
  confidenceLevel?: number
}) => {
  return request.get<OrderForecast>('/api/bi/predictions/orders', { params })
}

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

export const getPredictionHistory = (modelId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: PredictionResult[]
  }>(`/api/bi/predictions/models/${modelId}/history`, { params })
}

export const getPredictionModelDetail = (id: number) => {
  return request.get<PredictionModel>(`/api/bi/predictions/models/${id}`)
}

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

export const getRevenueForecast = (params?: {
  horizon?: number
  horizonUnit?: 'month' | 'quarter' | 'year'
  includeByCategory?: boolean
  includeByMerchant?: boolean
  confidenceLevel?: number
}) => {
  return request.get<RevenueForecast>('/api/bi/predictions/revenue', { params })
}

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

export const getUserGrowthForecast = (params?: {
  horizon?: number
  horizonUnit?: 'month' | 'quarter'
  includeChurn?: boolean
  includeSegments?: boolean
}) => {
  return request.get<UserGrowthForecast>('/api/bi/predictions/users', { params })
}

export const updatePredictionModel = (id: number, data: Partial<PredictionModel>) => {
  return request.put<PredictionModel>(`/api/bi/predictions/models/${id}`, data)
}
