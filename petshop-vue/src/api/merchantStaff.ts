import request from '@/utils/request'

/**
 * 员工信息
 */
export interface Staff {
  id: number
  merchantId: number
  name: string
  phone: string
  email: string
  avatar?: string
  roleId: number
  roleName: string
  position?: string
  department?: string
  employeeNo: string
  status: 'enabled' | 'disabled'
  hireDate: string
  resignationDate?: string
  createdAt: string
  updatedAt: string
}

/**
 * 员工详情
 */
export interface StaffDetail extends Staff {
  address?: string
  emergencyContact?: string
  emergencyPhone?: string
  idCard?: string
  bankCard?: string
  bankName?: string
  remarks?: string
}

/**
 * 员工列表请求参数
 */
export interface StaffListParams {
  page: number
  pageSize: number
  name?: string
  phone?: string
  roleId?: number
  status?: 'enabled' | 'disabled'
  department?: string
}

/**
 * 创建员工请求参数
 */
export interface StaffCreateRequest {
  name: string
  phone: string
  email: string
  password: string
  roleId: number
  position?: string
  department?: string
  employeeNo: string
  hireDate: string
  address?: string
  emergencyContact?: string
  emergencyPhone?: string
  idCard?: string
  bankCard?: string
  bankName?: string
  remarks?: string
}

/**
 * 更新员工请求参数
 */
export interface StaffUpdateRequest {
  name?: string
  phone?: string
  email?: string
  avatar?: string
  roleId?: number
  position?: string
  department?: string
  employeeNo?: string
  status?: 'enabled' | 'disabled'
  hireDate?: string
  resignationDate?: string
  address?: string
  emergencyContact?: string
  emergencyPhone?: string
  idCard?: string
  bankCard?: string
  bankName?: string
  remarks?: string
}

/**
 * 员工角色分配
 */
export interface StaffRoleUpdateRequest {
  roleId: number
}

/**
 * 员工状态更新
 */
export interface StaffStatusUpdateRequest {
  status: 'enabled' | 'disabled'
}

/**
 * 获取员工列表
 */
export function getStaffList(params: StaffListParams) {
  return request.get<{ records: Staff[]; total: number }>('/api/merchant/staff', { params })
}

/**
 * 获取员工详情
 */
export function getStaffDetail(id: number) {
  return request.get<StaffDetail>(`/api/merchant/staff/${id}`)
}

/**
 * 创建员工
 */
export function createStaff(data: StaffCreateRequest) {
  return request.post<{ id: number }>('/api/merchant/staff', data)
}

/**
 * 更新员工
 */
export function updateStaff(id: number, data: StaffUpdateRequest) {
  return request.put<StaffDetail>(`/api/merchant/staff/${id}`, data)
}

/**
 * 删除员工
 */
export function deleteStaff(id: number) {
  return request.delete(`/api/merchant/staff/${id}`)
}

/**
 * 更新员工角色
 */
export function updateStaffRole(id: number, data: StaffRoleUpdateRequest) {
  return request.put<Staff>(`/api/merchant/staff/${id}/role`, data)
}

/**
 * 更新员工状态
 */
export function updateStaffStatus(id: number, data: StaffStatusUpdateRequest) {
  return request.put<Staff>(`/api/merchant/staff/${id}/status`, data)
}

/**
 * 重置员工密码
 */
export function resetStaffPassword(id: number, data: { newPassword: string }) {
  return request.put(`/api/merchant/staff/${id}/reset-password`, data)
}

/**
 * 获取员工统计数据
 */
export function getStaffStats(id: number) {
  return request.get<{
    totalServices: number
    totalRevenue: number
    avgRating: number
    totalOrders: number
    completedOrders: number
  }>(`/api/merchant/staff/${id}/stats`)
}
