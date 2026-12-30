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

/* 兼容旧迁移页面（URL 对齐 petshop-vue/src/api/pms/technician.js 与当前后端控制器） */
export function getTechnicianSkills(id: number) {
  return request.get(`/api/merchant/pms/technicians/${id}/skills`)
}
export function updateTechnicianSkills(id: number, data: any) {
  return request.put(`/api/merchant/pms/technicians/${id}/skills`, data)
}
export function getSchedules(params?: any) {
  return request.get('/api/merchant/pms/technicians/schedules', { params })
}
export function createSchedule(data: any) {
  return request.post('/api/merchant/pms/technicians/schedules', data)
}
export function deleteSchedule(id: number) {
  return request.delete(`/api/merchant/pms/technicians/schedules/${id}`)
}
export function getLeaves(params?: any) {
  return request.get('/api/merchant/pms/technicians/leaves', { params })
}
export function createLeave(data: any) {
  return request.post('/api/merchant/pms/technicians/leaves', data)
}
export function approveLeave(id: number, data: any) {
  return request.put(`/api/merchant/pms/technicians/leaves/${id}`, data)
}
export function getTrainings(params?: any) {
  return request.get('/api/merchant/pms/technicians/trainings', { params })
}
export function createTraining(data: any) {
  return request.post('/api/merchant/pms/technicians/trainings', data)
}
export function getAssessments(params?: any) {
  return request.get('/api/merchant/pms/technicians/assessments', { params })
}
export function createAssessment(data: any) {
  return request.post('/api/merchant/pms/technicians/assessments', data)
}
export function getCommissions(params?: any) {
  return request.get('/api/merchant/pms/technicians/commissions', { params })
}
export function createCommission(data: any) {
  return request.post('/api/merchant/pms/technicians/commissions', data)
}
export function createTechnicianLeave(data: any) {
  return request.post('/api/merchant/pms/technicians/leaves', data)
}
export function getTechnicianLeaveRecords(params?: any) {
  return request.get('/api/merchant/pms/technicians/leaves', { params })
}
export type TechnicianLeave = any
