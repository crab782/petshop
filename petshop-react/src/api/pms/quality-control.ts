import request from '../request'
import { getMerchants as getMerchantListForRule } from '../categoryAccessRule'

const toList = (res: any) => (Array.isArray(res) ? res : res?.list ?? res?.data ?? [])

export interface QualityScoreRecord {
  id: number
  name?: string
  merchantName?: string
  merchantId?: number
  month?: string
  score?: number
  rank?: number
  totalReviews?: number
  avgRating?: number
  dimensions?: any[]
  [key: string]: any
}

export interface ReviewSummary {
  id: number
  merchantId?: number
  merchantName?: string
  avgRating?: number
  totalReviews?: number
  positiveRate?: number
  responseRate?: number
  month?: string
  createTime?: string
  [key: string]: any
}

export interface QualityException {
  id: number
  exceptionType?: string
  merchantId?: number
  merchantName?: string
  description?: string
  severity?: string
  status?: string
  detectedAt?: string
  handledAt?: string
  handlerName?: string
  handleResult?: string
  evidence?: string[]
  processRecords?: any[]
  [key: string]: any
}

export interface StandardOptimization {
  id: number
  standardId?: number
  standardName?: string
  title?: string
  content?: string
  suggestion?: string
  category?: string
  status?: string
  priority?: string
  createTime?: string
  [key: string]: any
}

export interface TrainingRecord {
  id: number
  name?: string
  title?: string
  trainingName?: string
  type?: string
  status?: string
  startTime?: string
  endTime?: string
  participantCount?: number
  completedCount?: number
  description?: string
  [key: string]: any
}

// ==================== 质量评分 ====================
export const getScoreRecords = (params?: any) => {
  return request.get<any>('/api/admin/pms/quality/scores', { params })
}

export const getScoreRecordDetail = async (id: number) => {
  const res: any = await getScoreRecords({ page: 1, pageSize: 1000 })
  const list = toList(res)
  return list.find((item: any) => Number(item.id) === Number(id)) || {}
}

export const getQualityScoreTrend = (params?: any) => {
  return request.get<any>('/api/admin/pms/quality/scores/trend', { params })
}

export const getQualityScoreRanking = (params?: any) => {
  return request.get<any>('/api/admin/pms/quality/scores/ranking', { params })
}

