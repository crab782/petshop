import request from '../request'

export interface Recommendation {
  id: number
  recommendationCode?: string
  recommendationType?: string
  businessDomain?: string
  title: string
  content?: string
  suggestion?: string
  priority?: number
  priorityLevel?: string
  expectedImpact?: string
  implementationDifficulty?: string
  relatedData?: string
  generatedAt?: string
  expiresAt?: string
  status?: string
  feedback?: string
  feedbackAt?: string
  adoptedAt?: string
  adoptedBy?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [key: string]: any
}

export const getRecommendations = (params?: {
  current?: number
  size?: number
  type?: string
  businessDomain?: string
  status?: string
}) => request.get<PageResult<Recommendation>>('/api/admin/bi/recommendations', { params })

export const getOperationalRecommendations = () =>
  request.get<Recommendation[]>('/api/admin/bi/recommendations/operational')

export const getMarketingRecommendations = () =>
  request.get<Recommendation[]>('/api/admin/bi/recommendations/marketing')

export const getProductOptimizationSuggestions = () =>
  request.get<Recommendation[]>('/api/admin/bi/recommendations/product-optimization')

export const getShopManagementSuggestions = () =>
  request.get<Recommendation[]>('/api/admin/bi/recommendations/shop-management')

export const getRecommendationDetail = (id: number) =>
  request.get<Recommendation>(`/api/admin/bi/recommendations/${id}`)

export const adoptRecommendation = (id: number, adoptedBy: string) =>
  request.post(`/api/admin/bi/recommendations/${id}/adopt`, undefined, { params: { adoptedBy } })

export const submitRecommendationFeedback = (recommendationId: number, feedback: string) =>
  request.post('/api/admin/bi/recommendations/feedback', undefined, { params: { recommendationId, feedback } })

export const generateRecommendations = () =>
  request.post('/api/admin/bi/recommendations/generate')

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const assignRecommendation = (id: number, assignedTo: number, dueDate?: string) => {
  return request.put<Recommendation>(`/api/bi/recommendations/${id}/assign`, { assignedTo, dueDate })
}

export const batchMarkInsightsAsRead = (ids: number[]) => {
  return request.put<{ markedCount: number }>('/api/bi/recommendations/insights/batch/read', { ids })
}

export const createRecommendationAction = (recommendationId: number, action: Partial<RecommendationAction>) => {
  return request.post<RecommendationAction>(`/api/bi/recommendations/${recommendationId}/actions`, action)
}

export const exportRecommendations = (params?: {
  status?: string
  category?: string
  startDate?: string
  endDate?: string
  format?: 'excel' | 'csv' | 'pdf'
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>('/api/bi/recommendations/export', params)
}

export const getInsightDetail = (id: number) => {
  return request.get<Insight>(`/api/bi/recommendations/insights/${id}`)
}

export const getInsightStatistics = () => {
  return request.get<{
    totalInsights: number
    unreadInsights: number
    byType: Array<{
      type: string
      count: number
      unreadCount: number
    }>
    byCategory: Array<{
      category: string
      count: number
      unreadCount: number
    }>
    byImpact: Array<{
      impact: string
      count: number
      unreadCount: number
    }>
  }>('/api/bi/recommendations/insights/statistics')
}

export const getInsights = (params?: {
  type?: 'opportunity' | 'risk' | 'trend' | 'anomaly' | 'pattern'
  category?: 'revenue' | 'order' | 'user' | 'merchant' | 'product' | 'service'
  impact?: 'low' | 'medium' | 'high'
  isRead?: boolean
  limit?: number
}) => {
  return request.get<{
    total: number
    list: Insight[]
  }>('/api/bi/recommendations/insights', { params })
}

export const getOptimizationSuggestionDetail = (id: number) => {
  return request.get<OptimizationSuggestion>(`/api/bi/recommendations/optimizations/${id}`)
}

export const getOptimizationSuggestions = (params?: {
  area?: 'pricing' | 'inventory' | 'marketing' | 'operations' | 'customer_service'
  status?: 'new' | 'under_review' | 'approved' | 'implemented' | 'rejected'
  limit?: number
}) => {
  return request.get<{
    total: number
    list: OptimizationSuggestion[]
  }>('/api/bi/recommendations/optimizations', { params })
}

export const getRecommendationActions = (recommendationId: number) => {
  return request.get<RecommendationAction[]>(`/api/bi/recommendations/${recommendationId}/actions`)
}

export const getRecommendationImpactAnalysis = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalImpact: {
      revenue: number
      costSavings: number
      efficiencyGain: number
      customerSatisfaction: number
    }
    byCategory: Array<{
      category: string
      impact: {
        revenue: number
        costSavings: number
        efficiencyGain: number
      }
      count: number
    }>
    topRecommendations: Array<{
      id: number
      title: string
      impact: {
        metric: string
        value: number
        unit: string
      }[]
      status: string
    }>
  }>('/api/bi/recommendations/impact-analysis', { params })
}

export const getRecommendationStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalRecommendations: number
    newRecommendations: number
    acceptedRecommendations: number
    implementedRecommendations: number
    totalImpact: {
      metric: string
      value: number
      unit: string
    }[]
    byPriority: Array<{
      priority: string
      count: number
      implementedCount: number
    }>
    byCategory: Array<{
      category: string
      count: number
      implementedCount: number
    }>
    byStatus: Array<{
      status: string
      count: number
      percentage: number
    }>
  }>('/api/bi/recommendations/statistics', { params })
}

export const markInsightAsRead = (id: number) => {
  return request.put(`/api/bi/recommendations/insights/${id}/read`)
}

export const updateOptimizationSuggestionStatus = (id: number, status: OptimizationSuggestion['status']) => {
  return request.put<OptimizationSuggestion>(`/api/bi/recommendations/optimizations/${id}/status`, { status })
}

export const updateRecommendationAction = (recommendationId: number, actionId: number, data: Partial<RecommendationAction>) => {
  return request.put<RecommendationAction>(`/api/bi/recommendations/${recommendationId}/actions/${actionId}`, data)
}

export const updateRecommendationStatus = (id: number, status: Recommendation['status'], notes?: string) => {
  return request.put<Recommendation>(`/api/bi/recommendations/${id}/status`, { status, notes })
}
