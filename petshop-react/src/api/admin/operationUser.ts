import request from '../request'

export interface OperationPage<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  hasNext?: boolean
  hasPrevious?: boolean
}

export interface OperationRoleBrief {
  id: number
  roleName?: string
  roleCode?: string
  roleDescription?: string
  roleLevel?: number
  status?: string
}

export interface OperationUser {
  id: number
  username: string
  realName: string
  employeeId?: string
  email: string
  phone: string
  avatar?: string
  department?: string
  position?: string
  entryDate?: string
  status: string
  lastLoginTime?: string
  lastLoginIp?: string
  createdAt?: string
  updatedAt?: string
  roles?: OperationRoleBrief[]
  // legacy
  name?: string
  roleId?: number
  roleName?: string
}

export type Permission = OperationPermission
export interface OperationPermission {
  id: number
  permissionName: string
  // legacy
  name?: string
  children?: OperationPermission[]
  permissionCode?: string
  permissionType?: string
  resourcePath?: string
  parentId?: number
  sortOrder?: number
  icon?: string
  status?: string
  description?: string
  createdAt?: string
  updatedAt?: string
}

export interface OperationRole {
  id: number
  roleName: string
  roleCode: string
  roleDescription?: string
  roleLevel?: number
  status?: string
  createdAt?: string
  updatedAt?: string
  permissions?: OperationPermission[]
  // legacy
  name?: string
  description?: string
  permissionCount?: number
}

export interface Attendance {
  id: number
  userId: number
  userName?: string
  attendanceDate: string
  clockInTime?: string
  clockOutTime?: string
  workHours?: number
  attendanceStatus?: string
  location?: string
  remark?: string
  createdAt?: string
  updatedAt?: string
  // legacy
  date?: string
  checkInTime?: string
  checkOutTime?: string
  status?: string
}

export interface AttendanceStats {
  totalDays: number
  normalDays: number
  lateDays: number
  earlyLeaveDays: number
  absentDays: number
  totalWorkHours: number
  // legacy
  userName?: string
  month?: string
  workDays?: number
}

export interface Salary {
  id: number
  userId: number
  userName?: string
  salaryMonth: string
  baseSalary: number
  performanceSalary?: number
  bonus?: number
  deduction?: number
  actualSalary?: number
  socialSecurity?: number
  tax?: number
  paymentDate?: string
  paymentStatus?: string
  remark?: string
  createdAt?: string
  updatedAt?: string
  // legacy
  month?: string
  totalSalary?: number
  commission?: number
  performance?: number
  payDate?: string
  status?: string
}

export interface SalaryStats {
  totalEmployees: number
  totalBaseSalary: number
  totalPerformanceSalary: number
  totalBonus: number
  totalDeduction: number
  totalActualSalary: number
  paidCount: number
  unpaidCount: number
}

export interface Performance {
  id: number
  userId: number
  userName?: string
  assessmentMonth: string
  kpiScore?: number
  workAttitude?: number
  workQuality?: number
  workEfficiency?: number
  teamCooperation?: number
  totalScore?: number
  assessmentLevel?: string
  assessorId?: number
  assessorName?: string
  assessmentComment?: string
  improvementPlan?: string
  status?: string
  createdAt?: string
  updatedAt?: string
  // legacy
  period?: string
  periodType?: string
  grade?: string
  performanceScore?: number
  comment?: string
}

export interface PerformanceStats {
  totalEmployees: number
  sCount: number
  aCount: number
  bCount: number
  cCount: number
  dCount: number
  averageScore: number
}

export interface KPI {
  id: number
  kpiName: string
  kpiCode?: string
  kpiCategory?: string
  weight?: number
  targetValue?: string | number
  measurementMethod?: string
  status?: string
  // legacy
  name?: string
  description?: string
  unit?: string
}

const base = '/api/admin/operation'

/* ---------------- 运营人员 ---------------- */
export const getOperationUsers = (params?: {
  keyword?: string
  department?: string
  status?: string
  page?: number
  pageSize?: number
}) => request.get<OperationPage<OperationUser>>(`${base}/users`, { params })

