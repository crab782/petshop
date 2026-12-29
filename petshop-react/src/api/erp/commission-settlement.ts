import request from '../request'

/**
 * 佣金结算信息接口
 */
export interface CommissionSettlement {
  id: number
  settlementNo: string
  merchantId: number
  merchantName: string
  settlementPeriod: string
  orderCount: number
  totalAmount: number
  commissionRate: number
  commissionAmount: number
  platformFee: number
  settlementAmount: number
  taxAmount?: number
  actualAmount: number
  status: 'pending' | 'calculating' | 'confirmed' | 'paying' | 'paid' | 'cancelled'
  paymentMethod?: 'bank_transfer' | 'alipay' | 'wechat'
  paymentAccount?: string
  paymentTime?: string
  remark?: string
  creatorId?: number
  creatorName?: string
  createTime: string
  updateTime: string
}

/**
 * 佣金结算列表查询参数
 */
export interface CommissionSettlementListParams {
  page?: number
  pageSize?: number
  keyword?: string
  merchantId?: number
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取佣金结算列表
 */
export function getCommissionSettlementList(params: CommissionSettlementListParams) {
  return request({
    url: '/api/admin/erp/commission-settlement/list',
    method: 'get',
    params
  })
}

/**
 * 获取佣金结算详情
 */
export function getCommissionSettlementDetail(id: number) {
  return request({
    url: `/api/admin/erp/commission-settlement/${id}`,
    method: 'get'
  })
}

/**
 * 创建佣金结算单
 */
export function createCommissionSettlement(data: Partial<CommissionSettlement>) {
  return request({
    url: '/api/admin/erp/commission-settlement/create',
    method: 'post',
    data
  })
}

/**
 * 更新佣金结算信息
 */
export function updateCommissionSettlement(id: number, data: Partial<CommissionSettlement>) {
  return request({
    url: `/api/admin/erp/commission-settlement/${id}`,
    method: 'put',
    data
  })
}

/**
 * 确认结算单
 */
export function confirmCommissionSettlement(id: number) {
  return request({
    url: `/api/admin/erp/commission-settlement/${id}/confirm`,
    method: 'put'
  })
}

/**
 * 执行打款
 */
export function executePayment(id: number, data: {
  paymentMethod: string
  paymentAccount: string
}) {
  return request({
    url: `/api/admin/erp/commission-settlement/${id}/pay`,
    method: 'put',
    data
  })
}

/**
 * 取消结算单
 */
export function cancelCommissionSettlement(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/commission-settlement/${id}/cancel`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 删除佣金结算单
 */
export function deleteCommissionSettlement(id: number) {
  return request({
    url: `/api/admin/erp/commission-settlement/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除佣金结算单
 */
export function batchDeleteCommissionSettlements(ids: number[]) {
  return request({
    url: '/api/admin/erp/commission-settlement/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取待结算佣金统计
 */
export function getPendingCommissionStats() {
  return request({
    url: '/api/admin/erp/commission-settlement/pending/stats',
    method: 'get'
  })
}

/**
 * 导出佣金结算数据
 */
export function exportCommissionSettlementData(params: CommissionSettlementListParams) {
  return request({
    url: '/api/admin/erp/commission-settlement/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function settleCommission(data: any) {
  return confirmCommissionSettlement(data?.id)
}