export const getScoreStatistics = async (params?: any) => {
  const res: any = await getScoreRecords({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  const scores = list.map((item: any) => Number(item.score ?? 0))
  return {
    total: list.length,
    avgScore: scores.length ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length : 0,
    maxScore: scores.length ? Math.max(...scores) : 0,
    minScore: scores.length ? Math.min(...scores) : 0,
  }
}

// ==================== 评价汇总 ====================
export const getReviewSummaries = (params?: any) => {
  return request.get<any>('/api/admin/pms/quality/reviews', { params })
}

export const getReviewSummaryDetail = async (id: number) => {
  const res: any = await getReviewSummaries({ page: 1, pageSize: 1000 })
  const list = toList(res)
  return list.find((item: any) => Number(item.id) === Number(id)) || { id }
}

export const getReviewSummaryStatistics = async (params?: any) => {
  try {
    const res: any = await request.get<any>('/api/admin/pms/quality/reviews/analysis', { params })
    if (res && typeof res === 'object' && !Array.isArray(res)) return res
  } catch (error) {
    // 分析接口不可用时由列表聚合
  }
  const res: any = await getReviewSummaries({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  const totalReviews = list.reduce((sum: number, item: any) => sum + Number(item.totalReviews ?? 0), 0)
  const avgRating = list.length
    ? list.reduce((sum: number, item: any) => sum + Number(item.avgRating ?? 0), 0) / list.length
    : 0
  const positiveRate = list.length
    ? list.reduce((sum: number, item: any) => sum + Number(item.positiveRate ?? 0), 0) / list.length
    : 0
  const responseRate = list.length
    ? list.reduce((sum: number, item: any) => sum + Number(item.responseRate ?? 0), 0) / list.length
    : 0
  return { totalReviews, avgRating, positiveRate, responseRate }
}

// ==================== 质量异常 ====================
export const getExceptionList = (params?: any) => {
  return request.get<any>('/api/admin/pms/quality/exceptions', { params })
}

export const getExceptionStats = async (params?: any) => {
  const res: any = await getExceptionList({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    totalExceptions: list.length,
    pendingExceptions: list.filter((item: any) => item.status === 'pending').length,
    processingExceptions: list.filter((item: any) => item.status === 'processing').length,
    resolvedExceptions: list.filter((item: any) => item.status === 'resolved' || item.status === 'closed').length,
  }
}

export const processException = (data: any) => {
  const id = data?.id ?? data?.exceptionId
  const { id: _id, exceptionId: _exceptionId, ...payload } = data || {}
  return request.post(`/api/admin/pms/quality/exceptions/${id}/handle`, payload)
}

export const notifyException = (data: any) => {
  return processException({
    ...data,
    action: 'notify',
    status: data?.status || 'processing',
    handleResult: data?.handleResult || data?.message || '已通知相关商家',
  })
}

// ==================== 标准优化 ====================
export const getStandardOptimizations = (params?: any) => {
  return request.get<any>('/api/admin/pms/quality/optimizations', { params })
}

export const getStandardOptimizationDetail = async (id: number) => {
  const res: any = await getStandardOptimizations({ page: 1, pageSize: 1000 })
  const list = toList(res)
  return list.find((item: any) => Number(item.id) === Number(id)) || {}
}

export const getStandardOptimizationStatistics = async (params?: any) => {
  const res: any = await getStandardOptimizations({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    total: list.length,
    pending: list.filter((item: any) => item.status === 'pending').length,
    adopted: list.filter((item: any) => item.status === 'adopted' || item.status === 'processed').length,
    processed: list.filter((item: any) => item.status === 'processed' || item.status === 'completed').length,
  }
}

export const updateQualityStandard = (id: number, data: any) => {
  return request.put(`/api/admin/pms/quality/standards/${id}`, data)
}

// ==================== 培训记录 ====================
export const getTrainingRecords = (params?: any) => {
  return request.get<any>('/api/admin/pms/service/trainings', { params })
}

export const getTrainingRecordDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/service/trainings/${id}`)
}

export const getTrainingStatistics = async (params?: any) => {
  const res: any = await getTrainingRecords({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    total: list.length,
    ongoing: list.filter((item: any) => item.status === 'ongoing' || item.status === 'in_progress').length,
    completed: list.filter((item: any) => item.status === 'completed').length,
    participants: list.reduce((sum: number, item: any) => sum + Number(item.participantCount ?? 0), 0),
  }
}

// ==================== 商家列表 ====================
export const getMerchants = async (params?: any) => {
  const res: any = await getMerchantListForRule(params)
  return toList(res)
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const batchCreateTrainingRecords = (
  trainingId: number,
  data: TrainingRecordRequest[]
) => {
  return request.post<{ createdCount: number }>(
    `/api/pms/service-trainings/${trainingId}/records/batch`,
    data
  )
}

export const batchDeleteServiceTrainings = (ids: number[]) => {
  return request.delete<{ deletedCount: number }>('/api/pms/service-trainings/batch', {
    data: { ids }
  })
}

export const batchUpdateServiceTrainingStatus = (
  ids: number[],
  status: 'planned' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<{ updatedCount: number }>('/api/pms/service-trainings/batch/status', {
    ids,
    status
  })
}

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

export const calculateQualityScores = (month: string) => {
  return request.post<{ calculatedCount: number; month: string }>(
    '/api/pms/quality-scores/calculate',
    { month }
  )
}

export const createServiceTraining = (data: ServiceTrainingRequest) => {
  return request.post<ServiceTraining>('/api/pms/service-trainings', data)
}

export const createTrainingRecord = (trainingId: number, data: TrainingRecordRequest) => {
  return request.post<TrainingRecord>(
    `/api/pms/service-trainings/${trainingId}/records`,
    data
  )
}

export const deleteServiceException = (id: number) => {
  return request.delete(`/api/pms/service-exceptions/${id}`)
}

export const deleteServiceStandardOptimization = (id: number) => {
  return request.delete(`/api/pms/service-standard-optimizations/${id}`)
}

export const deleteServiceTraining = (id: number) => {
  return request.delete(`/api/pms/service-trainings/${id}`)
}

export const deleteTrainingMaterial = (id: number, fileName: string) => {
  return request.delete(`/api/pms/service-trainings/${id}/materials/${fileName}`)
}

export const deleteTrainingRecord = (trainingId: number, recordId: number) => {
  return request.delete(`/api/pms/service-trainings/${trainingId}/records/${recordId}`)
}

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

export const getMerchantTrainingStatistics = (merchantId: number) => {
  return request.get<{
    totalTrainings: number
    attendedTrainings: number
    attendanceRate: number
    avgScore: number
    certificates: number
  }>(`/api/pms/merchants/${merchantId}/training-statistics`)
}

export const getQualityScoreDetail = (merchantId: number, month: string) => {
  return request.get<QualityScoreDetail>(
    `/api/pms/quality-scores/${merchantId}/${month}`
  )
}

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

export const getServiceExceptionDetail = (id: number) => {
  return request.get<ServiceException>(`/api/pms/service-exceptions/${id}`)
}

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

export const getServiceStandardOptimizationDetail = (id: number) => {
  return request.get<ServiceStandardOptimization>(
    `/api/pms/service-standard-optimizations/${id}`
  )
}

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

export const getServiceTrainingDetail = (id: number) => {
  return request.get<ServiceTraining>(`/api/pms/service-trainings/${id}`)
}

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

export const handleServiceException = (id: number, data: ServiceExceptionHandleRequest) => {
  return request.put<ServiceException>(
    `/api/pms/service-exceptions/${id}/handle`,
    data
  )
}

export const handleServiceStandardOptimization = (
  id: number,
  data: ServiceStandardOptimizationHandleRequest
) => {
  return request.put<ServiceStandardOptimization>(
    `/api/pms/service-standard-optimizations/${id}/handle`,
    data
  )
}

export const updateServiceException = (id: number, data: Partial<ServiceException>) => {
  return request.put<ServiceException>(`/api/pms/service-exceptions/${id}`, data)
}

export const updateServiceStandardOptimization = (
  id: number,
  data: Partial<ServiceStandardOptimization>
) => {
  return request.put<ServiceStandardOptimization>(
    `/api/pms/service-standard-optimizations/${id}`,
    data
  )
}

export const updateServiceTraining = (id: number, data: ServiceTrainingUpdateRequest) => {
  return request.put<ServiceTraining>(`/api/pms/service-trainings/${id}`, data)
}

export const updateServiceTrainingStatus = (
  id: number,
  status: 'planned' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<ServiceTraining>(`/api/pms/service-trainings/${id}/status`, { status })
}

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

export const uploadTrainingMaterials = (id: number, formData: FormData) => {
  return request.post<{ uploadedCount: number; files: string[] }>(
    `/api/pms/service-trainings/${id}/materials/upload`,
    formData
  )
}
