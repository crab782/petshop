import request from '../request'

/**
 * 交易风险类型
 */
export interface TransactionRisk {
  id: number
  orderNo: string
  userId: number
  userName: string
  merchantId: number
  merchantName: string
  riskType: 'brush_order' | 'malicious' | 'abnormal_payment' | 'frequent_cancel' | 'other'
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  riskDescription: string
  riskScore: number
  status: 'pending' | 'investigating' | 'handled' | 'ignored'
  handleResult?: string
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
  updateTime: string
}

/**
 * 刷单检测记录
 */
export interface BrushOrderRecord {
  id: number
  userId: number
  userName: string
  orderId: number
  orderNo: string
  merchantId: number
  merchantName: string
  detectReason: string
  detectScore: number
  evidence: string
  status: 'pending' | 'confirmed' | 'rejected'
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
}

/**
 * 恶意订单记录
 */
export interface MaliciousOrderRecord {
  id: number
  orderId: number
  orderNo: string
  userId: number
  userName: string
  merchantId: number
  merchantName: string
  maliciousType: 'fraud' | 'chargeback' | 'false_complaint' | 'malicious_review' | 'other'
  description: string
  evidence: string
  status: 'pending' | 'confirmed' | 'rejected'
  handleResult?: string
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
}

/**
 * 交易预警配置
 */
export interface TradeWarningConfig {
  id: number
  warningType: string
  warningName: string
  ruleExpression: string
  threshold: number
  warningLevel: 'low' | 'medium' | 'high'
  notifyMethod: string
  enabled: boolean
  description?: string
  createTime: string
  updateTime: string
}

/**
 * 交易预警记录
 */
export interface TradeWarningRecord {
  id: number
  warningConfigId: number
  warningType: string
  triggerValue: number
  threshold: number
  warningLevel: 'low' | 'medium' | 'high'
  relatedData: string
  status: 'unread' | 'read' | 'handled'
  handleResult?: string
  handlerId?: number
  handlerName?: string
  handleTime?: string
  createTime: string
}

/**
 * 交易风险统计
 */
export interface TransactionRiskStatistics {
  totalRisks: number
  pendingRisks: number
  investigatingRisks: number
  handledRisks: number
  todayRisks: number
  weekRisks: number
  monthRisks: number
  riskTypeDistribution: Record<string, number>
  riskLevelDistribution: Record<string, number>
  trendData: Array<{
    date: string
    count: number
  }>
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
  riskType?: string
  riskLevel?: string
  startDate?: string
  endDate?: string
}

/**
 * 交易风险列表
 * @param params 查询参数
 * @returns 交易风险列表
 */
export const getTransactionRiskList = (params?: PaginationParams) => {
  return request.get<TransactionRisk[]>('/api/admin/risk/transaction/list', { params })
}

/**
 * 交易风险详情
 * @param id 风险 ID
 * @returns 交易风险详情
 */
export const getTransactionRiskDetail = (id: number) => {
  return request.get<TransactionRisk>(`/api/admin/risk/transaction/${id}`)
}

/**
 * 处理交易风险
 * @param id 风险 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handleTransactionRisk = (id: number, data: {
  handleResult: string
  status: 'handled' | 'ignored'
}) => {
  return request.put<TransactionRisk>(`/api/admin/risk/transaction/${id}/handle`, data)
}

/**
 * 刷单检测列表
 * @param params 查询参数
 * @returns 刷单检测记录列表
 */
export const getBrushOrderList = (params?: PaginationParams) => {
  return request.get<BrushOrderRecord[]>('/api/admin/risk/transaction/brush-order/list', { params })
}

/**
 * 确认刷单
 * @param id 记录 ID
 * @returns 处理结果
 */
export const confirmBrushOrder = (id: number) => {
  return request.put<BrushOrderRecord>(`/api/admin/risk/transaction/brush-order/${id}/confirm`)
}

