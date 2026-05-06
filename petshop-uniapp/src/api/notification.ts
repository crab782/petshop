import { get, put, del } from '@/utils/request'

/**
 * 系统通知信息
 */
export interface Notification {
  id?: number
  type: 'system' | 'order' | 'appointment' | 'review' | 'promotion' | 'activity'
  title: string
  summary?: string
  content: string
  imageUrl?: string
  actionUrl?: string
  actionType?: 'none' | 'open_url' | 'open_app' | 'open_page'
  isRead: boolean
  priority?: number
  tags?: string[]
  extraData?: Record<string, any>
  createTime?: string
  readTime?: string
  expireTime?: string
}

/**
 * 通知列表响应
 */
export interface NotificationListResponse {
  total: number
  data: Notification[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 通知统计
 */
export interface NotificationStats {
  total: number
  unreadCount: number
  readCount: number
  typeStats: Array<{ type: string; count: number }>
}

/**
 * 获取通知列表
 * @param params 查询参数
 * @returns 通知列表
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
  return get<NotificationListResponse>('/api/user/notifications', params)
}

/**
 * 获取通知详情
 * @param id 通知 ID
 * @returns 通知详情
 */
export const getDetail = (id: number) => {
  return get<Notification>(`/api/user/notifications/${id}`)
}

/**
 * 标记为已读
 * @param id 通知 ID
 */
export const markAsRead = (id: number) => {
  return put(`/api/user/notifications/${id}/read`)
}

/**
 * 全部标记为已读
 */
export const markAllAsRead = () => {
  return put('/api/user/notifications/read-all')
}

/**
 * 批量标记为已读
 * @param ids 通知 ID 列表
 */
export const markBatchAsRead = (ids: number[]) => {
  return put('/api/user/notifications/batch-read', { ids })
}

/**
 * 删除通知
 * @param id 通知 ID
 */
export const deleteNotification = (id: number) => {
  return del(`/api/user/notifications/${id}`)
}

/**
 * 批量删除通知
 * @param ids 通知 ID 列表
 */
export const deleteBatch = (ids: number[]) => {
  return del('/api/user/notifications/batch', { ids })
}

/**
 * 获取未读通知数量
 * @returns 未读通知数量
 */
export const getUnreadCount = () => {
  return get<{ count: number }>('/api/user/notifications/unread-count')
}

/**
 * 获取通知统计
 * @returns 通知统计信息
 */
export const getStats = () => {
  return get<NotificationStats>('/api/user/notifications/stats')
}

/**
 * 获取最新通知
 * @param limit 数量限制
 * @returns 通知列表
 */
export const getLatest = (limit?: number) => {
  return get<Notification[]>('/api/user/notifications/latest', { limit })
}

export default {
  getList,
  getDetail,
  markAsRead,
  markAllAsRead,
  markBatchAsRead,
  deleteNotification,
  deleteBatch,
  getUnreadCount,
  getStats,
  getLatest
}
