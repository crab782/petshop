import { request } from '../utils/request'
import type { Message, PaginationParams, PaginationResult } from '../types'

export const messageApi = {
  getList(params: PaginationParams & { type?: number }) {
    return request.get<PaginationResult<Message>>('/mobile/message/list', params)
  },

  getDetail(id: number) {
    return request.get<Message>(`/mobile/message/${id}`)
  },

  markAsRead(id: number) {
    return request.post('/mobile/message/read', { id })
  },

  markAllAsRead() {
    return request.post('/mobile/message/read-all')
  },

  getUnreadCount() {
    return request.get<{ count: number }>('/mobile/message/unread-count')
  },

  delete(id: number) {
    return request.delete(`/mobile/message/${id}`)
  },
}
