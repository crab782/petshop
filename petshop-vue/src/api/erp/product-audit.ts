import request from '../request'

/**
 * 商品审核信息接口
 */
export interface ProductAudit {
  id: number
  productId: number
  productName: string
  merchantId: number
  merchantName: string
  auditType: 'create' | 'modify' | 'price_change' | 'category_change'
  originalData?: string
  newData: string
  auditStatus: 'pending' | 'approved' | 'rejected'
  auditReason?: string
  auditorId?: number
  auditorName?: string
  auditTime?: string
  createTime: string
  updateTime: string
}

/**
 * 商品审核列表查询参数
 */
export interface ProductAuditListParams {
  page?: number
  pageSize?: number
  keyword?: string
  merchantId?: number
  auditType?: string
  auditStatus?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取商品审核列表
 */
export function getProductAuditList(params: ProductAuditListParams) {
  return request({
    url: '/api/admin/erp/product-audit/list',
    method: 'get',
    params
  })
}

/**
 * 获取商品审核详情
 */
export function getProductAuditDetail(id: number) {
  return request({
    url: `/api/admin/erp/product-audit/${id}`,
    method: 'get'
  })
}

/**
 * 创建商品审核记录
 */
export function createProductAudit(data: Partial<ProductAudit>) {
  return request({
    url: '/api/admin/erp/product-audit/create',
    method: 'post',
    data
  })
}

/**
 * 更新商品审核信息
 */
export function updateProductAudit(id: number, data: Partial<ProductAudit>) {
  return request({
    url: `/api/admin/erp/product-audit/${id}`,
    method: 'put',
    data
  })
}

/**
 * 审核通过
 */
export function approveProductAudit(id: number) {
  return request({
    url: `/api/admin/erp/product-audit/${id}/approve`,
    method: 'put'
  })
}

/**
 * 审核拒绝
 */
export function rejectProductAudit(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/product-audit/${id}/reject`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 删除商品审核记录
 */
export function deleteProductAudit(id: number) {
  return request({
    url: `/api/admin/erp/product-audit/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除商品审核记录
 */
export function batchDeleteProductAudits(ids: number[]) {
  return request({
    url: '/api/admin/erp/product-audit/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取待审核商品数量
 */
export function getPendingProductAuditCount() {
  return request({
    url: '/api/admin/erp/product-audit/pending/count',
    method: 'get'
  })
}

/**
 * 导出商品审核数据
 */
export function exportProductAuditData(params: ProductAuditListParams) {
  return request({
    url: '/api/admin/erp/product-audit/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function approveProduct(id: number, data?: any) {
  return approveProductAudit(id)
}

export function rejectProduct(id: number, data?: any) {
  return rejectProductAudit(id, data?.auditComment || '')
}

export function batchApproveProducts(data?: any) {
  return Promise.resolve({ code: 0, data: null })
}

export function batchRejectProducts(data?: any) {
  return Promise.resolve({ code: 0, data: null })
}
