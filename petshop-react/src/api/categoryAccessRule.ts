import request from './request'
import { api } from './axios'

export interface CategoryAccessCondition {
  id?: number
  conditionType: string
  operator: string
  value: string | number | string[]
  description?: string
}

export interface CategoryAccessRule {
  id: number
  ruleName: string
  description: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCombination: 'AND' | 'OR'
  conditions: CategoryAccessCondition[]
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export function getCategoryAccessRules(params?: Record<string, any>) {
  return api.get('/admin/category-access-rule', { params })
}

export function getCategoryAccessRuleByCategoryId(categoryId: number | string) {
  return api.get(`/admin/category-access-rule/category/${categoryId}`)
}

export function createCategoryAccessRule(data: Partial<CategoryAccessRule>) {
  return api.post('/admin/category-access-rule', data)
}

export function updateCategoryAccessRule(id: number | string, data: Partial<CategoryAccessRule>) {
  return api.put(`/admin/category-access-rule/${id}`, data)
}

export function deleteCategoryAccessRule(id: number | string) {
  return api.delete(`/admin/category-access-rule/${id}`)
}

export function toggleCategoryAccessRule(id: number | string) {
  return api.put(`/admin/category-access-rule/${id}/toggle`)
}

export function validateCategoryAccess(params: Record<string, any>) {
  return api.get('/admin/category-access-rule/validate', { params })
}

export function getCategoryAccessRuleDetail(id: number | string): Promise<CategoryAccessRule> {
  return api.get<CategoryAccessRule>(`/admin/category-access-rule/${id}`)
}

export function getServiceCategoriesForRule(params?: Record<string, any>) {
  return api.get('/admin/service-category/tree', { params })
}

export function getMerchantsForRule(params?: Record<string, any>) {
  return api.get('/admin/merchant', { params })
}


/* Vue API 兼容补齐 */
export const getMerchants = (params?: Record<string, any>) => getMerchantsForRule(params)

export const getServiceCategories = (params?: Record<string, any>) => getServiceCategoriesForRule(params)
