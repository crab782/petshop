import request from '../request'

export interface PlatformInfo {
  id: number
  name: string
  logo: string
  description: string
  status: 'operating' | 'maintenance'
  operatingHours: string
  createdAt: string
  updatedAt: string
}

export interface PlatformRule {
  id: number
  type: 'platform_rule' | 'privacy_policy' | 'user_agreement'
  title: string
  content: string
  version: string
  status: 'draft' | 'published'
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface PlatformAnnouncement {
  id: number
  title: string
  content: string
  type: 'system' | 'activity' | 'notice' | 'update'
  status: 'published' | 'draft' | 'archived'
  isTop: boolean
  publishTime: string | null
  createdAt: string
  updatedAt: string
}

export const getPlatformInfo = () => {
  return request.get<PlatformInfo>('/api/admin/platform/info')
}

export const updatePlatformInfo = (data: Partial<PlatformInfo>) => {
  return request.put<PlatformInfo>('/api/admin/platform/info', data)
}

export const updatePlatformStatus = (status: 'operating' | 'maintenance') => {
  return request.put<PlatformInfo>('/api/admin/platform/status', { status })
}

export const uploadPlatformLogo = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<{ url: string }>('/api/admin/platform/logo/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const getPlatformRules = () => {
  return request.get<PlatformRule[]>('/api/admin/platform/rules')
}

export const getPlatformRuleByType = (type: string) => {
  return request.get<PlatformRule>(`/api/admin/platform/rules/${type}`)
}

export const updatePlatformRule = (data: Partial<PlatformRule>) => {
  return request.put<PlatformRule>(`/api/admin/platform/rules/${data.id}`, data)
}

export const publishPlatformRule = (id: number) => {
  return request.put<PlatformRule>(`/api/admin/platform/rules/${id}/publish`, {})
}

export const getPlatformAnnouncements = (params?: any) => {
  return request.get<PlatformAnnouncement[]>('/api/admin/platform/announcements', { params })
}

export const getPlatformAnnouncementById = (id: number) => {
  return request.get<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}`)
}

export const addPlatformAnnouncement = (data: Partial<PlatformAnnouncement>) => {
  return request.post<PlatformAnnouncement>('/api/admin/platform/announcements', data)
}

export const updatePlatformAnnouncement = (id: number, data: Partial<PlatformAnnouncement>) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}`, data)
}

export const deletePlatformAnnouncement = (id: number) => {
  return request.delete<void>(`/api/admin/platform/announcements/${id}`)
}

export const togglePlatformAnnouncementTop = (id: number) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}/top`, {})
}

export const publishPlatformAnnouncement = (id: number) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}/publish`, {})
}

export const archivePlatformAnnouncement = (id: number) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}/archive`, {})
}

export const getPlatformInfos = (params?: any) => {
  return request.get<{ total: number; data: PlatformInfo[]; page: number; pageSize: number; totalPages: number }>('/api/admin/platform/infos', { params })
}

export const getPlatformInfoById = (id: number) => {
  return request.get<PlatformInfo>(`/api/admin/platform/infos/${id}`)
}
