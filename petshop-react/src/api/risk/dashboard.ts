import request from '../request'

/**
 * 风控首页统计概览
 */
export interface RiskDashboardOverview {
  // 风险总数统计
  totalRisks: number
  todayRisks: number
  weekRisks: number
  monthRisks: number
 环比增长率: number
  
  // 待处理风险
  pendingRisks: number
  highRiskPending: number
  criticalRiskPending: number
  
  // 处理效率
  todayHandled: number
  avgHandleTime: number // 平均处理时长（小时）
  handleRate: number // 处理率（%）
  
  // 风险分布
  riskTypeDistribution: Record<string, number>
  riskLevelDistribution: Record<string, number>
}

/**
 * 风险趋势数据
 */
export interface RiskTrendData {
  // 时间范围
  startDate: string
  endDate: string
  
  // 趋势数据
  trendList: Array<{
    date: string
    totalRisks: number
    handledRisks: number
    pendingRisks: number
    highRisks: number
    criticalRisks: number
  }>
  
  // 同比数据
  comparisonData?: Array<{
    date: string
    totalRisks: number
  }>
}

/**
 * 风险分布统计
 */
export interface RiskDistribution {
  // 按类型分布
  typeDistribution: Array<{
    type: string
    typeName: string
    count: number
    percentage: number
    trend: 'up' | 'down' | 'stable'
  }>
  
  // 按级别分布
  levelDistribution: Array<{
    level: 'low' | 'medium' | 'high' | 'critical'
    levelName: string
    count: number
    percentage: number
    color: string
  }>
  
  // 按来源分布
  sourceDistribution: Array<{
    source: string
    sourceName: string
    count: number
    percentage: number
  }>
  
  // 按处理状态分布
  statusDistribution: Array<{
    status: string
    statusName: string
    count: number
    percentage: number
  }>
}

/**
 * 待处理风险项
 */
export interface PendingRiskItem {
  id: number
  riskType: string
  riskTypeName: string
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  riskTitle: string
  riskDescription: string
  relatedData: string
  createTime: string
  overdueHours?: number
  assigneeId?: number
  assigneeName?: string
}

/**
 * 高风险用户 TOP10
 */
export interface HighRiskUser {
  userId: number
  userName: string
  userType: 'user' | 'merchant'
  riskScore: number
  riskCount: number
  mainRiskType: string
  lastRiskTime: string
}

/**
 * 高风险商家 TOP10
 */
export interface HighRiskMerchant {
  merchantId: number
  merchantName: string
  riskScore: number
  riskCount: number
  mainRiskType: string
  lastRiskTime: string
}

/**
 * 风险处理效率统计
 */
export interface RiskHandleEfficiency {
  // 平均处理时长（小时）
  avgHandleTime: number
  
  // 处理时长分布
  handleTimeDistribution: Array<{
    range: string
    count: number
    percentage: number
  }>
  
  // 按时处理率
  onTimeRate: number
  
  // 处理人员效率 TOP10
  handlerEfficiencyTop10: Array<{
    handlerId: number
    handlerName: string
    handledCount: number
    avgHandleTime: number
    onTimeRate: number
  }>
}

/**
 * 预警统计
 */
export interface WarningStatistics {
  totalWarnings: number
  todayWarnings: number
  pendingWarnings: number
  notifiedWarnings: number
  resolvedWarnings: number
  
  // 预警级别分布
  levelDistribution: Record<string, number>
  
  // 预警类型分布
  typeDistribution: Record<string, number>
  
  // 通知方式分布
  notifyMethodDistribution: Record<string, number>
}

/**
 * 规则命中统计
 */
export interface RuleHitStatistics {
  totalHits: number
  todayHits: number
  
  // 规则命中率 TOP10
  topHitRules: Array<{
    ruleId: number
    ruleName: string
    ruleType: string
    hitCount: number
    percentage: number
    trend: 'up' | 'down' | 'stable'
  }>
  
  // 规则命中趋势
  hitTrend: Array<{
    date: string
    hitCount: number
  }>
}

/**
 * 风控首页完整数据
 */
export interface RiskDashboardData {
  // 统计概览
  overview: RiskDashboardOverview
  
  // 风险趋势
  trendData: RiskTrendData
  
  // 风险分布
  distribution: RiskDistribution
  
  // 待处理风险
  pendingRisks: PendingRiskItem[]
  
