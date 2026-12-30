import request from '../request'

export type AnalysisMap = Record<string, any>

const base = '/api/admin/bi/analysis'

export const getUserAnalysis = (params: { startDate: string; endDate: string; dimension?: string }) =>
  request.get<AnalysisMap>(`${base}/users`, { params })

export const getUserPathAnalysis = (userId: number) =>
  request.get<AnalysisMap>(`${base}/users/path/${userId}`)

export const getUserRetentionAnalysis = (params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/users/retention`, { params })

export const getUserConversionFunnel = (params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/users/conversion-funnel`, { params })

export const getUserProfile = (userId: number) =>
  request.get<AnalysisMap>(`${base}/users/profile/${userId}`)

export const getShopActivityAnalysis = (params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/shops/activity`, { params })

export const getShopRanking = (params: { startDate: string; endDate: string; limit?: number }) =>
  request.get<AnalysisMap>(`${base}/shops/ranking`, { params })

export const getShopQualityAnalysis = (merchantId: number) =>
  request.get<AnalysisMap>(`${base}/shops/quality/${merchantId}`)

export const getShopHealthScore = (merchantId: number) =>
  request.get<AnalysisMap>(`${base}/shops/health/${merchantId}`)

export const compareShops = (params: { merchantIds: string; metric: string }) =>
  request.get<AnalysisMap>(`${base}/shops/compare`, { params })

export const getProductSalesTrend = (productId: number, params: { startDate: string; endDate: string; period?: string }) =>
  request.get<AnalysisMap>(`${base}/products/sales-trend/${productId}`, { params })

export const getProductInventoryTurnover = (params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/products/inventory-turnover`, { params })

export const getProductProfit = (productId: number, params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/products/profit/${productId}`, { params })

export const getProductAbcClassification = (params?: { category?: string }) =>
  request.get<AnalysisMap>(`${base}/products/abc-classification`, { params })

export const getHotSellingProducts = (params?: { limit?: number }) =>
  request.get<AnalysisMap>(`${base}/products/hot-selling`, { params })

export const getSlowMovingProducts = (params?: { limit?: number }) =>
  request.get<AnalysisMap>(`${base}/products/slow-moving`, { params })

export const getCampaignParticipation = (campaignId: number, params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/marketing/campaign/${campaignId}`, { params })

export const getCampaignConversion = (campaignId: number, params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/marketing/conversion/${campaignId}`, { params })

export const getCampaignRoi = (campaignId: number, params: { startDate: string; endDate: string }) =>
  request.get<AnalysisMap>(`${base}/marketing/roi/${campaignId}`, { params })

export const compareCampaigns = (params: { campaignIds: string }) =>
  request.get<AnalysisMap>(`${base}/marketing/campaigns/compare`, { params })

export const getChannelEffectiveness = (channel: string) =>
  request.get<AnalysisMap>(`${base}/marketing/channel/${channel}`)

export const analyzeByTimeDimension = (params: { dimension?: string; startDate: string; endDate: string; metrics: string }) =>
  request.get<AnalysisMap>(`${base}/multi-dimension/time`, { params })

export const analyzeByRegionDimension = (params: { regionLevel?: string; metrics: string }) =>
  request.get<AnalysisMap>(`${base}/multi-dimension/region`, { params })

export const analyzeByCategoryDimension = (params: { categoryType?: string; metrics: string }) =>
  request.get<AnalysisMap>(`${base}/multi-dimension/category`, { params })

export const analyzeByUserDimension = (params: { userType?: string; metrics: string }) =>
  request.get<AnalysisMap>(`${base}/multi-dimension/user`, { params })

export const customDimensionAnalysis = (params: { dimensions: string; metrics: string; [key: string]: any }) =>
  request.get<AnalysisMap>(`${base}/multi-dimension/custom`, { params })

export const drillDownAnalysis = (params: { dimension: string; value: string; metrics: string }) =>
  request.post<AnalysisMap>(`${base}/multi-dimension/drill-down`, undefined, { params })

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const createAnalysisModel = (data: Partial<AnalysisModel>) => {
  return request.post<AnalysisModel>('/api/bi/analysis/models', data)
}

export const deleteAnalysisModel = (id: number) => {
  return request.delete(`/api/bi/analysis/models/${id}`)
}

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

export const getAnalysisHistory = (modelId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AnalysisResult[]
  }>(`/api/bi/analysis/models/${modelId}/history`, { params })
}

export const getAnalysisModelDetail = (id: number) => {
  return request.get<AnalysisModel>(`/api/bi/analysis/models/${id}`)
}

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

export const getMerchantAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeCompliance?: boolean
}) => {
  return request.get<MerchantAnalysis>('/api/bi/analysis/merchants', { params })
}

export const getOrderAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeFunnel?: boolean
}) => {
  return request.get<OrderAnalysis>('/api/bi/analysis/orders', { params })
}

export const getProductAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeElasticity?: boolean
}) => {
  return request.get<ProductAnalysis>('/api/bi/analysis/products', { params })
}

export const getRevenueAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeForecast?: boolean
  forecastDays?: number
}) => {
  return request.get<RevenueAnalysis>('/api/bi/analysis/revenue', { params })
}

export const getServiceAnalysis = (params?: {
  startDate?: string
  endDate?: string
  includeCapacity?: boolean
}) => {
  return request.get<ServiceAnalysis>('/api/bi/analysis/services', { params })
}

export const runAnalysisModel = (id: number, params?: {
  startDate?: string
  endDate?: string
  includeInsights?: boolean
  includeRecommendations?: boolean
}) => {
  return request.post<AnalysisResult>(`/api/bi/analysis/models/${id}/run`, params)
}

export const updateAnalysisModel = (id: number, data: Partial<AnalysisModel>) => {
  return request.put<AnalysisModel>(`/api/bi/analysis/models/${id}`, data)
}
