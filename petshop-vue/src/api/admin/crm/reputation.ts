import request from '../../request'

export interface ReputationReview {
  id: number
  serviceId?: number
  serviceName?: string
  merchantId: number
  merchantName: string
  userId: number
  userName: string
  userAvatar?: string
  rating: number
  comment: string
  images?: string[]
  appointmentId?: number
  orderNo?: string
  status: 'pending' | 'approved' | 'rejected' | 'violation'
  isNegative: boolean
  isDeleted: boolean
  reply?: string
  replyAt?: string
  createdAt: string
  updatedAt: string
}

export interface ReputationStatistics {
  totalReviews: number
  averageRating: number
  goodRatingRate: number
  ratingDistribution: {
    rating: number
    count: number
    percentage: number
  }[]
  trendData: {
    date: string
    count: number
    averageRating: number
  }[]
  merchantRanking: {
    merchantId: number
    merchantName: string
    averageRating: number
    totalReviews: number
    goodRatingRate: number
  }[]
}

export interface Incentive {
  id: number
  name: string
  type: 'points' | 'coupon' | 'cash' | 'discount'
  description?: string
  rule: {
    minRating: number
    minCommentLength?: number
    requireImages?: boolean
    maxTimesPerUser?: number
    validDays?: number
  }
  reward: {
    points?: number
    couponId?: number
    couponName?: string
    cashAmount?: number
    discountRate?: number
    maxDiscount?: number
  }
  status: 'active' | 'inactive'
  startTime: string
  endTime?: string
  totalBudget?: number
  usedBudget?: number
  totalCount?: number
  usedCount?: number
  createdAt: string
  updatedAt: string
}

export interface IncentiveRecord {
  id: number
  incentiveId: number
  incentiveName: string
  userId: number
  userName: string
  reviewId: number
  rewardType: 'points' | 'coupon' | 'cash' | 'discount'
  rewardValue: number
  status: 'pending' | 'delivered' | 'used' | 'expired'
  deliveredAt?: string
  usedAt?: string
  expiresAt?: string
  createdAt: string
}

export interface IncentiveStats {
  totalIncentives: number
  activeIncentives: number
  totalRecords: number
  totalBudget: number
  usedBudget: number
  budgetUsageRate: number
  recentRecords: IncentiveRecord[]
  incentiveEffectiveness: {
    incentiveId: number
    incentiveName: string
    reviewCount: number
    avgRating: number
    cost: number
    costPerReview: number
  }[]
}

export const getReputationReviews = (params?: {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  rating?: number
  status?: string
  isNegative?: boolean
}) => {
  return request.get<ReputationReview[]>('/api/admin/crm/reputation/reviews', { params })
}

export const getReputationReviewDetail = (id: number) => {
  return request.get<ReputationReview>(`/api/admin/crm/reputation/reviews/${id}`)
}

export const approveReputationReview = (id: number) => {
  return request.put<ReputationReview>(`/api/admin/crm/reputation/reviews/${id}/approve`)
}

export const rejectReputationReview = (id: number, reason?: string) => {
  return request.put<ReputationReview>(`/api/admin/crm/reputation/reviews/${id}/reject`, { reason })
}

export const markReviewAsNegative = (id: number, mark: boolean) => {
  return request.put<ReputationReview>(`/api/admin/crm/reputation/reviews/${id}/negative`, { mark })
}

export const replyToReview = (id: number, reply: string) => {
  return request.post<ReputationReview>(`/api/admin/crm/reputation/reviews/${id}/reply`, { reply })
}

export const deleteReputationReview = (id: number) => {
  return request.delete(`/api/admin/crm/reputation/reviews/${id}`)
}

export const getReputationStatistics = (params?: {
  startDate?: string
  endDate?: string
  period?: 'day' | 'week' | 'month'
}) => {
  return request.get<ReputationStatistics>('/api/admin/crm/reputation/statistics', { params })
}

export const exportReputationStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<Blob>('/api/admin/crm/reputation/statistics/export', {
    params,
    responseType: 'blob'
  })
}

export const getReputationSuggestions = () => {
  return request.get<{ suggestions: string[] }>('/api/admin/crm/reputation/suggestions')
}

export const getIncentives = (params?: {
  page?: number
  pageSize?: number
  status?: string
  type?: string
}) => {
  return request.get<Incentive[]>('/api/admin/crm/reputation/incentives', { params })
}

export const getIncentiveDetail = (id: number) => {
  return request.get<Incentive>(`/api/admin/crm/reputation/incentives/${id}`)
}

export const createIncentive = (data: Partial<Incentive>) => {
  return request.post<Incentive>('/api/admin/crm/reputation/incentives', data)
}

export const updateIncentive = (id: number, data: Partial<Incentive>) => {
  return request.put<Incentive>(`/api/admin/crm/reputation/incentives/${id}`, data)
}

export const deleteIncentive = (id: number) => {
  return request.delete(`/api/admin/crm/reputation/incentives/${id}`)
}

export const toggleIncentiveStatus = (id: number, status: 'active' | 'inactive') => {
  return request.put<Incentive>(`/api/admin/crm/reputation/incentives/${id}/status`, { status })
}

export const getIncentiveRecords = (params?: {
  page?: number
  pageSize?: number
  incentiveId?: number
  userId?: number
  status?: string
}) => {
  return request.get<IncentiveRecord[]>('/api/admin/crm/reputation/incentives/records', { params })
}

export const getIncentiveStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<IncentiveStats>('/api/admin/crm/reputation/incentives/statistics', { params })
}
