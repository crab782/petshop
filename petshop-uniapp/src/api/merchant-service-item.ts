import request from '@/utils/request'

/**
 * 服务类型
 */
export type ServiceType = 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'

/**
 * 服务项目接口
 */
export interface ServiceItem {
  id: number
  merchantId: number
  name: string
  code?: string
  description?: string
  type: ServiceType
  typeName?: string
  price: number
  originalPrice?: number
  duration: number
  images?: string
  status: 0 | 1
  isPopular?: 0 | 1
  sort?: number
  serviceProcess?: string
  serviceStandard?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 服务分类接口
 */
export interface ServiceCategory {
  value: string
  label: string
  icon?: string
}

/**
 * 服务列表参数接口
 */
export interface ServiceItemListParams {
  page?: number
  size?: number
  keyword?: string
  type?: ServiceType
  status?: 0 | 1
  isPopular?: 0 | 1
  minPrice?: number
  maxPrice?: number
}

/**
 * 服务列表响应接口
 */
export interface ServiceItemListResponse {
  list: ServiceItem[]
  total: number
}

/**
 * 创建服务项目参数接口
 */
export interface CreateServiceItemParams {
  name: string
  code?: string
  description?: string
  type: ServiceType
  price: number
  originalPrice?: number
  duration: number
  images?: string
  serviceProcess?: string
  serviceStandard?: string
  isPopular?: 0 | 1
  sort?: number
}

/**
 * 更新服务项目参数接口
 */
export interface UpdateServiceItemParams {
  name?: string
  code?: string
  description?: string
  type?: ServiceType
  price?: number
  originalPrice?: number
  duration?: number
  images?: string
  status?: 0 | 1
  isPopular?: 0 | 1
  sort?: number
  serviceProcess?: string
  serviceStandard?: string
}

/**
 * 服务分类列表
 */
export const serviceCategories: ServiceCategory[] = [
  { value: 'grooming', label: '美容洗护', icon: '🛁' },
  { value: 'medical', label: '医疗服务', icon: '🏥' },
  { value: 'boarding', label: '寄养服务', icon: '🏠' },
  { value: 'training', label: '训练服务', icon: '🎓' },
  { value: 'transportation', label: '出行服务', icon: '🚗' },
  { value: 'funeral', label: '殡葬服务', icon: '🕯️' },
  { value: 'other', label: '其他服务', icon: '📦' }
]

/**
 * 获取服务分类
 * @returns 服务分类列表
 */
export const getServiceCategories = () => {
  return request<ServiceCategory[]>({
    url: '/api/merchant/pms/service-items/categories',
    method: 'GET'
  })
}

/**
 * 获取服务项目列表
 * @param params 查询参数
 * @returns 服务项目列表数据
 */
export const getServiceItemList = (params: ServiceItemListParams) => {
  return request<ServiceItemListResponse>({
    url: '/api/merchant/pms/service-items',
    method: 'GET',
    data: params
  })
}

/**
 * 获取服务项目详情
 * @param id 服务项目 ID
 * @returns 服务项目详情数据
 */
export const getServiceItemDetail = (id: number) => {
  return request<ServiceItem>({
    url: `/api/merchant/pms/service-items/${id}`,
    method: 'GET'
  })
}

/**
 * 创建服务项目
 * @param data 创建参数
 * @returns 操作结果
 */
export const createServiceItem = (data: CreateServiceItemParams) => {
  return request({
    url: '/api/merchant/pms/service-items',
    method: 'POST',
    data
  })
}

/**
 * 更新服务项目
 * @param id 服务项目 ID
 * @param data 更新参数
 * @returns 操作结果
 */
export const updateServiceItem = (id: number, data: UpdateServiceItemParams) => {
  return request({
    url: `/api/merchant/pms/service-items/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除服务项目
 * @param id 服务项目 ID
 * @returns 操作结果
 */
export const deleteServiceItem = (id: number) => {
  return request({
    url: `/api/merchant/pms/service-items/${id}`,
    method: 'DELETE'
  })
}

/**
 * 批量更新服务项目状态
 * @param ids 服务项目 ID 列表
 * @param status 状态
 * @returns 操作结果
 */
export const batchUpdateServiceItemsStatus = (ids: number[], status: 0 | 1) => {
  return request({
    url: '/api/merchant/pms/service-items/batch/status',
    method: 'PUT',
    data: { ids, status }
  })
}

/**
 * 批量删除服务项目
 * @param ids 服务项目 ID 列表
 * @returns 操作结果
 */
export const batchDeleteServiceItems = (ids: number[]) => {
  return request({
    url: '/api/merchant/pms/service-items/batch',
    method: 'DELETE',
    data: { ids }
  })
}

/**
 * 获取服务项目统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getServiceItemStats = (params?: { type?: ServiceType }) => {
  return request({
    url: '/api/merchant/pms/service-items/stats',
    method: 'GET',
    data: params
  })
}
