import request from '@/utils/request'

/**
 * 客户信息接口
 */
export interface Customer {
  id: number
  userId: number
  merchantId: number
  nickname: string
  avatar?: string
  phone?: string
  level: string
  levelName: string
  totalConsumption: number
  consumptionCount: number
  lastConsumptionDate?: string
  status: string
  createdAt: string
  pets?: Pet[]
}

/**
 * 宠物信息接口
 */
export interface Pet {
  id: number
  name: string
  species: string
  breed: string
  age?: number
  gender: string
  avatar?: string
}

/**
 * 客户统计信息接口
 */
export interface CustomerStats {
  totalCustomers: number
  totalConsumption: number
  avgConsumption: number
  levelDistribution: Array<{
    level: string
    levelName: string
    count: number
  }>
  recentCustomers: Array<{
    date: string
    count: number
  }>
}

/**
 * 客户列表参数接口
 */
export interface CustomerListParams {
  page: number
  size: number
  keyword?: string
  level?: string
  status?: string
  minConsumption?: number
  maxConsumption?: number
}

/**
 * 客户列表响应接口
 */
export interface CustomerListResponse {
  list: Customer[]
  total: number
}

/**
 * 更新客户等级参数接口
 */
export interface UpdateCustomerLevelParams {
  level: string
}

/**
 * 获取客户列表
 * @param params 查询参数
 * @returns 客户列表数据
 */
export const getCustomerList = (params: CustomerListParams) => {
  return request<CustomerListResponse>({
    url: '/api/merchant/crm/customers',
    method: 'GET',
    data: params
  })
}

/**
 * 获取客户详情
 * @param id 客户 ID
 * @returns 客户详情数据
 */
export const getCustomerDetail = (id: number) => {
  return request<Customer>({
    url: `/api/merchant/crm/customers/${id}`,
    method: 'GET'
  })
}

/**
 * 更新客户等级
 * @param id 客户 ID
 * @param data 更新参数
 * @returns 操作结果
 */
export const updateCustomerLevel = (id: number, data: UpdateCustomerLevelParams) => {
  return request({
    url: `/api/merchant/crm/customers/${id}/level`,
    method: 'PUT',
    data
  })
}

/**
 * 获取客户统计
 * @returns 客户统计数据
 */
export const getCustomerStats = () => {
  return request<CustomerStats>({
    url: '/api/merchant/crm/customers/stats',
    method: 'GET'
  })
}
