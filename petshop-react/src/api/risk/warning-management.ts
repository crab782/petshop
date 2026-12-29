import request from '../request'

/**
 * 预警类型
 */
export type WarningType = 'transaction' | 'content' | 'qualification' | 'data' | 'security' | 'user' | 'merchant' | 'system'

/**
 * 预警级别
 */
export type WarningLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 预警状态
 */
export type WarningStatus = 'pending' | 'notified' | 'processing' | 'resolved' | 'ignored'

/**
 * 通知方式
 */
export type NotifyMethod = '站内信' | 'email' | 'sms' | 'webhook' | 'dingtalk' | 'wechat' | 'feishu'

/**
 * 预警配置
 */
export interface WarningConfig {
  id: number
  configName: string
  configCode: string
  warningType: WarningType
  warningName: string
  warningDescription?: string
  ruleExpression: string
  threshold: number
  thresholdOperator: '>' | '>=' | '<' | '<=' | '==' | '!='
  warningLevel: WarningLevel
  notifyMethods: NotifyMethod[]
  notifyReceivers: string[]
  notifyTemplate?: string
  enabled: boolean
  silentPeriod?: string
  repeatInterval?: number
  autoResolve: boolean
  resolveCondition?: string
  creatorId?: number
  creatorName?: string
  createTime: string
  updateTime: string
}

/**
 * 预警记录
 */
export interface WarningRecord {
  id: number
  warningConfigId: number
  warningConfigName: string
  warningType: WarningType
  warningName: string
  warningLevel: WarningLevel
  triggerValue: number
  threshold: number
  triggerData: string
  triggerSource?: string
  status: WarningStatus
  notified: boolean
  notifyTime?: string
  notifyResult?: string
  processorId?: number
  processorName?: string
  processResult?: string
  resolveTime?: string
  createTime: string
  updateTime: string
}

/**
 * 预警通知记录
 */
export interface WarningNotification {
  id: number
  warningRecordId: number
  warningId: number
  warningName: string
  notifyMethod: NotifyMethod
  receiver: string
  notifyContent: string
  notifyStatus: 'pending' | 'sending' | 'sent' | 'failed'
  failReason?: string
  sendTime?: string
  readTime?: string
  createTime: string
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  warningType?: string
  warningLevel?: string
  status?: string
  notifyMethod?: string
  startDate?: string
  endDate?: string
}

/**
 * 预警配置列表
 * @param params 查询参数
 * @returns 预警配置列表
 */
export const getWarningConfigList = (params?: PaginationParams) => {
  return request.get<WarningConfig[]>('/api/admin/risk/warning/config/list', { params })
}

/**
 * 预警配置详情
 * @param id 配置 ID
 * @returns 预警配置详情
 */
export const getWarningConfigDetail = (id: number) => {
  return request.get<WarningConfig>(`/api/admin/risk/warning/config/${id}`)
}

/**
 * 创建预警配置
 * @param data 配置数据
 * @returns 创建的配置
 */
export const createWarningConfig = (data: Partial<WarningConfig>) => {
  return request.post<WarningConfig>('/api/admin/risk/warning/config', data)
}

/**
 * 更新预警配置
 * @param id 配置 ID
 * @param data 配置数据
 * @returns 更新后的配置
 */
export const updateWarningConfig = (id: number, data: Partial<WarningConfig>) => {
  return request.put<WarningConfig>(`/api/admin/risk/warning/config/${id}`, data)
}

/**
 * 删除预警配置
 * @param id 配置 ID
 * @returns 删除结果
 */
export const deleteWarningConfig = (id: number) => {
  return request.delete(`/api/admin/risk/warning/config/${id}`)
}

/**
 * 批量删除预警配置
 * @param ids 配置 ID 列表
 * @returns 删除结果
 */
export const batchDeleteWarningConfigs = (ids: number[]) => {
  return request.delete('/api/admin/risk/warning/config/batch', { data: { ids } })
}

/**
 * 启用/禁用预警配置
 * @param id 配置 ID
 * @param enabled 是否启用
 * @returns 更新后的配置
 */
export const toggleWarningConfig = (id: number, enabled: boolean) => {
  return request.put<WarningConfig>(`/api/admin/risk/warning/config/${id}/toggle`, { enabled })
}

/**
 * 测试预警配置
 * @param id 配置 ID
 * @param testData 测试数据
 * @returns 测试结果
 */
export const testWarningConfig = (id: number, testData: any) => {
  return request.post<{
    triggered: boolean
    message: string
    notifyResult?: any
  }>(`/api/admin/risk/warning/config/${id}/test`, { testData })
}

/**
 * 预警记录列表
 * @param params 查询参数
 * @returns 预警记录列表
 */
