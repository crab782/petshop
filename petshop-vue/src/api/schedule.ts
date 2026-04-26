import request from './request'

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

export interface TimeSlot {
  id: number
  scheduleId: number
  startTime: string
  endTime: string
  totalSlots: number
  availableSlots: number
  bookedSlots: number
}

export interface ScheduleQuery {
  startDate?: string
  endDate?: string
  page?: number
  size?: number
}

export interface ScheduleListResponse {
  content: Schedule[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface CreateScheduleData {
  serviceId: number
  scheduleDate: string
  status?: 'active' | 'inactive'
}

export interface UpdateScheduleData {
  serviceId?: number
  scheduleDate?: string
  status?: 'active' | 'inactive'
}

export interface CreateTimeSlotData {
  startTime: string
  endTime: string
  totalSlots: number
}

export interface GenerateTimeSlotsParams {
  startTime: string
  endTime: string
  durationMinutes: number
  slotsPerHour: number
}

export interface BatchCreateSchedulesParams {
  serviceId: number
  dates: string[]
  startTime: string
  endTime: string
  durationMinutes: number
  slotsPerHour: number
}

export const scheduleApi = {
  getSchedules: (params: ScheduleQuery) =>
    request.get<ScheduleListResponse>('/api/merchant/schedules', { params }),

  getSchedule: (id: number) =>
    request.get<Schedule>(`/api/merchant/schedules/${id}`),

  createSchedule: (data: CreateScheduleData) =>
    request.post<Schedule>('/api/merchant/schedules', data),

  updateSchedule: (id: number, data: UpdateScheduleData) =>
    request.put<Schedule>(`/api/merchant/schedules/${id}`, data),

  deleteSchedule: (id: number) =>
    request.delete(`/api/merchant/schedules/${id}`),

  createTimeSlots: (scheduleId: number, timeSlots: CreateTimeSlotData[]) =>
    request.post<TimeSlot[]>(`/api/merchant/schedules/${scheduleId}/time-slots`, timeSlots),

  generateTimeSlots: (scheduleId: number, params: GenerateTimeSlotsParams) =>
    request.post<TimeSlot[]>(`/api/merchant/schedules/${scheduleId}/generate-slots`, null, { params }),

  updateTimeSlot: (id: number, totalSlots: number) =>
    request.put<TimeSlot>(`/api/merchant/time-slots/${id}`, null, { params: { totalSlots } }),

  deleteTimeSlot: (id: number) =>
    request.delete(`/api/merchant/time-slots/${id}`),

  batchCreateSchedules: (params: BatchCreateSchedulesParams) =>
    request.post<Schedule[]>('/api/merchant/schedules/batch', null, { params }),

  getSchedulesByDateRange: (startDate: string, endDate: string) =>
    request.get<Schedule[]>('/api/merchant/schedules/date-range', { params: { startDate, endDate } }),

  getScheduleByDate: (date: string) =>
    request.get<Schedule[]>('/api/merchant/schedules/by-date', { params: { date } }),
}
