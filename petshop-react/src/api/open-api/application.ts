import request from '../request'

export interface Application {
  id: number
  name: string
  description: string
  icon: string
  ownerId: number
  ownerName: string
  category: string
  status: 'pending' | 'approved' | 'rejected'
  callbackUrl: string
  ipWhitelist: string[]
  createdAt: string
  updatedAt: string
}

export interface ApplicationListParams {
  page?: number
  size?: number
  name?: string
  status?: string
  category?: string
}

export interface ApplicationAuditParams {
  status: 'approved' | 'rejected'
  reason?: string
}

export const getApplications = (params: ApplicationListParams) => {
  return request.get<Application[]>('/api/open-api/v1/applications', { params })
}

export const getApplicationById = (id: number) => {
  return request.get<Application>(`/api/open-api/v1/applications/${id}`)
}

export const createApplication = (data: Partial<Application>) => {
  return request.post<Application>('/api/open-api/v1/applications', data)
}

export const updateApplication = (id: number, data: Partial<Application>) => {
  return request.put<Application>(`/api/open-api/v1/applications/${id}`, data)
}

export const deleteApplication = (id: number) => {
  return request.delete<void>(`/api/open-api/v1/applications/${id}`)
}

export const auditApplication = (id: number, data: ApplicationAuditParams) => {
  return request.post<Application>(`/api/open-api/v1/applications/${id}/audit`, data)
}

export const getMyApplications = (params?: ApplicationListParams) => {
  return request.get<Application[]>('/api/open-api/v1/my-applications', { params })
}
