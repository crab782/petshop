import request from './request'

/**
 * 日志类型
 */
export type AuditLogType = 'transaction' | 'content' | 'user' | 'merchant' | 'price' | 'appointment' | 'rule' | 'system'

/**
 * 操作类型
 */
export type OperationType = 'create' | 'update' | 'delete' | 'query' | 'export' | 'import' | 'audit' | 'review' | 'handle'

/**
 * 风险级别
 */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 风控审计日志
 */
export interface RiskAuditLog {
  id: number
  logType: AuditLogType
  operationType: OperationType
  operationModule: string
  operationName: string
  operatorId: number
  operatorName: string
  operatorType: 'admin' | 'user' | 'merchant' | 'system'
  operatorIp: string
  operatorLocation?: string
  requestUrl: string
  requestMethod: string
  requestParams?: string
  responseData?: string
  operationResult: 'success' | 'failure'
  errorCode?: string
  errorMessage?: string
  riskLevel?: RiskLevel
  riskScore?: number
  ruleHits?: Array<{
    ruleId: number
    ruleName: string
    action: string
  }>
  relatedId?: number
  relatedType?: string
  relatedDescription?: string
  executionTime: number
  createTime: string
}

/**
 * 审计日志列表响应
 */
export interface AuditLogListResponse {
  list: RiskAuditLog[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface AuditLogQueryParams {
  page?: number
  pageSize?: number
  logType?: string
  operationType?: string
  operatorId?: number
  operatorName?: string
  operatorType?: string
  operationResult?: string
  riskLevel?: string
  keyword?: string
  startDate?: string
  endDate?: string
  minExecutionTime?: number
}

/**
 * 审计日志详情
 */
export interface AuditLogDetail extends RiskAuditLog {
  // 详细信息
  detailInfo?: {
    beforeChange?: any
    afterChange?: any
    extraInfo?: any
  }
  
  // 操作上下文
  operationContext?: {
    userAgent: string
    deviceInfo: string
    browserInfo: string
    osInfo: string
  }
  
  // 关联日志
  relatedLogs?: Array<{
    logId: number
    logType: string
    operationName: string
    createTime: string
  }>
}

/**
 * 仪表板统计
 */
export interface DashboardStatistics {
  // 日志总数
  totalLogs: number
  todayLogs: number
  weekLogs: number
  monthLogs: number
  
  // 操作结果分布
  resultDistribution: {
    success: number
    failure: number
    successRate: number
  }
  
  // 日志类型分布
  typeDistribution: Record<string, number>
  
  // 操作类型分布
  operationTypeDistribution: Record<string, number>
  
  // 风险级别分布
  riskLevelDistribution: Record<string, number>
  
  // 趋势数据
  trendData: Array<{
    date: string
    totalCount: number
    successCount: number
    failureCount: number
    highRiskCount: number
  }>
  
  // 活跃操作者 TOP10
  topOperators: Array<{
    operatorId: number
    operatorName: string
    operatorType: string
    operationCount: number
    successRate: number
  }>
  
  // 平均执行时间
  avgExecutionTime: number
  
  // 慢操作 TOP10
  slowOperations: Array<{
    operationName: string
    avgExecutionTime: number
    maxExecutionTime: number
    count: number
  }>
}

/**
 * 获取日志列表
 * @param params 查询参数
 * @returns 日志列表
 */
export const getAuditLogs = (params?: AuditLogQueryParams) => {
  return request.get<AuditLogListResponse>('/api/admin/risk-control/audit-logs', { params })
}

/**
 * 获取日志详情
 * @param id 日志 ID
 * @returns 日志详情
 */
export const getAuditLog = (id: number) => {
  return request.get<AuditLogDetail>(`/api/admin/risk-control/audit-logs/${id}`)
}

/**
 * 导出日志
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportAuditLogs = (params?: AuditLogQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/audit-logs/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 获取仪表板统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getDashboardStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<DashboardStatistics>('/api/admin/risk-control/audit-logs/dashboard', { params })
}

/**
 * 获取操作日志统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getOperationStatistics = (params?: {
  startDate?: string
  endDate?: string
  groupBy?: 'date' | 'week' | 'month' | 'type' | 'operator'
}) => {
  return request.get<{
    totalOperations: number
    successOperations: number
    failureOperations: number
    successRate: number
    avgExecutionTime: number
    groupData: Array<{
      group: string
      count: number
      successCount: number
      failureCount: number
      avgExecutionTime: number
    }>
  }>('/api/admin/risk-control/audit-logs/operation-stats', { params })
}

/**
 * 获取风险日志统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getRiskStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalRiskLogs: number
    highRiskLogs: number
    criticalRiskLogs: number
    avgRiskScore: number
    riskTrend: Array<{
      date: string
      avgRiskScore: number
      highRiskCount: number
      criticalRiskCount: number
    }>
    topRiskOperations: Array<{
      operationName: string
      riskCount: number
      avgRiskScore: number
    }>
  }>('/api/admin/risk-control/audit-logs/risk-stats', { params })
}

/**
 * 获取用户操作日志
 * @param operatorId 操作者 ID
 * @param params 查询参数
 * @returns 日志列表
 */
export const getOperatorLogs = (operatorId: number, params?: {
  page?: number
  pageSize?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<AuditLogListResponse>(
    `/api/admin/risk-control/audit-logs/operators/${operatorId}`,
    { params }
  )
}

/**
 * 获取模块日志
 * @param module 模块名称
 * @param params 查询参数
 * @returns 日志列表
 */
export const getModuleLogs = (module: string, params?: {
  page?: number
  pageSize?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<AuditLogListResponse>(
    `/api/admin/risk-control/audit-logs/modules/${module}`,
    { params }
  )
}

/**
 * 清理日志
 * @param params 清理参数
 * @returns 清理结果
 */
export const clearAuditLogs = (params: {
  beforeDate: string
  logTypes?: string[]
  operationTypes?: string[]
  keepHighRisk?: boolean
}) => {
  return request.delete('/api/admin/risk-control/audit-logs/clear', {
    data: params
  })
}

/**
 * 归档日志
 * @param params 归档参数
 * @returns 归档结果
 */
export const archiveAuditLogs = (params: {
  beforeDate: string
  logTypes?: string[]
}) => {
  return request.post<{
    archivedCount: number
    archiveId: string
    archivePath: string
  }>('/api/admin/risk-control/audit-logs/archive', params)
}

/**
 * 获取日志类型列表
 * @returns 日志类型列表
 */
export const getLogTypes = () => {
  return request.get<Array<{
    type: string
    typeName: string
    description: string
    count: number
  }>>('/api/admin/risk-control/audit-logs/types')
}

/**
 * 获取操作类型列表
 * @returns 操作类型列表
 */
export const getOperationTypes = () => {
  return request.get<Array<{
    type: string
    typeName: string
    description: string
    count: number
  }>>('/api/admin/risk-control/audit-logs/operation-types')
}
