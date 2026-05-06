import { get, post, put } from '@/utils/request'

/**
 * 评价信息
 */
export interface Review {
  id?: number
  userId?: number
  userName?: string
  userAvatar?: string
  appointmentId?: number
  merchantId: number
  merchantName?: string
  serviceId: number
  serviceName?: string
  rating: number
  content: string
  images?: string[]
  replyContent?: string
  replyTime?: string
  createTime?: string
  updateTime?: string
}

/**
 * 评价列表响应
 */
export interface ReviewListResponse {
  total: number
  data: Review[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 评价统计
 */
export interface ReviewStats {
  total: number
  averageRating: number
  ratingDistribution: {
    5: number
    4: number
    3: number
    2: number
    1: number
  }
}

/**
 * 获取评价列表
 * @param params 查询参数
 * @returns 评价列表
 */
export const getList = (params?: {
  merchantId?: number
  serviceId?: number
  rating?: number
  hasImages?: boolean
  page?: number
  pageSize?: number
}) => {
  return get<ReviewListResponse>('/api/reviews', params)
}

/**
 * 获取评价详情
 * @param id 评价 ID
 * @returns 评价详情
 */
export const getDetail = (id: number) => {
  return get<Review>(`/api/reviews/${id}`)
}

/**
 * 创建评价
 * @param data 评价信息
 * @returns 创建的评价信息
 */
export const create = (data: {
  appointmentId: number
  merchantId: number
  serviceId: number
  rating: number
  content: string
  images?: string[]
}) => {
  return post<Review>('/api/user/reviews', data)
}

/**
 * 回复评价（商家）
 * @param id 评价 ID
 * @param content 回复内容
 * @returns 更新后的评价信息
 */
export const reply = (id: number, content: string) => {
  return put<Review>(`/api/merchant/reviews/${id}/reply`, { content })
}

/**
 * 获取用户评价列表
 * @param params 查询参数
 * @returns 用户评价列表
 */
export const getUserReviews = (params?: {
  type?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return get<ReviewListResponse>('/api/user/reviews', params)
}

/**
 * 获取评价统计
 * @param merchantId 商家 ID
 * @returns 评价统计信息
 */
export const getStats = (merchantId?: number) => {
  return get<ReviewStats>('/api/reviews/stats', { merchantId })
}

export default {
  getList,
  getDetail,
  create,
  reply,
  getUserReviews,
  getStats
}
