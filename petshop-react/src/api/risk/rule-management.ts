import request from '../request'

/**
 * 风控规则类型
 */
export type RiskRuleType = 'transaction' | 'content' | 'qualification' | 'data' | 'security' | 'user' | 'merchant' | 'other'

/**
 * 风控规则级别
 */
export type RiskRuleLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 规则执行动作
 */
export type RuleAction = 'notify' | 'block' | 'review' | 'limit' | 'ban' | 'custom'

/**
 * 风控规则
 */
export interface RiskRule {
  id: number
  ruleName: string
  ruleCode: string
  ruleType: RiskRuleType
  ruleDescription?: string
  ruleExpression: string
  ruleCondition: string
  ruleAction: RuleAction
  actionConfig?: string
  riskLevel: RiskRuleLevel
  priority: number
  enabled: boolean
  testMode: boolean
  hitCount: number
  lastHitTime?: string
  effectiveDate?: string
  expiryDate?: string
  creatorId?: number
  creatorName?: string
  createTime: string
  updateTime: string
}

/**
 * 风控模型类型
 */
export type RiskModelType = 'score' | 'machine_learning' | 'rule_engine' | 'hybrid'

/**
 * 风控模型状态
 */
export type RiskModelStatus = 'draft' | 'testing' | 'active' | 'inactive' | 'deprecated'

/**
 * 风控模型
 */
export interface RiskModel {
  id: number
  modelName: string
  modelCode: string
  modelType: RiskModelType
  modelDescription?: string
  modelVersion: string
  modelConfig: string
  modelStatus: RiskModelStatus
  accuracy?: number
  precision?: number
  recall?: number
  f1Score?: number
  trainingDataCount?: number
  testResult?: string
  deploymentInfo?: string
  creatorId?: number
  creatorName?: string
  createTime: string
  updateTime: string
}

/**
 * 规则测试结果
 */
export interface RuleTestResult {
  ruleId: number
  ruleName: string
  testData: any
  expectedResult: boolean
  actualResult: boolean
  action: RuleAction
  executionTime: number
  message?: string
}

/**
 * 模型测试结果
 */
export interface ModelTestResult {
  modelId: number
  modelName: string
  testDataCount: number
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  confusionMatrix?: {
    tp: number
    tn: number
    fp: number
    fn: number
  }
  rocCurve?: Array<{
    threshold: number
    tpr: number
    fpr: number
  }>
  testTime: number
  testMessage?: string
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  ruleType?: string
  enabled?: boolean
  modelType?: string
  modelStatus?: string
}

/**
 * 风控规则列表
 * @param params 查询参数
 * @returns 风控规则列表
 */
export const getRiskRuleList = (params?: PaginationParams) => {
  return request.get<RiskRule[]>('/api/admin/risk/rule/list', { params })
}

/**
 * 风控规则详情
 * @param id 规则 ID
 * @returns 风控规则详情
 */
export const getRiskRuleDetail = (id: number) => {
  return request.get<RiskRule>(`/api/admin/risk/rule/${id}`)
}

/**
 * 创建风控规则
 * @param data 规则数据
 * @returns 创建的规则
 */
export const createRiskRule = (data: Partial<RiskRule>) => {
  return request.post<RiskRule>('/api/admin/risk/rule', data)
}

/**
 * 更新风控规则
 * @param id 规则 ID
 * @param data 规则数据
 * @returns 更新后的规则
 */
export const updateRiskRule = (id: number, data: Partial<RiskRule>) => {
  return request.put<RiskRule>(`/api/admin/risk/rule/${id}`, data)
}

/**
 * 删除风控规则
 * @param id 规则 ID
 * @returns 删除结果
 */
export const deleteRiskRule = (id: number) => {
  return request.delete(`/api/admin/risk/rule/${id}`)
}

/**
 * 批量删除风控规则
 * @param ids 规则 ID 列表
 * @returns 删除结果
 */
export const batchDeleteRiskRules = (ids: number[]) => {
  return request.delete('/api/admin/risk/rule/batch', { data: { ids } })
}

/**
 * 启用/禁用风控规则
 * @param id 规则 ID
 * @param enabled 是否启用
 * @returns 更新后的规则
 */
export const toggleRiskRule = (id: number, enabled: boolean) => {
  return request.put<RiskRule>(`/api/admin/risk/rule/${id}/toggle`, { enabled })
}

/**
 * 设置规则测试模式
 * @param id 规则 ID
 * @param testMode 是否测试模式
 * @returns 更新后的规则
 */
export const setRuleTestMode = (id: number, testMode: boolean) => {
  return request.put<RiskRule>(`/api/admin/risk/rule/${id}/test-mode`, { testMode })
}

/**
 * 测试风控规则
 * @param id 规则 ID
 * @param testData 测试数据
 * @returns 测试结果
 */
export const testRiskRule = (id: number, testData: any) => {
  return request.post<RuleTestResult>(`/api/admin/risk/rule/${id}/test`, { testData })
}

