import { request } from '../utils/request'
import type { Appointment, PaginationParams, PaginationResult } from '../types'

export const appointmentApi = {
  create(data: {
    serviceId: number
    petId: number
    appointmentTime: string
    remark?: string
  }) {
    return request.post<{ appointmentId: number; orderNo: string }>('/mobile/appointment/create', data)
  },

  getList(params: PaginationParams & { status?: number }) {
    return request.get<PaginationResult<Appointment>>('/mobile/appointment/list', params)
  },

  getDetail(id: number) {
    return request.get<Appointment>(`/mobile/appointment/${id}`)
  },

  cancel(id: number, reason: string) {
    return request.post('/mobile/appointment/cancel', { id, reason })
  },

  update(id: number, data: { appointmentTime?: string; remark?: string }) {
    return request.put(`/mobile/appointment/${id}`, data)
  },
}
