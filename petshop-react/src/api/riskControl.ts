import request from './request'

/**
 * 风控仪表板数据
 */
export interface RiskDashboardData {
  // 风险统计
  totalRisks: number
  todayRisks: number
  pendingRisks: number
  highRisks: number
  
  // 预警统计
  totalWarnings: number
  todayWarnings: number
  unreadWarnings: number
  
  // 处理效率
  todayHandled: number
  avgHandleTime: number
  handleRate: number
  
  // 风险分布
  riskTypeDistribution: Record<string, number>
  riskLevelDistribution: Record<string, number>
  
  // 更新时间
  updateTime: string
}

/**
 * 预警信息
 */
export interface RiskWarning {
  id: number
  warningType: string
  warningTypeName: string
  warningLevel: 'low' | 'medium' | 'high' | 'critical'
  warningTitle: string
  warningContent: string
  relatedData: string
  status: 'pending' | 'notified' | 'processing' | 'resolved' | 'ignored'
  createTime: string
  notifyTime?: string
  resolveTime?: string
  processorId?: number
  processorName?: string
}

/**
 * 预警信息列表响应
 */
export interface WarningListResponse {
  list: RiskWarning[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface WarningQueryParams {
  page?: number
  pageSize?: number
  warningType?: string
  warningLevel?: string
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 获取风控仪表板数据
 * @returns 风控仪表板数据
 */
export const getRiskDashboard = () => {
  return request.get<RiskDashboardData>('/api/admin/risk-control/dashboard')
}

/**
 * 获取预警信息列表
 * @param params 查询参数
 * @returns 预警信息列表
 */
export const getRiskWarnings = (params?: WarningQueryParams) => {
  return request.get<WarningListResponse>('/api/admin/risk-control/warnings', { params })
}

/**
 * 获取预警信息详情
 * @param id 预警 ID
 * @returns 预警信息详情
 */
export const getRiskWarningDetail = (id: number) => {
  return request.get<RiskWarning>(`/api/admin/risk-control/warnings/${id}`)
}

/**
 * 处理预警信息
 * @param id 预警 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handleRiskWarning = (id: number, data: {
  status: string
  processResult: string
}) => {
  return request.put<RiskWarning>(`/api/admin/risk-control/warnings/${id}/handle`, data)
}

/**
 * 批量处理预警信息
 * @param ids 预警 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchHandleRiskWarnings = (ids: number[], data: {
  status: string
  processResult: string
}) => {
  return request.put('/api/admin/risk-control/warnings/batch/handle', { ids, ...data })
}

/**
 * 获取预警统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getWarningStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalWarnings: number
    pendingWarnings: number
    resolvedWarnings: number
    warningTypeDistribution: Record<string, number>
    warningLevelDistribution: Record<string, number>
    trendData: Array<{
      date: string
      count: number
    }>
  }>('/api/admin/risk-control/warnings/statistics', { params })
}

/**
 * 导出预警信息
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportRiskWarnings = (params?: WarningQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/warnings/export', {
    params,
    responseType: 'blob'
  })
}
