import { request } from '../utils/request'
import type { Service, PaginationParams, PaginationResult } from '../types'

export const serviceApi = {
  getList(params: PaginationParams & { categoryId?: number; keyword?: string }) {
    return request.get<PaginationResult<Service>>('/mobile/service/list', params)
  },

  getDetail(id: number) {
    return request.get<Service>(`/mobile/service/${id}`)
  },

  getCategories() {
    return request.get<{ id: number; name: string; icon: string }[]>('/mobile/service/categories')
  },

  getRecommend() {
    return request.get<Service[]>('/mobile/service/recommend')
  },
}
