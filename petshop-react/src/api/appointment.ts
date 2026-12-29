import request from './request'
import { api } from './axios'

export interface TimeSlot {
  id: number
  timeRange: string
  startTime: string
  endTime: string
  availableSlots: number
  isAvailable: boolean
}

export interface AvailableSlotsResponse {
  date: string
  slots: TimeSlot[]
  workingHours: {
    start: string
    end: string
  }
}

export const getAvailableSlots = (serviceId: number, date: string) => {
  return api.get<AvailableSlotsResponse>(`/api/user/services/${serviceId}/available-slots`, { params: { date } })
}

export interface CreateAppointmentData {
  serviceId: number
  timeSlotId: number
  petId: number
  notes?: string
  serviceType?: string
  serviceRequirements?: string
  address?: string
  distance?: number
  emergencyContact?: string
}

export interface CreateAppointmentResponse {
  appointmentId: number
  orderNo: string
  totalPrice: number
  status: string
}

export const createAppointment = (data: CreateAppointmentData) => {
  return api.post<CreateAppointmentResponse>('/api/user/appointments', data)
}

export interface PayAppointmentResponse {
  success: boolean
  payUrl?: string
  qrCode?: string
  transactionId?: string
}

export const payAppointment = (appointmentId: number, payMethod: string) => {
  return api.post<PayAppointmentResponse>(`/api/user/appointments/${appointmentId}/pay`, null, { params: { payMethod } })
}

export interface AppointmentPayStatus {
  appointmentId: number
  payStatus: 'pending' | 'paying' | 'success' | 'failed'
  payTime?: string
  transactionId?: string
}

export const getAppointmentPayStatus = (appointmentId: number) => {
  return api.get<AppointmentPayStatus>(`/api/user/appointments/${appointmentId}/pay/status`)
}


/* Vue API 兼容补齐 */
export const getAppointment = (...args: any[]) => request.get('/api/appointment', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const updateAppointment = (...args: any[]) => request.put('/api/appointment', args[0])

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type AppointmentRequest = any
