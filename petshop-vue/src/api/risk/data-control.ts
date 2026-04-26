import request from '../request'

/**
 * 数据类型
 */
export type DataType = 'user' | 'merchant' | 'order' | 'appointment' | 'product' | 'service' | 'review' | 'payment' | 'financial' | 'other'

/**
 * 数据访问级别
 */
export type DataAccessLevel = 'public' | 'internal' | 'confidential' | 'top_secret'

/**
 * 数据访问记录
 */
export interface DataAccessRecord {
  id: number
  dataType: DataType
  dataId: number
  dataDescription: string
  accessType: 'view' | 'create' | 'update' | 'delete' | 'export' | 'import'
  userId: number
  userName: string
  userType: 'user' | 'merchant' | 'admin'
  ipAddress: string
  accessTime: string
  accessDetail?: string
  riskLevel?: 'low' | 'medium' | 'high'
  riskReason?: string
}

/**
 * 数据异常类型
 */
export type DataAnomalyType = 'unauthorized_access' | 'batch_export' | 'frequent_access' | 'abnormal_time' | 'sensitive_data' | 'data_tampering' | 'other'

/**
 * 数据异常记录
 */
export interface DataAnomaly {
  id: number
  anomalyType: DataAnomalyType
  dataType: DataType
  dataId?: number
  dataDescription: string
  userId: number
  userName: string
  anomalyScore: number
  anomalyDescription: string
  evidence: string
  status: 'pending' | 'investigating' | 'handled' | 'ignored'
  handleResult?: string
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
  updateTime: string
}

/**
 * 数据导出审计
 */
export interface DataExportAudit {
  id: number
  exportType: string
  dataType: DataType
  dataDescription: string
  recordCount: number
  fileSize?: number
  fileFormat: 'excel' | 'csv' | 'pdf' | 'json'
  userId: number
  userName: string
  userType: 'user' | 'merchant' | 'admin'
  ipAddress: string
  exportReason?: string
  auditStatus: 'pending' | 'approved' | 'rejected'
  auditorId?: number
  auditorName?: string
  auditTime?: string
  downloadTime?: string
  createTime: string
}

/**
 * 数据合规检查项
 */
export interface DataComplianceCheck {
  id: number
  checkType: 'privacy' | 'security' | 'retention' | 'access_control' | 'encryption' | 'other'
  checkName: string
  checkDescription: string
  checkRule: string
  checkTarget: string
  checkResult: 'pass' | 'fail' | 'warning'
  failReason?: string
  suggestion?: string
  riskLevel?: 'low' | 'medium' | 'high'
  status: 'pending' | 'completed'
  checkerId?: number
  checkerName?: string
  checkTime?: string
  createTime: string
  updateTime: string
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  dataType?: string
  accessType?: string
  anomalyType?: string
  status?: string
  startDate?: string
  endDate?: string
}

/**
 * 数据访问记录列表
 * @param params 查询参数
 * @returns 数据访问记录列表
 */
export const getDataAccessRecords = (params?: PaginationParams) => {
  return request.get<DataAccessRecord[]>('/api/admin/risk/data/access-record/list', { params })
}

/**
 * 数据访问记录详情
 * @param id 记录 ID
 * @returns 数据访问记录详情
 */
export const getDataAccessRecordDetail = (id: number) => {
  return request.get<DataAccessRecord>(`/api/admin/risk/data/access-record/${id}`)
}

/**
 * 数据异常列表
 * @param params 查询参数
 * @returns 数据异常记录列表
 */
export const getDataAnomalyList = (params?: PaginationParams) => {
  return request.get<DataAnomaly[]>('/api/admin/risk/data/anomaly/list', { params })
}

/**
 * 数据异常详情
 * @param id 记录 ID
 * @returns 数据异常详情
 */
export const getDataAnomalyDetail = (id: number) => {
  return request.get<DataAnomaly>(`/api/admin/risk/data/anomaly/${id}`)
}

