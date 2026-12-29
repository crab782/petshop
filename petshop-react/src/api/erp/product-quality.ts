import request from '../request'

/**
 * 商品质量管理信息接口
 */
export interface ProductQuality {
  id: number
  productId: number
  productName: string
  merchantId: number
  merchantName: string
  qualityType: 'complaint' | 'return' | 'defect' | 'recall' | 'inspection'
  qualityLevel: 'minor' | 'moderate' | 'serious' | 'critical'
  description: string
  evidence: string[]
  affectedBatch?: string
  affectedQuantity?: number
  status: 'pending' | 'investigating' | 'resolved' | 'closed'
  handlerId?: number
  handlerName?: string
  handleTime?: string
  handleResult?: string
  createTime: string
  updateTime: string
}

/**
 * 商品质量列表查询参数
 */
export interface ProductQualityListParams {
  page?: number
  pageSize?: number
  productId?: number
  merchantId?: number
  keyword?: string
  qualityType?: string
  qualityLevel?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取商品质量列表
 */
export function getProductQualityList(params: ProductQualityListParams) {
  return request({
    url: '/api/admin/erp/product-quality/list',
    method: 'get',
    params
  })
}

/**
 * 获取商品质量详情
 */
export function getProductQualityDetail(id: number) {
  return request({
    url: `/api/admin/erp/product-quality/${id}`,
    method: 'get'
  })
}

/**
 * 创建商品质量记录
 */
export function createProductQuality(data: Partial<ProductQuality>) {
  return request({
    url: '/api/admin/erp/product-quality/create',
    method: 'post',
    data
  })
}

/**
 * 更新商品质量信息
 */
export function updateProductQuality(id: number, data: Partial<ProductQuality>) {
  return request({
    url: `/api/admin/erp/product-quality/${id}`,
    method: 'put',
    data
  })
}

/**
 * 处理质量问题
 */
export function handleProductQuality(id: number, data: {
  handleResult: string
  status: 'resolved' | 'closed'
}) {
  return request({
    url: `/api/admin/erp/product-quality/${id}/handle`,
    method: 'put',
    data
  })
}

/**
 * 发起商品召回
 */
export function initiateProductRecall(productId: number, data: {
  reason: string
  affectedBatch: string
  affectedQuantity: number
  recallDeadline: string
}) {
  return request({
    url: `/api/admin/erp/product-quality/recall/${productId}`,
    method: 'post',
    data
  })
}

/**
 * 删除商品质量记录
 */
export function deleteProductQuality(id: number) {
  return request({
    url: `/api/admin/erp/product-quality/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除商品质量记录
 */
export function batchDeleteProductQualities(ids: number[]) {
  return request({
    url: '/api/admin/erp/product-quality/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取商品质量统计
 */
export function getProductQualityStatistics(params: ProductQualityListParams) {
  return request({
    url: '/api/admin/erp/product-quality/statistics',
    method: 'get',
    params
  })
}

/**
 * 导出商品质量数据
 */
export function exportProductQualityData(params: ProductQualityListParams) {
  return request({
    url: '/api/admin/erp/product-quality/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function inspectProduct(id: number, data?: any) {
  return Promise.resolve({ code: 0, data: null })
}

export function recordQualityIssue(id: number, data?: any) {
  return Promise.resolve({ code: 0, data: null })
}
