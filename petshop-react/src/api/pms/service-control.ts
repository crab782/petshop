import request from '../request'

export interface ServiceAudit {
  id: number
  serviceId?: number
  serviceName?: string
  merchantId?: number
  merchantName?: string
  auditType?: string
  status?: string
  submitTime?: string
  auditTime?: string
  auditorName?: string
  reason?: string
  [key: string]: any
}

export interface ServiceCategory {
  id: number
  name: string
  code?: string
  parentId?: number
  sort?: number
  icon?: string
  status?: string
  description?: string
  [key: string]: any
}

export interface ServiceStandard {
  id: number
  name: string
  categoryId?: number
  categoryName?: string
  version?: string
  status?: string
  content?: string
  [key: string]: any
}

export interface PriceGuide {
  id: number
  serviceName?: string
  serviceItemId?: number
  merchantId?: number
  merchantName?: string
  categoryId?: number
  price?: number
  minPrice?: number
  maxPrice?: number
  unit?: string
  status?: string
  description?: string
  [key: string]: any
}

export interface QualityAlert {
  id: number
  type?: string
  level?: string
  message?: string
  merchantName?: string
  serviceName?: string
  status?: string
  createTime?: string
  [key: string]: any
}

export interface ViolationRecord {
  id: number
  merchantId?: number
  merchantName?: string
  serviceName?: string
  type?: string
  level?: string
  description?: string
  status?: string
  handleResult?: string
  penalty?: string
  createTime?: string
  [key: string]: any
}

export interface ImprovementSuggestion {
  id: number
  merchantId?: number
  merchantName?: string
  type?: string
  title?: string
  content?: string
  status?: string
  reply?: string
  createTime?: string
  [key: string]: any
}

const toList = (res: any) => (Array.isArray(res) ? res : res?.list ?? res?.data ?? [])

// ==================== 服务审核 ====================
export const getServiceAuditRecords = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/audits', { params })
}

