import request from '@/utils/request'

/**
 * 班次类型
 */
export type ShiftType = 'morning' | 'afternoon' | 'evening' | 'full_day' | 'flexible'

/**
 * 技师排班接口
 */
export interface TechnicianSchedule {
  id: number
  technicianId: number
  technicianName: string
  workDate: string
  shiftType: ShiftType
  startTime: string
  endTime: string
  workHours: number
  status: 'active' | 'cancelled' | 'completed'
  notes?: string
  createdAt?: string
}

/**
 * 排班统计接口
 */
export interface ScheduleStats {
  totalSchedules: number
  totalWorkHours: number
  avgWorkHours: number
  utilizationRate: number
  byTechnician: Array<{
    technicianId: number
    technicianName: string
    scheduleCount: number
    totalHours: number
  }>
  byDate: Array<{
    date: string
    scheduleCount: number
    totalHours: number
  }>
}

/**
 * 排班列表参数接口
 */
export interface ScheduleListParams {
  page?: number
  size?: number
  technicianId?: number
  startDate?: string
  endDate?: string
  shiftType?: ShiftType
}

/**
 * 创建排班参数接口
 */
export interface CreateScheduleParams {
  technicianId: number
  workDate: string
  shiftType: ShiftType
  startTime: string
  endTime: string
  workHours: number
  notes?: string
}

/**
 * 更新排班参数接口
 */
export interface UpdateScheduleParams {
  technicianId?: number
  workDate?: string
  shiftType?: ShiftType
  startTime?: string
  endTime?: string
  workHours?: number
  notes?: string
  status?: 'active' | 'cancelled' | 'completed'
}

/**
 * 请假类型
 */
export type LeaveType = 'personal' | 'sick' | 'annual' | 'other'

/**
 * 请假状态
 */
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

/**
 * 技师请假接口
 */
export interface TechnicianLeave {
  id: number
  technicianId: number
  technicianName: string
  leaveType: LeaveType
  startDate: string
  endDate: string
  leaveDays: number
  reason: string
  status: LeaveStatus
  approverId?: number
  approverName?: string
  approveTime?: string
  rejectReason?: string
  createdAt?: string
}

/**
 * 请假列表参数接口
 */
export interface LeaveListParams {
  page?: number
  size?: number
  technicianId?: number
  status?: LeaveStatus
  startDate?: string
  endDate?: string
}

/**
 * 创建请假参数接口
 */
export interface CreateLeaveParams {
  technicianId: number
  leaveType: LeaveType
  startDate: string
  endDate: string
  reason: string
}

/**
 * 审批请假参数接口
 */
export interface ApproveLeaveParams {
  status: 'approved' | 'rejected'
  rejectReason?: string
}

/**
 * 获取排班列表
 * @param params 查询参数
 * @returns 排班列表数据
 */
export const getScheduleList = (params: ScheduleListParams) => {
  return request<TechnicianSchedule[]>({
    url: '/api/merchant/pms/schedules',
    method: 'GET',
    data: params
  })
}

/**
 * 获取排班详情
 * @param id 排班 ID
 * @returns 排班详情数据
 */
export const getScheduleDetail = (id: number) => {
  return request<TechnicianSchedule>({
    url: `/api/merchant/pms/schedules/${id}`,
    method: 'GET'
  })
}

/**
 * 创建排班
 * @param data 创建参数
 * @returns 操作结果
 */
export const createSchedule = (data: CreateScheduleParams) => {
  return request({
    url: '/api/merchant/pms/schedules',
    method: 'POST',
    data
  })
}

/**
 * 更新排班
 * @param id 排班 ID
 * @param data 更新参数
 * @returns 操作结果
 */
export const updateSchedule = (id: number, data: UpdateScheduleParams) => {
  return request({
    url: `/api/merchant/pms/schedules/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除排班
 * @param id 排班 ID
 * @returns 操作结果
 */
export const deleteSchedule = (id: number) => {
  return request({
    url: `/api/merchant/pms/schedules/${id}`,
    method: 'DELETE'
  })
}

/**
 * 获取排班统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getScheduleStats = (params?: { startDate?: string; endDate?: string }) => {
  return request<ScheduleStats>({
    url: '/api/merchant/pms/schedules/stats',
    method: 'GET',
    data: params
  })
}

/**
 * 检查排班冲突
 * @param technicianId 技师 ID
 * @param workDate 工作日期
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param excludeId 排除的排班 ID（编辑时使用）
 * @returns 是否存在冲突
 */
export const checkScheduleConflict = (
  technicianId: number,
  workDate: string,
  startTime: string,
  endTime: string,
  excludeId?: number
) => {
  return request<boolean>({
    url: '/api/merchant/pms/schedules/check-conflict',
    method: 'POST',
    data: { technicianId, workDate, startTime, endTime, excludeId }
  })
}

/**
 * 获取请假列表
 * @param params 查询参数
 * @returns 请假列表数据
 */
export const getLeaveList = (params: LeaveListParams) => {
  return request<TechnicianLeave[]>({
    url: '/api/merchant/pms/leaves',
    method: 'GET',
    data: params
  })
}

/**
 * 获取请假详情
 * @param id 请假 ID
 * @returns 请假详情数据
 */
export const getLeaveDetail = (id: number) => {
  return request<TechnicianLeave>({
    url: `/api/merchant/pms/leaves/${id}`,
    method: 'GET'
  })
}

/**
 * 创建请假
 * @param data 创建参数
 * @returns 操作结果
 */
export const createLeave = (data: CreateLeaveParams) => {
  return request({
    url: '/api/merchant/pms/leaves',
    method: 'POST',
    data
  })
}

/**
 * 审批请假
 * @param id 请假 ID
 * @param data 审批参数
 * @returns 操作结果
 */
export const approveLeave = (id: number, data: ApproveLeaveParams) => {
  return request({
    url: `/api/merchant/pms/leaves/${id}/approve`,
    method: 'POST',
    data
  })
}

/**
 * 取消请假
 * @param id 请假 ID
 * @returns 操作结果
 */
export const cancelLeave = (id: number) => {
  return request({
    url: `/api/merchant/pms/leaves/${id}/cancel`,
    method: 'POST'
  })
}

/**
 * 获取请假统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getLeaveStats = (params?: { startDate?: string; endDate?: string }) => {
  return request({
    url: '/api/merchant/pms/leaves/stats',
    method: 'GET',
    data: params
  })
}
