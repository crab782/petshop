import request from '../request'

/**
 * 商品分类信息接口
 */
export interface ProductCategory {
  id: number
  categoryName: string
  categoryCode: string
  parentId?: number
  parentName?: string
  level: number
  icon?: string
  description?: string
  sortOrder: number
  status: 'enabled' | 'disabled'
  hasChildren?: boolean
  children?: ProductCategory[]
  createTime: string
  updateTime: string
}

/**
 * 商品分类列表查询参数
 */
export interface ProductCategoryListParams {
  page?: number
  pageSize?: number
  keyword?: string
  parentId?: number
  status?: string
}

/**
 * 获取商品分类列表
 */
export function getProductCategoryList(params: ProductCategoryListParams) {
  return request({
    url: '/api/admin/erp/product-category/list',
    method: 'get',
    params
  })
}

/**
 * 获取商品分类详情
 */
export function getProductCategoryDetail(id: number) {
  return request({
    url: `/api/admin/erp/product-category/${id}`,
    method: 'get'
  })
}

/**
 * 创建商品分类
 */
export function createProductCategory(data: Partial<ProductCategory>) {
  return request({
    url: '/api/admin/erp/product-category/create',
    method: 'post',
    data
  })
}

/**
 * 更新商品分类信息
 */
export function updateProductCategory(id: number, data: Partial<ProductCategory>) {
  return request({
    url: `/api/admin/erp/product-category/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除商品分类
 */
export function deleteProductCategory(id: number) {
  return request({
    url: `/api/admin/erp/product-category/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除商品分类
 */
export function batchDeleteProductCategories(ids: number[]) {
  return request({
    url: '/api/admin/erp/product-category/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 批量更新商品分类状态
 */
export function batchUpdateProductCategoryStatus(ids: number[], status: string) {
  return request({
    url: '/api/admin/erp/product-category/batch/status',
    method: 'put',
    data: { ids, status }
  })
}

/**
 * 获取分类树形结构
 */
export function getProductCategoryTree() {
  return request({
    url: '/api/admin/erp/product-category/tree',
    method: 'get'
  })
}

/**
 * 更新分类排序
 */
export function updateProductCategorySort(items: Array<{ id: number; sortOrder: number }>) {
  return request({
    url: '/api/admin/erp/product-category/batch/sort',
    method: 'put',
    data: items
  })
}

/**
 * 获取所有启用的分类
 */
export function getEnabledProductCategories() {
  return request({
    url: '/api/admin/erp/product-category/enabled',
    method: 'get'
  })
}
