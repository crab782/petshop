import request from '../request'

/**
 * 服务培训类型
 */
export interface ServiceTraining {
  id: number
  trainingName: string
  trainingType?: string
  content?: string
  trainer?: string
  targetAudience?: string
  startTime?: string
  endTime?: string
  status: 'planned' | 'ongoing' | 'completed' | 'cancelled'
  materials?: string
  assessmentMethod?: string
  maxParticipants?: number
  currentParticipants?: number
  createdAt?: string
  updatedAt?: string
}

/**
 * 服务培训请求参数
 */
export interface ServiceTrainingRequest {
  trainingName: string
  trainingType?: string
  content?: string
  trainer?: string
  targetAudience?: string
  startTime?: string
  endTime?: string
  materials?: string
  assessmentMethod?: string
  maxParticipants?: number
}

/**
 * 服务培训更新请求参数
 */
export interface ServiceTrainingUpdateRequest {
  trainingName?: string
  content?: string
  trainer?: string
  targetAudience?: string
  startTime?: string
  endTime?: string
  materials?: string
  assessmentMethod?: string
  status?: 'planned' | 'ongoing' | 'completed' | 'cancelled'
}

/**
 * 培训记录类型
 */
export interface TrainingRecord {
  id: number
  trainingId: number
  trainingName?: string
  merchantId: number
  merchantName?: string
  participantName?: string
  attendance: 'present' | 'absent' | 'late'
  score?: number
  feedback?: string
  completedAt?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 培训记录请求参数
 */
export interface TrainingRecordRequest {
  merchantId: number
  participantName?: string
  attendance?: 'present' | 'absent' | 'late'
  score?: number
  feedback?: string
}

/**
 * 培训记录更新请求参数
 */
export interface TrainingRecordUpdateRequest {
  attendance?: 'present' | 'absent' | 'late'
  score?: number
  feedback?: string
  completedAt?: string
}

/**
 * 服务质量评分类型
 */
export interface QualityScore {
  merchantId: number
  merchantName: string
  overallScore: number
  serviceQualityScore: number
  responseTimeScore: number
  attitudeScore: number
  environmentScore: number
  professionalismScore: number
  totalOrders: number
  completedOrders: number
  complaintCount: number
  praiseCount: number
  avgRating: number
  ratingCount: number
  month: string
  rank: number
}

/**
 * 服务质量评分详情类型
 */
export interface QualityScoreDetail {
  merchantId: number
  merchantName: string
  overallScore: number
  dimensions: Array<{
    name: string
    score: number
    weight: number
    description: string
  }>
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
  month: string
}

/**
 * 服务异常类型
 */
export interface ServiceException {
  id: number
  merchantId: number
  merchantName?: string
  serviceId?: number
  serviceName?: string
  exceptionType: string
  description: string
  status: 'pending' | 'handling' | 'resolved' | 'closed'
  handlerId?: number
  handlerName?: string
  handleResult?: string
  createdAt: string
  updatedAt: string
}

/**
 * 服务异常处理请求参数
 */
export interface ServiceExceptionHandleRequest {
  status: 'handling' | 'resolved' | 'closed'
  handleResult?: string
}

/**
 * 服务标准优化建议类型
 */
export interface ServiceStandardOptimization {
  id: number
  serviceType: string
  currentStandard?: string
  suggestedStandard: string
  reason: string
  expectedImprovement: string
  status: 'pending' | 'reviewing' | 'adopted' | 'rejected'
  source: 'system' | 'user' | 'merchant' | 'admin'
  sourceId?: number
  sourceName?: string
  handlerId?: number
  handlerName?: string
  handleResult?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 服务标准优化处理请求参数
 */
export interface ServiceStandardOptimizationHandleRequest {
  status: 'reviewing' | 'adopted' | 'rejected'
  handleResult?: string
}

/**
 * ==================== 服务培训管理接口 ====================
 */

/**
 * 获取服务培训列表
 * @param params - 查询参数
 * @returns 服务培训列表
 */
export const getServiceTrainings = (params?: {
  trainingType?: string
  status?: string
  trainer?: string
  startDate?: string
  endDate?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceTraining[]>('/api/pms/service-trainings', { params })
}

/**
 * 获取服务培训详情
 * @param id - 培训 ID
 * @returns 服务培训详情
 */
export const getServiceTrainingDetail = (id: number) => {
  return request.get<ServiceTraining>(`/api/pms/service-trainings/${id}`)
}

/**
 * 创建服务培训
 * @param data - 服务培训请求参数
 * @returns 创建的服务培训
 */
export const createServiceTraining = (data: ServiceTrainingRequest) => {
  return request.post<ServiceTraining>('/api/pms/service-trainings', data)
}

/**
 * 更新服务培训
 * @param id - 培训 ID
 * @param data - 服务培训更新请求参数
 * @returns 更新后的服务培训
 */
export const updateServiceTraining = (id: number, data: ServiceTrainingUpdateRequest) => {
  return request.put<ServiceTraining>(`/api/pms/service-trainings/${id}`, data)
}

/**
 * 删除服务培训
 * @param id - 培训 ID
 * @returns 删除结果
 */
export const deleteServiceTraining = (id: number) => {
  return request.delete(`/api/pms/service-trainings/${id}`)
}

/**
 * 批量删除服务培训
 * @param ids - 培训 ID 数组
 * @returns 批量删除结果
 */
export const batchDeleteServiceTrainings = (ids: number[]) => {
  return request.delete<{ deletedCount: number }>('/api/pms/service-trainings/batch', {
    data: { ids }
  })
}

/**
 * 更新服务培训状态
 * @param id - 培训 ID
 * @param status - 培训状态
 * @returns 更新后的服务培训
 */
export const updateServiceTrainingStatus = (
  id: number,
  status: 'planned' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<ServiceTraining>(`/api/pms/service-trainings/${id}/status`, { status })
}

/**
 * 批量更新服务培训状态
 * @param ids - 培训 ID 数组
 * @param status - 培训状态
 * @returns 批量更新结果
 */
export const batchUpdateServiceTrainingStatus = (
  ids: number[],
  status: 'planned' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<{ updatedCount: number }>('/api/pms/service-trainings/batch/status', {
    ids,
    status
  })
}

/**
 * 获取服务培训统计
 * @param params - 查询参数
 * @returns 服务培训统计数据
 */
export const getServiceTrainingStatistics = (params?: {
  startDate?: string
  endDate?: string
  trainingType?: string
}) => {
  return request.get<{
    totalTrainings: number
    plannedTrainings: number
    ongoingTrainings: number
    completedTrainings: number
    cancelledTrainings: number
    totalParticipants: number
    avgScore: number
    satisfactionRate: number
  }>('/api/pms/service-trainings/statistics', { params })
}

/**
 * 获取培训资料
 * @param id - 培训 ID
 * @returns 培训资料
 */
export const getTrainingMaterials = (id: number) => {
  return request.get<{
    trainingId: number
    materials: Array<{
      name: string
      url: string
      type: string
      size: number
      uploadTime: string
    }>
  }>(`/api/pms/service-trainings/${id}/materials`)
}

/**
 * 上传培训资料
 * @param id - 培训 ID
 * @param formData - 文件表单数据
 * @returns 上传结果
 */
export const uploadTrainingMaterials = (id: number, formData: FormData) => {
  return request.post<{ uploadedCount: number; files: string[] }>(
    `/api/pms/service-trainings/${id}/materials/upload`,
    formData
  )
}

/**
 * 删除培训资料
 * @param id - 培训 ID
 * @param fileName - 文件名称
 * @returns 删除结果
 */
export const deleteTrainingMaterial = (id: number, fileName: string) => {
  return request.delete(`/api/pms/service-trainings/${id}/materials/${fileName}`)
}

/**
 * ==================== 培训记录管理接口 ====================
 */

/**
 * 获取培训记录列表
 * @param trainingId - 培训 ID
 * @param params - 查询参数
 * @returns 培训记录列表
 */
export const getTrainingRecords = (
  trainingId: number,
  params?: {
    merchantId?: number
    attendance?: string
    keyword?: string
    page?: number
    pageSize?: number
  }
) => {
  return request.get<TrainingRecord[]>(
    `/api/pms/service-trainings/${trainingId}/records`,
    { params }
  )
}

/**
 * 获取培训记录详情
 * @param trainingId - 培训 ID
 * @param recordId - 记录 ID
 * @returns 培训记录详情
 */
export const getTrainingRecordDetail = (trainingId: number, recordId: number) => {
  return request.get<TrainingRecord>(
    `/api/pms/service-trainings/${trainingId}/records/${recordId}`
  )
}

/**
 * 创建培训记录
 * @param trainingId - 培训 ID
 * @param data - 培训记录请求参数
 * @returns 创建的培训记录
 */
export const createTrainingRecord = (trainingId: number, data: TrainingRecordRequest) => {
  return request.post<TrainingRecord>(
    `/api/pms/service-trainings/${trainingId}/records`,
    data
  )
}

/**
 * 更新培训记录
 * @param trainingId - 培训 ID
 * @param recordId - 记录 ID
 * @param data - 培训记录更新请求参数
 * @returns 更新后的培训记录
 */
export const updateTrainingRecord = (
  trainingId: number,
  recordId: number,
  data: TrainingRecordUpdateRequest
) => {
  return request.put<TrainingRecord>(
    `/api/pms/service-trainings/${trainingId}/records/${recordId}`,
    data
  )
}

/**
 * 删除培训记录
 * @param trainingId - 培训 ID
 * @param recordId - 记录 ID
 * @returns 删除结果
 */
export const deleteTrainingRecord = (trainingId: number, recordId: number) => {
  return request.delete(`/api/pms/service-trainings/${trainingId}/records/${recordId}`)
}

/**
 * 批量创建培训记录
 * @param trainingId - 培训 ID
 * @param data - 培训记录请求参数数组
 * @returns 批量创建结果
 */
export const batchCreateTrainingRecords = (
  trainingId: number,
  data: TrainingRecordRequest[]
) => {
  return request.post<{ createdCount: number }>(
    `/api/pms/service-trainings/${trainingId}/records/batch`,
    data
  )
}

/**
 * 批量更新培训记录
 * @param trainingId - 培训 ID
 * @param recordIds - 记录 ID 数组
 * @param data - 培训记录更新请求参数
 * @returns 批量更新结果
 */
export const batchUpdateTrainingRecords = (
  trainingId: number,
  recordIds: number[],
  data: TrainingRecordUpdateRequest
) => {
  return request.put<{ updatedCount: number }>(
    `/api/pms/service-trainings/${trainingId}/records/batch`,
    { recordIds, ...data }
  )
}

/**
 * 获取培训记录统计
 * @param trainingId - 培训 ID
 * @returns 培训记录统计数据
 */
export const getTrainingRecordStatistics = (trainingId: number) => {
  return request.get<{
    totalRecords: number
    presentCount: number
    absentCount: number
    lateCount: number
    attendanceRate: number
    avgScore: number
    maxScore: number
    minScore: number
    passRate: number
  }>(`/api/pms/service-trainings/${trainingId}/records/statistics`)
}

/**
 * 获取商家培训记录
 * @param merchantId - 商家 ID
 * @param params - 查询参数
 * @returns 商家培训记录列表
 */
export const getMerchantTrainingRecords = (
  merchantId: number,
  params?: {
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }
) => {
  return request.get<TrainingRecord[]>(
    `/api/pms/merchants/${merchantId}/training-records`,
    { params }
  )
}

/**
 * 获取商家培训统计
 * @param merchantId - 商家 ID
 * @returns 商家培训统计数据
 */
export const getMerchantTrainingStatistics = (merchantId: number) => {
  return request.get<{
    totalTrainings: number
    attendedTrainings: number
    attendanceRate: number
    avgScore: number
    certificates: number
  }>(`/api/pms/merchants/${merchantId}/training-statistics`)
}

/**
 * ==================== 服务质量管控接口 ====================
 */

/**
 * 获取服务质量评分列表
 * @param params - 查询参数
 * @returns 服务质量评分列表
 */
export const getQualityScores = (params?: {
  month?: string
  merchantId?: number
  minScore?: number
  maxScore?: number
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<QualityScore[]>('/api/pms/quality-scores', { params })
}

/**
 * 获取服务质量评分详情
 * @param merchantId - 商家 ID
 * @param month - 月份
 * @returns 服务质量评分详情
 */
export const getQualityScoreDetail = (merchantId: number, month: string) => {
  return request.get<QualityScoreDetail>(
    `/api/pms/quality-scores/${merchantId}/${month}`
  )
}

/**
 * 计算服务质量评分
 * @param month - 月份
 * @returns 计算结果
 */
export const calculateQualityScores = (month: string) => {
  return request.post<{ calculatedCount: number; month: string }>(
    '/api/pms/quality-scores/calculate',
    { month }
  )
}

/**
 * 获取服务质量排名
 * @param params - 查询参数
 * @returns 服务质量排名列表
 */
export const getQualityScoreRanking = (params?: {
  month?: string
  limit?: number
}) => {
  return request.get<QualityScore[]>('/api/pms/quality-scores/ranking', { params })
}

/**
 * 获取服务质量趋势
 * @param merchantId - 商家 ID
 * @param params - 查询参数
 * @returns 服务质量趋势数据
 */
export const getQualityScoreTrend = (
  merchantId: number,
  params?: {
    startDate?: string
    endDate?: string
  }
) => {
  return request.get<Array<{
    month: string
    overallScore: number
    serviceQualityScore: number
    responseTimeScore: number
    attitudeScore: number
    environmentScore: number
    professionalismScore: number
  }>>(`/api/pms/quality-scores/${merchantId}/trend`, { params })
}

/**
 * 获取服务质量统计
 * @param params - 查询参数
 * @returns 服务质量统计数据
 */
export const getQualityScoreStatistics = (params?: {
  month?: string
}) => {
  return request.get<{
    avgOverallScore: number
    highestScore: number
    lowestScore: number
    scoreDistribution: Array<{
      range: string
      count: number
      percentage: number
    }>
    dimensionScores: Array<{
      dimension: string
      avgScore: number
    }>
  }>('/api/pms/quality-scores/statistics', { params })
}

/**
 * 获取服务异常列表
 * @param params - 查询参数
 * @returns 服务异常列表
 */
export const getServiceExceptions = (params?: {
  merchantId?: number
  exceptionType?: string
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceException[]>('/api/pms/service-exceptions', { params })
}

/**
 * 获取服务异常详情
 * @param id - 异常 ID
 * @returns 服务异常详情
 */
export const getServiceExceptionDetail = (id: number) => {
  return request.get<ServiceException>(`/api/pms/service-exceptions/${id}`)
}

/**
 * 处理服务异常
 * @param id - 异常 ID
 * @param data - 服务异常处理请求参数
 * @returns 处理后的服务异常
 */
export const handleServiceException = (id: number, data: ServiceExceptionHandleRequest) => {
  return request.put<ServiceException>(
    `/api/pms/service-exceptions/${id}/handle`,
    data
  )
}

/**
 * 更新服务异常
 * @param id - 异常 ID
 * @param data - 服务异常更新参数
 * @returns 更新后的服务异常
 */
export const updateServiceException = (id: number, data: Partial<ServiceException>) => {
  return request.put<ServiceException>(`/api/pms/service-exceptions/${id}`, data)
}

/**
 * 删除服务异常
 * @param id - 异常 ID
 * @returns 删除结果
 */
export const deleteServiceException = (id: number) => {
  return request.delete(`/api/pms/service-exceptions/${id}`)
}

/**
 * 获取服务异常统计
 * @param params - 查询参数
 * @returns 服务异常统计数据
 */
export const getServiceExceptionStatistics = (params?: {
  startDate?: string
  endDate?: string
  merchantId?: number
}) => {
  return request.get<{
    totalCount: number
    pendingCount: number
    handlingCount: number
    resolvedCount: number
    closedCount: number
    avgHandleTime: number
    byType: Array<{
      type: string
      count: number
      percentage: number
    }>
  }>('/api/pms/service-exceptions/statistics', { params })
}

/**
 * 获取服务标准优化建议列表
 * @param params - 查询参数
 * @returns 服务标准优化建议列表
 */
export const getServiceStandardOptimizations = (params?: {
  serviceType?: string
  status?: string
  source?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ServiceStandardOptimization[]>(
    '/api/pms/service-standard-optimizations',
    { params }
  )
}

/**
 * 获取服务标准优化建议详情
 * @param id - 优化建议 ID
 * @returns 服务标准优化建议详情
 */
export const getServiceStandardOptimizationDetail = (id: number) => {
  return request.get<ServiceStandardOptimization>(
    `/api/pms/service-standard-optimizations/${id}`
  )
}

/**
 * 处理服务标准优化建议
 * @param id - 优化建议 ID
 * @param data - 服务标准优化处理请求参数
 * @returns 处理后的服务标准优化建议
 */
export const handleServiceStandardOptimization = (
  id: number,
  data: ServiceStandardOptimizationHandleRequest
) => {
  return request.put<ServiceStandardOptimization>(
    `/api/pms/service-standard-optimizations/${id}/handle`,
    data
  )
}

/**
 * 更新服务标准优化建议
 * @param id - 优化建议 ID
 * @param data - 服务标准优化建议更新参数
 * @returns 更新后的服务标准优化建议
 */
export const updateServiceStandardOptimization = (
  id: number,
  data: Partial<ServiceStandardOptimization>
) => {
  return request.put<ServiceStandardOptimization>(
    `/api/pms/service-standard-optimizations/${id}`,
    data
  )
}

/**
 * 删除服务标准优化建议
 * @param id - 优化建议 ID
 * @returns 删除结果
 */
export const deleteServiceStandardOptimization = (id: number) => {
  return request.delete(`/api/pms/service-standard-optimizations/${id}`)
}

/**
 * 获取服务标准优化建议统计
 * @param params - 查询参数
 * @returns 服务标准优化建议统计数据
 */
export const getServiceStandardOptimizationStatistics = (params?: {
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
    byServiceType: Array<{
      serviceType: string
      count: number
      adoptedCount: number
    }>
  }>('/api/pms/service-standard-optimizations/statistics', { params })
}

export function getReviewSummaries(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: [] })
}

export function getReviewSummaryDetail(id: number) {
 void id;
   return Promise.resolve({ code: 200, data: null })
}

export function getReviewSummaryStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, averageScore: 0, excellentCount: 0 } })
}

