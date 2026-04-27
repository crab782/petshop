import request from '@/utils/request'

export function getCategoryAccessRules(params) {
  return request({
    url: '/admin/category-access-rule',
    method: 'get',
    params
  })
}

export function getCategoryAccessRuleByCategoryId(categoryId) {
  return request({
    url: `/admin/category-access-rule/category/${categoryId}`,
    method: 'get'
  })
}

export function createCategoryAccessRule(data) {
  return request({
    url: '/admin/category-access-rule',
    method: 'post',
    data
  })
}

export function updateCategoryAccessRule(id, data) {
  return request({
    url: `/admin/category-access-rule/${id}`,
    method: 'put',
    data
  })
}

export function deleteCategoryAccessRule(id) {
  return request({
    url: `/admin/category-access-rule/${id}`,
    method: 'delete'
  })
}

export function toggleCategoryAccessRule(id) {
  return request({
    url: `/admin/category-access-rule/${id}/toggle`,
    method: 'put'
  })
}

export function validateCategoryAccess(params) {
  return request({
    url: '/admin/category-access-rule/validate',
    method: 'get',
    params
  })
}

export function getCategoryAccessRuleDetail(id) {
  return request({
    url: `/admin/category-access-rule/${id}`,
    method: 'get'
  })
}

export function getServiceCategories(params) {
  return request({
    url: '/admin/service-category/tree',
    method: 'get',
    params
  })
}

export function getMerchants(params) {
  return request({
    url: '/admin/merchant',
    method: 'get',
    params
  })
}
