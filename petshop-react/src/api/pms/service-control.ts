import request from '../request'

/**
 * 服务审核类型
 */
export interface ServiceAudit {
  id: number
  serviceId: number
  merchantId: number
  merchantName?: string
  serviceName?: string
  auditType: 'new' | 'modify' | 'offline'
  status: 'pending' | 'approved' | 'rejected'
  reason?: string
  auditorId?: number
  auditorName?: string
  auditTime?: string
  createdAt: string
}

/**
 * 服务审核请求参数
 */
export interface ServiceAuditRequest {
  status: 'approved' | 'rejected'
  reason?: string
}

/**
 * 服务分类类型
 */
export interface ServiceCategory {
  id: number
  name: string
  parentId: number
  parentName?: string
  level: number
  sort: number
  icon?: string
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
  children?: ServiceCategory[]
}

/**
 * 服务分类请求参数
 */
export interface ServiceCategoryRequest {
  name: string
  parentId?: number
  level?: number
  sort?: number
  icon?: string
  status?: 'enabled' | 'disabled'
}

/**
 * 服务标准类型
 */
export interface ServiceStandard {
  id: number
  categoryId?: number
  categoryName?: string
  serviceType: string
  standardName: string
  content: string
  version?: string
  effectiveDate?: string
  status: 'draft' | 'published' | 'archived'
  createdAt?: string
  updatedAt?: string
}

/**
 * 服务标准请求参数
 */
export interface ServiceStandardRequest {
  categoryId?: number
  serviceType: string
  standardName: string
  content: string
  version?: string
  effectiveDate?: string
  status?: 'draft' | 'published' | 'archived'
}

/**
 * 定价指导类型
 */
