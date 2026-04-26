import request from './request'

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
  return request.get<AvailableSlotsResponse>(`/api/user/services/${serviceId}/available-slots`, { params: { date } })
}

export interface CreateAppointmentData {
  serviceId: number
  timeSlotId: number
  petId: number
  remark?: string
}

export interface CreateAppointmentResponse {
  appointmentId: number
  orderNo: string
  totalPrice: number
  status: string
}

export const createAppointment = (data: CreateAppointmentData) => {
  return request.post<CreateAppointmentResponse>('/api/user/appointments', data)
}

export interface PayAppointmentResponse {
  success: boolean
  payUrl?: string
  qrCode?: string
  transactionId?: string
}

export const payAppointment = (appointmentId: number, payMethod: string) => {
  return request.post<PayAppointmentResponse>(`/api/user/appointments/${appointmentId}/pay`, null, { params: { payMethod } })
}

export interface AppointmentPayStatus {
  appointmentId: number
  payStatus: 'pending' | 'paying' | 'success' | 'failed'
  payTime?: string
  transactionId?: string
}

export const getAppointmentPayStatus = (appointmentId: number) => {
  return request.get<AppointmentPayStatus>(`/api/user/appointments/${appointmentId}/pay/status`)
}
