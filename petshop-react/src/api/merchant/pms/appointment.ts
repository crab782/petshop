import request from '../../request'

export type AppointmentStatus = 
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'in_service'
  | 'completed'
  | 'cancelled'

export type AppointmentSource = 
  | 'online'
  | 'offline'
  | 'phone'

export interface Appointment {
  id: number
  userId: number
  userName: string
  userPhone?: string
  petId: number
  petName: string
  serviceItemId: number
  serviceItemName: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  appointmentTime: string
  duration: number
  status: AppointmentStatus
  source: AppointmentSource
  totalPrice: number
  deposit?: number
  queueNumber?: number
  remark?: string
  cancelReason?: string
  createdAt: string
  updatedAt: string
}

export interface AppointmentListQuery {
  page?: number
  pageSize?: number
  status?: AppointmentStatus
  source?: AppointmentSource
  technicianId?: number
  serviceItemId?: number
  userId?: number
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface AppointmentCreateRequest {
  userId?: number
  userName: string
  userPhone?: string
  petId?: number
  petName?: string
  serviceItemId: number
  technicianId?: number
  veterinarianId?: number
  appointmentTime: string
  duration: number
  source?: AppointmentSource
  totalPrice: number
  remark?: string
}

export interface AppointmentUpdateRequest {
  status?: AppointmentStatus
  technicianId?: number
  veterinarianId?: number
  appointmentTime?: string
  duration?: number
  remark?: string
  queueNumber?: number
  [key: string]: any
}

export interface AppointmentAllocateRequest {
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
}

export interface AppointmentReminderRequest {
  type: string
  content: string
}

export interface AppointmentExceptionRequest {
  type: string
  description: string
}

export interface CalendarAppointment {
  id: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: AppointmentStatus
  technicianName?: string
}

export interface AppointmentStats {
  totalToday: number
  waitingCount: number
  inServiceCount: number
  completedCount: number
  cancelledCount: number
  totalRevenue: number
  weekGrowth?: number
  monthGrowth?: number
}

export interface QueueInfo {
  appointmentId: number
  queueNumber: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianName?: string
}

export function getAppointmentList(params?: AppointmentListQuery) {
  return request.get<Appointment[]>('/merchant/pms/appointments', { params })
}

export function getAppointmentDetail(id: number) {
  return request.get<Appointment>(`/merchant/pms/appointments/${id}`)
}

export function createAppointment(data: AppointmentCreateRequest) {
  return request.post<Appointment>('/merchant/pms/appointments', data)
}

export function updateAppointment(id: number, data: AppointmentUpdateRequest) {
  return request.put<Appointment>(`/merchant/pms/appointments/${id}`, data)
}

export function cancelAppointment(id: number, reason: string) {
  return request.delete<Appointment>(`/merchant/pms/appointments/${id}`, { data: { reason } })
}

export function confirmAppointment(id: number) {
  return request.put<Appointment>(`/merchant/pms/appointments/${id}/confirm`, {})
}

export function allocateTechnician(id: number, data: AppointmentAllocateRequest) {
  return request.put<Appointment>(`/merchant/pms/appointments/${id}/allocate`, data)
}

export function getAppointmentQueue() {
  return request.get<QueueInfo[]>('/merchant/pms/appointments/queue')
}

export function sendReminder(id: number, data: AppointmentReminderRequest) {
  return request.put(`/merchant/pms/appointments/${id}/remind`, data)
}

export function getExceptions(status?: string) {
  return request.get('/merchant/pms/appointments/exceptions', { params: { status } })
}

export function reportException(id: number, data: AppointmentExceptionRequest) {
  return request.post(`/merchant/pms/appointments/${id}/exception`, data)
}

export function getCalendarData(params?: {
  startDate?: string
  endDate?: string
  technicianId?: number
  status?: string
}) {
  return request.get<CalendarAppointment[]>('/merchant/pms/appointments/calendar', { params })
}

export function getAppointmentStats(params?: {
  startDate?: string
  endDate?: string
}) {
  return request.get<AppointmentStats>('/merchant/pms/appointments/stats', { params })
}

export function callNumber(id: number) {
  return updateAppointment(id, { status: 'in_service' })
}

export function completeService(id: number) {
  return updateAppointment(id, { status: 'completed' })
}

export function startQueue(id: number) {
  return updateAppointment(id, { status: 'checked_in' })
}


/* Vue API 兼容补齐 */
export const getTechnicianList = (...args: any[]) => request.get('/api/technician-list', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })
