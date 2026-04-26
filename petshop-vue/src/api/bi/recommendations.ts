import request from '../request'

/**
 * 推荐类型
 */
export interface Recommendation {
  id: number
  type: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
  category: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
  title: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  confidence: number
  expectedImpact: {
    metric: string
    value: number
    unit: string
    timeframe: string
  }[]
  implementationSteps: string[]
  relatedData: Record<string, any>
  status: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
  assignedTo?: number
  assignedToName?: string
  dueDate?: string
  createdAt: string
  updatedAt: string
  reviewedAt?: string
  reviewedBy?: number
  reviewedByName?: string
  reviewNotes?: string
}

/**
 * 推荐行动类型
 */
export interface RecommendationAction {
  id: number
  recommendationId: number
  action: string
  status: 'pending' | 'in_progress' | 'completed' | 'blocked'
  progress: number
  startedAt?: string
  completedAt?: string
  notes?: string
}

/**
 * 智能洞察类型
 */
export interface Insight {
  id: number
  type: 'opportunity' | 'risk' | 'trend' | 'anomaly' | 'pattern'
  category: 'revenue' | 'order' | 'user' | 'merchant' | 'product' | 'service'
  title: string
  description: string
  confidence: number
  impact: 'low' | 'medium' | 'high'
  urgency: 'low' | 'medium' | 'high'
  data: Record<string, any>
  visualizations: Array<{
    type: string
    title: string
    data: Record<string, any>
    config?: Record<string, any>
  }>
  relatedRecommendations: number[]
  createdAt: string
  expiresAt?: string
  isRead: boolean
}

/**
 * 优化建议类型
 */
export interface OptimizationSuggestion {
  id: number
  area: 'pricing' | 'inventory' | 'marketing' | 'operations' | 'customer_service'
  title: string
  description: string
  currentPerformance: {
    metric: string
    value: number
    benchmark?: number
  }[]
  expectedImprovement: {
    metric: string
    value: number
    percentage: number
  }[]
  implementation: {
    difficulty: 'easy' | 'medium' | 'hard'
    estimatedTime: string
    requiredResources: string[]
    risks: string[]
  }
  steps: string[]
  status: 'new' | 'under_review' | 'approved' | 'implemented' | 'rejected'
  createdAt: string
}

/**
 * 获取推荐列表
 * @param params - 查询参数
 * @returns 推荐列表
 */
export const getRecommendations = (params?: {
  type?: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
  category?: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
  priority?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: Recommendation[]
  }>('/api/bi/recommendations', { params })
}

/**
 * 获取推荐详情
 * @param id - 推荐 ID
 * @returns 推荐详情
 */
export const getRecommendationDetail = (id: number) => {
  return request.get<Recommendation>(`/api/bi/recommendations/${id}`)
}

/**
 * 更新推荐状态
 * @param id - 推荐 ID
 * @param status - 状态
 * @param notes - 备注
 * @returns 更新后的推荐
 */
export const updateRecommendationStatus = (id: number, status: Recommendation['status'], notes?: string) => {
  return request.put<Recommendation>(`/api/bi/recommendations/${id}/status`, { status, notes })
}

/**
 * 分配推荐
 * @param id - 推荐 ID
 * @param assignedTo - 分配给的用户 ID
 * @param dueDate - 截止日期
 * @returns 更新后的推荐
 */
export const assignRecommendation = (id: number, assignedTo: number, dueDate?: string) => {
  return request.put<Recommendation>(`/api/bi/recommendations/${id}/assign`, { assignedTo, dueDate })
}

/**
 * 获取推荐行动列表
 * @param recommendationId - 推荐 ID
 * @returns 推荐行动列表
 */
export const getRecommendationActions = (recommendationId: number) => {
  return request.get<RecommendationAction[]>(`/api/bi/recommendations/${recommendationId}/actions`)
}

/**
 * 创建推荐行动
 * @param recommendationId - 推荐 ID
 * @param action - 行动信息
 * @returns 创建的推荐行动
 */
export const createRecommendationAction = (recommendationId: number, action: Partial<RecommendationAction>) => {
  return request.post<RecommendationAction>(`/api/bi/recommendations/${recommendationId}/actions`, action)
}

/**
 * 更新推荐行动
 * @param recommendationId - 推荐 ID
 * @param actionId - 行动 ID
 * @param data - 更新数据
 * @returns 更新后的推荐行动
 */
export const updateRecommendationAction = (recommendationId: number, actionId: number, data: Partial<RecommendationAction>) => {
  return request.put<RecommendationAction>(`/api/bi/recommendations/${recommendationId}/actions/${actionId}`, data)
}

/**
 * 获取智能洞察列表
 * @param params - 查询参数
 * @returns 智能洞察列表
 */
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

/**
 * 获取洞察详情
 * @param id - 洞察 ID
 * @returns 洞察详情
 */
export const getInsightDetail = (id: number) => {
  return request.get<Insight>(`/api/bi/recommendations/insights/${id}`)
}

/**
 * 标记洞察为已读
 * @param id - 洞察 ID
 * @returns 操作结果
 */
export const markInsightAsRead = (id: number) => {
  return request.put(`/api/bi/recommendations/insights/${id}/read`)
}

/**
 * 批量标记洞察为已读
 * @param ids - 洞察 ID 数组
 * @returns 操作结果
 */
export const batchMarkInsightsAsRead = (ids: number[]) => {
  return request.put<{ markedCount: number }>('/api/bi/recommendations/insights/batch/read', { ids })
}

/**
 * 获取优化建议列表
 * @param params - 查询参数
 * @returns 优化建议列表
 */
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

/**
 * 获取优化建议详情
 * @param id - 建议 ID
 * @returns 优化建议详情
 */
export const getOptimizationSuggestionDetail = (id: number) => {
  return request.get<OptimizationSuggestion>(`/api/bi/recommendations/optimizations/${id}`)
}

/**
 * 更新优化建议状态
 * @param id - 建议 ID
 * @param status - 状态
 * @returns 更新后的优化建议
 */
export const updateOptimizationSuggestionStatus = (id: number, status: OptimizationSuggestion['status']) => {
  return request.put<OptimizationSuggestion>(`/api/bi/recommendations/optimizations/${id}/status`, { status })
}

/**
 * 获取推荐统计
 * @param params - 查询参数
 * @returns 推荐统计数据
 */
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

/**
 * 获取洞察统计
 * @returns 洞察统计数据
 */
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

/**
 * 获取推荐影响分析
 * @param params - 查询参数
 * @returns 推荐影响分析数据
 */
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

/**
 * 导出推荐列表
 * @param params - 导出参数
 * @returns 导出结果
 */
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
