import { api } from './axios'

export function getServiceCategoryTree(params?: any) {
  return api.get('/admin/service-category/tree', { params })
}

export function getServiceCategoryChildren(id: number, params?: any) {
  return api.get(`/admin/service-category/${id}/children`, { params })
}

export function createServiceCategory(data: any) {
  return api.post('/admin/service-category', data)
}

export function updateServiceCategory(id: number, data: any) {
  return api.put(`/admin/service-category/${id}`, data)
}

export function deleteServiceCategory(id: number) {
  return api.delete(`/admin/service-category/${id}`)
}

export function sortServiceCategory(id: number, data: any) {
  return api.put(`/admin/service-category/${id}/sort`, data)
}

export function moveServiceCategory(id: number, data: any) {
  return api.put(`/admin/service-category/${id}/move`, data)
}

export function importServiceCategories(data: any) {
  return api.post('/admin/service-category/import', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function exportServiceCategories(params?: any) {
  return api.get('/admin/service-category/export', { params, responseType: 'blob' })
}

export function getServiceCategoryDetail(id: number) {
  return api.get(`/admin/service-category/${id}`)
}