export const getServiceAuditRecordDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/service/audits/${id}`)
}

export const approveServiceAudit = (id: number, data?: any) => {
  return request.post(`/api/admin/pms/service/audits/${id}/approve`, data || {})
}

export const rejectServiceAudit = (id: number, data?: any) => {
  return request.post(`/api/admin/pms/service/audits/${id}/reject`, data || {})
}

export const auditService = (id: number, data: { action: 'approve' | 'reject'; reason?: string }) => {
  if (data.action === 'approve') {
    return approveServiceAudit(id, { reason: data.reason })
  }
  return rejectServiceAudit(id, { reason: data.reason })
}

export const getAuditStatistics = async (params?: any) => {
  const res: any = await getServiceAuditRecords({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    total: list.length,
    pending: list.filter((item: any) => item.status === 'pending').length,
    approved: list.filter((item: any) => item.status === 'approved').length,
    rejected: list.filter((item: any) => item.status === 'rejected').length,
  }
}

// ==================== 服务分类 ====================
export const getServiceCategories = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/categories', { params })
}

export const createServiceCategory = (data: any) => {
  return request.post<any>('/api/admin/pms/service/categories', data)
}

export const updateServiceCategory = (id: number, data: any) => {
  return request.put<any>(`/api/admin/pms/service/categories/${id}`, data)
}

export const deleteServiceCategory = (id: number) => {
  return request.delete(`/api/admin/pms/service/categories/${id}`)
}

export const sortServiceCategories = (data: any[]) => {
  return request.put('/api/admin/pms/service/categories/sort', { categories: data })
}

export const updateServiceCategoryStatus = (id: number, status: string) => {
  return updateServiceCategory(id, { status })
}

export const getServiceCategoryStatistics = async (params?: any) => {
  const res: any = await getServiceCategories(params)
  const list = toList(res)
  return {
    total: list.length,
    enabled: list.filter((item: any) => item.status !== 'disabled' && item.status !== 'inactive').length,
    disabled: list.filter((item: any) => item.status === 'disabled' || item.status === 'inactive').length,
  }
}

// ==================== 服务标准 ====================
export const getServiceStandards = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/standards', { params })
}

export const createServiceStandard = (data: any) => {
  return request.post<any>('/api/admin/pms/service/standards', data)
}

export const updateServiceStandard = (id: number, data: any) => {
  return request.put<any>(`/api/admin/pms/service/standards/${id}`, data)
}

export const deleteServiceStandard = (id: number) => {
  return request.delete(`/api/admin/pms/service/standards/${id}`)
}

export const publishServiceStandard = (id: number) => {
  return request.post(`/api/admin/pms/service/standards/${id}/publish`)
}

export const archiveServiceStandard = (id: number) => {
  return request.post(`/api/admin/pms/service/standards/${id}/archive`)
}

export const getServiceStandardStatistics = async (params?: any) => {
  const res: any = await getServiceStandards(params)
  const list = toList(res)
  return {
    total: list.length,
    published: list.filter((item: any) => item.status === 'published').length,
    draft: list.filter((item: any) => item.status === 'draft' || !item.status).length,
    archived: list.filter((item: any) => item.status === 'archived').length,
  }
}

// ==================== 价格指南 ====================
export const getPriceGuides = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/price-guides', { params })
}

export const createPriceGuide = (data: any) => {
  return request.post<any>('/api/admin/pms/service/price-guides', data)
}

export const updatePriceGuide = (id: number, data: any) => {
  return request.put<any>(`/api/admin/pms/service/price-guides/${id}`, data)
}

export const deletePriceGuide = (id: number) => {
  return request.delete(`/api/admin/pms/service/price-guides/${id}`)
}

export const updatePriceGuideStatus = (id: number, status: string) => {
  return updatePriceGuide(id, { status })
}

export const getPriceGuideStatistics = async (params?: any) => {
  const res: any = await getPriceGuides(params)
  const list = toList(res)
  const prices = list.map((item: any) => Number(item.price ?? item.minPrice ?? 0)).filter((n: number) => n > 0)
  return {
    total: list.length,
    active: list.filter((item: any) => item.status === 'active' || item.status === 'enabled').length,
    inactive: list.filter((item: any) => item.status === 'inactive' || item.status === 'disabled').length,
    avgPrice: prices.length ? prices.reduce((a: number, b: number) => a + b, 0) / prices.length : 0,
  }
}

// ==================== 质量监控 ====================
export const getQualityMonitor = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/quality/monitor', { params })
}

export const getQualityTrend = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/quality/trend', { params })
}

export const getQualityAlerts = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/quality/alerts', { params })
}

export const getQualityMonitorRecords = (params?: any) => {
  return getQualityAlerts(params)
}

export const getQualityMonitorStatistics = async (params?: any) => {
  const [monitorRes, alertsRes] = await Promise.all([
    getQualityMonitor(params).catch(() => null),
    getQualityAlerts(params).catch(() => null),
  ])
  const monitor: any = monitorRes || {}
  const alerts = toList(alertsRes)
  return {
    totalChecks: monitor.totalChecks ?? monitor.total ?? 0,
    passRate: monitor.passRate ?? monitor.qualifiedRate ?? 0,
    avgScore: monitor.avgScore ?? monitor.averageScore ?? 0,
    alertCount: alerts.length || monitor.alertCount || 0,
  }
}

// ==================== 违规记录 ====================
export const getViolationRecords = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/violations', { params })
}

export const getViolationDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/service/violations/${id}`)
}

export const handleViolation = (id: number, data: any) => {
  return request.post(`/api/admin/pms/service/violations/${id}/handle`, data)
}

export const getViolationStatistics = async (params?: any) => {
  const res: any = await getViolationRecords({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    total: list.length,
    pending: list.filter((item: any) => item.status === 'pending').length,
    processed: list.filter((item: any) => item.status === 'processed' || item.status === 'resolved').length,
    appealed: list.filter((item: any) => item.status === 'appealed').length,
  }
}

// ==================== 改进建议 ====================
export const getSuggestionRecords = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/suggestions', { params })
}

