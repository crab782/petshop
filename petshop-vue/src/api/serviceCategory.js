import request from '@/utils/request'

export function getServiceCategoryTree(params) {
  return request({
    url: '/admin/service-category/tree',
    method: 'get',
    params
  })
}

export function getServiceCategoryChildren(id, params) {
  return request({
    url: `/admin/service-category/${id}/children`,
    method: 'get',
    params
  })
}

export function createServiceCategory(data) {
  return request({
    url: '/admin/service-category',
    method: 'post',
    data
  })
}

export function updateServiceCategory(id, data) {
  return request({
    url: `/admin/service-category/${id}`,
    method: 'put',
    data
  })
}

export function deleteServiceCategory(id) {
  return request({
    url: `/admin/service-category/${id}`,
    method: 'delete'
  })
}

export function sortServiceCategory(id, data) {
  return request({
    url: `/admin/service-category/${id}/sort`,
    method: 'put',
    data
  })
}

export function moveServiceCategory(id, data) {
  return request({
    url: `/admin/service-category/${id}/move`,
    method: 'put',
    data
  })
}

export function importServiceCategories(data) {
  return request({
    url: '/admin/service-category/import',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function exportServiceCategories(params) {
  return request({
    url: '/admin/service-category/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function getServiceCategoryDetail(id) {
  return request({
    url: `/admin/service-category/${id}`,
    method: 'get'
  })
}
