import request from '../request'

/**
 * 供应商信息接口
 */
export interface Supplier {
  id: number
  name: string
  type: 'manufacturer' | 'distributor' | 'agent' | 'other'
  contactPerson: string
  phone: string
  email?: string
  address?: string
  level: 'A' | 'B' | 'C' | 'D'
  status: 'active' | 'inactive' | 'blacklisted'
  rating?: number
  creditScore?: number
  businessLicense?: string
  createTime: string
  updateTime: string
}

/**
 * 供应商列表查询参数
 */
export interface SupplierListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  level?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取供应商列表
 */
export function getSupplierList(params: SupplierListParams) {
  return request({
    url: '/api/admin/erp/supplier/list',
    method: 'get',
    params
  })
}

/**
 * 获取供应商详情
 */
export function getSupplierDetail(id: number) {
  return request({
    url: `/api/admin/erp/supplier/${id}`,
    method: 'get'
  })
}

/**
 * 创建供应商
 */
export function createSupplier(data: Partial<Supplier>) {
  return request({
    url: '/api/admin/erp/supplier/create',
    method: 'post',
    data
  })
}

/**
 * 更新供应商信息
 */
export function updateSupplier(id: number, data: Partial<Supplier>) {
  return request({
    url: `/api/admin/erp/supplier/${id}`,
    method: 'put',
    data
  })
}

/**
 * 将供应商加入黑名单
 */
export function blacklistSupplier(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/supplier/${id}/blacklist`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 从黑名单移除
 */
export function removeFromBlacklist(id: number) {
  return request({
    url: `/api/admin/erp/supplier/${id}/remove-blacklist`,
    method: 'put'
  })
}

/**
 * 删除供应商
 */
export function deleteSupplier(id: number) {
  return request({
    url: `/api/admin/erp/supplier/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除供应商
 */
export function batchDeleteSuppliers(ids: number[]) {
  return request({
    url: '/api/admin/erp/supplier/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取供应商统计信息
 */
export function getSupplierStats() {
  return request({
    url: '/api/admin/erp/supplier/stats',
    method: 'get'
  })
}

/**
 * 导出供应商数据
 */
export function exportSupplierData(params: SupplierListParams) {
  return request({
    url: '/api/admin/erp/supplier/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
