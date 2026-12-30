import request from '../request'

export interface PlatformInfo {
  id: number
  siteName: string
  logo: string
  contactEmail: string
  contactPhone: string
  icpNumber: string
  siteDescription: string
  siteKeywords: string
  footerText: string
  platformStatus: string
}

export interface PlatformRule {
  id: number
  ruleType: string
  ruleName: string
  title: string
  content: string
  description: string
  version: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface PlatformAnnouncement {
  id: number
  title: string
  content: string
  status: string
  publishTime?: string | null
  createdAt?: string
  updatedAt?: string
}

export const getPlatformInfo = () => {
  return request.get<PlatformInfo>('/api/admin/platform/info')
}

export const updatePlatformInfo = (data: Partial<PlatformInfo>) => {
  return request.put<PlatformInfo>('/api/admin/platform/info', data)
}

export const updatePlatformStatus = (platformStatus: string) => {
  return request.put<boolean>('/api/admin/platform/status', { platformStatus })
}

export const uploadPlatformLogo = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<{ logoUrl: string }>('/api/admin/platform/logo/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const getPlatformAnnouncements = (params?: { status?: string }) => {
  return request.get<PlatformAnnouncement[]>('/api/admin/platform/announcements', { params })
}

export const addPlatformAnnouncement = (data: { title: string; content: string; status?: string }) => {
  return request.post<PlatformAnnouncement>('/api/admin/platform/announcements', data)
}

export const updatePlatformAnnouncement = (id: number, data: { title?: string; content?: string }) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}`, data)
}

export const deletePlatformAnnouncement = (id: number) => {
  return request.delete(`/api/admin/platform/announcements/${id}`)
}

export const pinPlatformAnnouncement = (id: number) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}/pin`)
}

export const togglePlatformAnnouncementTop = pinPlatformAnnouncement

export const publishPlatformAnnouncement = (id: number) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}/publish`)
}

export const getPlatformRules = () => {
  return request.get<PlatformRule[]>('/api/admin/platform/rules')
}

export const updatePlatformRule = (
  type: string,
  data: { title?: string; content?: string; description?: string },
) => {
  return request.put<PlatformRule>(`/api/admin/platform/rules/${type}`, data)
}

export const publishPlatformRule = (type: string) => {
  return request.put<PlatformRule>(`/api/admin/platform/rules/${type}/publish`)
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const archivePlatformAnnouncement = (id: number) => {
  return request.put<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}/archive`, {})
}

export const getPlatformAnnouncementById = (id: number) => {
  return request.get<PlatformAnnouncement>(`/api/admin/platform/announcements/${id}`)
}

export const getPlatformInfoById = (id: number) => {
  return request.get<PlatformInfo>(`/api/admin/platform/infos/${id}`)
}

export const getPlatformInfos = (params?: any) => {
  return request.get<{ total: number; data: PlatformInfo[]; page: number; pageSize: number; totalPages: number }>('/api/admin/platform/infos', { params })
}

export const getPlatformRuleByType = (type: string) => {
  return request.get<PlatformRule>(`/api/admin/platform/rules/${type}`)
}
