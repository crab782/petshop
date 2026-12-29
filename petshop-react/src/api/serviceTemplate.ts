import { api } from './axios'

export interface ServiceTemplateItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

export interface ServiceTemplate {
  id?: number
  name: string
  description: string
  category: string
  serviceItems: ServiceTemplateItem[]
}

export function getServiceTemplates(params?: {
  keyword?: string
  category?: string
  status?: string
  page?: number
  pageSize?: number
}) {
  return api.get('/api/service-templates', { params })
}

export function getServiceTemplateDetail(id: number | string) {
  return api.get<{ data: ServiceTemplate } & ServiceTemplate>(`/api/service-templates/${id}`)
}

export function createServiceTemplate(data: ServiceTemplate) {
  return api.post('/api/service-templates', data)
}

export function updateServiceTemplate(id: number | string, data: ServiceTemplate) {
  return api.put(`/api/service-templates/${id}`, data)
}

export function deleteServiceTemplate(id: number | string) {
  return api.delete(`/api/service-templates/${id}`)
}

export function copyServiceTemplate(id: number | string) {
  return api.post(`/api/service-templates/${id}/copy`)
}

export function toggleServiceTemplate(id: number | string, data: { status: 'enabled' | 'disabled' }) {
  return api.patch(`/api/service-templates/${id}/toggle`, data)
}

export function getServiceTemplateUsageStats(id: number | string) {
  return api.get(`/api/service-templates/${id}/usage-stats`)
}

export function getAvailableServiceTemplates(params?: { category?: string }) {
  return api.get('/api/service-templates/available', { params })
}

export function applyServiceTemplate(id: number | string, data: any) {
  return api.post(`/api/service-templates/${id}/apply`, data)
}
