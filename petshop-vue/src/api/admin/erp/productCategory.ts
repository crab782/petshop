import request from '@/api/request'

export interface CategoryData {
  id: number
  name: string
  icon?: string
  sortOrder: number
  parentId?: number
  status: number
  description?: string
  createTime?: string
  children?: CategoryData[]
  [key: string]: any
}

function normalizeCategory(item: any): CategoryData {
  return {
    ...item,
    id: item.id,
    name: item.categoryName ?? item.name ?? '',
    icon: item.icon,
    sortOrder: item.sortOrder ?? 0,
    parentId: item.parentId,
    status: item.status === 'enabled' || item.status === 1 ? 1 : 0,
    description: item.description,
    createTime: item.createTime,
    children: Array.isArray(item.children) ? item.children.map(normalizeCategory) : undefined
  }
}

/**
 * 商品分类列表（平台端）
 */
export async function getCategoryList(params?: any) {
  const data: any = await request({
    url: '/api/admin/erp/product-category/list',
    method: 'get',
    params: {
      keyword: params?.name,
      status: params?.status,
      pageNum: params?.page,
      pageSize: params?.pageSize,
      parentId: params?.parentId
    }
  })
  const list = (data?.records ?? data?.list ?? (Array.isArray(data) ? data : [])) as any[]
  return {
    list: list.map(normalizeCategory),
    total: data?.total ?? list.length
  }
}

export async function getCategoryTree() {
  const data: any = await request({
    url: '/api/admin/erp/product-category/tree',
    method: 'get'
  })
  const list = Array.isArray(data) ? data : data?.records ?? data?.list ?? []
  return list.map(normalizeCategory) as CategoryData[]
}

export function toggleCategoryStatus(id: number) {
  return request({
    url: `/api/admin/erp/product-category/${id}/status`,
    method: 'put'
  })
}

export function deleteCategory(id: number) {
  return request({
    url: `/api/admin/erp/product-category/${id}`,
    method: 'delete'
  })
}

export function addCategory(data: Partial<CategoryData>) {
  return request({
    url: '/api/admin/erp/product-category/create',
    method: 'post',
    data: {
      categoryName: data.name,
      parentId: data.parentId,
      icon: data.icon,
      sortOrder: data.sortOrder,
      status: data.status === 1 ? 'enabled' : 'disabled',
      description: data.description
    }
  })
}

export function updateCategory(id: number, data: Partial<CategoryData>) {
  return request({
    url: '/api/admin/erp/product-category/update',
    method: 'put',
    data: {
      id,
      categoryName: data.name,
      parentId: data.parentId,
      icon: data.icon,
      sortOrder: data.sortOrder,
      status: data.status === 1 ? 'enabled' : 'disabled',
      description: data.description
    }
  })
}

export function importCategories(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/api/admin/erp/product-category/import',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function exportCategories(): Promise<Blob> {
  return request<Blob>({
    url: '/api/admin/erp/product-category/export',
    method: 'get',
    responseType: 'blob'
  })
}
