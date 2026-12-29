import request from '../request'

/**
 * 资质类型
 */
export type QualificationType = 'business_license' | 'food_operation' | 'medical_institution' | 'veterinary' | 'fire_safety' | 'environmental' | 'tax_registration' | 'other'

/**
 * 资质审核状态
 */
export type QualificationAuditStatus = 'pending' | 'approved' | 'rejected' | 'expired'

/**
 * 资质信息
 */
export interface Qualification {
  id: number
  merchantId: number
  merchantName: string
  qualificationType: QualificationType
  qualificationName: string
  qualificationNumber: string
  issueAuthority: string
  issueDate: string
  expiryDate: string
  images: string[]
  description?: string
  auditStatus: QualificationAuditStatus
  rejectReason?: string
  auditorId?: number
  auditorName?: string
  auditTime?: string
  enabled: boolean
  createTime: string
  updateTime: string
}

/**
 * 资质到期提醒
 */
export interface QualificationExpiryReminder {
  id: number
  qualificationId: number
  merchantId: number
  merchantName: string
  qualificationName: string
  expiryDate: string
  reminderDays: number
  reminderType: '7days' | '30days' | '90days'
  status: 'pending' | 'notified' | 'renewed' | 'expired'
  notifyMethod: string
  notifiedTime?: string
  createTime: string
  updateTime: string
}

/**
 * 虚假资质记录
 */
export interface FakeQualification {
  id: number
  qualificationId: number
  merchantId: number
  merchantName: string
  qualificationType: QualificationType
  qualificationName: string
  fakeReason: string
  evidence: string
  status: 'pending' | 'confirmed' | 'rejected'
  handleResult?: string
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
  updateTime: string
}

/**
 * 资质统计
 */
export interface QualificationStatistics {
  totalQualifications: number
  pendingAudits: number
  approvedQualifications: number
  rejectedQualifications: number
  expiredQualifications: number
  expiringSoon: number
  fakeQualifications: number
  typeDistribution: Record<string, number>
  statusDistribution: Record<string, number>
  expiryTrendData: Array<{
    date: string
    count: number
  }>
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  merchantName?: string
  qualificationType?: string
  auditStatus?: string
  startDate?: string
  endDate?: string
}

/**
 * 资质审核列表
 * @param params 查询参数
 * @returns 资质审核列表
 */
export const getQualificationAuditList = (params?: PaginationParams) => {
  return request.get<Qualification[]>('/api/admin/risk/qualification/audit/list', { params })
}

/**
 * 资质审核详情
 * @param id 资质 ID
 * @returns 资质详情
 */
export const getQualificationDetail = (id: number) => {
  return request.get<Qualification>(`/api/admin/risk/qualification/${id}`)
}

/**
 * 审核资质
 * @param id 资质 ID
 * @param data 审核数据
 * @returns 审核结果
 */
export const auditQualification = (id: number, data: {
  auditStatus: 'approved' | 'rejected'
  auditResult: string
  rejectReason?: string
}) => {
  return request.put<Qualification>(`/api/admin/risk/qualification/${id}/audit`, data)
}

/**
 * 批量审核资质
 * @param ids 资质 ID 列表
 * @param data 审核数据
 * @returns 处理结果
 */
export const batchAuditQualifications = (ids: number[], data: {
  auditStatus: 'approved' | 'rejected'
  auditResult: string
}) => {
  return request.put('/api/admin/risk/qualification/batch/audit', { ids, ...data })
}

/**
 * 资质到期提醒列表
 * @param params 查询参数
 * @returns 资质到期提醒列表
 */
export const getQualificationExpiryReminders = (params?: {
  page?: number
  pageSize?: number
  merchantName?: string
  status?: string
  reminderType?: string
}) => {
  return request.get<QualificationExpiryReminder[]>('/api/admin/risk/qualification/expiry-reminder/list', { params })
}

/**
 * 创建资质到期提醒
 * @param data 提醒数据
 * @returns 创建的提醒
 */
export const createQualificationExpiryReminder = (data: Partial<QualificationExpiryReminder>) => {
  return request.post<QualificationExpiryReminder>('/api/admin/risk/qualification/expiry-reminder', data)
}

/**
 * 更新资质到期提醒
 * @param id 提醒 ID
 * @param data 提醒数据
 * @returns 更新后的提醒
 */
export const updateQualificationExpiryReminder = (id: number, data: Partial<QualificationExpiryReminder>) => {
  return request.put<QualificationExpiryReminder>(`/api/admin/risk/qualification/expiry-reminder/${id}`, data)
}

/**
 * 删除资质到期提醒
 * @param id 提醒 ID
 * @returns 删除结果
 */
export const deleteQualificationExpiryReminder = (id: number) => {
  return request.delete(`/api/admin/risk/qualification/expiry-reminder/${id}`)
}

/**
 * 发送资质到期通知
 * @param id 提醒 ID
 * @returns 发送结果
 */
export const sendExpiryReminderNotification = (id: number) => {
  return request.post<QualificationExpiryReminder>(`/api/admin/risk/qualification/expiry-reminder/${id}/notify`)
}

/**
 * 批量发送资质到期通知
 * @param ids 提醒 ID 列表
 * @returns 发送结果
 */
export const batchSendExpiryReminderNotifications = (ids: number[]) => {
  return request.post('/api/admin/risk/qualification/expiry-reminder/batch/notify', { ids })
}

/**
 * 虚假资质列表
 * @param params 查询参数
 * @returns 虚假资质记录列表
 */
export const getFakeQualificationList = (params?: PaginationParams) => {
  return request.get<FakeQualification[]>('/api/admin/risk/qualification/fake/list', { params })
}

/**
 * 虚假资质详情
 * @param id 记录 ID
 * @returns 虚假资质详情
 */
export const getFakeQualificationDetail = (id: number) => {
  return request.get<FakeQualification>(`/api/admin/risk/qualification/fake/${id}`)
}

/**
 * 确认虚假资质
 * @param id 记录 ID
 * @param data 确认数据
 * @returns 处理结果
 */
export const confirmFakeQualification = (id: number, data: {
  handleResult: string
}) => {
  return request.put<FakeQualification>(`/api/admin/risk/qualification/fake/${id}/confirm`, data)
}

/**
 * 拒绝虚假资质
 * @param id 记录 ID
 * @param reason 拒绝原因
 * @returns 处理结果
 */
export const rejectFakeQualification = (id: number, reason: string) => {
  return request.put<FakeQualification>(`/api/admin/risk/qualification/fake/${id}/reject`, { reason })
}

/**
 * 资质统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getQualificationStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<QualificationStatistics>('/api/admin/risk/qualification/statistics', { params })
}

/**
 * 获取即将到期的资质列表
 * @param days 天数（如 30 表示 30 天内到期）
 * @returns 资质列表
 */
export const getExpiringQualifications = (days: number = 30) => {
  return request.get<Qualification[]>(`/api/admin/risk/qualification/expiring/${days}`)
}

/**
 * 导出资质数据
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportQualifications = (params?: {
  auditStatus?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<Blob>('/api/admin/risk/qualification/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 资质风控 API（新增接口）
 */
export const qualificationControlApi = {
  getShopQualificationList: (params?: any) => {
    return request.get('/api/admin/risk/qualification/shop/list', { params })
  },
  getQualificationDetail: (id: number) => {
    return request.get(`/api/admin/risk/qualification/shop/${id}`)
  },
  auditQualification: (id: number, data: any) => {
    return request.put(`/api/admin/risk/qualification/shop/${id}/audit`, data)
  },
  verifyQualification: (id: number) => {
    return request.post(`/api/admin/risk/qualification/shop/${id}/verify`)
  },
  getQualificationStatistics: () => {
    return request.get('/api/admin/risk/qualification/shop/statistics')
  },
  getExpiringQualifications: (params?: any) => {
    return request.get('/api/admin/risk/qualification/expiry/list', { params })
  },
  getExpiryStatistics: () => {
    return request.get('/api/admin/risk/qualification/expiry/statistics')
  },
  sendReminder: (id: number, data: any) => {
    return request.post(`/api/admin/risk/qualification/expiry/${id}/remind`, data)
  },
  initiateExtend: (id: number) => {
    return request.post(`/api/admin/risk/qualification/expiry/${id}/extend`)
  },
  batchInitiateExtend: (ids: number[]) => {
    return request.post('/api/admin/risk/qualification/expiry/batch/extend', { ids })
  },
  sendAllReminders: (data: any) => {
    return request.post('/api/admin/risk/qualification/expiry/remind-all', data)
  },
  batchSendReminder: (ids: number[], data: any) => {
    return request.post('/api/admin/risk/qualification/expiry/batch/remind', { ids, ...data })
  },
  getFakeQualifications: (params?: any) => {
    return request.get('/api/admin/risk/qualification/fake/list', { params })
  },
  getFakeQualificationDetail: (id: number) => {
    return request.get(`/api/admin/risk/qualification/fake/${id}`)
  },
  excludeSuspect: (id: number, data: any) => {
    return request.put(`/api/admin/risk/qualification/fake/${id}/exclude`, data)
  },
  warnShop: (id: number, data: any) => {
    return request.post(`/api/admin/risk/qualification/fake/${id}/warn`, data)
  },
  punishShop: (id: number, data: any) => {
    return request.post(`/api/admin/risk/qualification/fake/${id}/punish`, data)
  },
  getFakeDetectionStatistics: () => {
    return request.get('/api/admin/risk/qualification/fake/statistics')
  }
}
