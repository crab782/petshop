import request from './request'

/**
 * 规则类型
 */
export type RiskRuleType = 'transaction' | 'content' | 'user' | 'merchant' | 'price' | 'appointment' | 'custom'

/**
 * 规则级别
 */
export type RiskRuleLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 规则状态
 */
export type RiskRuleStatus = 'enabled' | 'disabled' | 'draft'

/**
 * 规则引擎类型
 */
export type RuleEngineType = 'simple' | 'advanced' | 'script' | 'ml'

/**
 * 风控规则
 */
export interface RiskRule {
  id: number
  ruleName: string
  ruleCode: string
  ruleType: RiskRuleType
  ruleLevel: RiskRuleLevel
  ruleStatus: RiskRuleStatus
  engineType: RuleEngineType
  ruleExpression: string
  ruleDescription?: string
  triggerCondition: string
  actionType: 'block' | 'warning' | 'review' | 'notify' | 'custom'
  actionConfig: string
  priority: number
  executionOrder: number
  hitCount: number
  lastHitTime?: string
  enabled: boolean
  creatorId?: number
  creatorName?: string
  createTime: string
  updateTime: string
}

/**
 * 风控规则列表响应
 */
export interface RiskRuleListResponse {
  list: RiskRule[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface RiskRuleQueryParams {
  page?: number
  pageSize?: number
  keyword?: string
  ruleType?: string
  ruleLevel?: string
  ruleStatus?: string
  engineType?: string
  enabled?: boolean
}

/**
 * 创建规则请求
 */
export interface CreateRiskRuleRequest {
  ruleName: string
  ruleCode: string
  ruleType: RiskRuleType
  ruleLevel: RiskRuleLevel
  ruleDescription?: string
  engineType?: RuleEngineType
  ruleExpression: string
  triggerCondition: string
  actionType: 'block' | 'warning' | 'review' | 'notify' | 'custom'
  actionConfig?: string
  priority?: number
  executionOrder?: number
}

/**
 * 更新规则请求
 */
export interface UpdateRiskRuleRequest {
  ruleName?: string
  ruleLevel?: RiskRuleLevel
  ruleDescription?: string
  ruleExpression?: string
  triggerCondition?: string
  actionType?: 'block' | 'warning' | 'review' | 'notify' | 'custom'
  actionConfig?: string
  priority?: number
  executionOrder?: number
}

/**
 * 规则引擎执行请求
 */
export interface RuleEngineExecuteRequest {
  ruleId?: number
  ruleCode?: string
  context: {
    userId?: number
    merchantId?: number
    orderId?: number
    amount?: number
    contentType?: string
    content?: string
    actionType?: string
    [key: string]: any
  }
  dryRun?: boolean
}

/**
 * 规则引擎执行结果
 */
export interface RuleEngineExecuteResult {
  executed: boolean
  hitRules: Array<{
    ruleId: number
    ruleName: string
    ruleCode: string
    ruleLevel: RiskRuleLevel
    hitReason: string
    actionType: string
    actionConfig: any
  }>
  riskScore: number
  riskLevel: RiskRuleLevel
  shouldBlock: boolean
  shouldReview: boolean
  warnings: string[]
  executionTime: number
}

/**
 * 规则命中统计
 */
export interface RuleHitStatistics {
  totalHits: number
  todayHits: number
  weekHits: number
  monthHits: number
  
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
    blockedCount: number
    warnedCount: number
  }>
  
  // 规则类型分布
  typeDistribution: Array<{
    type: RiskRuleType
    typeName: string
    hitCount: number
    percentage: number
  }>
}

/**
 * 获取规则列表
 * @param params 查询参数
 * @returns 规则列表
 */
export const getRiskRules = (params?: RiskRuleQueryParams) => {
  return request.get<RiskRuleListResponse>('/api/admin/risk-control/rules', { params })
}

/**
 * 获取规则详情
 * @param id 规则 ID
 * @returns 规则详情
 */
export const getRiskRule = (id: number) => {
  return request.get<RiskRule>(`/api/admin/risk-control/rules/${id}`)
}

/**
 * 创建规则
 * @param data 规则数据
 * @returns 创建的规则
 */
export const addRiskRule = (data: CreateRiskRuleRequest) => {
  return request.post<RiskRule>('/api/admin/risk-control/rules', data)
}

/**
 * 更新规则
 * @param id 规则 ID
 * @param data 规则数据
 * @returns 更新后的规则
 */
export const updateRiskRule = (id: number, data: UpdateRiskRuleRequest) => {
  return request.put<RiskRule>(`/api/admin/risk-control/rules/${id}`, data)
}

/**
 * 删除规则
 * @param id 规则 ID
 * @returns 删除结果
 */
export const deleteRiskRule = (id: number) => {
  return request.delete(`/api/admin/risk-control/rules/${id}`)
}

/**
 * 批量删除规则
 * @param ids 规则 ID 列表
 * @returns 删除结果
 */
export const batchDeleteRiskRules = (ids: number[]) => {
  return request.delete('/api/admin/risk-control/rules/batch', { data: { ids } })
}

/**
 * 启用规则
 * @param id 规则 ID
 * @returns 更新后的规则
 */
export const enableRiskRule = (id: number) => {
  return request.put<RiskRule>(`/api/admin/risk-control/rules/${id}/enable`)
}

/**
 * 禁用规则
 * @param id 规则 ID
 * @returns 更新后的规则
 */
export const disableRiskRule = (id: number) => {
  return request.put<RiskRule>(`/api/admin/risk-control/rules/${id}/disable`)
}

/**
 * 执行规则引擎
 * @param data 执行数据
 * @returns 执行结果
 */
export const executeRuleEngine = (data: RuleEngineExecuteRequest) => {
  return request.post<RuleEngineExecuteResult>('/api/admin/risk-control/rules/execute', data)
}

/**
 * 测试规则
 * @param id 规则 ID
 * @param testData 测试数据
 * @returns 测试结果
 */
export const testRiskRule = (id: number, testData: any) => {
  return request.post<{
    hit: boolean
    message: string
    actionResult?: any
  }>(`/api/admin/risk-control/rules/${id}/test`, testData)
}

/**
 * 获取规则命中统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getRuleHitStatistics = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RuleHitStatistics>('/api/admin/risk-control/rules/statistics', { params })
}

/**
 * 获取规则执行日志
 * @param ruleId 规则 ID
 * @param params 查询参数
 * @returns 执行日志列表
 */
export const getRuleExecutionLogs = (ruleId: number, params?: {
  page?: number
  pageSize?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    list: Array<{
      id: number
      ruleId: number
      ruleName: string
      executionTime: string
      executionResult: 'hit' | 'miss'
      context: string
      actionResult?: string
      executionTimeMs: number
    }>
    total: number
  }>(`/api/admin/risk-control/rules/${ruleId}/logs`, { params })
}

/**
 * 导出规则列表
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportRiskRules = (params?: RiskRuleQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/rules/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 导入规则
 * @param file 规则文件
 * @returns 导入结果
 */
export const importRiskRules = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<{
    total: number
    success: number
    failed: number
    failedRules: Array<{
      ruleName: string
      reason: string
    }>
  }>('/api/admin/risk-control/rules/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 复制规则
 * @param id 规则 ID
 * @returns 复制后的规则
 */
export const copyRiskRule = (id: number) => {
  return request.post<RiskRule>(`/api/admin/risk-control/rules/${id}/copy`)
}

/**
 * 获取规则类型列表
 * @returns 规则类型列表
 */
export const getRuleTypes = () => {
  return request.get<Array<{
    type: string
    typeName: string
    description: string
    count: number
  }>>('/api/admin/risk-control/rules/types')
}
