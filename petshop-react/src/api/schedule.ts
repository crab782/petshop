import request from './request'
import { api } from './axios'

/**
 * 排班计划
 */
export interface Schedule {
  id: number
  merchantId: number
  serviceId: number
  serviceName?: string
  scheduleDate: string
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
  timeSlots?: TimeSlot[]
}

/**
 * 时间段
 */
export interface TimeSlot {
  id: number
  scheduleId: number
  startTime: string
  endTime: string
  totalSlots: number
  availableSlots: number
  bookedSlots: number
}

/**
 * 排班查询参数
 */
export interface ScheduleQuery {
  startDate?: string
  endDate?: string
  page?: number
  size?: number
}

/**
 * 排班列表响应
 */
export interface ScheduleListResponse {
  content: Schedule[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

/**
 * 创建排班数据
 */
export interface CreateScheduleData {
  serviceId: number
  scheduleDate: string
  status?: 'active' | 'inactive'
}

/**
 * 更新排班数据
 */
export interface UpdateScheduleData {
  serviceId?: number
  scheduleDate?: string
  status?: 'active' | 'inactive'
}

/**
 * 创建时间段数据
 */
export interface CreateTimeSlotData {
  startTime: string
  endTime: string
  totalSlots: number
}

/**
 * 生成时间段参数
 */
export interface GenerateTimeSlotsParams {
  startTime: string
  endTime: string
  durationMinutes: number
  slotsPerHour: number
}

/**
 * 批量创建排班参数
 */
export interface BatchCreateSchedulesParams {
  serviceId: number
  dates: string[]
  startTime: string
  endTime: string
  durationMinutes: number
  slotsPerHour: number
}

/**
 * 排班请求 (旧版兼容)
 */
export interface ScheduleRequest {
  doctorId: number
  scheduleDate: string
  startTime: string
  endTime: string
  maxAppointments: number
  status: number
  notes?: string
}

/**
 * 获取排班列表
 */
export const getSchedules = (params: ScheduleQuery) => {
  return api.get<ScheduleListResponse>('/api/merchant/schedules', { params })
}

/**
 * 获取排班详情
 */
export const getSchedule = (id: number) => {
  return api.get<Schedule>(`/api/merchant/schedules/${id}`)
}

/**
 * 创建排班
 */
export const createSchedule = (data: CreateScheduleData) => {
  return api.post<Schedule>('/api/merchant/schedules', data)
}

/**
 * 更新排班
 */
export const updateSchedule = (id: number, data: UpdateScheduleData) => {
  return api.put<Schedule>(`/api/merchant/schedules/${id}`, data)
}

/**
 * 删除排班
 */
export const deleteSchedule = (id: number) => {
  return api.delete<void>(`/api/merchant/schedules/${id}`)
}

/**
 * 创建时间段
 */
export const createTimeSlots = (scheduleId: number, timeSlots: CreateTimeSlotData[]) => {
  return api.post<TimeSlot[]>(`/api/merchant/schedules/${scheduleId}/time-slots`, timeSlots)
}

/**
 * 自动生成时间段
 */
export const generateTimeSlots = (scheduleId: number, params: GenerateTimeSlotsParams) => {
  return api.post<TimeSlot[]>(`/api/merchant/schedules/${scheduleId}/generate-slots`, null, { params })
}

/**
 * 更新时间段
 */
export const updateTimeSlot = (id: number, totalSlots: number) => {
  return api.put<TimeSlot>(`/api/merchant/time-slots/${id}`, null, { params: { totalSlots } })
}

/**
 * 删除时间段
 */
export const deleteTimeSlot = (id: number) => {
  return api.delete<void>(`/api/merchant/time-slots/${id}`)
}

/**
 * 批量创建排班
 */
export const batchCreateSchedules = (params: BatchCreateSchedulesParams) => {
  return api.post<Schedule[]>('/api/merchant/schedules/batch', null, { params })
}

/**
 * 根据日期范围获取排班
 */
export const getSchedulesByDateRange = (startDate: string, endDate: string) => {
  return api.get<Schedule[]>('/api/merchant/schedules/date-range', { params: { startDate, endDate } })
}

/**
 * 根据日期获取排班
 */
export const getSchedulesByDate = (date: string) => {
  return api.get<Schedule[]>('/api/merchant/schedules/by-date', { params: { date } })
}


/* Vue API 兼容补齐 */
export const scheduleApi = {} as any

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
export const getScheduleByDate = (date: string) =>
  request.get<Schedule[]>('/api/merchant/schedules/by-date', { params: { date } })
