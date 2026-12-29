import request from '@/api/request'

/**
 * PMS 服务项目 TypeScript 类型定义
 */
export interface PmsServiceItem {
  id: number
  merchantId: number
  categoryId?: number
  name: string
  code: string
  description?: string
  type?: string
  duration: number
  price: number
  costPrice?: number
  unit?: string
  status: 0 | 1 // 0-禁用，1-启用
  serviceProcessId?: number
  standardId?: number
  sortOrder?: number
  isPopular?: number // 是否热门
  icon?: string
  images?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 创建服务项目请求参数
 */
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
  isPopular?: number
  sortOrder?: number
}

/**
 * 更新服务项目请求参数
 */
export interface ServiceItemUpdateRequest {
  name?: string
  description?: string
  type?: string
  duration?: number
  price?: number
  costPrice?: number
  unit?: string
  categoryId?: number
  icon?: string
  images?: string
  isPopular?: number
  sortOrder?: number
  status?: 0 | 1
}

/**
 * 服务流程类型定义
 */
export interface PmsServiceProcess {
  id: number
  serviceItemId: number
  stepName: string
  stepOrder: number
  description?: string
  estimatedDuration?: number
  createdAt?: string
  updatedAt?: string
}

/**
 * 创建服务流程请求参数
 */
export interface ServiceProcessCreateRequest {
  stepName: string
  stepOrder: number
  description?: string
  estimatedDuration?: number
}

/**
 * 服务标准类型定义
 */
export interface PmsServiceStandard {
  id: number
  serviceItemId: number
  standardName: string
  standardType: string
  standardContent: string
  status: 0 | 1
  createdAt?: string
  updatedAt?: string
}

/**
 * 更新服务标准请求参数
 */
export interface ServiceStandardUpdateRequest {
  standardName?: string
  standardType?: string
  standardContent?: string
  status?: 0 | 1
}

/**
 * 服务套餐类型定义
 */
export interface PmsServicePackage {
  id: number
  merchantId: number
  packageName: string
  packageDescription?: string
  packagePrice: number
  originalPrice: number
  saveAmount?: number
  serviceItemIds?: string // JSON 字符串，包含服务 ID 数组
  status: 0 | 1
  sortOrder?: number
  icon?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 创建服务套餐请求参数
 */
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

/**
 * 更新服务套餐请求参数
 */
export interface ServicePackageUpdateRequest {
  packageName?: string
  packageDescription?: string
  packagePrice?: number
  originalPrice?: number
  serviceItemIds?: number[]
  sortOrder?: number
  icon?: string
  status?: 0 | 1
}

/**
 * 获取服务项目列表
 */
export function getServiceItems(status?: number) {
  return request.get<PmsServiceItem[]>('/api/merchant/pms/service-items', { params: { status } })
}

/**
 * 获取服务项目详情
 */
export function getServiceItemDetail(id: number) {
  return request.get<PmsServiceItem>(`/api/merchant/pms/service-items/${id}`)
}

/**
 * 创建服务项目
 */
export function createServiceItem(data: ServiceItemCreateRequest) {
  return request.post<{ id: number; name: string; code: string }>(
    '/api/merchant/pms/service-items',
    data
  )
}

/**
 * 更新服务项目
 */
export function updateServiceItem(id: number, data: ServiceItemUpdateRequest) {
  return request.put<PmsServiceItem>(`/api/merchant/pms/service-items/${id}`, data)
}

/**
 * 删除服务项目
 */
export function deleteServiceItem(id: number) {
  return request.delete(`/api/merchant/pms/service-items/${id}`)
}

/**
 * 批量更新服务项目状态
 */
export function batchUpdateServiceItemsStatus(ids: number[], status: 0 | 1) {
  return request.put<{ updatedCount: number; requestedCount: number }>(
    '/api/merchant/pms/service-items/batch/status',
    { ids, status }
  )
}

/**
 * 批量删除服务项目
 */
export function batchDeleteServiceItems(ids: number[]) {
  return request.delete<{ deletedCount: number; ids: number[] }>(
    '/api/merchant/pms/service-items/batch',
    { data: { ids } }
  )
}

/**
 * 获取服务流程列表
 */
export function getServiceProcesses(serviceItemId?: number) {
  return request.get<PmsServiceProcess[]>('/api/merchant/pms/service-processes', {
    params: { serviceItemId }
  })
}

/**
 * 添加服务流程
 */
export function addServiceProcess(serviceItemId: number, data: ServiceProcessCreateRequest) {
  return request.post<PmsServiceProcess>(
    `/api/merchant/pms/service-items/${serviceItemId}/processes`,
    data
  )
}

/**
 * 更新服务流程
 */
export function updateServiceProcess(serviceItemId: number, id: number, data: ServiceProcessCreateRequest) {
  return request.put<PmsServiceProcess>(
    `/api/merchant/pms/service-items/${serviceItemId}/processes/${id}`,
    data
  )
}

/**
 * 删除服务流程
 */
export function deleteServiceProcess(serviceItemId: number, id: number) {
  return request.delete(
    `/api/merchant/pms/service-items/${serviceItemId}/processes/${id}`
  )
}

/**
 * 更新服务标准
 */
export function updateServiceStandard(serviceItemId: number, data: ServiceStandardUpdateRequest) {
  return request.put<PmsServiceStandard>(
    `/api/merchant/pms/service-items/${serviceItemId}/standards`,
    data
  )
}

/**
 * 获取服务套餐列表
 */
export function getServicePackages() {
  return request.get<PmsServicePackage[]>('/api/merchant/pms/service-packages')
}

/**
 * 创建服务套餐
 */
export function createServicePackage(data: ServicePackageCreateRequest) {
  return request.post<{ id: number; name: string; packagePrice: number }>(
    '/api/merchant/pms/service-packages',
    data
  )
}

/**
 * 更新服务套餐
 */
export function updateServicePackage(id: number, data: ServicePackageUpdateRequest) {
  return request.put<PmsServicePackage>(`/api/merchant/pms/service-packages/${id}`, data)
}

/**
 * 删除服务套餐
 */
export function deleteServicePackage(id: number) {
  return request.delete(`/api/merchant/pms/service-packages/${id}`)
}