export const getSuggestionDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/service/suggestions/${id}`)
}

export const handleSuggestion = (id: number, data: any) => {
  return request.post(`/api/admin/pms/service/suggestions/${id}/handle`, data)
}

export const getSuggestionStatistics = async (params?: any) => {
  const res: any = await getSuggestionRecords({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    total: list.length,
    pending: list.filter((item: any) => item.status === 'pending').length,
    adopted: list.filter((item: any) => item.status === 'adopted' || item.status === 'processed').length,
    rejected: list.filter((item: any) => item.status === 'rejected').length,
  }
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const activatePriceGuide = (id: number) => {
  return request.put<PriceGuide>(`/api/pms/price-guides/${id}/activate`)
}

export const batchAuditServices = (ids: number[], status: 'approved' | 'rejected', reason?: string) => {
  return request.put<{ auditedCount: number }>('/api/pms/service-audits/batch/audit', {
    ids,
    status,
    reason
  })
}

export const batchDeleteServiceCategories = (ids: number[]) => {
  return request.delete<{ deletedCount: number }>('/api/pms/service-categories/batch', {
    data: { ids }
  })
}

export const batchUpdateServiceCategoryStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put<{ updatedCount: number }>('/api/pms/service-categories/batch/status', {
    ids,
    status
  })
}

export const createViolationRecord = (data: ViolationRecordRequest) => {
  return request.post<ViolationRecord>('/api/pms/violation-records', data)
}

export const deactivatePriceGuide = (id: number) => {
  return request.put<PriceGuide>(`/api/pms/price-guides/${id}/deactivate`)
}

export const deleteImprovementSuggestion = (id: number) => {
  return request.delete(`/api/pms/improvement-suggestions/${id}`)
}

export const deleteViolationRecord = (id: number) => {
  return request.delete(`/api/pms/violation-records/${id}`)
}

export const getAllServiceCategories = () => {
  return request.get<ServiceCategory[]>('/api/pms/service-categories')
}

export const getImprovementSuggestionDetail = (id: number) => {
  return request.get<ImprovementSuggestion>(`/api/pms/improvement-suggestions/${id}`)
}

export const getImprovementSuggestionStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalCount: number
    pendingCount: number
    reviewingCount: number
    adoptedCount: number
    rejectedCount: number
    adoptionRate: number
  }>('/api/pms/improvement-suggestions/statistics', { params })
}

export const getImprovementSuggestions = (params?: {
  suggestionType?: string
  status?: string
  priority?: string
  source?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ImprovementSuggestion[]>('/api/pms/improvement-suggestions', { params })
}

export const getPendingServiceAudits = (params?: {
  auditType?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceAudit[]>('/api/pms/service-audits/pending', { params })
}

export const getPriceGuideDetail = (id: number) => {
  return request.get<PriceGuide>(`/api/pms/price-guides/${id}`)
}

export const getQualityMonitorDetail = (id: number) => {
  return request.get<QualityMonitor>(`/api/pms/quality-monitors/${id}`)
}

export const getQualityMonitors = (params?: {
  merchantId?: number
  serviceId?: number
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<QualityMonitor[]>('/api/pms/quality-monitors', { params })
}

export const getQualityStatistics = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    avgRating: number
    totalOrders: number
    completionRate: number
    complaintCount: number
    responseTimeAvg: number
  }>('/api/pms/quality-monitors/statistics', { params })
}

export const getServiceAuditDetail = (id: number) => {
  return request.get<ServiceAudit>(`/api/pms/service-audits/${id}`)
}

export const getServiceAudits = (params?: {
  status?: string
  auditType?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceAudit[]>('/api/pms/service-audits', { params })
}

export const getServiceCategoryTree = () => {
  return request.get<ServiceCategory[]>('/api/pms/service-categories/tree')
}

export const getServiceStandardDetail = (id: number) => {
  return request.get<ServiceStandard>(`/api/pms/service-standards/${id}`)
}

export const getViolationRecordDetail = (id: number) => {
  return request.get<ViolationRecord>(`/api/pms/violation-records/${id}`)
}

export const handleImprovementSuggestion = (id: number, data: SuggestionHandleRequest) => {
  return request.put<ImprovementSuggestion>(
    `/api/pms/improvement-suggestions/${id}/handle`,
    data
  )
}

export const handleViolationRecord = (id: number, data: ViolationHandleRequest) => {
  return request.put<ViolationRecord>(`/api/pms/violation-records/${id}/handle`, data)
}

export const updateImprovementSuggestion = (
  id: number,
  data: Partial<ImprovementSuggestion>
) => {
  return request.put<ImprovementSuggestion>(`/api/pms/improvement-suggestions/${id}`, data)
}

export const updateServiceCategorySort = (id: number, sort: number) => {
  return request.put<ServiceCategory>(`/api/pms/service-categories/${id}/sort`, { sort })
}

export const updateViolationRecord = (id: number, data: ViolationRecordRequest) => {
  return request.put<ViolationRecord>(`/api/pms/violation-records/${id}`, data)
}
