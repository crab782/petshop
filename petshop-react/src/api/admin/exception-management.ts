import request from '../request'

export interface ExceptionRecord {
  id: number
  exceptionNo?: string
  exceptionType?: number
  exceptionLevel?: number
  exceptionStatus?: string
  title?: string
  description?: string
  stackTrace?: string
  location?: string
  businessId?: string
  businessType?: string
  userId?: number
  merchantId?: number
  requestUrl?: string
  requestMethod?: string
  requestParams?: string
  userIp?: string
  userAgent?: string
  handlerId?: number
  handlerName?: string
  handleRemark?: string
  handleResult?: string
  compensation?: string
  compensationAmount?: number
  notified?: boolean
  notifyTime?: string
  adminNotified?: boolean
  adminNotifyTime?: string
  occurTime?: string
  handleStartTime?: string
  handleEndTime?: string
  expectedResolveTime?: string
  actualResolveTime?: string
  responseTimeMinutes?: number
  resolveTimeMinutes?: number
  isOverdue?: boolean
  overdueReason?: string
  escalationCount?: number
  lastEscalationTime?: string
  parentExceptionId?: number
  source?: string
  impactScope?: string
  affectedUserCount?: number
  economicLoss?: number
  alertTriggered?: boolean
  alertLevel?: number
  alertTime?: string
  alertReceivers?: string
  ruleId?: number
  ruleVersion?: string
  extraData?: string
  createTime?: string
  updateTime?: string
  deleted?: number
}

export interface ExceptionProcessRecord {
  id: number
  exceptionId?: number
  step?: number
  operationType?: string
  operatorId?: number
  operatorName?: string
  operatorRole?: string
  operationRemark?: string
  beforeStatus?: string
  afterStatus?: string
  beforeLevel?: number
  afterLevel?: number
  assignedTo?: number
  assignedToName?: string
  escalationReason?: string
  escalatedLevel?: number
  solution?: string
  operationTime?: string
  createTime?: string
  updateTime?: string
}

export interface ExceptionProgress {
  exists?: boolean
  exceptionId?: number
  exceptionNo?: string
  status?: string
  handlerId?: number
  handlerName?: string
  expectedResolveTime?: string
  handleStartTime?: string
  handleEndTime?: string
  history?: ExceptionProcessRecord[]
  historyCount?: number
  percent?: number
}

export interface ExceptionRule {
  id?: number
  ruleNo?: string
  ruleName?: string
  ruleDescription?: string
  ruleType?: string
  applicableExceptionTypes?: string
  businessType?: string
  triggerConditions?: string
  priority?: number
  autoActions?: string
  notificationStrategy?: string
  escalationStrategy?: string
  timeoutMinutes?: number
  expectedResolveMinutes?: number
  compensationRules?: string
  defaultHandlerId?: number
  defaultHandlerName?: string
  backupHandlers?: string
  ruleVersion?: string
  previousVersionId?: number
  ruleStatus?: string
  effectiveTime?: string
  expireTime?: string
  executionCount?: number
  successCount?: number
  failureCount?: number
  avgProcessMinutes?: number
  ruleRating?: number
  isSystemRule?: boolean
  remark?: string
  extraConfig?: string
  createTime?: string
  updateTime?: string
}

export interface ExceptionAuditLog {
  id: number
  logNo?: string
  exceptionId?: number
  exceptionNo?: string
  auditOperation?: string
  operatorId?: number
  operatorName?: string
  operatorRole?: string
  operatorIp?: string
  operatorAgent?: string
  operationModule?: string
  tableName?: string
  recordId?: number
  beforeData?: string
  afterData?: string
  changedFields?: string
  operationRemark?: string
  operationResult?: string
  errorMessage?: string
  operationDuration?: number
  isSensitive?: boolean
  sensitiveReason?: string
  needApproval?: boolean
  approvalStatus?: string
  approverId?: number
  approverName?: string
  approvalTime?: string
  approvalOpinion?: string
  riskLevel?: string
  riskAssessment?: string
  businessId?: string
  businessType?: string
  extraInfo?: string
  operationTime?: string
  createTime?: string
}