  // 高风险用户
  highRiskUsers: HighRiskUser[]
  
  // 高风险商家
  highRiskMerchants: HighRiskMerchant[]
  
  // 处理效率
  handleEfficiency: RiskHandleEfficiency
  
  // 预警统计
  warningStats: WarningStatistics
  
  // 规则命中统计
  ruleHitStats: RuleHitStatistics
  
  // 更新时间
  updateTime: string
}

/**
 * 获取风控首页统计数据
 * @param params 查询参数
 * @returns 风控首页完整数据
 */
export const getRiskDashboardData = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
  startDate?: string
  endDate?: string
}) => {
  return request.get<RiskDashboardData>('/api/admin/risk/dashboard', { params })
}

/**
 * 获取风控统计概览
 * @param params 查询参数
 * @returns 统计概览数据
 */
export const getRiskOverview = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
}) => {
  return request.get<RiskDashboardOverview>('/api/admin/risk/dashboard/overview', { params })
}

/**
 * 获取风险趋势数据
 * @param params 查询参数
 * @returns 风险趋势数据
 */
export const getRiskTrend = (params: {
  startDate: string
  endDate: string
  compareWithPrevious?: boolean
}) => {
  return request.get<RiskTrendData>('/api/admin/risk/dashboard/trend', { params })
}

/**
 * 获取风险分布统计
 * @param params 查询参数
 * @returns 风险分布数据
 */
export const getRiskDistribution = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
  startDate?: string
  endDate?: string
}) => {
  return request.get<RiskDistribution>('/api/admin/risk/dashboard/distribution', { params })
}

/**
 * 获取待处理风险列表
 * @param params 查询参数
 * @returns 待处理风险列表
 */
export const getPendingRisks = (params?: {
  page?: number
  pageSize?: number
  riskLevel?: string
  riskType?: string
  overdueOnly?: boolean
}) => {
  return request.get<PendingRiskItem[]>('/api/admin/risk/dashboard/pending', { params })
}

/**
 * 获取高风险用户列表
 * @param params 查询参数
 * @returns 高风险用户列表
 */
export const getHighRiskUsers = (params?: {
  limit?: number
  userType?: 'user' | 'merchant'
}) => {
  return request.get<HighRiskUser[]>('/api/admin/risk/dashboard/high-risk-users', { params })
}

/**
 * 获取高风险商家列表
 * @param params 查询参数
 * @returns 高风险商家列表
 */
export const getHighRiskMerchants = (params?: {
  limit?: number
}) => {
  return request.get<HighRiskMerchant[]>('/api/admin/risk/dashboard/high-risk-merchants', { params })
}

/**
 * 获取风险处理效率统计
 * @param params 查询参数
 * @returns 处理效率数据
 */
export const getRiskHandleEfficiency = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
  startDate?: string
  endDate?: string
}) => {
  return request.get<RiskHandleEfficiency>('/api/admin/risk/dashboard/efficiency', { params })
}

/**
 * 获取预警统计
 * @param params 查询参数
 * @returns 预警统计数据
 */
export const getWarningStatistics = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
}) => {
  return request.get<WarningStatistics>('/api/admin/risk/dashboard/warning-stats', { params })
}

/**
 * 获取规则命中统计
 * @param params 查询参数
 * @returns 规则命中统计数据
 */
export const getRuleHitStatistics = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
  limit?: number
}) => {
  return request.get<RuleHitStatistics>('/api/admin/risk/dashboard/rule-stats', { params })
}

/**
 * 导出风控报表
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportRiskDashboard = (params?: {
  timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year'
  startDate?: string
  endDate?: string
  reportType?: 'overview' | 'detail' | 'all'
  format?: 'excel' | 'pdf'
}) => {
  return request.get<Blob>('/api/admin/risk/dashboard/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 刷新风控首页数据
 * @returns 刷新后的数据
 */
export const refreshRiskDashboard = () => {
  return request.post<RiskDashboardData>('/api/admin/risk/dashboard/refresh')
}

/**
 * 获取实时风险数据
 * @returns 实时风险数据
 */
export const getRealTimeRiskData = () => {
  return request.get<{
    currentRisks: number
    todayRisks: number
    handlingRisks: number
    lastUpdateTime: string
  }>('/api/admin/risk/dashboard/realtime')
}