export interface PriceGuide {
  id: number
  serviceType: string
  cityLevel?: string
  minPrice?: number
  maxPrice?: number
  guidePrice?: number
  unit?: string
  effectiveDate?: string
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

/**
 * 定价指导请求参数
 */
export interface PriceGuideRequest {
  serviceType: string
  cityLevel?: string
  minPrice?: number
  maxPrice?: number
  guidePrice?: number
  unit?: string
  effectiveDate?: string
  status?: 'active' | 'inactive'
}

/**
 * 服务质量监控类型
 */
export interface QualityMonitor {
  id: number
  merchantId: number
  merchantName?: string
  serviceId?: number
  serviceName?: string
  monitorDate: string
  avgRating?: number
  totalOrders?: number
  completionRate?: number
  complaintCount?: number
  responseTimeAvg?: number
  createdAt?: string
}

/**
 * 违规记录类型
 */
export interface ViolationRecord {
  id: number
  merchantId: number
  merchantName?: string
  serviceId?: number
  serviceName?: string
  violationType: string
  description: string
  evidence?: string
  status: 'pending' | 'investigating' | 'penalized' | 'closed'
  penaltyType?: string
  penaltyAmount?: number
  reporterId?: number
  reporterName?: string
  handlerId?: number
  handlerName?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 违规记录请求参数
 */
export interface ViolationRecordRequest {
  violationType: string
  description: string
  evidence?: string
  status?: 'pending' | 'investigating' | 'penalized' | 'closed'
  penaltyType?: string
  penaltyAmount?: number
}

/**
 * 违规处理请求参数
 */
export interface ViolationHandleRequest {
  status: 'investigating' | 'penalized' | 'closed'
  penaltyType?: string
  penaltyAmount?: number
  handleResult?: string
}

/**
 * 优化建议类型
 */
export interface ImprovementSuggestion {
  id: number
  suggestionType: 'service' | 'process' | 'product' | 'other'
  targetId?: number
  title: string
  content: string
  source: 'system' | 'user' | 'merchant' | 'admin'
  sourceId?: number
  sourceName?: string
  status: 'pending' | 'reviewing' | 'adopted' | 'rejected'
  priority: 'low' | 'medium' | 'high'
  handlerId?: number
  handlerName?: string
  handleResult?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 优化建议处理请求参数
 */
export interface SuggestionHandleRequest {
  status: 'reviewing' | 'adopted' | 'rejected'
  handleResult?: string
}

/**
 * ==================== 服务审核相关接口 ====================
 */

/**
 * 获取待审核服务列表
 * @param params - 查询参数
 * @returns 待审核服务列表
 */
export const getPendingServiceAudits = (params?: {
  auditType?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceAudit[]>('/api/pms/service-audits/pending', { params })
}

/**
 * 获取服务审核列表
 * @param params - 查询参数
 * @returns 服务审核列表
 */
export const getServiceAudits = (params?: {
  status?: string
  auditType?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceAudit[]>('/api/pms/service-audits', { params })
}

/**
 * 获取服务审核详情
 * @param id - 审核 ID
 * @returns 服务审核详情
 */
export const getServiceAuditDetail = (id: number) => {
  return request.get<ServiceAudit>(`/api/pms/service-audits/${id}`)
}

/**
 * 审核服务
 * @param id - 审核 ID
 * @param data - 审核请求参数
 * @returns 审核结果
 */
export const auditService = (id: number, data: ServiceAuditRequest) => {
  return request.put<ServiceAudit>(`/api/pms/service-audits/${id}/audit`, data)
}

/**
 * 批量审核服务
 * @param ids - 审核 ID 数组
 * @param status - 审核状态
 * @param reason - 审核原因
 * @returns 批量审核结果
 */
export const batchAuditServices = (ids: number[], status: 'approved' | 'rejected', reason?: string) => {
  return request.put<{ auditedCount: number }>('/api/pms/service-audits/batch/audit', {
    ids,
    status,
    reason
  })
}

/**
 * ==================== 服务分类相关接口 ====================
 */

/**
 * 获取所有服务分类
 * @returns 服务分类列表
 */
export const getAllServiceCategories = () => {
  return request.get<ServiceCategory[]>('/api/pms/service-categories')
}

/**
 * 获取服务分类树
 * @returns 服务分类树
 */
export const getServiceCategoryTree = () => {
  return request.get<ServiceCategory[]>('/api/pms/service-categories/tree')
}

/**
 * 创建服务分类
 * @param data - 服务分类请求参数
 * @returns 创建的服务分类
 */
export const createServiceCategory = (data: ServiceCategoryRequest) => {
  return request.post<ServiceCategory>('/api/pms/service-categories', data)
}

/**
 * 更新服务分类
 * @param id - 分类 ID
 * @param data - 服务分类请求参数
 * @returns 更新后的服务分类
 */
export const updateServiceCategory = (id: number, data: ServiceCategoryRequest) => {
  return request.put<ServiceCategory>(`/api/pms/service-categories/${id}`, data)
}

/**
 * 删除服务分类
 * @param id - 分类 ID
 * @returns 删除结果
 */
export const deleteServiceCategory = (id: number) => {
  return request.delete(`/api/pms/service-categories/${id}`)
}

/**
 * 批量删除服务分类
 * @param ids - 分类 ID 数组
 * @returns 批量删除结果
 */
export const batchDeleteServiceCategories = (ids: number[]) => {
  return request.delete<{ deletedCount: number }>('/api/pms/service-categories/batch', {
    data: { ids }
  })
}

/**
 * 更新服务分类状态
 * @param id - 分类 ID
 * @param status - 状态
 * @returns 更新后的服务分类
 */
export const updateServiceCategoryStatus = (id: number, status: 'enabled' | 'disabled') => {
  return request.put<ServiceCategory>(`/api/pms/service-categories/${id}/status`, { status })
}

/**
 * 批量更新服务分类状态
 * @param ids - 分类 ID 数组
 * @param status - 状态
 * @returns 批量更新结果
 */
export const batchUpdateServiceCategoryStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put<{ updatedCount: number }>('/api/pms/service-categories/batch/status', {
    ids,
    status
  })
}

/**
 * 更新服务分类排序
 * @param id - 分类 ID
 * @param sort - 排序值
 * @returns 更新后的服务分类
 */
export const updateServiceCategorySort = (id: number, sort: number) => {
  return request.put<ServiceCategory>(`/api/pms/service-categories/${id}/sort`, { sort })
}

/**
 * ==================== 服务标准相关接口 ====================
 */

/**
 * 获取服务标准列表
 * @param params - 查询参数
 * @returns 服务标准列表
 */
export const getServiceStandards = (params?: {
  categoryId?: number
  serviceType?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceStandard[]>('/api/pms/service-standards', { params })
}

/**
 * 获取服务标准详情
 * @param id - 标准 ID
 * @returns 服务标准详情
 */
export const getServiceStandardDetail = (id: number) => {
  return request.get<ServiceStandard>(`/api/pms/service-standards/${id}`)
}

/**
 * 创建服务标准
 * @param data - 服务标准请求参数
 * @returns 创建的服务标准
 */
export const createServiceStandard = (data: ServiceStandardRequest) => {
  return request.post<ServiceStandard>('/api/pms/service-standards', data)
}

/**
 * 更新服务标准
 * @param id - 标准 ID
 * @param data - 服务标准请求参数
 * @returns 更新后的服务标准
 */
export const updateServiceStandard = (id: number, data: ServiceStandardRequest) => {
  return request.put<ServiceStandard>(`/api/pms/service-standards/${id}`, data)
}

/**
 * 删除服务标准
 * @param id - 标准 ID
 * @returns 删除结果
 */
export const deleteServiceStandard = (id: number) => {
  return request.delete(`/api/pms/service-standards/${id}`)
}

/**
 * 发布服务标准
 * @param id - 标准 ID
 * @returns 发布后的服务标准
 */
export const publishServiceStandard = (id: number) => {
  return request.put<ServiceStandard>(`/api/pms/service-standards/${id}/publish`)
}

/**
 * 归档服务标准
 * @param id - 标准 ID
 * @returns 归档后的服务标准
 */
export const archiveServiceStandard = (id: number) => {
  return request.put<ServiceStandard>(`/api/pms/service-standards/${id}/archive`)
}

/**
 * ==================== 定价指导相关接口 ====================
 */

/**
 * 获取定价指导列表
 * @param params - 查询参数
 * @returns 定价指导列表
 */
export const getPriceGuides = (params?: {
  serviceType?: string
  cityLevel?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<PriceGuide[]>('/api/pms/price-guides', { params })
}

/**
 * 获取定价指导详情
 * @param id - 定价指导 ID
 * @returns 定价指导详情
 */
export const getPriceGuideDetail = (id: number) => {
  return request.get<PriceGuide>(`/api/pms/price-guides/${id}`)
}

/**
 * 创建定价指导
 * @param data - 定价指导请求参数
 * @returns 创建的定价指导
 */
export const createPriceGuide = (data: PriceGuideRequest) => {
  return request.post<PriceGuide>('/api/pms/price-guides', data)
}

/**
 * 更新定价指导
 * @param id - 定价指导 ID
 * @param data - 定价指导请求参数
 * @returns 更新后的定价指导
 */
export const updatePriceGuide = (id: number, data: PriceGuideRequest) => {
  return request.put<PriceGuide>(`/api/pms/price-guides/${id}`, data)
}

/**
 * 删除定价指导
 * @param id - 定价指导 ID
 * @returns 删除结果
 */
export const deletePriceGuide = (id: number) => {
  return request.delete(`/api/pms/price-guides/${id}`)
}

/**
 * 激活定价指导
 * @param id - 定价指导 ID
 * @returns 激活后的定价指导
 */
export const activatePriceGuide = (id: number) => {
  return request.put<PriceGuide>(`/api/pms/price-guides/${id}/activate`)
}

/**
 * 停用定价指导
 * @param id - 定价指导 ID
 * @returns 停用后的定价指导
 */
export const deactivatePriceGuide = (id: number) => {
  return request.put<PriceGuide>(`/api/pms/price-guides/${id}/deactivate`)
}

/**
 * ==================== 质量监控相关接口 ====================
 */

/**
 * 获取服务质量监控列表
 * @param params - 查询参数
 * @returns 服务质量监控列表
 */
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

/**
 * 获取服务质量监控详情
 * @param id - 监控 ID
 * @returns 服务质量监控详情
 */
export const getQualityMonitorDetail = (id: number) => {
  return request.get<QualityMonitor>(`/api/pms/quality-monitors/${id}`)
}

/**
 * 获取服务质量统计
 * @param params - 查询参数
 * @returns 服务质量统计数据
 */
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

/**
 * 获取质量异常预警列表
 * @param params - 查询参数
 * @returns 质量异常预警列表
 */
export const getQualityAlerts = (params?: {
  merchantId?: number
  alertType?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<QualityMonitor[]>('/api/pms/quality-monitors/alerts', { params })
}

/**
 * ==================== 违规记录相关接口 ====================
 */

/**
 * 获取违规记录列表
 * @param params - 查询参数
 * @returns 违规记录列表
 */
export const getViolationRecords = (params?: {
  merchantId?: number
  violationType?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ViolationRecord[]>('/api/pms/violation-records', { params })
}

/**
 * 获取违规记录详情
 * @param id - 违规记录 ID
 * @returns 违规记录详情
 */
export const getViolationRecordDetail = (id: number) => {
  return request.get<ViolationRecord>(`/api/pms/violation-records/${id}`)
}

/**
 * 创建违规记录
 * @param data - 违规记录请求参数
 * @returns 创建的违规记录
 */
export const createViolationRecord = (data: ViolationRecordRequest) => {
  return request.post<ViolationRecord>('/api/pms/violation-records', data)
}

/**
 * 处理违规记录
 * @param id - 违规记录 ID
 * @param data - 违规处理请求参数
 * @returns 处理后的违规记录
 */
export const handleViolationRecord = (id: number, data: ViolationHandleRequest) => {
  return request.put<ViolationRecord>(`/api/pms/violation-records/${id}/handle`, data)
}

/**
 * 更新违规记录
 * @param id - 违规记录 ID
 * @param data - 违规记录请求参数
 * @returns 更新后的违规记录
 */
export const updateViolationRecord = (id: number, data: ViolationRecordRequest) => {
  return request.put<ViolationRecord>(`/api/pms/violation-records/${id}`, data)
}

/**
 * 删除违规记录
 * @param id - 违规记录 ID
 * @returns 删除结果
 */
export const deleteViolationRecord = (id: number) => {
  return request.delete(`/api/pms/violation-records/${id}`)
}

/**
 * 获取违规统计
 * @param params - 查询参数
 * @returns 违规统计数据
 */
export const getViolationStatistics = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalCount: number
    pendingCount: number
    investigatingCount: number
    penalizedCount: number
    closedCount: number
    totalPenaltyAmount: number
  }>('/api/pms/violation-records/statistics', { params })
}

/**
 * ==================== 优化建议相关接口 ====================
 */

/**
 * 获取优化建议列表
 * @param params - 查询参数
 * @returns 优化建议列表
 */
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

/**
 * 获取优化建议详情
 * @param id - 建议 ID
 * @returns 优化建议详情
 */
export const getImprovementSuggestionDetail = (id: number) => {
  return request.get<ImprovementSuggestion>(`/api/pms/improvement-suggestions/${id}`)
}

/**
 * 处理优化建议
 * @param id - 建议 ID
 * @param data - 优化建议处理请求参数
 * @returns 处理后的优化建议
 */
export const handleImprovementSuggestion = (id: number, data: SuggestionHandleRequest) => {
  return request.put<ImprovementSuggestion>(
    `/api/pms/improvement-suggestions/${id}/handle`,
    data
  )
}

/**
 * 更新优化建议
 * @param id - 建议 ID
 * @param data - 优化建议请求参数
 * @returns 更新后的优化建议
 */
export const updateImprovementSuggestion = (
  id: number,
  data: Partial<ImprovementSuggestion>
) => {
  return request.put<ImprovementSuggestion>(`/api/pms/improvement-suggestions/${id}`, data)
}

/**
 * 删除优化建议
 * @param id - 建议 ID
 * @returns 删除结果
 */
export const deleteImprovementSuggestion = (id: number) => {
  return request.delete(`/api/pms/improvement-suggestions/${id}`)
}

/**
 * 获取优化建议统计
 * @param params - 查询参数
 * @returns 优化建议统计数据
 */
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


export function getAuditStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalAudits: 0, pendingCount: 0, approvedCount: 0, rejectedCount: 0 } })
}

export function getPriceGuideStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, activeCount: 0, inactiveCount: 0 } })
}

export function getQualityMonitorRecords(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: [] })
}

export function getQualityMonitorStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, qualifiedCount: 0, unqualifiedCount: 0 } })
}

export function getServiceAuditRecordDetail(id: number) {
 void id;
   return Promise.resolve({ code: 200, data: null })
}

export function getServiceAuditRecords(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: [] })
}

export function getServiceCategories(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: [] })
}

export function getServiceCategoryStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, activeCount: 0, inactiveCount: 0 } })
}

export function getServiceStandardStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, activeCount: 0, draftCount: 0 } })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type ServiceAuditRecord = any
export type QualityMonitorRecord = any
