import { get, post, put, del } from '@/utils/request'

/**
 * 消息信息
 */
export interface Message {
  id?: number
  userId?: number
  title: string
  content: string
  type: 'system' | 'order' | 'appointment' | 'review' | 'promotion' | 'other'
  channel?: string
  status?: string
  isRead: boolean
  priority?: number
  templateId?: number
  templateVars?: string
  relatedType?: string
  relatedId?: number
  retryCount?: number
  images?: string[]
  actionUrl?: string
  createTime?: string
  updateTime?: string
  readTime?: string
}

/**
 * 消息列表响应
 */
export interface MessageListResponse {
  total: number
  data: Message[]
  totalPages: number
  pageSize: number
  page: number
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
  typeStats: Array<{ type: string; count: number }>
}

/**
 * 获取消息列表
 * @param params 查询参数
 * @returns 消息列表
 */
export const getList = (params?: {
  type?: string
  isRead?: boolean
  priority?: number
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return get<MessageListResponse>('/api/user/messages', params)
}

/**
 * 获取消息详情
 * @param id 消息 ID
 * @returns 消息详情
 */
export const getDetail = (id: number) => {
  return get<Message>(`/api/user/messages/${id}`)
}

/**
 * 标记为已读
 * @param id 消息 ID
 */
export const markAsRead = (id: number) => {
  return put(`/api/user/messages/${id}/read`)
}

/**
 * 全部标记为已读
 */
export const markAllAsRead = () => {
  return put('/api/user/messages/read-all')
}

/**
 * 批量标记为已读
 * @param ids 消息 ID 列表
 */
export const markBatchAsRead = (ids: number[]) => {
  return put('/api/user/messages/batch-read', { ids })
}

/**
 * 删除消息
 * @param id 消息 ID
 */
export const deleteMessage = (id: number) => {
  return del(`/api/user/messages/${id}`)
}

/**
 * 批量删除消息
 * @param ids 消息 ID 列表
 */
export const deleteBatch = (ids: number[]) => {
  return del('/api/user/messages/batch', { ids })
}

/**
 * 获取未读消息数量
 * @returns 未读消息数量
 */
export const getUnreadCount = () => {
  return get<{ count: number }>('/api/user/messages/unread-count')
}

/**
 * 获取消息统计
 * @returns 消息统计信息
 */
export const getStats = () => {
  return get<MessageStats>('/api/user/messages/stats')
}

/**
 * 搜索消息
 * @param params 搜索参数
 * @returns 消息列表
 */
export const search = (params: {
  keyword: string
  type?: string
  page?: number
  pageSize?: number
}) => {
  return get<MessageListResponse>('/api/user/messages/search', params)
}

export default {
  getList,
  getDetail,
  markAsRead,
  markAllAsRead,
  markBatchAsRead,
  deleteMessage,
  deleteBatch,
  getUnreadCount,
  getStats,
  search
}
