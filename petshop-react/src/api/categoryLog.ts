import { api } from './axios'

export interface CategoryLog {
  id: number
  operatorName: string
  operatorId: number
  operationType: string
  operationModule: string
  operationDescription: string
  operationDetail: string
  ipAddress: string
  requestUrl: string
  requestMethod: string
  requestParams: string
  responseStatus: number
  executionTime: number
  status: string
  errorMessage: string
  createdAt: string
  location?: string
}

export interface CategoryLogListResponse {
  list: CategoryLog[]
  total: number
}

export function getCategoryLogs(params?: Record<string, any>) {
  return api.get<CategoryLogListResponse>('/admin/category-log/page', { params })
}

export function getCategoryLogDetail(id: number | string) {
  return api.get<CategoryLog>(`/admin/category-log/${id}`)
}

export function exportCategoryLogs(params?: Record<string, any>) {
  return api.get('/admin/category-log/export', { params, responseType: 'blob' })
}
