import request from '../request'

/**
 * 预警类型
 */
export interface Alert {
  id: number
  type: 'revenue' | 'order' | 'inventory' | 'quality' | 'compliance' | 'system' | 'security'
  level: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  description?: string
  category: 'business' | 'technical' | 'security' | 'compliance'
  source: {
    type: string
    id?: number
    name?: string
  }
  metrics: {
    name: string
    currentValue: number
    threshold: number
    unit: string
  }[]
  relatedData?: Record<string, any>
  suggestedActions?: string[]
  status: 'active' | 'acknowledged' | 'resolved' | 'suppressed'
  acknowledgedAt?: string
  acknowledgedBy?: number
  acknowledgedByName?: string
  resolvedAt?: string
  resolvedBy?: number
  resolvedByName?: string
  resolutionNotes?: string
  createdAt: string
  updatedAt: string
  expiresAt?: string
}

/**
 * 预警规则类型
 */
export interface AlertRule {
  id: number
  name: string
  description?: string
  type: string
  category: string
  enabled: boolean
  conditions: AlertCondition[]
  actions: AlertAction[]
  schedule?: {
    enabled: boolean
    startTime: string
    endTime: string
    daysOfWeek: number[]
  }
  throttle?: {
    enabled: boolean
    window: number
    maxAlerts: number
  }
  createdAt: string
  updatedAt: string
  createdBy?: number
  createdByName?: string
}

/**
 * 预警条件类型
 */
export interface AlertCondition {
  metric: string
  operator: 'gt' | 'lt' | 'eq' | 'ne' | 'gte' | 'lte' | 'between' | 'percentage_change'
  threshold: number
  thresholdMax?: number
  duration?: number
  aggregation?: 'avg' | 'sum' | 'max' | 'min' | 'count'
}

/**
 * 预警行动类型
 */
export interface AlertAction {
  type: 'notification' | 'email' | 'sms' | 'webhook' | 'auto_resolve'
  config: Record<string, any>
}

/**
 * 预警历史记录类型
 */
export interface AlertHistory {
  id: number
  alertId: number
  alertTitle: string
  alertType: string
  level: string
  action: 'triggered' | 'acknowledged' | 'resolved' | 'suppressed' | 'escalated'
  performedBy?: number
  performedByName?: string
  notes?: string
  createdAt: string
}

/**
 * 预警通知配置类型
 */
export interface AlertNotificationConfig {
  id: number
  name: string
  channels: ('email' | 'sms' | 'in_app' | 'webhook')[]
  recipients: string[]
  alertTypes: string[]
  levels: string[]
  enabled: boolean
  quietHours?: {
    enabled: boolean
    startTime: string
    endTime: string
  }
  createdAt: string
  updatedAt: string
}

/**
 * 获取预警列表
 * @param params - 查询参数
 * @returns 预警列表
 */
export const getAlerts = (params?: {
  type?: 'revenue' | 'order' | 'inventory' | 'quality' | 'compliance' | 'system' | 'security'
  level?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'active' | 'acknowledged' | 'resolved' | 'suppressed'
  category?: 'business' | 'technical' | 'security' | 'compliance'
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: Alert[]
  }>('/api/bi/alerts', { params })
}

/**
 * 获取预警详情
 * @param id - 预警 ID
 * @returns 预警详情
 */
export const getAlertDetail = (id: number) => {
  return request.get<Alert>(`/api/bi/alerts/${id}`)
}

/**
 * 确认预警
 * @param id - 预警 ID
 * @param notes - 备注
 * @returns 操作结果
 */
export const acknowledgeAlert = (id: number, notes?: string) => {
  return request.put<Alert>(`/api/bi/alerts/${id}/acknowledge`, { notes })
}

/**
 * 解决预警
 * @param id - 预警 ID
 * @param notes - 解决备注
 * @returns 操作结果
 */
export const resolveAlert = (id: number, notes?: string) => {
  return request.put<Alert>(`/api/bi/alerts/${id}/resolve`, { notes })
}

/**
 * 抑制预警
 * @param id - 预警 ID
 * @param duration - 抑制时长（分钟）
 * @param reason - 抑制原因
 * @returns 操作结果
 */
export const suppressAlert = (id: number, duration: number, reason: string) => {
  return request.put<Alert>(`/api/bi/alerts/${id}/suppress`, { duration, reason })
}

/**
 * 批量确认预警
 * @param ids - 预警 ID 数组
 * @returns 操作结果
 */
export const batchAcknowledgeAlerts = (ids: number[]) => {
  return request.put<{ acknowledgedCount: number }>('/api/bi/alerts/batch/acknowledge', { ids })
}

/**
 * 批量解决预警
 * @param ids - 预警 ID 数组
 * @param notes - 解决备注
 * @returns 操作结果
 */
export const batchResolveAlerts = (ids: number[], notes?: string) => {
  return request.put<{ resolvedCount: number }>('/api/bi/alerts/batch/resolve', { ids, notes })
}

/**
 * 获取预警规则列表
 * @param params - 查询参数
 * @returns 预警规则列表
 */
export const getAlertRules = (params?: {
  type?: string
  category?: string
  enabled?: boolean
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AlertRule[]
  }>('/api/bi/alerts/rules', { params })
}

/**
 * 获取预警规则详情
 * @param id - 规则 ID
 * @returns 预警规则详情
 */
