import request from './request'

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

export interface MessageStats {
  totalMessages: number
  unreadCount: number
  readCount: number
  sentCount: number
  failedCount: number
  typeStats: Array<{ type: string; count: number }>
}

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

export const messageApi = {
  getMessages(params: {
    userId: number
    type?: string
    isRead?: boolean
    priority?: number
    page?: number
    size?: number
  }) {
    return request.get<{ data: Message[] }>('/api/messages', { params })
  },

  getUnreadMessages(userId: number) {
    return request.get<{ data: Message[] }>('/api/messages/unread', { params: { userId } })
  },

  getUnreadCount(userId: number) {
    return request.get<{ data: number }>('/api/messages/unread-count', { params: { userId } })
  },

  getMessage(id: number) {
    return request.get<{ data: Message }>(`/api/messages/${id}`)
  },

  sendMessage(data: SendMessageRequest) {
    return request.post<{ data: Message }>('/api/messages', data)
  },

  markAsRead(id: number, userId: number) {
    return request.put<{ data: void }>(`/api/messages/${id}/read`, null, { params: { userId } })
  },

  markAllAsRead(userId: number) {
    return request.put<{ data: void }>('/api/messages/read-all', null, { params: { userId } })
  },

  markBatchAsRead(ids: number[], userId: number) {
    return request.put<{ data: void }>('/api/messages/batch-read', ids, { params: { userId } })
  },

  deleteMessage(id: number, userId: number) {
    return request.delete<{ data: void }>(`/api/messages/${id}`, { params: { userId } })
  },

  deleteBatch(ids: number[], userId: number) {
    return request.delete<{ data: void }>('/api/messages/batch', { data: ids, params: { userId } })
  },

  getMessageStats(userId: number) {
    return request.get<{ data: MessageStats }>('/api/messages/stats', { params: { userId } })
  },

  searchMessages(params: { userId: number; keyword: string; page?: number; size?: number }) {
    return request.get<{ data: Message[] }>('/api/messages/search', { params })
  },

  getPreference(userId: number) {
    return request.get<{ data: MessagePreference }>(`/api/message-preferences/${userId}`)
  },

  updatePreference(data: MessagePreference) {
    return request.put<{ data: MessagePreference }>('/api/message-preferences', data)
  },

  updateChannels(userId: number, channels: string) {
    return request.put<{ data: MessagePreference }>(`/api/message-preferences/${userId}/channels`, null, { params: { channels } })
  },

  updateTypes(userId: number, types: string) {
    return request.put<{ data: MessagePreference }>(`/api/message-preferences/${userId}/types`, null, { params: { types } })
  },

  updateQuietMode(userId: number, quietModeStart?: string, quietModeEnd?: string) {
    return request.put<{ data: MessagePreference }>(`/api/message-preferences/${userId}/quiet-mode`, null, {
      params: { quietModeStart, quietModeEnd }
    })
  }
}

export default messageApi
