import request from '../request'

/**
 * 店铺审核信息接口
 */
export interface ShopAudit {
  id: number
  merchantId: number
  shopName: string
  applicantName: string
  applicantPhone: string
  applicantEmail: string
  shopAddress: string
  businessLicense: string
  licenseImage: string
  otherQualifications: string[]
  auditStatus: 'pending' | 'approved' | 'rejected'
  auditReason?: string
  auditorId?: number
  auditorName?: string
  auditTime?: string
  createTime: string
  updateTime: string
}

/**
 * 店铺审核列表查询参数
 */
export interface ShopAuditListParams {
  page?: number
  pageSize?: number
  keyword?: string
  auditStatus?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取店铺审核列表
 */
export function getShopAuditList(params: ShopAuditListParams) {
  return request({
    url: '/api/admin/erp/shop-audit/list',
    method: 'get',
    params
  })
}

/**
 * 获取店铺审核详情
 */
export function getShopAuditDetail(id: number) {
  return request({
    url: `/api/admin/erp/shop-audit/${id}`,
    method: 'get'
  })
}

/**
 * 创建店铺审核记录
 */
export function createShopAudit(data: Partial<ShopAudit>) {
  return request({
    url: '/api/admin/erp/shop-audit/create',
    method: 'post',
    data
  })
}

/**
 * 更新店铺审核信息
 */
export function updateShopAudit(id: number, data: Partial<ShopAudit>) {
  return request({
    url: `/api/admin/erp/shop-audit/${id}`,
    method: 'put',
    data
  })
}

/**
 * 审核通过
 */
export function approveShopAudit(id: number) {
  return request({
    url: `/api/admin/erp/shop-audit/${id}/approve`,
    method: 'put'
  })
}

/**
 * 审核拒绝
 */
export function rejectShopAudit(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/shop-audit/${id}/reject`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 删除店铺审核记录
 */
export function deleteShopAudit(id: number) {
  return request({
    url: `/api/admin/erp/shop-audit/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除店铺审核记录
 */
export function batchDeleteShopAudits(ids: number[]) {
  return request({
    url: '/api/admin/erp/shop-audit/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取待审核店铺数量
 */
export function getPendingShopCount() {
  return request({
    url: '/api/admin/erp/shop-audit/pending/count',
    method: 'get'
  })
}

/**
 * 导出店铺审核数据
 */
export function exportShopAuditData(params: ShopAuditListParams) {
  return request({
    url: '/api/admin/erp/shop-audit/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
