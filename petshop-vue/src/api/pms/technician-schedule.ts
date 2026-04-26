import request from '@/utils/request'

/**
 * 技师排班接口定义
 */
export interface TechnicianSchedule {
  id: number
  technicianId: number
  technicianName: string
  workDate: string
  shiftType: string
  startTime: string
  endTime: string
  workHours: number
  status: string
  actualClockIn?: string
  actualClockOut?: string
  notes?: string
}

/**
 * 排班统计接口
 */
export interface ScheduleStats {
  totalSchedules: number
  totalWorkHours: number
  avgWorkHours: number
  utilizationRate: number
  byTechnician: TechnicianStats[]
  byDate: DailyStats[]
}

/**
 * 技师统计
 */
export interface TechnicianStats {
  technicianId: number
  technicianName: string
  totalSchedules: number
  totalWorkHours: number
  avgWorkHours: number
  utilizationRate: number
}

/**
 * 每日统计
 */
export interface DailyStats {
  date: string
  totalSchedules: number
  totalWorkHours: number
  technicianCount: number
}

/**
 * 创建排班请求
 */
export interface CreateScheduleRequest {
  technicianId: number
  workDate: string
  shiftType: string
  startTime: string
  endTime: string
  workHours: number
  notes?: string
}

/**
 * 更新排班请求
 */
export interface UpdateScheduleRequest {
  technicianId?: number
  workDate?: string
  shiftType?: string
  startTime?: string
  endTime?: string
  workHours?: number
  status?: string
  notes?: string
}

/**
 * 排班日历视图模式
 */
export type CalendarViewMode = 'day' | 'week' | 'month'

/**
 * 排班查询参数
 */
export interface ScheduleQueryParams {
  technicianId?: number
  startDate?: string
  endDate?: string
}

/**
 * 获取排班列表
 */
export function getScheduleList(params?: ScheduleQueryParams) {
  return request.get<TechnicianSchedule[]>('/api/merchant/pms/technicians/schedules', { params })
}

/**
 * 创建排班
 */
export function createSchedule(data: CreateScheduleRequest) {
  return request.post<{ id: number; technicianId: number; workDate: string }>(
    '/api/merchant/pms/technicians/schedules',
    data
  )
}

/**
 * 更新排班
 */
export function updateSchedule(id: number, data: UpdateScheduleRequest) {
  return request.put<TechnicianSchedule>(`/api/merchant/pms/technicians/schedules/${id}`, data)
}

/**
 * 删除排班
 */
export function deleteSchedule(id: number) {
  return request.delete(`/api/merchant/pms/technicians/schedules/${id}`)
}

/**
 * 获取排班统计数据
 */
export function getScheduleStats(startDate: string, endDate: string) {
  return request.get<ScheduleStats>('/api/merchant/pms/technicians/schedules/stats', {
    params: { startDate, endDate }
  })
}

/**
 * 检查排班冲突
 */
export function checkScheduleConflict(
  technicianId: number,
  workDate: string,
  startTime: string,
  endTime: string,
  excludeId?: number
) {
  return request.get<boolean>('/api/merchant/pms/technicians/schedules/check-conflict', {
    params: { technicianId, workDate, startTime, endTime, excludeId }
  })
}