/**
 * 批量测试风控规则
 * @param ids 规则 ID 列表
 * @param testData 测试数据
 * @returns 测试结果列表
 */
export const batchTestRiskRules = (ids: number[], testData: any) => {
  return request.post<RuleTestResult[]>('/api/admin/risk/rule/batch/test', { ids, testData })
}

/**
 * 风控模型列表
 * @param params 查询参数
 * @returns 风控模型列表
 */
export const getRiskModelList = (params?: PaginationParams) => {
  return request.get<RiskModel[]>('/api/admin/risk/model/list', { params })
}

/**
 * 风控模型详情
 * @param id 模型 ID
 * @returns 风控模型详情
 */
export const getRiskModelDetail = (id: number) => {
  return request.get<RiskModel>(`/api/admin/risk/model/${id}`)
}

/**
 * 创建风控模型
 * @param data 模型数据
 * @returns 创建的模型
 */
export const createRiskModel = (data: Partial<RiskModel>) => {
  return request.post<RiskModel>('/api/admin/risk/model', data)
}

/**
 * 更新风控模型
 * @param id 模型 ID
 * @param data 模型数据
 * @returns 更新后的模型
 */
export const updateRiskModel = (id: number, data: Partial<RiskModel>) => {
  return request.put<RiskModel>(`/api/admin/risk/model/${id}`, data)
}

/**
 * 删除风控模型
 * @param id 模型 ID
 * @returns 删除结果
 */
export const deleteRiskModel = (id: number) => {
  return request.delete(`/api/admin/risk/model/${id}`)
}

/**
 * 更新风控模型状态
 * @param id 模型 ID
 * @param status 模型状态
 * @returns 更新后的模型
 */
export const updateRiskModelStatus = (id: number, status: RiskModelStatus) => {
  return request.put<RiskModel>(`/api/admin/risk/model/${id}/status`, { status })
}

/**
 * 训练风控模型
 * @param id 模型 ID
 * @param trainingData 训练数据配置
 * @returns 训练结果
 */
export const trainRiskModel = (id: number, trainingData: {
  dataSource: string
  features: string[]
  targetVariable: string
  testSplitRatio?: number
}) => {
  return request.post<RiskModel>(`/api/admin/risk/model/${id}/train`, trainingData)
}

/**
 * 测试风控模型
 * @param id 模型 ID
 * @param testData 测试数据
 * @returns 测试结果
 */
export const testRiskModel = (id: number, testData: any) => {
  return request.post<ModelTestResult>(`/api/admin/risk/model/${id}/test`, { testData })
}

/**
 * 部署风控模型
 * @param id 模型 ID
 * @param deploymentConfig 部署配置
 * @returns 部署结果
 */
export const deployRiskModel = (id: number, deploymentConfig: {
  environment: 'test' | 'production'
  version?: string
  rollbackVersion?: string
}) => {
  return request.post<RiskModel>(`/api/admin/risk/model/${id}/deploy`, deploymentConfig)
}

/**
 * 回滚风控模型
 * @param id 模型 ID
 * @param targetVersion 目标版本
 * @returns 回滚结果
 */
export const rollbackRiskModel = (id: number, targetVersion: string) => {
  return request.post<RiskModel>(`/api/admin/risk/model/${id}/rollback`, { targetVersion })
}

/**
 * 获取规则统计信息
 * @param params 统计参数
 * @returns 统计数据
 */
export const getRuleStatistics = (params?: {
  startDate?: string
  endDate?: string
  ruleType?: string
}) => {
  return request.get<{
    totalRules: number
    enabledRules: number
    disabledRules: number
    testModeRules: number
    ruleTypeDistribution: Record<string, number>
    ruleLevelDistribution: Record<string, number>
    topHitRules: Array<{
      ruleId: number
      ruleName: string
      hitCount: number
    }>
    trendData: Array<{
      date: string
      hitCount: number
    }>
  }>('/api/admin/risk/rule/statistics', { params })
}

/**
 * 获取模型统计信息
 * @param params 统计参数
 * @returns 统计数据
 */
export const getModelStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalModels: number
    activeModels: number
    testingModels: number
    draftModels: number
    modelTypeDistribution: Record<string, number>
    avgAccuracy: number
    avgPrecision: number
    avgRecall: number
    avgF1Score: number
  }>('/api/admin/risk/model/statistics', { params })
}

/**
 * 导出规则配置
 * @param ids 规则 ID 列表（可选，不传则导出所有）
 * @returns 导出的文件
 */
export const exportRiskRules = (ids?: number[]) => {
  return request.get<Blob>('/api/admin/risk/rule/export', {
    params: { ids },
    responseType: 'blob'
  })
}

/**
 * 导入规则配置
 * @param file 文件对象
 * @returns 导入结果
 */
export const importRiskRules = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<{ success: number; failed: number }>('/api/admin/risk/rule/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