export interface ExceptionStatistics {
  totalCount?: number
  pendingCount?: number
  processingCount?: number
  resolvedCount?: number
  closedCount?: number
  escalatedCount?: number
  overdueCount?: number
  resolutionRate?: number
  avgResolutionTime?: number
  byLevel?: Array<{ level: number; levelName: string; count: number }>
  byType?: Array<{ type: number; typeName: string; count: number }>
  byBusinessType?: Array<{ businessType: string; count: number }>
}

export interface ExceptionQueryParams {
  pageNum?: number
  pageSize?: number
  exceptionType?: number
  exceptionLevel?: number
  status?: string
  businessType?: string
  keyword?: string
  startTime?: string
  endTime?: string
}

export interface ExceptionHandleParams {
  action: 'assign' | 'process' | 'resolve' | 'ignore' | 'escalate' | 'close'
  comment?: string
  assignedTo?: number
  handlerId?: number
  handlerName?: string
  solution?: string
  reason?: string
}

// ============ 异常记录 ============

export const getExceptionList = (params: ExceptionQueryParams) => {
  return request.get<any>('/api/exception/list', { params })
}

export const getExceptionDetail = (id: number) => {
  return request.get<ExceptionRecord>(`/api/exception/${id}`)
}

export const assignException = (
  id: number,
  data: { handlerId: number; handlerName: string; remark?: string }
) => {
  return request.post<string>(`/api/exception/${id}/assign`, undefined, { params: data })
}

export const resolveException = (
  id: number,
  data: { solution: string; handlerId: number; handlerName: string }
) => {
  return request.post<any>(`/api/exception/${id}/resolve`, undefined, { params: data })
}

export const closeException = (id: number, data: { remark: string; handlerId: number }) => {
  return request.post<string>(`/api/exception/${id}/close`, undefined, { params: data })
}

export const escalateException = (id: number, data: { reason: string }) => {
  return request.post<ExceptionRecord>(`/api/exception/${id}/escalate`, undefined, { params: data })
}

export const getExceptionProgress = (id: number) => {
  return request.get<ExceptionProgress>(`/api/exception/${id}/progress`)
}

export const getExceptionHandlingHistory = async (exceptionId: number): Promise<ExceptionProcessRecord[]> => {
  const res: any = await getExceptionProgress(exceptionId)
  if (Array.isArray(res)) return res
  return Array.isArray(res?.history) ? res.history : []
}

export const getPendingExceptions = (params?: { businessType?: string; limit?: number }) => {
  return request.get<ExceptionRecord[]>('/api/exception/pending', { params })
}

export const getOverdueExceptions = () => {
  return request.get<ExceptionRecord[]>('/api/exception/overdue')
}

export const getExceptionStatistics = (params?: {
  exceptionType?: number
  status?: string
  startTime?: string
  endTime?: string
}) => {
  return request.get<ExceptionStatistics>('/api/exception/statistics', { params })
}

export const exportExceptions = (ids: number[], format = 'csv') => {
  return request.post<string>('/api/exception/export', ids, { params: { format } })
}

// 兼容旧调用：映射到后端真实动作接口
export const handleException = (id: number, data: ExceptionHandleParams) => {
  switch (data.action) {
    case 'resolve':
      return resolveException(id, {
        solution: data.solution ?? data.comment ?? '',
        handlerId: data.handlerId ?? 0,
        handlerName: data.handlerName ?? '管理员',
      })
    case 'close':
    case 'ignore':
      return closeException(id, {
        remark: data.comment ?? '',
        handlerId: data.handlerId ?? 0,
      })
    case 'escalate':
      return escalateException(id, { reason: data.reason ?? data.comment ?? '' })
    case 'assign':
    case 'process':
      return assignException(id, {
        handlerId: data.handlerId ?? data.assignedTo ?? 0,
        handlerName: data.handlerName ?? '管理员',
        remark: data.comment,
      })
    default:
      return Promise.reject(new Error('不支持的异常处理动作'))
  }
}

// ============ 异常规则 ============

export const getExceptionRules = (params?: { status?: string; ruleType?: string; keyword?: string }) => {
  return request.get<ExceptionRule[]>('/api/exception/rule/list', { params })
}

