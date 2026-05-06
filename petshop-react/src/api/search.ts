import { api } from './index'
import type { Service, Product, MerchantInfo } from './user'

/**
 * 搜索建议
 */
export interface SearchSuggestions {
  services: Service[]
  products: Product[]
  merchants: MerchantInfo[]
}

/**
 * 热门关键词
 */
export interface HotKeyword {
  keyword: string
  count: number
}

/**
 * 获取搜索建议
 */
export const getSearchSuggestions = (keyword: string) => {
  return api.get<SearchSuggestions>('/api/search/suggestions', { params: { keyword } })
}

/**
 * 获取热门关键词
 */
export const getHotKeywords = (limit?: number) => {
  return api.get<HotKeyword[]>('/api/search/hot-keywords', { params: { limit } })
}

/**
 * 保存搜索历史
 */
export const saveSearchHistory = (keyword: string) => {
  return api.post<void>('/api/user/search-history', { keyword })
}

/**
 * 获取搜索历史
 */
export const getSearchHistory = (limit?: number) => {
  return api.get<string[]>('/api/user/search-history', { params: { limit } })
}

/**
 * 清空搜索历史
 */
export const clearSearchHistory = () => {
  return api.delete<void>('/api/user/search-history')
}
