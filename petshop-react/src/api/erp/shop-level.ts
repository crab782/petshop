import request from '../request'

/**
 * 店铺等级信息接口
 */
export interface ShopLevel {
  id: number
  levelName: string
  levelCode: string
  description?: string
  icon?: string
  minScore: number
  maxScore?: number
  minTransactionAmount: number
  minOrderCount: number
  benefits: string[]
  privileges: string[]
  status: 'enabled' | 'disabled'
  sortOrder: number
  createTime: string
  updateTime: string
}

/**
 * 店铺等级列表查询参数
 */
export interface ShopLevelListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
}

/**
 * 获取店铺等级列表
 */
export function getShopLevelList(params: ShopLevelListParams) {
  return request({
    url: '/api/admin/erp/shop-level/list',
    method: 'get',
    params
  })
}

/**
 * 获取店铺等级详情
 */
export function getShopLevelDetail(id: number) {
  return request({
    url: `/api/admin/erp/shop-level/${id}`,
    method: 'get'
  })
}

/**
 * 创建店铺等级
 */
export function createShopLevel(data: Partial<ShopLevel>) {
  return request({
    url: '/api/admin/erp/shop-level/create',
    method: 'post',
    data
  })
}

/**
 * 更新店铺等级信息
 */
export function updateShopLevel(id: number, data: Partial<ShopLevel>) {
  return request({
    url: `/api/admin/erp/shop-level/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除店铺等级
 */
export function deleteShopLevel(id: number) {
  return request({
    url: `/api/admin/erp/shop-level/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除店铺等级
 */
export function batchDeleteShopLevels(ids: number[]) {
  return request({
    url: '/api/admin/erp/shop-level/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 批量更新店铺等级状态
 */
export function batchUpdateShopLevelStatus(ids: number[], status: string) {
  return request({
    url: '/api/admin/erp/shop-level/batch/status',
    method: 'put',
    data: { ids, status }
  })
}

/**
 * 获取所有启用的店铺等级
 */
export function getEnabledShopLevels() {
  return request({
    url: '/api/admin/erp/shop-level/enabled',
    method: 'get'
  })
}

/**
 * 更新店铺等级排序
 */
export function updateShopLevelSort(items: Array<{ id: number; sortOrder: number }>) {
  return request({
    url: '/api/admin/erp/shop-level/batch/sort',
    method: 'put',
    data: items
  })
}

/**
 * 获取店铺等级统计信息
 */
export function getShopLevelStatistics() {
  return request({
    url: '/api/admin/erp/shop-level/statistics',
    method: 'get'
  })
}
