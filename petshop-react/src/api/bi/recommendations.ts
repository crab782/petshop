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