/**
 * 处理数据异常
 * @param id 记录 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handleDataAnomaly = (id: number, data: {
  status: 'handled' | 'ignored'
  handleResult: string
}) => {
  return request.put<DataAnomaly>(`/api/admin/risk/data/anomaly/${id}/handle`, data)
}

/**
 * 批量处理数据异常
 * @param ids 记录 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchHandleDataAnomalies = (ids: number[], data: {
  status: 'handled' | 'ignored'
  handleResult: string
}) => {
  return request.put('/api/admin/risk/data/anomaly/batch/handle', { ids, ...data })
}

/**
 * 数据导出审计列表
 * @param params 查询参数
 * @returns 数据导出审计列表
 */
export const getDataExportAuditList = (params?: PaginationParams) => {
  return request.get<DataExportAudit[]>('/api/admin/risk/data/export-audit/list', { params })
}

/**
 * 数据导出审计详情
 * @param id 记录 ID
 * @returns 数据导出审计详情
 */
export const getDataExportAuditDetail = (id: number) => {
  return request.get<DataExportAudit>(`/api/admin/risk/data/export-audit/${id}`)
}

/**
 * 审批数据导出
 * @param id 记录 ID
 * @param data 审批数据
 * @returns 审批结果
 */
export const approveDataExport = (id: number, data: {
  auditStatus: 'approved' | 'rejected'
  auditReason?: string
}) => {
  return request.put<DataExportAudit>(`/api/admin/risk/data/export-audit/${id}/approve`, data)
}

/**
 * 数据合规检查列表
 * @param params 查询参数
 * @returns 数据合规检查列表
 */
export const getDataComplianceCheckList = (params?: {
  page?: number
  pageSize?: number
  checkType?: string
  checkResult?: string
  status?: string
}) => {
  return request.get<DataComplianceCheck[]>('/api/admin/risk/data/compliance-check/list', { params })
}

/**
 * 数据合规检查详情
 * @param id 检查 ID
 * @returns 数据合规检查详情
 */
export const getDataComplianceCheckDetail = (id: number) => {
  return request.get<DataComplianceCheck>(`/api/admin/risk/data/compliance-check/${id}`)
}

/**
 * 执行数据合规检查
 * @param checkType 检查类型
 * @param target 检查目标
 * @returns 检查结果
 */
export const executeDataComplianceCheck = (checkType: string, target: string) => {
  return request.post<DataComplianceCheck>('/api/admin/risk/data/compliance-check/execute', {
    checkType,
    target
  })
}

/**
 * 批量执行数据合规检查
 * @param checkTypes 检查类型列表
 * @returns 检查结果列表
 */
export const batchExecuteDataComplianceChecks = (checkTypes: string[]) => {
  return request.post<DataComplianceCheck[]>('/api/admin/risk/data/compliance-check/batch/execute', {
    checkTypes
  })
}

/**
 * 更新数据合规检查状态
 * @param id 检查 ID
 * @param status 状态
 * @returns 更新后的检查
 */
export const updateDataComplianceCheckStatus = (id: number, status: 'pending' | 'completed') => {
  return request.put<DataComplianceCheck>(`/api/admin/risk/data/compliance-check/${id}/status`, { status })
}

/**
 * 数据访问监控统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getDataAccessStatistics = (params?: {
  startDate?: string
  endDate?: string
  dataType?: string
}) => {
  return request.get<{
    totalAccesses: number
    todayAccesses: number
    weekAccesses: number
    monthAccesses: number
    accessTypeDistribution: Record<string, number>
    dataTypeDistribution: Record<string, number>
    userTypeDistribution: Record<string, number>
    trendData: Array<{
      date: string
      count: number
    }>
  }>('/api/admin/risk/data/access-statistics', { params })
}

/**
 * 数据异常统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getDataAnomalyStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalAnomalies: number
    pendingAnomalies: number
    handledAnomalies: number
    anomalyTypeDistribution: Record<string, number>
    trendData: Array<{
      date: string
      count: number
    }>
  }>('/api/admin/risk/data/anomaly-statistics', { params })
}

/**
 * 数据合规检查统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getDataComplianceStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalChecks: number
    passedChecks: number
    failedChecks: number
    warningChecks: number
    passRate: number
    checkTypeDistribution: Record<string, number>
  }>('/api/admin/risk/data/compliance-statistics', { params })
}

/**
 * 导出数据导出审计记录
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportDataExportAudits = (params?: {
  auditStatus?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<Blob>('/api/admin/risk/data/export-audit/export', {
    params,
    responseType: 'blob'
  })
}
