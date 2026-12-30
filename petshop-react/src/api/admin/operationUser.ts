import request from '../request'

export interface OperationUser {
  id: number
  name: string
  phone: string
  email: string
  roleId: number
  roleName: string
  position: string
  status: 'active' | 'disabled'
  department?: string
  entryDate?: string
  createdAt: string
  updatedAt: string
}

export interface OperationRole {
  id: number
  name: string
  description?: string
  permissions?: number[]
  permissionCount?: number
  createdAt?: string
}

export interface Permission {
  id: number
  name: string
  code?: string
  children?: Permission[]
}

export interface Attendance {
  id: number
  userId: number
  userName: string
  date: string
  checkInTime?: string
  checkOutTime?: string
  status: 'normal' | 'late' | 'early_leave' | 'absent'
  workHours?: number
}

export interface AttendanceStats {
  userId: number
  userName: string
  month: string
  workDays: number
  lateDays: number
  earlyLeaveDays: number
  absentDays: number
  totalWorkHours: number
}

export interface Salary {
  id: number
  userId: number
  userName: string
  month: string
  baseSalary: number
  performance: number
  commission: number
  bonus?: number
  deduction?: number
  totalSalary: number
  status: 'pending' | 'paid' | 'error'
  payDate?: string
  createdAt: string
}

export interface SalarySetting {
  id: number
  roleId: number
  roleName: string
  baseSalary: number
  performanceCoefficient: number
  commissionRate: number
  updatedAt: string
}

export interface Performance {
  id: number
  userId: number
  userName: string
  period: string
  periodType: 'monthly' | 'quarterly' | 'yearly'
  kpiScore: number
  performanceScore: number
  totalScore: number
  grade: 'A' | 'B' | 'C' | 'D' | 'E'
  comment?: string
  status: 'draft' | 'submitted' | 'approved'
  createdAt: string
  updatedAt: string
}

export interface KPI {
  id: number
  name: string
  description?: string
  targetValue: number
  weight: number
  unit?: string
  status: 'active' | 'inactive'
  createdAt?: string
}

export const getOperationUsers = (params?: any) => {
  return request.get<OperationUser[]>('/api/admin/operation/users', { params })
}

export const getOperationUserById = (id: number) => {
  return request.get<OperationUser>(`/api/admin/operation/users/${id}`)
}

export const addOperationUser = (data: Partial<OperationUser>) => {
  return request.post<OperationUser>('/api/admin/operation/users', data)
}

export const updateOperationUser = (id: number, data: Partial<OperationUser>) => {
  return request.put<OperationUser>(`/api/admin/operation/users/${id}`, data)
}

export const deleteOperationUser = (id: number) => {
  return request.delete(`/api/admin/operation/users/${id}`)
}

export const toggleOperationUserStatus = (id: number, status: string) => {
  return request.put<OperationUser>(`/api/admin/operation/users/${id}/status`, { status })
}

export const batchUpdateOperationUserStatus = (ids: number[], status: string) => {
  return request.put('/api/admin/operation/users/batch/status', { ids, status })
}

export const batchDeleteOperationUsers = (ids: number[]) => {
  return request.delete('/api/admin/operation/users/batch', { data: { ids } })
}

export const getOperationRoles = () => {
  return request.get<OperationRole[]>('/api/admin/operation/roles')
}

export const addOperationRole = (data: Partial<OperationRole>) => {
  return request.post<OperationRole>('/api/admin/operation/roles', data)
}

export const updateOperationRole = (id: number, data: Partial<OperationRole>) => {
  return request.put<OperationRole>(`/api/admin/operation/roles/${id}`, data)
}

export const deleteOperationRole = (id: number) => {
  return request.delete(`/api/admin/operation/roles/${id}`)
}

export const getPermissions = () => {
  return request.get<Permission[]>('/api/admin/operation/permissions')
}

export const getAttendance = (params?: any) => {
  return request.get<Attendance[]>('/api/admin/operation/attendance', { params })
}

export const getAttendanceStats = (params?: any) => {
  return request.get<AttendanceStats[]>('/api/admin/operation/attendance/stats', { params })
}

export const addAttendance = (data: Partial<Attendance>) => {
  return request.post<Attendance>('/api/admin/operation/attendance', data)
}

export const updateAttendance = (id: number, data: Partial<Attendance>) => {
  return request.put<Attendance>(`/api/admin/operation/attendance/${id}`, data)
}

export const deleteAttendance = (id: number) => {
  return request.delete(`/api/admin/operation/attendance/${id}`)
}

export const getSalaries = (params?: any) => {
  return request.get<Salary[]>('/api/admin/operation/salary', { params })
}

export const getSalaryById = (id: number) => {
  return request.get<Salary>(`/api/admin/operation/salary/${id}`)
}

export const addSalary = (data: Partial<Salary>) => {
  return request.post<Salary>('/api/admin/operation/salary', data)
}

export const updateSalary = (id: number, data: Partial<Salary>) => {
  return request.put<Salary>(`/api/admin/operation/salary/${id}`, data)
}

export const deleteSalary = (id: number) => {
  return request.delete(`/api/admin/operation/salary/${id}`)
}

export const calculateSalary = (userId: number, month: string) => {
  return request.post<Salary>('/api/admin/operation/salary/calculate', { userId, month })
}

export const getSalarySettings = () => {
  return request.get<SalarySetting[]>('/api/admin/operation/salary/settings')
}

export const updateSalarySetting = (id: number, data: Partial<SalarySetting>) => {
  return request.put<SalarySetting>(`/api/admin/operation/salary/settings/${id}`, data)
}

export const addSalarySetting = (data: Partial<SalarySetting>) => {
  return request.post<SalarySetting>('/api/admin/operation/salary/settings', data)
}

export const getPerformances = (params?: any) => {
  return request.get<Performance[]>('/api/admin/operation/performance', { params })
}

export const getPerformanceById = (id: number) => {
  return request.get<Performance>(`/api/admin/operation/performance/${id}`)
}

export const addPerformance = (data: Partial<Performance>) => {
  return request.post<Performance>('/api/admin/operation/performance', data)
}

export const updatePerformance = (id: number, data: Partial<Performance>) => {
  return request.put<Performance>(`/api/admin/operation/performance/${id}`, data)
}

export const deletePerformance = (id: number) => {
  return request.delete(`/api/admin/operation/performance/${id}`)
}

export const getKPIS = (params?: any) => {
  return request.get<KPI[]>('/api/admin/operation/performance/kpi', { params })
}

export const addKPI = (data: Partial<KPI>) => {
  return request.post<KPI>('/api/admin/operation/performance/kpi', data)
}

export const updateKPI = (id: number, data: Partial<KPI>) => {
  return request.put<KPI>(`/api/admin/operation/performance/kpi/${id}`, data)
}

export const deleteKPI = (id: number) => {
  return request.delete(`/api/admin/operation/performance/kpi/${id}`)
}

export const getPerformanceStats = (params?: any) => {
  return request.get<any>('/api/admin/operation/performance/stats', { params })
}

export const updateOperationUserStatus = (id: number, status: 'active' | 'disabled') => {
  return request.put<OperationUser>(`/api/admin/operation/users/${id}/status`, { status })
}

export const resetOperationUserPassword = (id: number, newPassword?: string) => {
  return request.post(`/api/admin/operation/users/${id}/reset-password`, { newPassword })
}
