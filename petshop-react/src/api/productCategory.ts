import request from './request'

/**
 * 商品类目接口
 */
export interface ProductCategory {
  id: number
  name: string
  code: string
  parentId?: number
  parentName?: string
  level: number
  icon?: string
  description?: string
  sortOrder: number
  status: 'enabled' | 'disabled'
  hasChildren?: boolean
  children?: ProductCategory[]
  attributeCount?: number
  createTime: string
  updateTime: string
}

/**
 * 商品类目属性接口
 */
export interface CategoryAttribute {
  id: number
  categoryId: number
  name: string
  code: string
  type: 'text' | 'select' | 'multiselect' | 'number' | 'date' | 'boolean'
  required: boolean
  searchable: boolean
  filterable: boolean
  values?: string[]
  sortOrder: number
  status: 'enabled' | 'disabled'
  createTime: string
  updateTime: string
}

/**
 * 商品类目列表查询参数
 */
export interface ProductCategoryListParams {
  page?: number
  pageSize?: number
  keyword?: string
  parentId?: number
  status?: string
}

/**
 * 获取商品类目树
 */
export function getProductCategoryTree() {
  return request<ProductCategory[]>({
    url: '/api/admin/product-categories/tree',
    method: 'get'
  })
}

/**
 * 获取商品类目列表
 */
export function getProductCategories(params?: ProductCategoryListParams) {
  return request<{
    total: number
    data: ProductCategory[]
    totalPages: number
    pageSize: number
    page: number
  }>({
    url: '/api/admin/product-categories',
    method: 'get',
    params
  })
}

/**
 * 获取子类目
 */
export function getProductCategoryChildren(id: number) {
  return request<ProductCategory[]>({
    url: `/api/admin/product-categories/${id}/children`,
    method: 'get'
  })
}

/**
 * 创建商品类目
 */
export function createProductCategory(data: Partial<ProductCategory>) {
  return request<ProductCategory>({
    url: '/api/admin/product-categories',
    method: 'post',
    data
  })
}

/**
 * 更新商品类目
 */
export function updateProductCategory(id: number, data: Partial<ProductCategory>) {
  return request<ProductCategory>({
    url: `/api/admin/product-categories/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除商品类目
 */
export function deleteProductCategory(id: number) {
  return request({
    url: `/api/admin/product-categories/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除商品类目
 */
export function batchDeleteProductCategories(ids: number[]) {
  return request({
    url: '/api/admin/product-categories/batch',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 调整类目排序
 */
export function sortProductCategory(id: number, data: { sortOrder: number }) {
  return request<ProductCategory>({
    url: `/api/admin/product-categories/${id}/sort`,
    method: 'put',
    data
  })
}

/**
 * 批量调整排序
 */
export function batchSortProductCategories(items: Array<{ id: number; sortOrder: number }>) {
  return request({
    url: '/api/admin/product-categories/batch/sort',
    method: 'put',
    data: items
  })
}

/**
 * 获取类目属性
 */
export function getProductCategoryAttributes(categoryId: number) {
  return request<CategoryAttribute[]>({
    url: `/api/admin/product-categories/${categoryId}/attributes`,
    method: 'get'
  })
}

/**
 * 获取类目属性列表 (别名)
 */
export function getCategoryAttributes(categoryId: number) {
  return getProductCategoryAttributes(categoryId)
}

/**
 * 保存类目属性
 */
export function saveProductCategoryAttributes(categoryId: number, data: Partial<CategoryAttribute>[]) {
  return request<CategoryAttribute[]>({
    url: `/api/admin/product-categories/${categoryId}/attributes`,
    method: 'post',
    data
  })
}

/**
 * 更新类目属性
 */
export function updateCategoryAttribute(id: number, data: Partial<CategoryAttribute>) {
  return request<CategoryAttribute>({
    url: `/api/admin/product-category-attributes/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除类目属性
 */
export function deleteCategoryAttribute(id: number) {
  return request({
    url: `/api/admin/product-category-attributes/${id}`,
    method: 'delete'
  })
}

/**
 * 批量导入商品类目
 */
export function importProductCategories(data: FormData) {
  return request({
    url: '/api/admin/product-categories/import',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 导出商品类目
 */
export function exportProductCategories(params?: { keyword?: string; status?: string }) {
  return request({
    url: '/api/admin/product-categories/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 获取商品类目详情
 */
export function getProductCategoryDetail(id: number) {
  return request<ProductCategory>({
    url: `/api/admin/product-categories/${id}`,
    method: 'get'
  })
}

/**
 * 更新商品类目状态
 */
export function updateProductCategoryStatus(id: number, status: 'enabled' | 'disabled') {
  return request<ProductCategory>({
    url: `/api/admin/product-categories/${id}/status`,
    method: 'put',
    data: { status }
  })
}

/**
 * 批量更新商品类目状态
 */
export function batchUpdateProductCategoryStatus(ids: number[], status: 'enabled' | 'disabled') {
  return request({
    url: '/api/admin/product-categories/batch/status',
    method: 'put',
    data: { ids, status }
  })
}

/**
 * 切换商品类目状态
 */
export function toggleProductCategory(id: number) {
  return request<ProductCategory>({
    url: `/api/admin/product-categories/${id}/toggle`,
    method: 'put'
  })
}

/**
 * 切换类目属性状态
 */
export function toggleCategoryAttribute(id: number) {
  return request<CategoryAttribute>({
    url: `/api/admin/product-category-attributes/${id}/toggle`,
    method: 'put'
  })
}


/* Vue API 兼容补齐 */
export const createCategoryAttribute = (...args: any[]) => request.post('/api/category-attribute', args[0])

export const getCategoryAttributeDetail = (...args: any[]) => request.get('/api/category-attribute-detail', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })
