import request from '../request'

/**
 * 退款管理信息接口
 */
export interface RefundManagement {
  id: number
  refundNo: string
  orderId: number
  orderNo: string
  orderType: 'service' | 'product'
  userId: number
  userName: string
  merchantId: number
  merchantName: string
  refundAmount: number
  refundReason: string
  refundType: 'full' | 'partial'
  evidence: string[]
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'completed' | 'cancelled'
  handlerId?: number
  handlerName?: string
  handleTime?: string
  handleRemark?: string
  refundMethod?: 'original' | 'balance' | 'bank_transfer'
  refundTime?: string
  createTime: string
  updateTime: string
}

/**
 * 退款管理列表查询参数
 */
export interface RefundManagementListParams {
  page?: number
  pageSize?: number
  keyword?: string
  refundNo?: string
  orderNo?: string
  userId?: number
  merchantId?: number
  orderType?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取退款管理列表
 */
export function getRefundManagementList(params: RefundManagementListParams) {
  return request({
    url: '/api/admin/erp/refund-management/list',
    method: 'get',
    params
  })
}

/**
 * 获取退款管理详情
 */
export function getRefundManagementDetail(id: number) {
  return request({
    url: `/api/admin/erp/refund-management/${id}`,
    method: 'get'
  })
}

/**
 * 创建退款申请
 */
export function createRefundRequest(data: Partial<RefundManagement>) {
  return request({
    url: '/api/admin/erp/refund-management/create',
    method: 'post',
    data
  })
}

/**
 * 更新退款信息
 */
export function updateRefundRequest(id: number, data: Partial<RefundManagement>) {
  return request({
    url: `/api/admin/erp/refund-management/${id}`,
    method: 'put',
    data
  })
}

/**
 * 审批退款（通过）
 */
export function approveRefund(id: number, remark?: string) {
  return request({
    url: `/api/admin/erp/refund-management/${id}/approve`,
    method: 'put',
    data: { remark }
  })
}

/**
 * 审批退款（拒绝）
 */
export function rejectRefund(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/refund-management/${id}/reject`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 执行退款
 */
export function executeRefund(id: number, data: {
  refundMethod: string
}) {
  return request({
    url: `/api/admin/erp/refund-management/${id}/execute`,
    method: 'put',
    data
  })
}

/**
 * 取消退款申请
 */
export function cancelRefund(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/refund-management/${id}/cancel`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 删除退款记录
 */
export function deleteRefund(id: number) {
  return request({
    url: `/api/admin/erp/refund-management/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除退款记录
 */
export function batchDeleteRefunds(ids: number[]) {
  return request({
    url: '/api/admin/erp/refund-management/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取退款统计
 */
export function getRefundStatistics(params: RefundManagementListParams) {
  return request({
    url: '/api/admin/erp/refund-management/statistics',
    method: 'get',
    params
  })
}

/**
 * 导出退款数据
 */
export function exportRefundManagementData(params: RefundManagementListParams) {
  return request({
    url: '/api/admin/erp/refund-management/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
