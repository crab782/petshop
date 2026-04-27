import request from './request'

/**
 * 刷单记录状态
 */
export type BrushOrderStatus = 'pending' | 'confirmed' | 'false_positive' | 'ignored'

/**
 * 风险级别
 */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 刷单记录
 */
export interface BrushOrder {
  id: number
  orderNo: string
  userId: number
  userName: string
  userType: 'user' | 'merchant'
  merchantId?: number
  merchantName?: string
  orderId?: number
  orderType: 'appointment' | 'product'
  amount: number
  riskScore: number
  riskLevel: RiskLevel
  riskReasons: string[]
  suspiciousBehaviors: Array<{
    behaviorType: string
    behaviorName: string
    description: string
    weight: number
  }>
  status: BrushOrderStatus
  processorId?: number
  processorName?: string
  processResult?: string
  processTime?: string
  createTime: string
  updateTime: string
}

/**
 * 刷单记录列表响应
 */
export interface BrushOrderListResponse {
  list: BrushOrder[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface BrushOrderQueryParams {
  page?: number
  pageSize?: number
  orderNo?: string
  userId?: number
  merchantId?: number
  orderType?: string
  status?: string
  riskLevel?: string
  minRiskScore?: number
  startDate?: string
  endDate?: string
}

/**
 * 确认刷单请求
 */
export interface ConfirmBrushOrderRequest {
  processResult: string
  penalty?: {
    type: 'warning' | 'restrict' | 'ban' | 'fine'
    description: string
    duration?: number
    amount?: number
  }
  notifyUser?: boolean
}

/**
 * 标记误报请求
 */
export interface MarkAsFalsePositiveRequest {
  reason: string
  addToWhitelist?: boolean
  notifyUser?: boolean
}

/**
 * 用户风险评分
 */
export interface UserRiskScore {
  userId: number
  userName: string
  userType: 'user' | 'merchant'
  riskScore: number
  riskLevel: RiskLevel
  scoreComponents: Array<{
    component: string
    componentName: string
    score: number
    weight: number
  }>
  riskFactors: string[]
  lastRiskTime?: string
  riskTrend: 'up' | 'down' | 'stable'
  updateTime: string
}

/**
 * 刷单行为统计
 */
export interface BrushOrderStatistics {
  totalBrushOrders: number
  todayBrushOrders: number
  pendingBrushOrders: number
  confirmedBrushOrders: number
  falsePositiveBrushOrders: number
  
  // 风险级别分布
  riskLevelDistribution: Record<string, number>
  
  // 状态分布
  statusDistribution: Record<string, number>
  
  // 趋势数据
  trendData: Array<{
    date: string
    totalCount: number
    confirmedCount: number
    falsePositiveCount: number
  }>
  
  // 常见刷单行为 TOP10
  topBehaviors: Array<{
    behaviorType: string
    behaviorName: string
    count: number
    percentage: number
  }>
}

/**
 * 获取刷单记录列表
 * @param params 查询参数
 * @returns 刷单记录列表
 */
export const getBrushOrders = (params?: BrushOrderQueryParams) => {
  return request.get<BrushOrderListResponse>('/api/admin/risk-control/brush-orders', { params })
}

/**
 * 获取刷单记录详情
 * @param id 刷单记录 ID
 * @returns 刷单记录详情
 */
export const getBrushOrderDetail = (id: number) => {
  return request.get<BrushOrder>(`/api/admin/risk-control/brush-orders/${id}`)
}

/**
 * 确认刷单
 * @param id 刷单记录 ID
 * @param data 确认数据
 * @returns 处理结果
 */
export const confirmBrushOrder = (id: number, data: ConfirmBrushOrderRequest) => {
  return request.post<BrushOrder>(`/api/admin/risk-control/brush-orders/${id}/confirm`, data)
}

/**
 * 标记误报
 * @param id 刷单记录 ID
 * @param data 标记数据
 * @returns 处理结果
 */
export const markAsFalsePositive = (id: number, data: MarkAsFalsePositiveRequest) => {
  return request.post<BrushOrder>(`/api/admin/risk-control/brush-orders/${id}/false-positive`, data)
}

/**
 * 忽略刷单记录
 * @param id 刷单记录 ID
 * @param reason 忽略原因
 * @returns 处理结果
 */
export const ignoreBrushOrder = (id: number, reason: string) => {
  return request.post<BrushOrder>(`/api/admin/risk-control/brush-orders/${id}/ignore`, { reason })
}

/**
 * 获取用户风险评分
 * @param userId 用户 ID
 * @returns 用户风险评分
 */
export const getUserRiskScore = (userId: number) => {
  return request.get<UserRiskScore>(`/api/admin/risk-control/users/${userId}/risk-score`)
}

/**
 * 批量处理刷单记录
 * @param ids 刷单记录 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchProcessBrushOrders = (ids: number[], data: {
  status: BrushOrderStatus
  processResult: string
}) => {
  return request.post('/api/admin/risk-control/brush-orders/batch/process', { ids, ...data })
}

/**
 * 获取刷单统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getBrushOrderStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<BrushOrderStatistics>('/api/admin/risk-control/brush-orders/statistics', { params })
}

/**
 * 导出刷单记录
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportBrushOrders = (params?: BrushOrderQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/brush-orders/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 获取高风险用户列表
 * @param params 查询参数
 * @returns 高风险用户列表
 */
export const getHighRiskUsers = (params?: {
  page?: number
  pageSize?: number
  minRiskScore?: number
  userType?: 'user' | 'merchant'
}) => {
  return request.get<{
    list: Array<{
      userId: number
      userName: string
      userType: 'user' | 'merchant'
      riskScore: number
      riskLevel: RiskLevel
      riskFactors: string[]
      brushOrderCount: number
      lastRiskTime: string
    }>
    total: number
  }>('/api/admin/risk-control/users/high-risk', { params })
}

/**
 * 添加用户到白名单
 * @param userId 用户 ID
 * @param reason 白名单原因
 * @param expireTime 过期时间（可选，永久则为空）
 * @returns 处理结果
 */
export const addUserToWhitelist = (userId: number, reason: string, expireTime?: string) => {
  return request.post(`/api/admin/risk-control/users/${userId}/whitelist`, { reason, expireTime })
}

/**
 * 从白名单移除用户
 * @param userId 用户 ID
 * @returns 处理结果
 */
export const removeUserFromWhitelist = (userId: number) => {
  return request.delete(`/api/admin/risk-control/users/${userId}/whitelist`)
}

/**
 * 获取用户白名单列表
 * @param params 查询参数
 * @returns 白名单列表
 */
export const getUserWhitelist = (params?: {
  page?: number
  pageSize?: number
  userType?: 'user' | 'merchant'
}) => {
  return request.get<{
    list: Array<{
      userId: number
      userName: string
      userType: 'user' | 'merchant'
      reason: string
      addedBy: number
      addedByName: string
      addTime: string
      expireTime?: string
    }>
    total: number
  }>('/api/admin/risk-control/users/whitelist', { params })
}