export function getScoreRecords(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: [] })
}

export function getScoreRecordDetail(id: number) {
 void id;
   return Promise.resolve({ code: 200, data: null })
}

export function getScoreStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, averageScore: 0, excellentCount: 0 } })
}

export function getStandardOptimizations(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: [] })
}

export function getStandardOptimizationDetail(id: number) {
 void id;
   return Promise.resolve({ code: 200, data: null })
}

export function getStandardOptimizationStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, pendingCount: 0, completedCount: 0 } })
}

export function getTrainingStatistics(params?: any) {
 void params;
   return Promise.resolve({ code: 200, data: { totalCount: 0, completedCount: 0, inProgressCount: 0 } })
}

export function getExceptionList(params?: any) {
 void params;
   return Promise.resolve({ list: [], total: 0 })
}

export function getExceptionStats(params?: any) {
 void params;
   return Promise.resolve({ totalExceptions: 0, pendingExceptions: 0, processingExceptions: 0, resolvedExceptions: 0 })
}

export function getMerchants() {
   return Promise.resolve([])
}

export function notifyException(data: any) {
   void data;
   return Promise.resolve({ code: 200, data: null })
}

export function processException(data: any) {
   void data;
   return Promise.resolve({ code: 200, data: null })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type ReviewSummary = any
export type ScoreRecord = any
export type StandardOptimization = any