export const getAlertRuleDetail = (id: number) => {
  return request.get<AlertRule>(`/api/bi/alerts/rules/${id}`)
}

/**
 * 创建预警规则
 * @param data - 预警规则信息
 * @returns 创建的预警规则
 */
export const createAlertRule = (data: Partial<AlertRule>) => {
  return request.post<AlertRule>('/api/bi/alerts/rules', data)
}

/**
 * 更新预警规则
 * @param id - 规则 ID
 * @param data - 预警规则信息
 * @returns 更新后的预警规则
 */
export const updateAlertRule = (id: number, data: Partial<AlertRule>) => {
  return request.put<AlertRule>(`/api/bi/alerts/rules/${id}`, data)
}

/**
 * 删除预警规则
 * @param id - 规则 ID
 * @returns 删除结果
 */
export const deleteAlertRule = (id: number) => {
  return request.delete(`/api/bi/alerts/rules/${id}`)
}

/**
 * 启用/禁用预警规则
 * @param id - 规则 ID
 * @param enabled - 是否启用
 * @returns 更新后的预警规则
 */
export const toggleAlertRule = (id: number, enabled: boolean) => {
  return request.put<AlertRule>(`/api/bi/alerts/rules/${id}/toggle`, { enabled })
}

/**
 * 测试预警规则
 * @param id - 规则 ID
 * @returns 测试结果
 */
export const testAlertRule = (id: number) => {
  return request.post<{
    success: boolean
    message: string
    triggered: boolean
    evaluationResult: Record<string, any>
  }>(`/api/bi/alerts/rules/${id}/test`)
}

/**
 * 获取预警历史
 * @param alertId - 预警 ID
 * @param params - 查询参数
 * @returns 预警历史
 */
export const getAlertHistory = (alertId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AlertHistory[]
  }>(`/api/bi/alerts/${alertId}/history`, { params })
}

/**
 * 获取预警统计
 * @param params - 查询参数
 * @returns 预警统计数据
 */
export const getAlertStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalAlerts: number
    activeAlerts: number
    acknowledgedAlerts: number
    resolvedAlerts: number
    avgAcknowledgementTime: number
    avgResolutionTime: number
    byLevel: Array<{
      level: string
      count: number
      percentage: number
    }>
    byType: Array<{
      type: string
      count: number
      percentage: number
    }>
    byCategory: Array<{
      category: string
      count: number
      percentage: number
    }>
    byStatus: Array<{
      status: string
      count: number
      percentage: number
    }>
    byDay: Array<{
      date: string
      triggered: number
      acknowledged: number
      resolved: number
    }>
    topAlerts: Array<{
      id: number
      title: string
      count: number
      lastTriggered: string
    }>
  }>('/api/bi/alerts/statistics', { params })
}

/**
 * 获取实时预警监控
 * @returns 实时预警监控数据
 */
export const getRealtimeAlertMonitoring = () => {
  return request.get<{
    activeAlerts: number
    criticalAlerts: number
    highAlerts: number
    alertsLastHour: number
    alertsLast24Hours: number
    avgResponseTime: number
    topTypes: Array<{
      type: string
      count: number
    }>
    lastUpdated: string
  }>('/api/bi/alerts/monitoring/realtime')
}

/**
 * 获取预警通知配置列表
 * @returns 预警通知配置列表
 */
export const getNotificationConfigs = () => {
  return request.get<AlertNotificationConfig[]>('/api/bi/alerts/notification-configs')
}

/**
 * 获取预警通知配置详情
 * @param id - 配置 ID
 * @returns 预警通知配置详情
 */
export const getNotificationConfigDetail = (id: number) => {
  return request.get<AlertNotificationConfig>(`/api/bi/alerts/notification-configs/${id}`)
}

/**
 * 创建预警通知配置
 * @param data - 预警通知配置信息
 * @returns 创建的预警通知配置
 */
export const createNotificationConfig = (data: Partial<AlertNotificationConfig>) => {
  return request.post<AlertNotificationConfig>('/api/bi/alerts/notification-configs', data)
}

/**
 * 更新预警通知配置
 * @param id - 配置 ID
 * @param data - 预警通知配置信息
 * @returns 更新后的预警通知配置
 */
export const updateNotificationConfig = (id: number, data: Partial<AlertNotificationConfig>) => {
  return request.put<AlertNotificationConfig>(`/api/bi/alerts/notification-configs/${id}`, data)
}

/**
 * 删除预警通知配置
 * @param id - 配置 ID
 * @returns 删除结果
 */
export const deleteNotificationConfig = (id: number) => {
  return request.delete(`/api/bi/alerts/notification-configs/${id}`)
}

/**
 * 测试预警通知
 * @param configId - 配置 ID
 * @returns 测试结果
 */
export const testNotification = (configId: number) => {
  return request.post<{
    success: boolean
    message: string
    channels: Array<{
      channel: string
      success: boolean
      message?: string
    }>
  }>(`/api/bi/alerts/notification-configs/${configId}/test`)
}

/**
 * 导出预警列表
 * @param params - 导出参数
 * @returns 导出结果
 */
export const exportAlerts = (params?: {
  type?: string
  level?: string
  status?: string
  startDate?: string
  endDate?: string
  format?: 'excel' | 'csv' | 'pdf'
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>('/api/bi/alerts/export', params)
}
