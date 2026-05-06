import request from '@/utils/request'

/**
 * 投诉状态
 */
export type ComplaintStatus = 'pending' | 'processing' | 'resolved' | 'closed'

/**
 * 投诉类型
 */
export type ComplaintType = 'service' | 'product' | 'attitude' | 'environment' | 'other'

/**
 * 投诉接口
 */
export interface Complaint {
  id: number
  complaintNo: string
  userId: number
  userName: string
  userPhone?: string
  orderId?: number
  orderNo?: string
  serviceId?: number
  serviceName?: string
  technicianId?: number
  technicianName?: string
  type: ComplaintType
  typeName?: string
  content: string
  images?: string
  status: ComplaintStatus
  statusName?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  priorityName?: string
  handlerId?: number
  handlerName?: string
  handleResult?: string
  handleTime?: string
  compensation?: number
  compensationType?: 'refund' | 'coupon' | 'points' | 'other'
  userSatisfaction?: number
  createdAt: string
  updatedAt?: string
}

/**
 * 质量统计接口
 */
export interface QualityStats {
  totalServices: number
  totalComplaints: number
  complaintRate: number
  avgSatisfaction: number
  satisfactionRate: number
  goodReviewRate: number
  trend: {
    date: string
    services: number
    complaints: number
    satisfaction: number
  }[]
  byTechnician: {
    technicianId: number
    technicianName: string
    services: number
    complaints: number
    satisfaction: number
  }[]
}

/**
 * 满意度统计接口
 */
export interface SatisfactionStats {
  totalReviews: number
  avgRating: number
  ratingDistribution: {
    rating: number
    count: number
    percentage: number
  }[]
  trend: {
    date: string
    avgRating: number
    reviewCount: number
  }[]
  tags: {
    tag: string
    count: number
  }[]
}

/**
 * 投诉列表参数接口
 */
export interface ComplaintListParams {
  page?: number
  size?: number
  status?: ComplaintStatus
  type?: ComplaintType
  keyword?: string
  startDate?: string
  endDate?: string
  technicianId?: number
}

/**
 * 投诉列表响应接口
 */
export interface ComplaintListResponse {
  list: Complaint[]
  total: number
}

/**
 * 处理投诉参数接口
 */
export interface HandleComplaintParams {
  status: ComplaintStatus
  handleResult: string
  compensation?: number
  compensationType?: 'refund' | 'coupon' | 'points' | 'other'
}

/**
 * 获取质量统计
 * @param params 查询参数
 * @returns 质量统计数据
 */
export const getQualityStats = (params?: { startDate?: string; endDate?: string }) => {
  return request<QualityStats>({
    url: '/api/merchant/quality/stats',
    method: 'GET',
    data: params
  })
}

/**
 * 获取投诉列表
 * @param params 查询参数
 * @returns 投诉列表数据
 */
export const getComplaintList = (params: ComplaintListParams) => {
  return request<ComplaintListResponse>({
    url: '/api/merchant/quality/complaints',
    method: 'GET',
    data: params
  })
}

/**
 * 获取投诉详情
 * @param id 投诉 ID
 * @returns 投诉详情数据
 */
export const getComplaintDetail = (id: number) => {
  return request<Complaint>({
    url: `/api/merchant/quality/complaints/${id}`,
    method: 'GET'
  })
}

/**
 * 处理投诉
 * @param id 投诉 ID
 * @param data 处理参数
 * @returns 操作结果
 */
export const handleComplaint = (id: number, data: HandleComplaintParams) => {
  return request({
    url: `/api/merchant/quality/complaints/${id}/handle`,
    method: 'POST',
    data
  })
}

/**
 * 分配投诉
 * @param id 投诉 ID
 * @param handlerId 处理人 ID
 * @returns 操作结果
 */
export const assignComplaint = (id: number, handlerId: number) => {
  return request({
    url: `/api/merchant/quality/complaints/${id}/assign`,
    method: 'POST',
    data: { handlerId }
  })
}

/**
 * 获取满意度统计
 * @param params 查询参数
 * @returns 满意度统计数据
 */
export const getSatisfactionStats = (params?: { startDate?: string; endDate?: string }) => {
  return request<SatisfactionStats>({
    url: '/api/merchant/quality/satisfaction/stats',
    method: 'GET',
    data: params
  })
}

/**
 * 获取服务质量排行
 * @param params 查询参数
 * @returns 服务质量排行数据
 */
export const getServiceQualityRanking = (params?: { limit?: number }) => {
  return request({
    url: '/api/merchant/quality/ranking',
    method: 'GET',
    data: params
  })
}

/**
 * 获取异常预警
 * @returns 异常预警数据
 */
export const getQualityWarnings = () => {
  return request({
    url: '/api/merchant/quality/warnings',
    method: 'GET'
  })
}