export const getOperationUserById = (id: number) =>
  request.get<OperationUser>(`${base}/users/${id}`)

export const addOperationUser = (data: {
  username: string
  password: string
  realName: string
  employeeId?: string
  email?: string
  phone?: string
  avatar?: string
  department?: string
  position?: string
  entryDate?: string
  roleIds?: number[]
}) => request.post<number>(`${base}/users`, data)

export const updateOperationUser = (
  id: number,
  data: {
    username?: string
    password?: string
    realName?: string
    employeeId?: string
    email?: string
    phone?: string
    avatar?: string
    department?: string
    position?: string
    entryDate?: string
    roleIds?: number[]
  },
) => request.put<OperationUser>(`${base}/users/${id}`, data)

export const deleteOperationUser = (id: number) =>
  request.delete<boolean>(`${base}/users/${id}`)

export const updateOperationUserStatus = (id: number, status: string) =>
  request.put<OperationUser>(`${base}/users/${id}/status`, { status })

export const resetOperationUserPassword = (id: number, newPassword?: string) =>
  request.put<boolean>(`${base}/users/${id}/reset-password`, { newPassword })

/* ---------------- 角色与权限 ---------------- */
export const getOperationRoles = (params?: {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => request.get<OperationPage<OperationRole>>(`${base}/roles`, { params })

export const addOperationRole = (data: {
  roleName: string
  roleCode: string
  roleDescription?: string
  roleLevel?: number
  permissionIds?: number[]
}) => request.post<number>(`${base}/roles`, data)

export const updateOperationRole = (
  id: number,
  data: {
    roleName?: string
    roleCode?: string
    roleDescription?: string
    roleLevel?: number
    permissionIds?: number[]
  },
) => request.put<OperationRole>(`${base}/roles/${id}`, data)

export const deleteOperationRole = (id: number) =>
  request.delete<boolean>(`${base}/roles/${id}`)

export const updateRolePermissions = (id: number, permissionIds: number[]) =>
  request.put<boolean>(`${base}/roles/${id}/permissions`, { permissionIds })

export const getPermissions = () =>
  request.get<OperationPermission[]>(`${base}/permissions`)

/* ---------------- 考勤 ---------------- */
export const getAttendance = (params?: {
  userId?: number
  startDate?: string
  endDate?: string
  status?: string
  page?: number
  pageSize?: number
}) => request.get<OperationPage<Attendance>>(`${base}/attendance`, { params })

export const clockAttendance = (data: { type: string; location?: string; remark?: string }) =>
  request.post<Attendance>(`${base}/attendance/clock`, data)

export const getAttendanceStats = (params: {
  userId?: number
  startDate: string
  endDate: string
}) => request.get<AttendanceStats>(`${base}/attendance/stats`, { params })

/* ---------------- 薪资 ---------------- */
export const getSalaries = (params?: {
  userId?: number
  salaryMonth?: string
  paymentStatus?: string
  page?: number
  pageSize?: number
}) => request.get<OperationPage<Salary>>(`${base}/salary`, { params })

export const calculateSalary = (data: {
  userId: number
  salaryMonth: string
  baseSalary: number
  performanceSalary?: number
  bonus?: number
  deduction?: number
  socialSecurity?: number
  tax?: number
  remark?: string
}) => request.post<Salary>(`${base}/salary/calculate`, data)

export const updateSalarySettings = (
  userId: number,
  salaryMonth: string,
  data: {
    baseSalary: number
    performanceSalaryRatio?: number
    socialSecurityRatio?: number
    taxRatio?: number
  },
) => request.put<Salary>(`${base}/salary/settings`, data, { params: { userId, salaryMonth } })

export const paySalary = (id: number) =>
  request.put<Salary>(`${base}/salary/${id}/pay`)

export const getSalaryStats = (salaryMonth?: string) =>
  request.get<SalaryStats>(`${base}/salary/stats`, { params: { salaryMonth } })

/* ---------------- 绩效 ---------------- */
export const getPerformances = (params?: {
  userId?: number
  assessmentMonth?: string
  status?: string
  page?: number
  pageSize?: number
}) => request.get<OperationPage<Performance>>(`${base}/performance`, { params })

export const evaluatePerformance = (data: {
  userId: number
  assessmentMonth: string
  kpiScore: number
  workAttitude: number
  workQuality: number
  workEfficiency: number
  teamCooperation: number
  assessmentComment?: string
  improvementPlan?: string
}) => request.post<Performance>(`${base}/performance/evaluate`, data)

export const approvePerformance = (id: number, comment?: string) =>
  request.put<Performance>(`${base}/performance/${id}/approve`, undefined, { params: { comment } })

export const getKpiList = () =>
  request.get<KPI[]>(`${base}/performance/kpi`)

export const setKpi = (data: Record<string, any>) =>
  request.put<boolean>(`${base}/performance/kpi`, data)

export const getPerformanceStats = (assessmentMonth?: string) =>
  request.get<PerformanceStats>(`${base}/performance/stats`, { params: { assessmentMonth } })

/* ---------------- 兼容旧迁移页的别名 ---------------- */
export const getSalaryById = (id: number) => request.get<Salary>(`${base}/salary/${id}`)
export const addSalary = (data: any) => request.post<Salary>(`${base}/salary`, data)
export const updateSalary = (id: number, data: any) => request.put<Salary>(`${base}/salary/${id}`, data)
export const deleteSalary = (id: number) => request.delete<boolean>(`${base}/salary/${id}`)
export const getSalarySettings = (params?: any) => request.get<any>(`${base}/salary/settings`, { params })
export const updateSalarySetting = (id: number, data: any) => request.put<any>(`${base}/salary/settings/${id}`, data)
export const getPerformanceById = (id: number) => request.get<Performance>(`${base}/performance/${id}`)
export const deletePerformance = (id: number) => request.delete<boolean>(`${base}/performance/${id}`)
export const getKPIS = () => request.get<KPI[]>(`${base}/performance/kpi`)
export const deleteKPI = (id: number) => request.delete<boolean>(`${base}/performance/kpi/${id}`)
export const getAttendanceStatsArray = (params: any) => request.get<any>(`${base}/attendance/stats`, { params })
export type SalarySetting = any

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const addAttendance = (data: Partial<Attendance>) => {
  return request.post<Attendance>('/api/admin/attendance', data)
}

export const addKPI = (data: Partial<KPI>) => {
  return request.post<KPI>('/api/admin/kpis', data)
}

export const addPerformance = (data: Partial<Performance>) => {
  return request.post<Performance>('/api/admin/performances', data)
}

export const addSalarySetting = (data: Partial<SalarySetting>) => {
  return request.post<SalarySetting>('/api/admin/salary-settings', data)
}

export const batchDeleteOperationUsers = (ids: number[]) => {
  return request.delete('/api/admin/operation-users/batch', { data: { ids } })
}

export const batchUpdateOperationUserStatus = (ids: number[], status: string) => {
  return request.put('/api/admin/operation-users/batch/status', { ids, status })
}

export const deleteAttendance = (id: number) => {
  return request.delete(`/api/admin/attendance/${id}`)
}

export const toggleOperationUserStatus = (id: number, status: string) => {
  return request.put<OperationUser>(`/api/admin/operation-users/${id}/status`, { status })
}

export const updateAttendance = (id: number, data: Partial<Attendance>) => {
  return request.put<Attendance>(`/api/admin/attendance/${id}`, data)
}

export const updateKPI = (id: number, data: Partial<KPI>) => {
  return request.put<KPI>(`/api/admin/kpis/${id}`, data)
}

export const updatePerformance = (id: number, data: Partial<Performance>) => {
  return request.put<Performance>(`/api/admin/performances/${id}`, data)
}
