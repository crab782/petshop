import { get, post } from '@/utils/request'
import type { Product, Category } from '@/types'

export function getProductList(params?: { categoryId?: number; keyword?: string; page?: number; size?: number }) {
  return get<{ list: Product[]; total: number }>('/api/products', params)
}

export function getProductDetail(id: number) {
  return get<Product>(`/api/products/${id}`)
}

export function getCategoryList() {
  return get<Category[]>('/api/categories')
}

export function searchProducts(keyword: string, page = 1, size = 10) {
  return get<{ list: Product[]; total: number }>('/api/products/search', { keyword, page, size })
}
