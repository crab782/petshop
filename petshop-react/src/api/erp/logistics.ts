import request from '../request'

/**
 * 物流商信息接口
 */
export interface LogisticsProvider {
  id: number
  name: string
  type: 'express' | 'logistics' | 'cold_chain' | 'other'
  contactPerson: string
  phone: string
  email?: string
  address?: string
  rating: number
  priceLevel: 'low' | 'medium' | 'high'
  serviceScore?: number
  deliveryScore?: number
  status: 'active' | 'inactive'
  cooperationLevel?: 'strategic' | 'regular' | 'occasional'
  licenseNumber?: string
  createTime: string
  updateTime: string
}

/**
 * 物流商列表查询参数
 */
export interface LogisticsProviderListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  priceLevel?: string
  status?: string
  minRating?: number
}

/**
 * 获取物流商列表
 */
export function getLogisticsProviderList(params: LogisticsProviderListParams) {
  return request({
    url: '/api/admin/erp/logistics/list',
    method: 'get',
    params
  })
}

/**
 * 获取物流商详情
 */
export function getLogisticsProviderDetail(id: number) {
  return request({
    url: `/api/admin/erp/logistics/${id}`,
    method: 'get'
  })
}

/**
 * 创建物流商
 */
export function createLogisticsProvider(data: Partial<LogisticsProvider>) {
  return request({
    url: '/api/admin/erp/logistics/create',
    method: 'post',
    data
  })
}

/**
 * 更新物流商信息
 */
export function updateProvider(id: number, data: Partial<LogisticsProvider>) {
  return request({
    url: `/api/admin/erp/logistics/${id}`,
    method: 'put',
    data
  })
}

/**
 * 评价物流商
 */
export function rateProvider(id: number, rating: number, comment?: string) {
  return request({
    url: `/api/admin/erp/logistics/${id}/rate`,
    method: 'put',
    data: { rating, comment }
  })
}

/**
 * 停用物流商
 */
export function deactivateProvider(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/logistics/${id}/deactivate`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 启用物流商
 */
export function activateProvider(id: number) {
  return request({
    url: `/api/admin/erp/logistics/${id}/activate`,
    method: 'put'
  })
}

/**
 * 删除物流商
 */
export function deleteLogisticsProvider(id: number) {
  return request({
    url: `/api/admin/erp/logistics/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除物流商
 */
export function batchDeleteLogisticsProviders(ids: number[]) {
  return request({
    url: '/api/admin/erp/logistics/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取物流商统计信息
 */
export function getLogisticsStats() {
  return request({
    url: '/api/admin/erp/logistics/stats',
    method: 'get'
  })
}

export function updateLogisticsProvider(data: any) {
  return updateProvider(data?.id, data)
}
