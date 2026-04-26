import request from '../request'

// 异常类型枚举
export type ExceptionType = 'system' | 'business' | 'data' | 'security' | 'performance' | 'other'

// 异常状态枚举
export type ExceptionStatus = 'pending' | 'processing' | 'resolved' | 'ignored' | 'escalated'

// 异常级别枚举
export type ExceptionLevel = 'critical' | 'major' | 'minor' | 'warning' | 'info'

// 异常记录接口
export interface ExceptionRecord {
  id: number
  type: ExceptionType
  level: ExceptionLevel
  status: ExceptionStatus
  title: string
  description: string
  module: string
  errorCode?: string
  stackTrace?: string
  requestId?: string
  userId?: number
  userName?: string
  merchantId?: number
  merchantName?: string
  orderId?: number
  orderNo?: string
  ipAddress?: string
  userAgent?: string
  metadata?: string
  occurredAt: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  resolvedBy?: number
  resolvedByName?: string
  assignedTo?: number
  assignedToName?: string
  assignedAt?: string
}

// 异常处理记录接口
export interface ExceptionHandlingRecord {
  id: number
  exceptionId: number
  handlerId: number
  handlerName: string
  action: 'assign' | 'process' | 'resolve' | 'ignore' | 'escalate' | 'comment'
  comment?: string
  attachments?: string[]
  handledAt: string
  createdAt: string
}

// 异常统计接口
export interface ExceptionStatistics {
  totalCount: number
  pendingCount: number
  processingCount: number
  resolvedCount: number
  ignoredCount: number
  escalatedCount: number
  criticalCount: number
  majorCount: number
  minorCount: number
  warningCount: number
  infoCount: number
  resolutionRate: number
  avgResolutionTime: number
  trendData: ExceptionTrendData[]
  typeDistribution: ExceptionTypeDistribution[]
  moduleDistribution: ExceptionModuleDistribution[]
}

export interface ExceptionTrendData {
  date: string
  count: number
  resolvedCount: number
}

export interface ExceptionTypeDistribution {
  type: ExceptionType
  count: number
  percentage: number
}

export interface ExceptionModuleDistribution {
  module: string
  count: number
  percentage: number
}

// 异常规则配置接口
export interface ExceptionRule {
  id: number
  name: string
  description?: string
  type: ExceptionType
  level: ExceptionLevel
  module?: string
  errorCodePattern?: string
  keywords?: string[]
  threshold?: number
  timeWindow?: number
  autoAssign?: boolean
  assignedTo?: number
  assignedToName?: string
  notifyEmail?: boolean
  notifySms?: boolean
  notifyDingtalk?: boolean
  escalationLevel?: number
  escalationThreshold?: number
  escalationTime?: number
  enabled: boolean
  priority: number
  createdAt: string
  updatedAt: string
}

// 审计日志接口
export interface ExceptionAuditLog {
  id: number
  exceptionId?: number
  ruleId?: number
  operatorId: number
  operatorName: string
  action: 'view' | 'assign' | 'process' | 'resolve' | 'ignore' | 'escalate' | 'comment' | 'rule_create' | 'rule_update' | 'rule_delete' | 'rule_enable' | 'rule_disable'
  targetType: 'exception' | 'rule' | 'statistics'
  targetId: number
  oldValues?: string
  newValues?: string
  comment?: string
  ipAddress: string
  userAgent?: string
  createdAt: string
}

// 查询参数接口
export interface ExceptionQueryParams {
  page?: number
  pageSize?: number
  type?: ExceptionType
  level?: ExceptionLevel
  status?: ExceptionStatus
  module?: string
  keyword?: string
  startDate?: string
  endDate?: string
  assignedTo?: number
  orderBy?: string
  order?: 'asc' | 'desc'
}

// 异常处理参数接口
export interface ExceptionHandleParams {
  action: 'assign' | 'process' | 'resolve' | 'ignore' | 'escalate'
  comment?: string
  assignedTo?: number
  attachments?: string[]
}

// 获取异常列表
export const getExceptionList = (params: ExceptionQueryParams) => {
  return request.get<ExceptionRecord[]>('/api/admin/exceptions', { params })
}

// 获取异常详情
export const getExceptionDetail = (id: number) => {
  return request.get<ExceptionRecord>(`/api/admin/exceptions/${id}`)
}

// 处理异常
export const handleException = (id: number, data: ExceptionHandleParams) => {
  return request.post<ExceptionRecord>(`/api/admin/exceptions/${id}/handle`, data)
}

// 批量处理异常
export const batchHandleExceptions = (ids: number[], action: string, data?: any) => {
  return request.post('/api/admin/exceptions/batch/handle', { ids, action, ...data })
}

// 获取异常统计
export const getExceptionStatistics = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ExceptionStatistics>('/api/admin/exceptions/statistics', { params })
}

// 获取异常趋势数据
export const getExceptionTrend = (params: { startDate: string; endDate: string; type?: string }) => {
  return request.get<ExceptionTrendData[]>('/api/admin/exceptions/trend', { params })
}

// 获取异常规则列表
export const getExceptionRules = (params?: { enabled?: boolean; type?: ExceptionType }) => {
  return request.get<ExceptionRule[]>('/api/admin/exception-rules', { params })
}

// 创建异常规则
export const createExceptionRule = (data: Partial<ExceptionRule>) => {
  return request.post<ExceptionRule>('/api/admin/exception-rules', data)
}

// 更新异常规则
export const updateExceptionRule = (id: number, data: Partial<ExceptionRule>) => {
  return request.put<ExceptionRule>(`/api/admin/exception-rules/${id}`, data)
}

// 删除异常规则
export const deleteExceptionRule = (id: number) => {
  return request.delete(`/api/admin/exception-rules/${id}`)
}

// 切换规则启用状态
export const toggleExceptionRule = (id: number) => {
  return request.put<ExceptionRule>(`/api/admin/exception-rules/${id}/toggle`)
}

// 获取审计日志列表
export const getExceptionAuditLogs = (params: {
  page?: number
  pageSize?: number
  exceptionId?: number
  ruleId?: number
  operatorId?: number
  action?: string
  targetType?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<ExceptionAuditLog[]>('/api/admin/exception-audit-logs', { params })
}

// 获取异常处理历史
export const getExceptionHandlingHistory = (exceptionId: number) => {
  return request.get<ExceptionHandlingRecord[]>(`/api/admin/exceptions/${exceptionId}/history`)
}

// 导出异常数据
export const exportExceptions = (params: ExceptionQueryParams) => {
  return request.get('/api/admin/exceptions/export', { params, responseType: 'blob' })
}

// 获取异常类型分布
export const getExceptionTypeDistribution = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ExceptionTypeDistribution[]>('/api/admin/exceptions/type-distribution', { params })
}

// 获取异常模块分布
export const getExceptionModuleDistribution = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ExceptionModuleDistribution[]>('/api/admin/exceptions/module-distribution', { params })
}