export const getActiveExceptionRules = () => {
  return request.get<ExceptionRule[]>('/api/exception/rule/active')
}

export const getExceptionRuleDetail = (id: number) => {
  return request.get<ExceptionRule>(`/api/exception/rule/${id}`)
}

export const createExceptionRule = (data: Partial<ExceptionRule>) => {
  return request.post<ExceptionRule>('/api/exception/rule', data)
}

export const updateExceptionRule = (id: number | Partial<ExceptionRule>, data?: Partial<ExceptionRule>) => {
  const payload: Partial<ExceptionRule> =
    typeof id === 'number' ? { ...(data ?? {}), id } : { ...id }
  return request.put<boolean>('/api/exception/rule', payload)
}

export const deleteExceptionRule = (id: number) => {
  return request.delete<boolean>(`/api/exception/rule/${id}`)
}

export const getExceptionRuleVersions = (id: number) => {
  return request.get<ExceptionRule[]>(`/api/exception/rule/${id}/versions`)
}

export const upgradeExceptionRule = (id: number) => {
  return request.post<ExceptionRule>(`/api/exception/rule/${id}/upgrade`)
}

export const getExceptionRuleStatistics = (id: number) => {
  return request.get<Record<string, any>>(`/api/exception/rule/${id}/statistics`)
}

export const getExceptionRuleRanking = (limit = 10) => {
  return request.get<Array<Record<string, any>>>('/api/exception/rule/ranking', { params: { limit } })
}

// ============ 审计日志 ============

export const getExceptionAuditLogs = (params?: {
  pageNum?: number
  pageSize?: number
  exceptionId?: number
  operation?: string
  result?: string
  startTime?: string
  endTime?: string
}) => {
  return request.get<any>('/api/exception/audit-log/list', { params })
}

export const getExceptionAuditLogDetail = (id: number) => {
  return request.get<ExceptionAuditLog>(`/api/exception/audit-log/${id}`)
}

export const getSensitiveAuditLogs = (params?: { startTime?: string; endTime?: string }) => {
  return request.get<ExceptionAuditLog[]>('/api/exception/audit-log/sensitive', { params })
}

export const getHighRiskAuditLogs = (params?: { startTime?: string; endTime?: string }) => {
  return request.get<ExceptionAuditLog[]>('/api/exception/audit-log/high-risk', { params })
}

export const getExceptionAuditStatistics = (params?: {
  operation?: string
  startTime?: string
  endTime?: string
}) => {
  return request.get<Record<string, any>>('/api/exception/audit-log/statistics', { params })
}

export const exportAuditLogs = (ids: number[], format = 'csv') => {
  return request.post<string>('/api/exception/audit-log/export', ids, { params: { format } })
}

// 批量处理异常（对齐 petshop-vue/src/api/admin/exception-management.ts:180）
export const batchHandleExceptions = (ids: number[], action: string, data?: any) => {
  return request.post('/api/admin/exceptions/batch/handle', { ids, action, ...data })
}

// 获取异常趋势数据
export const getExceptionTrend = (params: { startDate: string; endDate: string; type?: string }) => {
  return request.get<ExceptionTrendData[]>('/api/admin/exceptions/trend', { params })
}

// 获取异常类型分布
export const getExceptionTypeDistribution = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ExceptionTypeDistribution[]>('/api/admin/exceptions/type-distribution', { params })
}

// 获取异常模块分布
export const getExceptionModuleDistribution = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ExceptionModuleDistribution[]>('/api/admin/exceptions/module-distribution', { params })
}

// 切换规则启用状态
export const toggleExceptionRule = (id: number) => {
  return request.put<ExceptionRule>(`/api/admin/exception-rules/${id}/toggle`)
}

// 兼容旧类型别名
export type ExceptionType = 'system' | 'business' | 'data' | 'security' | 'performance' | 'other'
export type ExceptionStatus = 'PENDING' | 'PROCESSING' | 'RESOLVED' | 'CLOSED' | 'ESCALATED'
export type ExceptionLevel = 'info' | 'warning' | 'major' | 'critical'
export type ExceptionHandlingRecord = ExceptionProcessRecord
