import { api } from './axios'

/**
 * 消息
 */
export interface Message {
  id: number
  userId: number
  title: string
  content: string
  type: string
  channel: string
  status: string
  isRead: boolean
  priority: number
  templateId?: number
  templateVars?: string
  relatedType?: string
  relatedId?: number
  retryCount: number
  createdAt: string
  updatedAt?: string
}

/**
 * 消息统计
 */
export interface MessageStats {
  totalMessages: number
  unreadCount: number
  readCount: number
  sentCount: number
  failedCount: number
  typeStats: Array<{
    type: string
    count: number
  }>
}

/**
 * 发送消息请求
 */
export interface SendMessageRequest {
  userId: number
  title: string
  content: string
  type?: string
  channel?: string
  priority?: number
  templateId?: number
  templateVars?: string
  relatedType?: string
  relatedId?: number
  channels?: string[]
}

/**
 * 消息偏好设置
 */
export interface MessagePreference {
  id?: number
  userId: number
  channels: string
  types: string
  quietModeStart?: string
  quietModeEnd?: string
  emailEnabled: boolean
  smsEnabled: boolean
  inAppEnabled: boolean
  createdAt?: string
  updatedAt?: string
}

/**
 * 消息查询参数
 */
export interface MessageQuery {
  userId: number
  type?: string
  isRead?: boolean
  priority?: number
  page?: number
  size?: number
}

/**
 * 消息列表响应
 */
export interface MessageListResponse {
  data: Message[]
  total?: number
}

/**
 * 获取消息列表
 */
export const getMessages = (params: MessageQuery) => {
  return api.get<MessageListResponse>('/api/messages', { params })
}

/**
 * 获取未读消息
 */
export const getUnreadMessages = (userId: number) => {
  return api.get<MessageListResponse>('/api/messages/unread', { params: { userId } })
}

/**
 * 获取未读消息数量
 */
export const getUnreadMessageCount = (userId: number) => {
  return api.get<MessageListResponse>('/api/messages/unread-count', { params: { userId } })
}

/**
 * 获取消息详情
 */
export const getMessage = (id: number) => {
  return api.get<MessageListResponse>(`/api/messages/${id}`)
}

/**
 * 发送消息
 */
export const sendMessage = (data: SendMessageRequest) => {
  return api.post<MessageListResponse>('/api/messages', data)
}

/**
 * 标记消息为已读
 */
export const markMessageAsRead = (id: number, userId: number) => {
  return api.put<MessageListResponse>(`/api/messages/${id}/read`, null, { params: { userId } })
}

/**
 * 标记所有消息为已读
 */
export const markAllMessagesAsRead = (userId: number) => {
  return api.put<MessageListResponse>('/api/messages/read-all', null, { params: { userId } })
}

/**
 * 批量标记消息为已读
 */
export const markBatchMessagesAsRead = (ids: number[], userId: number) => {
  return api.put<MessageListResponse>('/api/messages/batch-read', ids, { params: { userId } })
}

/**
 * 删除消息
 */
export const deleteMessage = (id: number, userId: number) => {
  return api.delete<MessageListResponse>(`/api/messages/${id}`, { params: { userId } })
}

/**
 * 批量删除消息
 */
export const deleteBatchMessages = (ids: number[], userId: number) => {
  return api.delete<MessageListResponse>('/api/messages/batch', { data: ids, params: { userId } })
}

/**
 * 获取消息统计
 */
export const getMessageStats = (userId: number) => {
  return api.get<MessageListResponse>('/api/messages/stats', { params: { userId } })
}

/**
 * 搜索消息
 */
export const searchMessages = (params: { userId: number; keyword: string; page?: number; size?: number }) => {
  return api.get<MessageListResponse>('/api/messages/search', { params })
}

/**
 * 获取消息偏好设置
 */
export const getMessagePreference = (userId: number) => {
  return api.get<MessageListResponse>(`/api/message-preferences/${userId}`)
}

/**
 * 更新消息偏好设置
 */
export const updateMessagePreference = (data: MessagePreference) => {
  return api.put<MessageListResponse>('/api/message-preferences', data)
}

/**
 * 更新消息渠道偏好
 */
export const updateMessageChannels = (userId: number, channels: string) => {
  return api.put<MessageListResponse>(`/api/message-preferences/${userId}/channels`, null, { params: { channels } })
}

/**
 * 更新消息类型偏好
 */
export const updateMessageTypes = (userId: number, types: string) => {
  return api.put<MessageListResponse>(`/api/message-preferences/${userId}/types`, null, { params: { types } })
}

/**
 * 更新免打扰模式
 */
export const updateMessageQuietMode = (userId: number, quietModeStart?: string, quietModeEnd?: string) => {
  return api.put<MessageListResponse>(`/api/message-preferences/${userId}/quiet-mode`, null, {
    params: { quietModeStart, quietModeEnd }
  })
}

/**
 * Vue 默认导出兼容对象（对应 Vue 侧 messageApi）
 */
const messageApi = {
  getMessages,
  getUnreadMessages,
  getUnreadMessageCount,
  getMessage,
  sendMessage,
  markAsRead: markMessageAsRead,
  markAllAsRead: markAllMessagesAsRead,
  markBatchAsRead: markBatchMessagesAsRead,
  deleteMessage,
  deleteBatch: deleteBatchMessages,
  getMessageStats,
  searchMessages,
  getPreference: getMessagePreference,
  updatePreference: updateMessagePreference,
  updateChannels: updateMessageChannels,
  updateTypes: updateMessageTypes,
  updateQuietMode: updateMessageQuietMode,
}

export default messageApi
