import request from '../request'

/**
 * 采购订单信息接口
 */
export interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  productId: number
  productName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  status: 'pending' | 'approved' | 'processing' | 'completed' | 'cancelled'
  purchaserId?: number
  purchaserName?: string
  approverId?: number
  approverName?: string
  approveTime?: string
  approveReason?: string
  expectedDeliveryDate?: string
  actualDeliveryDate?: string
  qualityCheckStatus?: 'pending' | 'passed' | 'failed'
  qualityCheckTime?: string
  qualityCheckNote?: string
  createTime: string
  updateTime: string
}

/**
 * 采购订单列表查询参数
 */
export interface PurchaseOrderListParams {
  page?: number
  pageSize?: number
  keyword?: string
  orderNo?: string
  supplierId?: number
  status?: string
  qualityCheckStatus?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取采购订单列表
 */
export function getPurchaseOrderList(params: PurchaseOrderListParams) {
  return request({
    url: '/api/admin/erp/purchase/list',
    method: 'get',
    params
  })
}

/**
 * 获取采购订单详情
 */
export function getPurchaseOrderDetail(id: number) {
  return request({
    url: `/api/admin/erp/purchase/${id}`,
    method: 'get'
  })
}

/**
 * 创建采购订单
 */
export function createPurchaseOrder(data: Partial<PurchaseOrder>) {
  return request({
    url: '/api/admin/erp/purchase/create',
    method: 'post',
    data
  })
}

/**
 * 更新采购订单
 */
export function updatePurchaseOrder(id: number, data: Partial<PurchaseOrder>) {
  return request({
    url: `/api/admin/erp/purchase/${id}`,
    method: 'put',
    data
  })
}

/**
 * 审核采购订单
 */
export function approveOrder(id: number, approved: boolean, reason?: string) {
  return request({
    url: `/api/admin/erp/purchase/${id}/approve`,
    method: 'put',
    data: { approved, reason }
  })
}

/**
 * 质检采购订单
 */
export function qualityCheck(id: number, passed: boolean, note?: string) {
  return request({
    url: `/api/admin/erp/purchase/${id}/quality-check`,
    method: 'put',
    data: { passed, note }
  })
}

/**
 * 取消采购订单
 */
export function cancelPurchaseOrder(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/purchase/${id}/cancel`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 完成采购订单
 */
export function completePurchaseOrder(id: number) {
  return request({
    url: `/api/admin/erp/purchase/${id}/complete`,
    method: 'put'
  })
}

/**
 * 删除采购订单
 */
export function deletePurchaseOrder(id: number) {
  return request({
    url: `/api/admin/erp/purchase/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除采购订单
 */
export function batchDeletePurchaseOrders(ids: number[]) {
  return request({
    url: '/api/admin/erp/purchase/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取采购订单统计信息
 */
export function getPurchaseOrderStats() {
  return request({
    url: '/api/admin/erp/purchase/stats',
    method: 'get'
  })
}

/**
 * 导出采购订单数据
 */
export function exportPurchaseOrderData(params: PurchaseOrderListParams) {
  return request({
    url: '/api/admin/erp/purchase/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function stockInOrder(data: any) {
  return completePurchaseOrder(data?.id)
}

export function deleteOrder(data: any) {
  return deletePurchaseOrder(data?.id)
}
