import request from './request'

/**
 * 图片审核状态
 */
export type ImageAuditStatus = 'pending' | 'machine_passed' | 'machine_rejected' | 'manual_passed' | 'manual_rejected' | 'blacklisted'

/**
 * 图片类型
 */
export type ImageType = 'avatar' | 'service' | 'product' | 'review' | 'announcement' | 'other'

/**
 * 机审结果
 */
export type MachineAuditResult = 'passed' | 'rejected' | 'uncertain'

/**
 * 图片审核记录
 */
export interface ImageAudit {
  id: number
  imageUrl: string
  imageType: ImageType
  relatedType: string
  relatedId: number
  uploaderId: number
  uploaderName: string
  uploaderType: 'user' | 'merchant'
  machineAuditStatus: MachineAuditResult
  machineAuditScore?: number
  machineAuditLabels?: string[]
  machineAuditTime?: string
  manualAuditStatus?: ImageAuditStatus
  manualAuditorId?: number
  manualAuditorName?: string
  manualAuditTime?: string
  manualAuditReason?: string
  status: ImageAuditStatus
  isBlacklisted: boolean
  blacklistReason?: string
  createTime: string
  updateTime: string
}

/**
 * 图片审核列表响应
 */
export interface ImageAuditListResponse {
  list: ImageAudit[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface ImageAuditQueryParams {
  page?: number
  pageSize?: number
  imageType?: string
  status?: string
  machineAuditStatus?: string
  uploaderType?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 图片审核详情
 */
export interface ImageAuditDetail extends ImageAudit {
  // 图片信息
  imageSize: number
  imageFormat: string
  imageWidth: number
  imageHeight: number
  
  // 审核历史
  auditHistory: Array<{
    auditType: 'machine' | 'manual'
    auditResult: string
    auditScore?: number
    auditLabels?: string[]
    auditReason?: string
    auditorId?: number
    auditorName?: string
    auditTime: string
  }>
  
  // 关联数据
  relatedData?: {
    title: string
    description?: string
    status?: string
  }
}

/**
 * 人工复审请求
 */
export interface ManualReviewRequest {
  auditResult: 'passed' | 'rejected'
  auditReason?: string
  labels?: string[]
}

/**
 * 黑名单请求
 */
export interface BlacklistRequest {
  reason: string
  permanent?: boolean
  expireTime?: string
}

/**
 * 待审核图片统计
 */
export interface PendingReviewStatistics {
  totalPending: number
  todayPending: number
  overduePending: number
  byImageType: Record<string, number>
  byMachineResult: Record<string, number>
}

/**
 * 获取图片审核列表
 * @param params 查询参数
 * @returns 图片审核列表
 */
export const getImageAudits = (params?: ImageAuditQueryParams) => {
  return request.get<ImageAuditListResponse>('/api/admin/risk-control/image-audits', { params })
}

/**
 * 获取图片审核详情
 * @param id 审核 ID
 * @returns 图片审核详情
 */
export const getImageAudit = (id: number) => {
  return request.get<ImageAuditDetail>(`/api/admin/risk-control/image-audits/${id}`)
}

/**
 * 人工复审
 * @param id 审核 ID
 * @param data 复审数据
 * @returns 审核结果
 */
export const manualReview = (id: number, data: ManualReviewRequest) => {
  return request.post<ImageAudit>(`/api/admin/risk-control/image-audits/${id}/manual-review`, data)
}

/**
 * 加入黑名单
 * @param id 审核 ID
 * @param data 黑名单数据
 * @returns 处理结果
 */
export const addToBlacklist = (id: number, data: BlacklistRequest) => {
  return request.post<ImageAudit>(`/api/admin/risk-control/image-audits/${id}/blacklist`, data)
}

/**
 * 从黑名单移除
 * @param id 审核 ID
 * @returns 处理结果
 */
export const removeFromBlacklist = (id: number) => {
  return request.post<ImageAudit>(`/api/admin/risk-control/image-audits/${id}/remove-from-blacklist`)
}

/**
 * 获取待审核图片
 * @param params 查询参数
 * @returns 待审核图片列表
 */
export const getPendingReviews = (params?: {
  page?: number
  pageSize?: number
  imageType?: string
  orderBy?: 'createTime' | 'machineScore'
  order?: 'asc' | 'desc'
}) => {
  return request.get<ImageAuditListResponse>('/api/admin/risk-control/image-audits/pending', { params })
}

/**
 * 获取待审核图片统计
 * @returns 统计数据
 */
export const getPendingReviewStatistics = () => {
  return request.get<PendingReviewStatistics>('/api/admin/risk-control/image-audits/pending/stats')
}

/**
 * 批量审核
 * @param ids 审核 ID 列表
 * @param data 审核数据
 * @returns 处理结果
 */
export const batchManualReview = (ids: number[], data: ManualReviewRequest) => {
  return request.post('/api/admin/risk-control/image-audits/batch/manual-review', { ids, ...data })
}

/**
 * 重新机审
 * @param id 审核 ID
 * @returns 审核结果
 */
export const reAuditByMachine = (id: number) => {
  return request.post<ImageAudit>(`/api/admin/risk-control/image-audits/${id}/re-audit`)
}

/**
 * 获取图片审核统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getImageAuditStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalAudits: number
    machinePassed: number
    machineRejected: number
    machineUncertain: number
    manualPassed: number
    manualRejected: number
    pendingManual: number
    blacklisted: number
    avgMachineAuditTime: number
    avgManualAuditTime: number
    trendData: Array<{
      date: string
      totalCount: number
      passedCount: number
      rejectedCount: number
    }>
    typeDistribution: Array<{
      type: string
      count: number
      percentage: number
    }>
  }>('/api/admin/risk-control/image-audits/statistics', { params })
}

/**
 * 导出图片审核记录
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportImageAudits = (params?: ImageAuditQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/image-audits/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 获取图片审核标签列表
 * @returns 标签列表
 */
export const getImageAuditLabels = () => {
  return request.get<Array<{
    label: string
    labelName: string
    category: string
    count: number
  }>>('/api/admin/risk-control/image-audits/labels')
}
