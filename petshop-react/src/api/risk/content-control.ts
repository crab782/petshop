import request from '../request'

/**
 * 内容类型
 */
export type ContentType = 'review' | 'appointment_note' | 'order_note' | 'product_description' | 'service_description' | 'user_avatar' | 'merchant_logo' | 'other'

/**
 * 内容审核状态
 */
export type ContentAuditStatus = 'pending' | 'approved' | 'rejected' | 'blocked'

/**
 * 内容审核记录
 */
export interface ContentAuditRecord {
  id: number
  contentType: ContentType
  contentId: number
  contentText: string
  contentUrl?: string
  userId: number
  userName: string
  merchantId?: number
  merchantName?: string
  auditStatus: ContentAuditStatus
  rejectReason?: string
  auditResult: string
  auditorId?: number
  auditorName?: string
  auditTime?: string
  createTime: string
  updateTime: string
}

/**
 * 敏感词类型
 */
export type SensitiveWordType = 'political' | 'pornographic' | 'violent' | 'spam' | 'advertisement' | 'custom'

/**
 * 敏感词
 */
export interface SensitiveWord {
  id: number
  word: string
  type: SensitiveWordType
  level: 'low' | 'medium' | 'high'
  enabled: boolean
  replaceChar?: string
  description?: string
  createTime: string
  updateTime: string
}

/**
 * 内容举报类型
 */
export type ReportType = 'pornographic' | 'violent' | 'political' | 'spam' | 'fraud' | 'infringement' | 'other'

/**
 * 内容举报记录
 */
export interface ContentReport {
  id: number
  contentType: ContentType
  contentId: number
  contentText: string
  reporterId: number
  reporterName: string
  reportType: ReportType
  reportReason: string
  reportEvidence?: string
  status: 'pending' | 'processing' | 'handled' | 'rejected'
  handleResult?: string
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
  updateTime: string
}

/**
 * 审核日志
 */
export interface AuditLog {
  id: number
  contentType: ContentType
  contentId: number
  action: 'create' | 'update' | 'delete' | 'audit' | 'block'
  actionDetail: string
  operatorId: number
  operatorName: string
  operatorType: 'user' | 'merchant' | 'admin' | 'system'
  ipAddress?: string
  createTime: string
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  contentType?: string
  auditStatus?: string
  reportType?: string
  status?: string
  startDate?: string
  endDate?: string
}

/**
 * 内容审核列表
 * @param params 查询参数
 * @returns 内容审核记录列表
 */
export const getContentAuditList = (params?: PaginationParams) => {
  return request.get<ContentAuditRecord[]>('/api/admin/risk/content/audit/list', { params })
}

/**
 * 内容审核详情
 * @param id 记录 ID
 * @returns 内容审核详情
 */
export const getContentAuditDetail = (id: number) => {
  return request.get<ContentAuditRecord>(`/api/admin/risk/content/audit/${id}`)
}

/**
 * 审核内容
 * @param id 记录 ID
 * @param data 审核数据
 * @returns 审核结果
 */
export const auditContent = (id: number, data: {
  auditStatus: 'approved' | 'rejected' | 'blocked'
  auditResult: string
  rejectReason?: string
}) => {
  return request.put<ContentAuditRecord>(`/api/admin/risk/content/audit/${id}/audit`, data)
}

/**
 * 批量审核内容
 * @param ids 记录 ID 列表
 * @param data 审核数据
 * @returns 处理结果
 */
export const batchAuditContent = (ids: number[], data: {
  auditStatus: 'approved' | 'rejected' | 'blocked'
  auditResult: string
}) => {
  return request.put('/api/admin/risk/content/audit/batch/audit', { ids, ...data })
}

/**
 * 敏感词列表
 * @param params 查询参数
 * @returns 敏感词列表
 */
export const getSensitiveWordList = (params?: {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  enabled?: boolean
}) => {
  return request.get<SensitiveWord[]>('/api/admin/risk/content/sensitive-word/list', { params })
}

/**
 * 创建敏感词
 * @param data 敏感词数据
 * @returns 创建的敏感词
 */
export const createSensitiveWord = (data: Partial<SensitiveWord>) => {
  return request.post<SensitiveWord>('/api/admin/risk/content/sensitive-word', data)
}

/**
 * 更新敏感词
 * @param id 敏感词 ID
 * @param data 敏感词数据
 * @returns 更新后的敏感词
 */
export const updateSensitiveWord = (id: number, data: Partial<SensitiveWord>) => {
  return request.put<SensitiveWord>(`/api/admin/risk/content/sensitive-word/${id}`, data)
}

/**
 * 删除敏感词
 * @param id 敏感词 ID
 * @returns 删除结果
 */