/**
 * 拒绝刷单
 * @param id 记录 ID
 * @param reason 拒绝原因
 * @returns 处理结果
 */
export const rejectBrushOrder = (id: number, reason: string) => {
  return request.put<BrushOrderRecord>(`/api/admin/risk/transaction/brush-order/${id}/reject`, { reason })
}

/**
 * 恶意订单列表
 * @param params 查询参数
 * @returns 恶意订单记录列表
 */
export const getMaliciousOrderList = (params?: PaginationParams) => {
  return request.get<MaliciousOrderRecord[]>('/api/admin/risk/transaction/malicious-order/list', { params })
}

/**
 * 确认恶意订单
 * @param id 记录 ID
 * @param data 确认数据
 * @returns 处理结果
 */
export const confirmMaliciousOrder = (id: number, data: {
  handleResult: string
}) => {
  return request.put<MaliciousOrderRecord>(`/api/admin/risk/transaction/malicious-order/${id}/confirm`, data)
}

/**
 * 拒绝恶意订单
 * @param id 记录 ID
 * @param reason 拒绝原因
 * @returns 处理结果
 */
export const rejectMaliciousOrder = (id: number, reason: string) => {
  return request.put<MaliciousOrderRecord>(`/api/admin/risk/transaction/malicious-order/${id}/reject`, { reason })
}

/**
 * 交易预警配置列表
 * @returns 预警配置列表
 */
export const getTradeWarningConfigs = () => {
  return request.get<TradeWarningConfig[]>('/api/admin/risk/transaction/warning-config/list')
}

/**
 * 创建交易预警配置
 * @param data 预警配置数据
 * @returns 创建的预警配置
 */
export const createTradeWarningConfig = (data: Partial<TradeWarningConfig>) => {
  return request.post<TradeWarningConfig>('/api/admin/risk/transaction/warning-config', data)
}

/**
 * 更新交易预警配置
 * @param id 配置 ID
 * @param data 配置数据
 * @returns 更新后的配置
 */
export const updateTradeWarningConfig = (id: number, data: Partial<TradeWarningConfig>) => {
  return request.put<TradeWarningConfig>(`/api/admin/risk/transaction/warning-config/${id}`, data)
}

/**
 * 删除交易预警配置
 * @param id 配置 ID
 * @returns 删除结果
 */
export const deleteTradeWarningConfig = (id: number) => {
  return request.delete(`/api/admin/risk/transaction/warning-config/${id}`)
}

/**
 * 启用/禁用交易预警配置
 * @param id 配置 ID
 * @param enabled 是否启用
 * @returns 更新后的配置
 */
export const toggleTradeWarningConfig = (id: number, enabled: boolean) => {
  return request.put<TradeWarningConfig>(`/api/admin/risk/transaction/warning-config/${id}/toggle`, { enabled })
}

/**
 * 交易预警记录列表
 * @param params 查询参数
 * @returns 预警记录列表
 */
export const getTradeWarningRecords = (params?: PaginationParams) => {
  return request.get<TradeWarningRecord[]>('/api/admin/risk/transaction/warning-record/list', { params })
}

/**
 * 标记预警记录为已读
 * @param id 记录 ID
 * @returns 更新后的记录
 */
export const markWarningRecordAsRead = (id: number) => {
  return request.put<TradeWarningRecord>(`/api/admin/risk/transaction/warning-record/${id}/read`)
}

/**
 * 处理预警记录
 * @param id 记录 ID
 * @param data 处理数据
 * @returns 更新后的记录
 */
export const handleWarningRecord = (id: number, data: {
  handleResult: string
}) => {
  return request.put<TradeWarningRecord>(`/api/admin/risk/transaction/warning-record/${id}/handle`, data)
}

/**
 * 交易风险统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getTransactionRiskStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<TransactionRiskStatistics>('/api/admin/risk/transaction/statistics', { params })
}
