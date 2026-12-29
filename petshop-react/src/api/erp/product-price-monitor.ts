import request from '../request'

/**
 * 商品价格监控信息接口
 */
export interface ProductPriceMonitor {
  id: number
  productId: number
  productName: string
  merchantId: number
  merchantName: string
  originalPrice: number
  currentPrice: number
  priceChange: number
  priceChangeRate: number
  monitorType: 'abnormal_increase' | 'abnormal_decrease' | 'below_cost' | 'price_fixing'
  alertLevel: 'low' | 'medium' | 'high' | 'critical'
  description: string
  status: 'pending' | 'investigating' | 'resolved' | 'ignored'
  handlerId?: number
  handlerName?: string
  handleTime?: string
  handleResult?: string
  createTime: string
  updateTime: string
}

/**
 * 商品价格监控列表查询参数
 */
export interface ProductPriceMonitorListParams {
  page?: number
  pageSize?: number
  productId?: number
  merchantId?: number
  keyword?: string
  monitorType?: string
  alertLevel?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取商品价格监控列表
 */
export function getProductPriceMonitorList(params: ProductPriceMonitorListParams) {
  return request({
    url: '/api/admin/erp/product-price-monitor/list',
    method: 'get',
    params
  })
}

/**
 * 获取商品价格监控详情
 */
export function getProductPriceMonitorDetail(id: number) {
  return request({
    url: `/api/admin/erp/product-price-monitor/${id}`,
    method: 'get'
  })
}

/**
 * 创建价格监控记录
 */
export function createPriceMonitorAlert(data: Partial<ProductPriceMonitor>) {
  return request({
    url: '/api/admin/erp/product-price-monitor/create',
    method: 'post',
    data
  })
}

/**
 * 更新价格监控信息
 */
export function updatePriceMonitor(id: number, data: Partial<ProductPriceMonitor>) {
  return request({
    url: `/api/admin/erp/product-price-monitor/${id}`,
    method: 'put',
    data
  })
}

/**
 * 处理价格异常
 */
export function handlePriceMonitor(id: number, data: {
  handleResult: string
  status: 'resolved' | 'ignored'
}) {
  return request({
    url: `/api/admin/erp/product-price-monitor/${id}/handle`,
    method: 'put',
    data
  })
}

/**
 * 删除价格监控记录
 */
export function deletePriceMonitor(id: number) {
  return request({
    url: `/api/admin/erp/product-price-monitor/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除价格监控记录
 */
export function batchDeletePriceMonitors(ids: number[]) {
  return request({
    url: '/api/admin/erp/product-price-monitor/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取价格监控统计
 */
export function getPriceMonitorStatistics(params: ProductPriceMonitorListParams) {
  return request({
    url: '/api/admin/erp/product-price-monitor/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取价格趋势数据
 */
export function getPriceTrend(productId: number, days: number = 30) {
  return request({
    url: `/api/admin/erp/product-price-monitor/trend/${productId}`,
    method: 'get',
    params: { days }
  })
}

/**
 * 导出价格监控数据
 */
export function exportPriceMonitorData(params: ProductPriceMonitorListParams) {
  return request({
    url: '/api/admin/erp/product-price-monitor/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