export const deleteSensitiveWord = (id: number) => {
  return request.delete(`/api/admin/risk/content/sensitive-word/${id}`)
}

/**
 * 批量删除敏感词
 * @param ids 敏感词 ID 列表
 * @returns 删除结果
 */
export const batchDeleteSensitiveWords = (ids: number[]) => {
  return request.delete('/api/admin/risk/content/sensitive-word/batch', { data: { ids } })
}

/**
 * 启用/禁用敏感词
 * @param id 敏感词 ID
 * @param enabled 是否启用
 * @returns 更新后的敏感词
 */
export const toggleSensitiveWord = (id: number, enabled: boolean) => {
  return request.put<SensitiveWord>(`/api/admin/risk/content/sensitive-word/${id}/toggle`, { enabled })
}

/**
 * 导入敏感词
 * @param file 文件对象
 * @returns 导入结果
 */
export const importSensitiveWords = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<{ success: number; failed: number }>('/api/admin/risk/content/sensitive-word/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 导出敏感词
 * @returns 导出的文件
 */
export const exportSensitiveWords = () => {
  return request.get<Blob>('/api/admin/risk/content/sensitive-word/export', {
    responseType: 'blob'
  })
}

/**
 * 内容举报列表
 * @param params 查询参数
 * @returns 内容举报记录列表
 */
export const getContentReportList = (params?: PaginationParams) => {
  return request.get<ContentReport[]>('/api/admin/risk/content/report/list', { params })
}

/**
 * 内容举报详情
 * @param id 记录 ID
 * @returns 内容举报详情
 */
export const getContentReportDetail = (id: number) => {
  return request.get<ContentReport>(`/api/admin/risk/content/report/${id}`)
}

/**
 * 处理内容举报
 * @param id 记录 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handleContentReport = (id: number, data: {
  status: 'handled' | 'rejected'
  handleResult: string
}) => {
  return request.put<ContentReport>(`/api/admin/risk/content/report/${id}/handle`, data)
}

/**
 * 批量处理内容举报
 * @param ids 记录 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchHandleContentReports = (ids: number[], data: {
  status: 'handled' | 'rejected'
  handleResult: string
}) => {
  return request.put('/api/admin/risk/content/report/batch/handle', { ids, ...data })
}

/**
 * 审核日志列表
 * @param params 查询参数
 * @returns 审核日志列表
 */
export const getAuditLogList = (params?: {
  page?: number
  pageSize?: number
  contentType?: string
  action?: string
  operatorName?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<AuditLog[]>('/api/admin/risk/content/audit-log/list', { params })
}

/**
 * 审核日志详情
 * @param id 日志 ID
 * @returns 审核日志详情
 */
export const getAuditLogDetail = (id: number) => {
  return request.get<AuditLog>(`/api/admin/risk/content/audit-log/${id}`)
}

/**
 * 内容审核统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getContentAuditStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalAudits: number
    pendingAudits: number
    approvedAudits: number
    rejectedAudits: number
    blockedAudits: number
    auditTypeDistribution: Record<string, number>
    trendData: Array<{
      date: string
      count: number
    }>
  }>('/api/admin/risk/content/statistics', { params })
}

/**
 * 用户内容列表（新增接口）
 */
export const contentControlApi = {
  getUserContentList: (params?: any) => {
    return request.get('/api/admin/risk/content/user/list', { params })
  },
  getContentDetail: (id: number) => {
    return request.get(`/api/admin/risk/content/user/${id}`)
  },
  auditContent: (id: number, data: any) => {
    return request.put(`/api/admin/risk/content/user/${id}/audit`, data)
  },
  batchAudit: (data: any) => {
    return request.put('/api/admin/risk/content/user/batch/audit', data)
  },
  getContentStatistics: () => {
    return request.get('/api/admin/risk/content/user/statistics')
  },
  getShopContentList: (params?: any) => {
    return request.get('/api/admin/risk/content/shop/list', { params })
  },
  getShopContentDetail: (id: number) => {
    return request.get(`/api/admin/risk/content/shop/${id}`)
  },
  auditShopContent: (id: number, data: any) => {
    return request.put(`/api/admin/risk/content/shop/${id}/audit`, data)
  },
  getShopContentStatistics: () => {
    return request.get('/api/admin/risk/content/shop/statistics')
  },
  getProductContentList: (params?: any) => {
    return request.get('/api/admin/risk/content/product/list', { params })
  },
  getProductContentDetail: (id: number) => {
    return request.get(`/api/admin/risk/content/product/${id}`)
  },
  auditProductContent: (id: number, data: any) => {
    return request.put(`/api/admin/risk/content/product/${id}/audit`, data)
  },
  getProductContentStatistics: () => {
    return request.get('/api/admin/risk/content/product/statistics')
  }
}
