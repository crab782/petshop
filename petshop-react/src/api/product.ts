import { api } from './index'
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

export const getProducts = (params?: { name?: string; categoryId?: string; page?: number; pageSize?: number }) => {
  return api.get<Product[]>('/api/products', { params })
}

export const getProductById = (id: number) => {
  return api.get<Product>(`/api/products/${id}`)
}

export const searchProducts = (keyword: string) => {
  return api.get<Product[]>('/api/products/search', { params: { keyword } })
}

export const getProductReviews = (productId: number) => {
  return api.get<any[]>(`/api/products/${productId}/reviews`)
}

export const getCategories = () => {
  return api.get<ProductCategory[]>('/api/products/categories')
}

export const getCategoryTree = () => {
  return api.get<ProductCategory[]>('/api/products/categories/tree')
}

export const addCategory = (data: Omit<ProductCategory, 'id' | 'productCount' | 'createdAt'>) => {
  return api.post<ProductCategory>('/api/products/categories', data)
}

export const updateCategory = (id: number, data: Partial<ProductCategory>) => {
  return api.put<ProductCategory>(`/api/products/categories/${id}`, data)
}

export const deleteCategory = (id: number) => {
  return api.delete(`/api/products/categories/${id}`)
}

export const updateCategoryStatus = (id: number, status: 'enabled' | 'disabled') => {
  return api.put<ProductCategory>(`/api/products/categories/${id}/status`, { status })
}
