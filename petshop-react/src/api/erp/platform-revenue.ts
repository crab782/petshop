import request from '../request'

/**
 * 平台营收信息接口
 */
export interface PlatformRevenue {
  id: number
  revenueType: 'service_commission' | 'product_commission' | 'advertising' | 'membership' | 'other'
  merchantId?: number
  merchantName?: string
  orderId?: number
  orderNo?: string
  originalAmount: number
  commissionRate: number
  commissionAmount: number
  platformRevenue: number
  paymentMethod: 'online' | 'offline'
  status: 'pending' | 'confirmed' | 'settled' | 'cancelled'
  remark?: string
  createTime: string
  updateTime: string
}

/**
 * 平台营收列表查询参数
 */
export interface PlatformRevenueListParams {
  page?: number
  pageSize?: number
  keyword?: string
  revenueType?: string
  merchantId?: number
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取平台营收列表
 */
export function getPlatformRevenueList(params: PlatformRevenueListParams) {
  return request({
    url: '/api/admin/erp/platform-revenue/list',
    method: 'get',
    params
  })
}

/**
 * 获取平台营收详情
 */
export function getPlatformRevenueDetail(id: number) {
  return request({
    url: `/api/admin/erp/platform-revenue/${id}`,
    method: 'get'
  })
}

/**
 * 创建平台营收记录
 */
export function createPlatformRevenue(data: Partial<PlatformRevenue>) {
  return request({
    url: '/api/admin/erp/platform-revenue/create',
    method: 'post',
    data
  })
}

/**
 * 更新平台营收信息
 */
export function updatePlatformRevenue(id: number, data: Partial<PlatformRevenue>) {
  return request({
    url: `/api/admin/erp/platform-revenue/${id}`,
    method: 'put',
    data
  })
}

/**
 * 确认营收
 */
export function confirmPlatformRevenue(id: number) {
  return request({
    url: `/api/admin/erp/platform-revenue/${id}/confirm`,
    method: 'put'
  })
}

/**
 * 标记为已结算
 */
export function markRevenueSettled(id: number) {
  return request({
    url: `/api/admin/erp/platform-revenue/${id}/settle`,
    method: 'put'
  })
}

/**
 * 取消营收记录
 */
export function cancelPlatformRevenue(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/platform-revenue/${id}/cancel`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 删除平台营收记录
 */
export function deletePlatformRevenue(id: number) {
  return request({
    url: `/api/admin/erp/platform-revenue/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除平台营收记录
 */
export function batchDeletePlatformRevenues(ids: number[]) {
  return request({
    url: '/api/admin/erp/platform-revenue/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取营收统计
 */
export function getPlatformRevenueStatistics(params: PlatformRevenueListParams) {
  return request({
    url: '/api/admin/erp/platform-revenue/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取营收趋势数据
 */
export function getRevenueTrend(params: {
  startTime: string
  endTime: string
  groupBy: 'day' | 'week' | 'month'
}) {
  return request({
    url: '/api/admin/erp/platform-revenue/trend',
    method: 'get',
    params
  })
}

/**
 * 导出平台营收数据
 */
export function exportPlatformRevenueData(params: PlatformRevenueListParams) {
  return request({
    url: '/api/admin/erp/platform-revenue/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function getRevenueStatistics(params?: any) {
  return getPlatformRevenueList(params).then((data: any) => ({
    code: 0,
    data: {
      records: data?.records ?? data?.list ?? [],
      total: data?.total ?? 0,
      statistics: data?.statistics ?? {}
    }
  }))
}