export const getWarningRecordList = (params?: PaginationParams) => {
  return request.get<WarningRecord[]>('/api/admin/risk/warning/record/list', { params })
}

/**
 * 预警记录详情
 * @param id 记录 ID
 * @returns 预警记录详情
 */
export const getWarningRecordDetail = (id: number) => {
  return request.get<WarningRecord>(`/api/admin/risk/warning/record/${id}`)
}

/**
 * 处理预警记录
 * @param id 记录 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handleWarningRecord = (id: number, data: {
  status: WarningStatus
  processResult: string
}) => {
  return request.put<WarningRecord>(`/api/admin/risk/warning/record/${id}/handle`, data)
}

/**
 * 批量处理预警记录
 * @param ids 记录 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchHandleWarningRecords = (ids: number[], data: {
  status: WarningStatus
  processResult: string
}) => {
  return request.put('/api/admin/risk/warning/record/batch/handle', { ids, ...data })
}

/**
 * 标记预警记录为已通知
 * @param id 记录 ID
 * @returns 更新后的记录
 */
export const markWarningRecordAsNotified = (id: number) => {
  return request.put<WarningRecord>(`/api/admin/risk/warning/record/${id}/notify`)
}

/**
 * 预警通知记录列表
 * @param params 查询参数
 * @returns 预警通知记录列表
 */
export const getWarningNotificationList = (params?: {
  page?: number
  pageSize?: number
  warningId?: number
  notifyMethod?: string
  notifyStatus?: string
  receiver?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<WarningNotification[]>('/api/admin/risk/warning/notification/list', { params })
}

/**
 * 预警通知记录详情
 * @param id 记录 ID
 * @returns 预警通知记录详情
 */
export const getWarningNotificationDetail = (id: number) => {
  return request.get<WarningNotification>(`/api/admin/risk/warning/notification/${id}`)
}

/**
 * 重新发送预警通知
 * @param id 记录 ID
 * @returns 发送结果
 */
export const resendWarningNotification = (id: number) => {
  return request.post<WarningNotification>(`/api/admin/risk/warning/notification/${id}/resend`)
}

/**
 * 批量发送预警通知
 * @param recordIds 预警记录 ID 列表
 * @param notifyMethods 通知方式列表
 * @returns 发送结果
 */
export const batchSendWarningNotifications = (recordIds: number[], notifyMethods: NotifyMethod[]) => {
  return request.post('/api/admin/risk/warning/notification/batch/send', {
    recordIds,
    notifyMethods
  })
}

/**
 * 标记预警通知为已读
 * @param id 记录 ID
 * @returns 更新后的记录
 */
export const markNotificationAsRead = (id: number) => {
  return request.put<WarningNotification>(`/api/admin/risk/warning/notification/${id}/read`)
}

/**
 * 批量标记预警通知为已读
 * @param ids 记录 ID 列表
 * @returns 处理结果
 */
export const batchMarkNotificationsAsRead = (ids: number[]) => {
  return request.put('/api/admin/risk/warning/notification/batch/read', { ids })
}

/**
 * 预警配置统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getWarningConfigStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalConfigs: number
    enabledConfigs: number
    disabledConfigs: number
    warningTypeDistribution: Record<string, number>
    warningLevelDistribution: Record<string, number>
    topTriggeredConfigs: Array<{
      configId: number
      configName: string
      triggerCount: number
    }>
  }>('/api/admin/risk/warning/config-statistics', { params })
}

/**
 * 预警记录统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getWarningRecordStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalRecords: number
    pendingRecords: number
    notifiedRecords: number
    resolvedRecords: number
    ignoredRecords: number
    warningLevelDistribution: Record<string, number>
    warningTypeDistribution: Record<string, number>
    statusDistribution: Record<string, number>
    trendData: Array<{
      date: string
      count: number
    }>
    hourlyDistribution: Array<{
      hour: number
      count: number
    }>
  }>('/api/admin/risk/warning/record-statistics', { params })
}

/**
 * 预警通知统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getWarningNotificationStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalNotifications: number
    sentNotifications: number
    failedNotifications: number
    readNotifications: number
    notifyMethodDistribution: Record<string, number>
    avgSendTime: number
    successRate: number
    readRate: number
  }>('/api/admin/risk/warning/notification-statistics', { params })
}

/**
 * 导出预警记录
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportWarningRecords = (params?: {
  warningType?: string
  warningLevel?: string
  status?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<Blob>('/api/admin/risk/warning/record/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 导出预警配置
 * @param ids 配置 ID 列表（可选）
 * @returns 导出的文件
 */
export const exportWarningConfigs = (ids?: number[]) => {
  return request.get<Blob>('/api/admin/risk/warning/config/export', {
    params: { ids },
    responseType: 'blob'
  })
}
