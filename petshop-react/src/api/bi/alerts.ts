import request from '../request'

export interface AlertRule {
  id: number
  ruleCode?: string
  ruleName: string
  ruleType?: string
  businessDomain?: string
  metricCode?: string
  conditionType?: string
  thresholdValue?: number
  thresholdMin?: number
  thresholdMax?: number
  comparisonPeriod?: string
  comparisonRatio?: number
  alertLevel?: string
  alertFrequency?: string
  checkInterval?: number
  effectiveTimeStart?: string
  effectiveTimeEnd?: string
  effectiveDays?: string
  notificationChannels?: string
  notificationRecipients?: string
  alertTemplate?: string
  callbackUrl?: string
  isActive?: boolean
  triggerCount?: number
  lastTriggerTime?: string
  description?: string
  createdBy?: number
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface AlertLog {
  id: number
  ruleId?: number
  alertCode?: string
  alertLevel?: string
  metricCode?: string
  metricValue?: number
  thresholdValue?: number
  alertContent?: string
  alertData?: string
  notificationStatus?: string
  notificationResult?: string
  isProcessed?: boolean
  processedBy?: number
  processedTime?: string
  processRemark?: string
  triggeredAt?: string
  createdAt?: string
  [key: string]: any
}

export type Alert = AlertLog
export type AlertHistory = AlertLog

interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [key: string]: any
}

export const getAlertRules = (params?: {
  current?: number
  size?: number
  alertLevel?: string
  isEnabled?: boolean
}) => request.get<PageResult<AlertRule>>('/api/admin/bi/alerts/rules', { params })

export const createAlertRule = (data: Partial<AlertRule>) =>
  request.post<AlertRule>('/api/admin/bi/alerts/rules', data)

export const updateAlertRule = (id: number, data: Partial<AlertRule>) =>
  request.put<AlertRule>(`/api/admin/bi/alerts/rules/${id}`, data)

export const deleteAlertRule = (id: number) =>
  request.delete(`/api/admin/bi/alerts/rules/${id}`)

export const testAlertRule = (id: number) =>
  request.post(`/api/admin/bi/alerts/test/${id}`)

export const getAlertLogs = (params?: {
  startDate?: string
  endDate?: string
  alertLevel?: string
  isHandled?: boolean
}) => request.get<AlertLog[]>('/api/admin/bi/alerts/logs', { params })

export const getAlertLogsPage = (params?: {
  current?: number
  size?: number
  startDate?: string
  endDate?: string
  alertLevel?: string
  isHandled?: boolean
}) => request.get<PageResult<AlertLog>>('/api/admin/bi/alerts/logs/page', { params })

export const handleAlertLog = (id: number, remark: string) =>
  request.post(`/api/admin/bi/alerts/logs/${id}/handle`, undefined, { params: { remark } })

export const triggerAlert = (ruleId: number, alertContent: string, alertData?: string) =>
  request.post(`/api/admin/bi/alerts/trigger/${ruleId}`, undefined, { params: { alertContent, alertData } })

export const getAlertStatistics = (params?: { startDate?: string; endDate?: string }) =>
  request.get<Record<string, any>>('/api/admin/bi/alerts/stats', { params })

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const acknowledgeAlert = (id: number, notes?: string) => {
  return request.put<Alert>(`/api/bi/alerts/${id}/acknowledge`, { notes })
}

export const batchAcknowledgeAlerts = (ids: number[]) => {
  return request.put<{ acknowledgedCount: number }>('/api/bi/alerts/batch/acknowledge', { ids })
}

export const batchResolveAlerts = (ids: number[], notes?: string) => {
  return request.put<{ resolvedCount: number }>('/api/bi/alerts/batch/resolve', { ids, notes })
}

export const createNotificationConfig = (data: Partial<AlertNotificationConfig>) => {
  return request.post<AlertNotificationConfig>('/api/bi/alerts/notification-configs', data)
}

export const deleteNotificationConfig = (id: number) => {
  return request.delete(`/api/bi/alerts/notification-configs/${id}`)
}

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

export const getAlertDetail = (id: number) => {
  return request.get<Alert>(`/api/bi/alerts/${id}`)
}

export const getAlertHistory = (alertId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: AlertHistory[]
  }>(`/api/bi/alerts/${alertId}/history`, { params })
}

export const getAlertRuleDetail = (id: number) => {
  return request.get<AlertRule>(`/api/bi/alerts/rules/${id}`)
}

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

export const getNotificationConfigDetail = (id: number) => {
  return request.get<AlertNotificationConfig>(`/api/bi/alerts/notification-configs/${id}`)
}

export const getNotificationConfigs = () => {
  return request.get<AlertNotificationConfig[]>('/api/bi/alerts/notification-configs')
}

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

export const resolveAlert = (id: number, notes?: string) => {
  return request.put<Alert>(`/api/bi/alerts/${id}/resolve`, { notes })
}

export const suppressAlert = (id: number, duration: number, reason: string) => {
  return request.put<Alert>(`/api/bi/alerts/${id}/suppress`, { duration, reason })
}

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

export const toggleAlertRule = (id: number, enabled: boolean) => {
  return request.put<AlertRule>(`/api/bi/alerts/rules/${id}/toggle`, { enabled })
}

export const updateNotificationConfig = (id: number, data: Partial<AlertNotificationConfig>) => {
  return request.put<AlertNotificationConfig>(`/api/bi/alerts/notification-configs/${id}`, data)
}
