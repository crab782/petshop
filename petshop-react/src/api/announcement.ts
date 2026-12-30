import request from './request'
import { api } from './axios'

/**
 * 公告
 */
export interface Announcement {
  id: number
  title: string
  content: string
  status: 'published' | 'draft' | string
  isPinned?: boolean
  publishTime: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 创建公告请求
 */
export interface CreateAnnouncementRequest {
  title: string
  content: string
}

/**
 * 更新公告请求
 */
export interface UpdateAnnouncementRequest {
  title: string
  content: string
}

/**
 * 获取公告列表
 */
export const getAnnouncements = () => {
  return api.get<Announcement[]>('/api/announcements')
}

/**
 * 获取公告详情
 */
export const getAnnouncementById = (id: number) => {
  return api.get<Announcement>(`/api/announcements/${id}`)
}

/**
 * 获取公告详情 (别名)
 */
export const getAnnouncementDetail = getAnnouncementById

/**
 * 创建公告
 */
export const createAnnouncement = (data: CreateAnnouncementRequest) => {
  return api.post<Announcement>('/api/admin/announcements', data)
}

/**
 * 更新公告
 */
export const updateAnnouncement = (id: number, data: UpdateAnnouncementRequest) => {
  return api.put<Announcement>(`/api/admin/announcements/${id}`, data)
}

/**
 * 删除公告
 */
export const deleteAnnouncement = (id: number) => {
  return api.delete<void>(`/api/admin/announcements/${id}`)
}

/**
 * 发布公告
 */
export const publishAnnouncement = (id: number) => {
  return api.put<Announcement>(`/api/admin/announcements/${id}/publish`, {})
}

/**
 * 取消发布公告
 */
export const unpublishAnnouncement = (id: number) => {
  return api.put<Announcement>(`/api/admin/announcements/${id}/unpublish`, {})
}


/* Vue API 兼容补齐 */
export const addAnnouncement = (data: { title: string; content: string }) => {
  return request.post<Announcement>('/api/admin/announcements', data)
}
