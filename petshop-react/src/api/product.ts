import { api } from './axios'
import type { Product } from './user'

export interface ProductCategory {
  id: number
  name: string
  parentId?: number
  icon?: string
  description?: string
  sort: number
  status: 'enabled' | 'disabled'
  productCount?: number
  children?: ProductCategory[]
  createdAt?: string
}

export interface ProductQuery {
  page: number
  pageSize: number
  name?: string
  categoryId?: number
  petTypeId?: number
  tradeMode?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  minPrice?: number
  maxPrice?: number
  stockStatus?: 'all' | 'in_stock' | 'out_of_stock'
  status?: 'all' | 'enabled' | 'disabled'
  type?: 'all' | 'live_pet' | 'pet_supplies'
}

export interface ProductListResponse {
  list: Product[]
  total: number
  page: number
  pageSize: number
}

export const getProductCategories = () => {
  return api.get<ProductCategory[]>('/api/products/categories')
}

export const getProductCategoryTree = () => {
  return api.get<ProductCategory[]>('/api/products/categories/tree')
}

export const addProductCategory = (data: Omit<ProductCategory, 'id' | 'productCount' | 'createdAt'>) => {
  return api.post<ProductCategory>('/api/products/categories', data)
}

export const updateProductCategory = (id: number, data: Partial<ProductCategory>) => {
  return api.put<ProductCategory>(`/api/products/categories/${id}`, data)
}

export const deleteProductCategory = (id: number) => {
  return api.delete(`/api/products/categories/${id}`)
}

export const updateProductCategoryStatus = (id: number, status: 'enabled' | 'disabled') => {
  return api.put<ProductCategory>(`/api/products/categories/${id}/status`, { status })
}
