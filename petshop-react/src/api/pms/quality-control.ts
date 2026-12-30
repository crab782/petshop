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
