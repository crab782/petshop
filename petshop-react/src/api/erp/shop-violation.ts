import request from '../request'

/**
 * 店铺违规信息接口
 */
export interface ShopViolation {
  id: number
  merchantId: number
  shopName: string
  violationType: string
  violationDescription: string
  violationLevel: 'minor' | 'moderate' | 'serious' | 'critical'
  evidence: string[]
  penaltyType: string
  penaltyAmount?: number
  penaltyPoints: number
  status: 'pending' | 'processing' | 'completed' | 'appealed'
  handlerId?: number
  handlerName?: string
  handleTime?: string
  handleRemark?: string
  appealReason?: string
  appealTime?: string
  appealResult?: string
  createTime: string
  updateTime: string
}

/**
 * 店铺违规列表查询参数
 */
export interface ShopViolationListParams {
  page?: number
  pageSize?: number
  merchantId?: number
  keyword?: string
  violationType?: string
  violationLevel?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取店铺违规列表
 */
export function getShopViolationList(params: ShopViolationListParams) {
  return request({
    url: '/api/admin/erp/shop-violation/list',
    method: 'get',
    params
  })
}

/**
 * 获取店铺违规详情
 */
export function getShopViolationDetail(id: number) {
  return request({
    url: `/api/admin/erp/shop-violation/${id}`,
    method: 'get'
  })
}

/**
 * 创建店铺违规记录
 */
export function createShopViolation(data: Partial<ShopViolation>) {
  return request({
    url: '/api/admin/erp/shop-violation/create',
    method: 'post',
    data
  })
}

/**
 * 更新店铺违规信息
 */
export function updateShopViolation(id: number, data: Partial<ShopViolation>) {
  return request({
    url: `/api/admin/erp/shop-violation/${id}`,
    method: 'put',
    data
  })
}

/**
 * 处理违规记录
 */
export function handleShopViolation(id: number, data: {
  penaltyType: string
  penaltyAmount?: number
  penaltyPoints: number
  remark?: string
}) {
  return request({
    url: `/api/admin/erp/shop-violation/${id}/handle`,
    method: 'put',
    data
  })
}

/**
 * 处理违规申诉
 */
export function handleViolationAppeal(id: number, data: {
  appealResult: 'approved' | 'rejected'
  remark?: string
}) {
  return request({
    url: `/api/admin/erp/shop-violation/${id}/appeal`,
    method: 'put',
    data
  })
}

/**
 * 删除店铺违规记录
 */
export function deleteShopViolation(id: number) {
  return request({
    url: `/api/admin/erp/shop-violation/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除店铺违规记录
 */
export function batchDeleteShopViolations(ids: number[]) {
  return request({
    url: '/api/admin/erp/shop-violation/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取店铺的违规统计
 */
export function getMerchantViolationStats(merchantId: number) {
  return request({
    url: `/api/admin/erp/shop-violation/merchant/${merchantId}/stats`,
    method: 'get'
  })
}

/**
 * 导出店铺违规数据
 */
export function exportShopViolationData(params: ShopViolationListParams) {
  return request({
    url: '/api/admin/erp/shop-violation/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
