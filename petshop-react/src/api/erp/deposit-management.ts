import request from '../request'

/**
 * 保证金管理信息接口
 */
export interface DepositManagement {
  id: number
  merchantId: number
  merchantName: string
  depositType: 'initial' | 'additional' | 'refund' | 'deduction'
  amount: number
  balanceBefore: number
  balanceAfter: number
  paymentMethod?: 'bank_transfer' | 'alipay' | 'wechat'
  transactionNo?: string
  status: 'pending' | 'confirmed' | 'completed' | 'rejected' | 'cancelled'
  reason?: string
  evidence?: string[]
  handlerId?: number
  handlerName?: string
  handleTime?: string
  handleRemark?: string
  createTime: string
  updateTime: string
}

/**
 * 保证金管理列表查询参数
 */
export interface DepositManagementListParams {
  page?: number
  pageSize?: number
  keyword?: string
  merchantId?: number
  depositType?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取保证金管理列表
 */
export function getDepositManagementList(params: DepositManagementListParams) {
  return request({
    url: '/api/admin/erp/deposit-management/list',
    method: 'get',
    params
  })
}

/**
 * 获取保证金管理详情
 */
export function getDepositManagementDetail(id: number) {
  return request({
    url: `/api/admin/erp/deposit-management/${id}`,
    method: 'get'
  })
}

/**
 * 创建保证金记录
 */
export function createDepositRecord(data: Partial<DepositManagement>) {
  return request({
    url: '/api/admin/erp/deposit-management/create',
    method: 'post',
    data
  })
}

/**
 * 更新保证金信息
 */
export function updateDepositRecord(id: number, data: Partial<DepositManagement>) {
  return request({
    url: `/api/admin/erp/deposit-management/${id}`,
    method: 'put',
    data
  })
}

/**
 * 确认保证金
 */
export function confirmDeposit(id: number) {
  return request({
    url: `/api/admin/erp/deposit-management/${id}/confirm`,
    method: 'put'
  })
}

/**
 * 拒绝保证金申请
 */
export function rejectDeposit(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/deposit-management/${id}/reject`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 扣除保证金
 */
export function deductDeposit(merchantId: number, data: {
  amount: number
  reason: string
  evidence?: string[]
}) {
  return request({
    url: `/api/admin/erp/deposit-management/deduct/${merchantId}`,
    method: 'post',
    data
  })
}

/**
 * 退还保证金
 */
export function refundDeposit(id: number) {
  return request({
    url: `/api/admin/erp/deposit-management/${id}/refund`,
    method: 'put'
  })
}

/**
 * 删除保证金记录
 */
export function deleteDepositRecord(id: number) {
  return request({
    url: `/api/admin/erp/deposit-management/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除保证金记录
 */
export function batchDeleteDepositRecords(ids: number[]) {
  return request({
    url: '/api/admin/erp/deposit-management/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取商家保证金余额
 */
export function getMerchantDepositBalance(merchantId: number) {
  return request({
    url: `/api/admin/erp/deposit-management/merchant/${merchantId}/balance`,
    method: 'get'
  })
}

/**
 * 导出保证金数据
 */
export function exportDepositManagementData(params: DepositManagementListParams) {
  return request({
    url: '/api/admin/erp/deposit-management/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
