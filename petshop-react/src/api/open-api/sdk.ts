import request from '../request'

export interface SdkVersion {
  id: number
  language: string
  version: string
  description: string
  downloadUrl: string
  documentationUrl: string
  changelog: string
  status: 'published' | 'deprecated' | 'latest'
  isLatest: boolean
  createdAt: string
  publishedAt: string | null
}

export interface SdkVersionListParams {
  page?: number
  size?: number
  language?: string
  status?: string
}

export interface CreateSdkVersionParams {
  language: string
  version: string
  description: string
  downloadUrl: string
  documentationUrl: string
  changelog: string
}

export const getSdkVersions = (params: SdkVersionListParams) => {
  return request.get<SdkVersion[]>('/api/open-api/v1/sdks', { params })
}

export const getSdkVersionById = (id: number) => {
  return request.get<SdkVersion>(`/api/open-api/v1/sdks/${id}`)
}

export const createSdkVersion = (data: CreateSdkVersionParams) => {
  return request.post<SdkVersion>('/api/open-api/v1/sdks', data)
}

export const updateSdkVersion = (id: number, data: Partial<SdkVersion>) => {
  return request.put<SdkVersion>(`/api/open-api/v1/sdks/${id}`, data)
}

export const deleteSdkVersion = (id: number) => {
  return request.delete<void>(`/api/open-api/v1/sdks/${id}`)
}

export const markSdkAsLatest = (id: number) => {
  return request.post<SdkVersion>(`/api/open-api/v1/sdks/${id}/latest`, {})
}

export const getSdkDownloadUrl = (id: number) => {
  return request.get<{ downloadUrl: string }>(`/api/open-api/v1/sdks/${id}/download`)
}

export const getAvailableLanguages = () => {
  return request.get<string[]>('/api/open-api/v1/sdks/languages')
}
