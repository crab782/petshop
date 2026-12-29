import request from '../request'

/**
 * 人员管理相关 API
 */

/**
 * 员工信息接口
 */
export interface StaffMember {
  id: number
  employeeNo: string
  name: string
  gender: 'male' | 'female'
  phone: string
  email?: string
  avatar?: string
  position: string
  department?: string
  role?: string
  status: 'active' | 'inactive' | 'resigned'
  hireDate: string
  resignationDate?: string
  idCard?: string
  emergencyContact?: string
  emergencyPhone?: string
  address?: string
  bankAccount?: string
  bankName?: string
  baseSalary?: number
  commissionRate?: number
  createdAt?: string
  updatedAt?: string
}

/**
 * 员工查询参数
 */
export interface StaffQuery {
  page: number
  pageSize: number
  keyword?: string
  department?: string
  position?: string
  status?: 'all' | 'active' | 'inactive' | 'resigned'
}

/**
 * 员工列表响应
 */
export interface StaffListResponse {
  list: StaffMember[]
  total: number
  page: number
  pageSize: number
}

/**
 * 员工创建数据
 */
export interface StaffCreateData {
  employeeNo: string
  name: string
  gender: 'male' | 'female'
  phone: string
  email?: string
  position: string
  department?: string
  role?: string
  hireDate: string
  idCard?: string
  emergencyContact?: string
  emergencyPhone?: string
  address?: string
  bankAccount?: string
  bankName?: string
  baseSalary?: number
  commissionRate?: number
}

/**
 * 员工更新数据
 */
export interface StaffUpdateData extends Partial<StaffCreateData> {
  id: number
  status?: 'active' | 'inactive' | 'resigned'
  resignationDate?: string
}

/**
 * 获取员工列表
 */
export const getStaffList = (params: StaffQuery) => {
  return request.get<StaffListResponse>('/api/merchant/staff', { params })
}

/**
 * 获取员工详情
 */
export const getStaffDetail = (id: number) => {
  return request.get<StaffMember>(`/api/merchant/staff/${id}`)
}

/**
 * 创建员工
 */
export const createStaff = (data: StaffCreateData) => {
  return request.post<StaffMember>('/api/merchant/staff', data)
}

/**
 * 更新员工信息
 */
export const updateStaff = (data: StaffUpdateData) => {
  return request.put<StaffMember>(`/api/merchant/staff/${data.id}`, data)
}

/**
 * 删除员工
 */
export const deleteStaff = (id: number) => {
  return request.delete(`/api/merchant/staff/${id}`)
}

/**
 * 批量删除员工
 */
export const batchDeleteStaff = (ids: number[]) => {
  return request.delete('/api/merchant/staff/batch', { data: { ids } })
}

/**
 * 更新员工状态
 */
export const updateStaffStatus = (id: number, status: 'active' | 'inactive' | 'resigned') => {
  return request.put<StaffMember>(`/api/merchant/staff/${id}/status`, { status })
}

/**
 * 获取员工职位列表
 */
export interface StaffPosition {
  id: number
  name: string
  code: string
  description?: string
  baseSalary?: number
  commissionRate?: number
  status: 'enabled' | 'disabled'
}

export const getStaffPositions = () => {
  return request.get<StaffPosition[]>('/api/merchant/staff/positions')
}

/**
 * 获取员工部门列表
 */
export interface StaffDepartment {
  id: number
  name: string
  code: string
  managerId?: number
  managerName?: string
  status: 'enabled' | 'disabled'
}

export const getStaffDepartments = () => {
  return request.get<StaffDepartment[]>('/api/merchant/staff/departments')
}

/**
 * 获取员工角色列表
 */
export interface StaffRole {
  id: number
  name: string
  code: string
  description?: string
  permissions?: string[]
  status: 'enabled' | 'disabled'
}

export const getStaffRoles = () => {
  return request.get<StaffRole[]>('/api/merchant/staff/roles')
}
