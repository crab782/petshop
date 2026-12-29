import request from '@/api/request'

/**
 * 技师类型定义
 */
export interface PmsTechnician {
  id: number
  merchantId: number
  userId: number
  employeeNo: string
  name: string
  technicianType: string
  level: string
  phone: string
  email: string
  avatar: string
  bio: string
  specialization: string[]
  certificates: string[]
  workStatus: string
  hireDate: string
  resignationDate: string
  commissionRate: number
  baseSalary: number
  totalServices: number
  totalRevenue: number
  avgRating: number
}

/**
 * 技师列表请求参数
 */
export interface TechnicianListParams {
  page: number
  pageSize: number
  name?: string
  technicianType?: string
  level?: string
  workStatus?: string
}

/**
 * 创建技师请求参数
 */
export interface TechnicianCreateRequest {
  employeeNo: string
  name: string
  technicianType: string
  level: string
  phone: string
  email: string
  bio?: string
  specialization?: string[]
  certificates?: string[]
  commissionRate: number
  baseSalary: number
}

/**
 * 更新技师请求参数
 */
export interface TechnicianUpdateRequest {
  employeeNo?: string
  name?: string
  technicianType?: string
  level?: string
  phone?: string
  email?: string
  bio?: string
  specialization?: string[]
  certificates?: string[]
  workStatus?: string
  commissionRate?: number
  baseSalary?: number
}

/**
 * 获取技师列表
 */
export function getTechnicianList(params: TechnicianListParams) {
  return request.get<{ data: PmsTechnician[]; total: number }>('/api/merchant/pms/technicians', { params })
}

/**
 * 获取技师详情
 */
export function getTechnicianDetail(id: number) {
  return request.get<PmsTechnician>(`/api/merchant/pms/technicians/${id}`)
}

/**
 * 创建技师
 */
export function createTechnician(data: TechnicianCreateRequest) {
  return request.post<{ id: number; employeeNo: string; name: string }>(
    '/api/merchant/pms/technicians',
    data
  )
}

/**
 * 更新技师
 */
export function updateTechnician(id: number, data: TechnicianUpdateRequest) {
  return request.put<PmsTechnician>(`/api/merchant/pms/technicians/${id}`, data)
}

/**
 * 删除技师
 */
export function deleteTechnician(id: number) {
  return request.delete(`/api/merchant/pms/technicians/${id}`)
}

/**
 * 更新技师状态
 */
export function updateTechnicianStatus(id: number, workStatus: string) {
  return request.put<PmsTechnician>(`/api/merchant/pms/technicians/${id}/status`, { workStatus })
}

/**
 * 获取技师统计数据
 */
export function getTechnicianStats(id: number) {
  return request.get<{
    totalServices: number
    totalRevenue: number
    avgRating: number
    commissionAmount: number
  }>(`/api/merchant/pms/technicians/${id}/stats`)
}

/**
 * 获取技师排班
 */
export function getTechnicianSchedule(id: number, startDate: string, endDate: string) {
  return request.get(`/api/merchant/pms/technicians/${id}/schedule`, {
    params: { startDate, endDate }
  })
}

/**
 * 更新技师排班
 */
export function updateTechnicianSchedule(id: number, schedule: any[]) {
  return request.put(`/api/merchant/pms/technicians/${id}/schedule`, { schedule })
}

/**
 * 获取技师请假列表
 */
export function getTechnicianLeaves(id: number) {
  return request.get(`/api/merchant/pms/technicians/${id}/leaves`)
}

/**
 * 审批技师请假
 */
export function approveTechnicianLeave(id: number, approved: boolean, reason?: string) {
  return request.post(`/api/merchant/pms/technicians/${id}/leave-approve`, { approved, reason })
}

/**
 * 获取技师佣金结算
 */
export function getTechnicianCommission(id: number, month: string) {
  return request.get(`/api/merchant/pms/technicians/${id}/commission`, { params: { month } })
}

/**
 * 结算技师佣金
 */
export function settleTechnicianCommission(id: number, month: string) {
  return request.post(`/api/merchant/pms/technicians/${id}/commission-settle`, { month })
}


/* Vue API 兼容补齐 */
export const approveLeave = (...args: any[]) => request.post('/api/leave', args[0])

export const createAssessment = (...args: any[]) => request.post('/api/assessment', args[0])

export const createCommission = (...args: any[]) => request.post('/api/commission', args[0])

export const createLeave = (...args: any[]) => request.post('/api/leave', args[0])

export const createSchedule = (...args: any[]) => request.post('/api/schedule', args[0])

export const createTechnicianLeave = (...args: any[]) => request.post('/api/technician-leave', args[0])

export const deleteSchedule = (...args: any[]) => request.delete('/api/schedule', args[0])

export const getAssessments = (...args: any[]) => request.get('/api/assessments', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getCommissions = (...args: any[]) => request.get('/api/commissions', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getLeaves = (...args: any[]) => request.get('/api/leaves', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getSchedules = (...args: any[]) => request.get('/api/schedules', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getTechnicianLeaveRecords = (...args: any[]) => request.get('/api/technician-leave-records', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type TechnicianLeave = any
