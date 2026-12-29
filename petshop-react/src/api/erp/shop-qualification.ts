import request from '../request'

/**
 * 店铺资质信息接口
 */
export interface ShopQualification {
  id: number
  merchantId: number
  shopName: string
  qualificationType: string
  qualificationName: string
  qualificationNumber: string
  issueAuthority: string
  issueDate: string
  expiryDate: string
  qualificationImage: string
  status: 'valid' | 'expiring' | 'expired' | 'invalid'
  remark?: string
  createTime: string
  updateTime: string
}

/**
 * 店铺资质列表查询参数
 */
export interface ShopQualificationListParams {
  page?: number
  pageSize?: number
  merchantId?: number
  keyword?: string
  qualificationType?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取店铺资质列表
 */
export function getShopQualificationList(params: ShopQualificationListParams) {
  return request({
    url: '/api/admin/erp/shop-qualification/list',
    method: 'get',
    params
  })
}

/**
 * 获取店铺资质详情
 */
export function getShopQualificationDetail(id: number) {
  return request({
    url: `/api/admin/erp/shop-qualification/${id}`,
    method: 'get'
  })
}

/**
 * 创建店铺资质记录
 */
export function createShopQualification(data: Partial<ShopQualification>) {
  return request({
    url: '/api/admin/erp/shop-qualification/create',
    method: 'post',
    data
  })
}

/**
 * 更新店铺资质信息
 */
export function updateShopQualification(id: number, data: Partial<ShopQualification>) {
  return request({
    url: `/api/admin/erp/shop-qualification/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除店铺资质记录
 */
export function deleteShopQualification(id: number) {
  return request({
    url: `/api/admin/erp/shop-qualification/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除店铺资质记录
 */
export function batchDeleteShopQualifications(ids: number[]) {
  return request({
    url: '/api/admin/erp/shop-qualification/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 批量更新资质状态
 */
export function batchUpdateQualificationStatus(ids: number[], status: string) {
  return request({
    url: '/api/admin/erp/shop-qualification/batch/status',
    method: 'put',
    data: { ids, status }
  })
}

/**
 * 获取即将过期的资质列表
 */
export function getExpiringQualifications(days: number = 30) {
  return request({
    url: '/api/admin/erp/shop-qualification/expiring',
    method: 'get',
    params: { days }
  })
}

/**
 * 获取已过期的资质列表
 */
export function getExpiredQualifications() {
  return request({
    url: '/api/admin/erp/shop-qualification/expired',
    method: 'get'
  })
}

/**
 * 导出店铺资质数据
 */
export function exportShopQualificationData(params: ShopQualificationListParams) {
  return request({
    url: '/api/admin/erp/shop-qualification/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
