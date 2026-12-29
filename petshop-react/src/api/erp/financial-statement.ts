import request from '../request'

/**
 * 财务报表信息接口
 */
export interface FinancialStatement {
  id: number
  statementType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  statementPeriod: string
  startTime: string
  endTime: string
  totalRevenue: number
  serviceRevenue: number
  productRevenue: number
  commissionRevenue: number
  advertisingRevenue: number
  membershipRevenue: number
  otherRevenue: number
  totalRefund: number
  serviceRefund: number
  productRefund: number
  netRevenue: number
  totalCommission: number
  settledCommission: number
  pendingCommission: number
  totalDeposit: number
  depositReceived: number
  depositRefunded: number
  depositDeducted: number
  taxAmount: number
  operationCost: number
  profit: number
  status: 'draft' | 'confirmed' | 'published' | 'archived'
  creatorId?: number
  creatorName?: string
  reviewerId?: number
  reviewerName?: string
  reviewTime?: string
  createTime: string
  updateTime: string
}

/**
 * 财务报表列表查询参数
 */
export interface FinancialStatementListParams {
  page?: number
  pageSize?: number
  statementType?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取财务报表列表
 */
export function getFinancialStatementList(params: FinancialStatementListParams) {
  return request({
    url: '/api/admin/erp/financial-statement/list',
    method: 'get',
    params
  })
}

/**
 * 获取财务报表详情
 */
export function getFinancialStatementDetail(id: number) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}`,
    method: 'get'
  })
}

/**
 * 创建财务报表
 */
export function createFinancialStatement(data: Partial<FinancialStatement>) {
  return request({
    url: '/api/admin/erp/financial-statement/create',
    method: 'post',
    data
  })
}

/**
 * 更新财务报表信息
 */
export function updateFinancialStatement(id: number, data: Partial<FinancialStatement>) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}`,
    method: 'put',
    data
  })
}

/**
 * 确认报表
 */
export function confirmFinancialStatement(id: number) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}/confirm`,
    method: 'put'
  })
}

/**
 * 发布报表
 */
export function publishFinancialStatement(id: number) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}/publish`,
    method: 'put'
  })
}

/**
 * 归档报表
 */
export function archiveFinancialStatement(id: number) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}/archive`,
    method: 'put'
  })
}

/**
 * 删除财务报表
 */
export function deleteFinancialStatement(id: number) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除财务报表
 */
export function batchDeleteFinancialStatements(ids: number[]) {
  return request({
    url: '/api/admin/erp/financial-statement/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 生成指定周期的报表
 */
export function generateFinancialStatement(data: {
  statementType: string
  startTime: string
  endTime: string
}) {
  return request({
    url: '/api/admin/erp/financial-statement/generate',
    method: 'post',
    data
  })
}

/**
 * 获取财务概览数据
 */
export function getFinancialOverview(period?: string) {
  return request({
    url: '/api/admin/erp/financial-statement/overview',
    method: 'get',
    params: period ? { period } : {}
  })
}

/**
 * 导出财务报表数据
 */
export function exportFinancialStatementData(params: FinancialStatementListParams) {
  return request({
    url: '/api/admin/erp/financial-statement/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 导出财务报表为 PDF
 */
export function exportFinancialStatementAsPDF(id: number) {
  return request({
    url: `/api/admin/erp/financial-statement/${id}/export-pdf`,
    method: 'get',
    responseType: 'blob'
  })
}
