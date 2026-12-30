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
