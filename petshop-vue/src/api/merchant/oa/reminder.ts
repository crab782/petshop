import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 提醒类型
 */
export type ReminderType = 'approval' | 'task' | 'meeting' | 'document' | 'system' | 'other'

/**
 * 提醒优先级
 */
export type ReminderPriority = 'low' | 'medium' | 'high' | 'urgent'

/**
 * 提醒状态
 */
export type ReminderStatus = 'unread' | 'read' | 'archived'

/**
 * 提醒信息
 */
export interface Reminder {
  id: number
  userId: number
  type: ReminderType
  typeName: string
  priority: ReminderPriority
  priorityName: string
  title: string
  content: string
  relatedType?: string
  relatedId?: number
  relatedTitle?: string
  relatedUrl?: string
  status: ReminderStatus
  isRead: boolean
  readAt?: string
  archivedAt?: string
  expireAt?: string
  createdAt: string
}

/**
 * 提醒设置
 */
export interface ReminderSettings {
  id: number
  userId: number
  approvalEnabled: boolean
  taskEnabled: boolean
  meetingEnabled: boolean
  documentEnabled: boolean
  systemEnabled: boolean
  emailEnabled: boolean
  smsEnabled: boolean
  pushEnabled: boolean
  quietModeEnabled: boolean
  quietModeStart: string
  quietModeEnd: string
}

/**
 * 提醒统计
 */
export interface ReminderStats {
  total: number
  unread: number
  read: number
  archived: number
  expired: number
  byType: {
    type: string
    typeName: string
    total: number
    unread: number
  }[]
  byPriority: {
    priority: string
    priorityName: string
    total: number
    unread: number
  }[]
}

// ==================== 查询参数类型 ====================

export interface ReminderQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  priority?: string
  isRead?: boolean
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface ReminderListParams {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  isRead?: boolean
  keyword?: string
}

// ==================== 响应类型 ====================

export interface ReminderListResponse {
  total: number
  data: Reminder[]
  totalPages: number
  pageSize: number
  page: number
}

export interface UnreadCountResponse {
  total: number
  byType: {
    type: string
    count: number
  }[]
}

// ==================== 提醒管理 API ====================

/**
 * 获取提醒列表
 * @param params 查询参数
 * @returns 提醒列表和分页信息
 */
export const getReminderList = (params?: ReminderListParams) => {
  return request.get<ReminderListResponse>('/api/merchant/oa/reminders', { params })
}

/**
 * 获取提醒详情
 * @param id 提醒 ID
 * @returns 提醒详情
 */
export const getReminderDetail = (id: number) => {
  return request.get<Reminder>(`/api/merchant/oa/reminders/${id}`)
}

/**
 * 获取未读提醒数量
 * @returns 未读提醒数量
 */
export const getUnreadCount = () => {
  return request.get<UnreadCountResponse>('/api/merchant/oa/reminders/unread-count')
}

/**
 * 获取未读提醒列表
 * @param params 查询参数
 * @returns 未读提醒列表
 */
export const getUnreadReminders = (params?: ReminderListParams) => {
  return request.get<ReminderListResponse>('/api/merchant/oa/reminders/unread', { params })
}

/**
 * 标记提醒为已读
 * @param id 提醒 ID
 * @returns 操作结果
 */
export const markAsRead = (id: number) => {
  return request.post(`/api/merchant/oa/reminders/${id}/read`)
}

/**
 * 批量标记提醒为已读
 * @param ids 提醒 ID 数组
 * @returns 操作结果
 */
export const batchMarkAsRead = (ids: number[]) => {
  return request.post('/api/merchant/oa/reminders/batch-read', { ids })
}

/**
 * 标记所有提醒为已读
 * @returns 操作结果
 */
export const markAllAsRead = () => {
  return request.post('/api/merchant/oa/reminders/read-all')
}

/**
 * 归档提醒
 * @param id 提醒 ID
 * @returns 操作结果
 */
export const archiveReminder = (id: number) => {
  return request.post(`/api/merchant/oa/reminders/${id}/archive`)
}

/**
 * 批量归档提醒
 * @param ids 提醒 ID 数组
 * @returns 操作结果
 */
export const batchArchiveReminders = (ids: number[]) => {
  return request.post('/api/merchant/oa/reminders/batch-archive', { ids })
}

/**
 * 删除提醒
 * @param id 提醒 ID
 * @returns 操作结果
 */
export const deleteReminder = (id: number) => {
  return request.delete(`/api/merchant/oa/reminders/${id}`)
}

/**
 * 批量删除提醒
 * @param ids 提醒 ID 数组
 * @returns 操作结果
 */
export const batchDeleteReminders = (ids: number[]) => {
  return request.delete('/api/merchant/oa/reminders/batch', { data: { ids } })
}

/**
 * 清除已读提醒
 * @returns 操作结果
 */
export const clearReadReminders = () => {
  return request.delete('/api/merchant/oa/reminders/read')
}

/**
 * 清除已归档提醒
 * @returns 操作结果
 */
export const clearArchivedReminders = () => {
  return request.delete('/api/merchant/oa/reminders/archived')
}

/**
 * 获取已归档提醒列表
 * @param params 查询参数
 * @returns 已归档提醒列表
 */
export const getArchivedReminders = (params?: ReminderListParams) => {
  return request.get<ReminderListResponse>('/api/merchant/oa/reminders/archived', { params })
}

// ==================== 提醒设置 API ====================

/**
 * 获取提醒设置
 * @returns 提醒设置
 */
export const getReminderSettings = () => {
  return request.get<ReminderSettings>('/api/merchant/oa/reminders/settings')
}

/**
 * 更新提醒设置
 * @param data 提醒设置
 * @returns 更新后的设置
 */
export const updateReminderSettings = (data: Partial<ReminderSettings>) => {
  return request.put<ReminderSettings>('/api/merchant/oa/reminders/settings', data)
}

/**
 * 设置免打扰模式
 * @param enabled 是否启用
 * @param startTime 开始时间 (HH:mm)
 * @param endTime 结束时间 (HH:mm)
 * @returns 操作结果
 */
export const setQuietMode = (enabled: boolean, startTime: string, endTime: string) => {
  return request.post('/api/merchant/oa/reminders/settings/quiet-mode', {
    enabled,
    startTime,
    endTime
  })
}

// ==================== 提醒统计 API ====================

/**
 * 获取提醒统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getReminderStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ReminderStats>('/api/merchant/oa/reminders/stats', { params })
}

/**
 * 获取提醒趋势
 * @param params 查询参数
 * @returns 趋势数据
 */
export const getReminderTrend = (params?: { startDate?: string; endDate?: string; type?: string }) => {
  return request.get<{ date: string; count: number; unreadCount: number }[]>(
    '/api/merchant/oa/reminders/trend',
    { params }
  )
}

// ==================== 创建提醒 API（用于测试或自定义提醒） ====================

/**
 * 创建提醒
 * @param data 提醒信息
 * @returns 创建后的提醒
 */
export const createReminder = (data: {
  type: string
  priority?: string
  title: string
  content: string
  relatedType?: string
  relatedId?: number
  expireAt?: string
}) => {
  return request.post<Reminder>('/api/merchant/oa/reminders', data)
}

/**
 * 批量创建提醒
 * @param data 提醒信息数组
 * @returns 操作结果
 */
export const batchCreateReminders = (data: Array<{
  userId: number
  type: string
  priority?: string
  title: string
  content: string
  relatedType?: string
  relatedId?: number
  expireAt?: string
}>) => {
  return request.post('/api/merchant/oa/reminders/batch', data)
}
