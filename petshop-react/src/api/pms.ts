import { api } from './index'

export interface PmsServiceItem {
  id: number
  name: string
  code?: string
  description?: string
  type?: 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'
  duration: number
  price: number
  costPrice?: number
  unit?: string
  categoryId?: number
  icon?: string
  images?: string
  isPopular?: 0 | 1
  sortOrder?: number
  status: 0 | 1
  createdAt?: string
  updatedAt?: string
}

export interface ServiceItemCreateRequest {
  name: string
  code?: string
  description?: string
  type?: string
  duration: number
  price: number
  costPrice?: number
  unit?: string
  categoryId?: number
  icon?: string
  images?: string
  isPopular?: 0 | 1
  sortOrder?: number
  status?: 0 | 1
}

export interface ServiceItemUpdateRequest extends ServiceItemCreateRequest {
  id?: number
}

export interface PmsServicePackage {
  id: number
  packageName: string
  packageDescription?: string
  packagePrice: number
  originalPrice: number
  serviceItemIds?: string
  sortOrder?: number
  icon?: string
  status: 0 | 1
  createdAt?: string
  updatedAt?: string
}

export interface ServicePackageCreateRequest {
  packageName: string
  packageDescription?: string
  packagePrice: number
  originalPrice: number
  serviceItemIds: number[]
  sortOrder?: number
  icon?: string
  status?: 0 | 1
}

export interface ServicePackageUpdateRequest extends Partial<ServicePackageCreateRequest> {
  id?: number
  status?: 0 | 1
}

export interface PmsServiceProcess {
  id: number
  serviceItemId: number
  stepName: string
  stepOrder: number
  description?: string
  estimatedDuration?: number
  createdAt?: string
}

export interface ServiceProcessCreateRequest {
  stepName: string
  stepOrder: number
  description?: string
  estimatedDuration?: number
}

export interface PmsServiceStandard {
  id: number
  serviceItemId: number
  standardName: string
  standardType: 'quality' | 'hygiene' | 'safety' | 'service' | 'technical' | 'other'
  standardContent: string
  status: 0 | 1
  createdAt?: string
  updatedAt?: string
}

export interface ServiceStandardUpdateRequest {
  standardName: string
  standardType: string
  standardContent: string
  status?: 0 | 1
}

export const getServiceItems = (status?: number) => {
  const params = status !== undefined ? { status } : {}
  return api.get<PmsServiceItem[]>('/api/merchant/pms/service-items', { params })
}

export const getServiceItemDetail = (id: number) => {
  return api.get<PmsServiceItem>(`/api/merchant/pms/service-items/${id}`)
}

export const createServiceItem = (data: ServiceItemCreateRequest) => {
  return api.post<PmsServiceItem>('/api/merchant/pms/service-items', data)
}

export const updateServiceItem = (id: number, data: ServiceItemUpdateRequest) => {
  return api.put<PmsServiceItem>(`/api/merchant/pms/service-items/${id}`, data)
}

export const deleteServiceItem = (id: number) => {
  return api.delete(`/api/merchant/pms/service-items/${id}`)
}

export const batchUpdateServiceItemsStatus = (ids: number[], status: number) => {
  return api.put('/api/merchant/pms/service-items/batch-status', { ids, status })
}

export const batchDeleteServiceItems = (ids: number[]) => {
  return api.post('/api/merchant/pms/service-items/batch-delete', { ids })
}

export const getServicePackages = () => {
  return api.get<PmsServicePackage[]>('/api/merchant/pms/service-packages')
}

export const createServicePackage = (data: ServicePackageCreateRequest) => {
  return api.post<PmsServicePackage>('/api/merchant/pms/service-packages', data)
}

export const updateServicePackage = (id: number, data: ServicePackageUpdateRequest) => {
  return api.put<PmsServicePackage>(`/api/merchant/pms/service-packages/${id}`, data)
}

export const deleteServicePackage = (id: number) => {
  return api.delete(`/api/merchant/pms/service-packages/${id}`)
}

export const getServiceProcesses = (serviceItemId: number) => {
  return api.get<PmsServiceProcess[]>(`/api/merchant/pms/service-items/${serviceItemId}/processes`)
}

export const addServiceProcess = (serviceItemId: number, data: ServiceProcessCreateRequest) => {
  return api.post<PmsServiceProcess>(`/api/merchant/pms/service-items/${serviceItemId}/processes`, data)
}

export const updateServiceProcess = (processId: number, data: ServiceProcessCreateRequest) => {
  return api.put<PmsServiceProcess>(`/api/merchant/pms/service-processes/${processId}`, data)
}

export const deleteServiceProcess = (processId: number) => {
  return api.delete(`/api/merchant/pms/service-processes/${processId}`)
}

export const updateServiceStandard = (serviceItemId: number, data: ServiceStandardUpdateRequest) => {
  return api.put<PmsServiceStandard>(`/api/merchant/pms/service-items/${serviceItemId}/standard`, data)
}

export const getServiceStandard = (serviceItemId: number) => {
  return api.get<PmsServiceStandard>(`/api/merchant/pms/service-items/${serviceItemId}/standard`)
}
