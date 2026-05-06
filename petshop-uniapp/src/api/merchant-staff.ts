import request from '@/utils/request'

/**
 * 员工信息接口
 */
export interface Staff {
  id: number
  merchantId: number
  userId?: number
  name: string
  phone: string
  avatar?: string
  position: string
  positionName: string
  employeeNo: string
  status: string
  statusName: string
  salary?: number
  workContent?: string
  hireDate: string
  createdAt: string
}

/**
 * 员工列表参数接口
 */
export interface StaffListParams {
  page: number
  size: number
  keyword?: string
  position?: string
  status?: string
}

/**
 * 员工列表响应接口
 */
export interface StaffListResponse {
  list: Staff[]
  total: number
}

/**
 * 创建员工参数接口
 */
export interface CreateStaffParams {
  name: string
  phone: string
  position: string
  salary?: number
  workContent?: string
  hireDate?: string
}

/**
 * 更新员工参数接口
 */
export interface UpdateStaffParams {
  name?: string
  phone?: string
  position?: string
  salary?: number
  workContent?: string
  status?: string
}

/**
 * 获取员工列表
 * @param params 查询参数
 * @returns 员工列表数据
 */
export const getStaffList = (params: StaffListParams) => {
  return request<StaffListResponse>({
    url: '/api/merchant/staff',
    method: 'GET',
    data: params
  })
}

/**
 * 获取员工详情
 * @param id 员工 ID
 * @returns 员工详情数据
 */
export const getStaffDetail = (id: number) => {
  return request<Staff>({
    url: `/api/merchant/staff/${id}`,
    method: 'GET'
  })
}

/**
 * 创建员工
 * @param data 创建参数
 * @returns 操作结果
 */
export const createStaff = (data: CreateStaffParams) => {
  return request({
    url: '/api/merchant/staff',
    method: 'POST',
    data
  })
}

/**
 * 更新员工
 * @param id 员工 ID
 * @param data 更新参数
 * @returns 操作结果
 */
export const updateStaff = (id: number, data: UpdateStaffParams) => {
  return request({
    url: `/api/merchant/staff/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除员工
 * @param id 员工 ID
 * @returns 操作结果
 */
export const deleteStaff = (id: number) => {
  return request({
    url: `/api/merchant/staff/${id}`,
    method: 'DELETE'
  })
}
