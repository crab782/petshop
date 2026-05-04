import { get, post } from '@/utils/request'
import type { Appointment, Pet } from '@/types'

export function getPetList() {
  return get<Pet[]>('/api/pets')
}

export function addPet(data: Partial<Pet>) {
  return post<Pet>('/api/pets', data)
}

export function updatePet(id: number, data: Partial<Pet>) {
  return post<Pet>(`/api/pets/${id}`, data)
}

export function deletePet(id: number) {
  return post(`/api/pets/${id}/delete`)
}

export function getAppointmentList(params?: { status?: string; page?: number; size?: number }) {
  return get<{ list: Appointment[]; total: number }>('/api/appointments', params)
}

export function createAppointment(data: { serviceId: number; petId: number; appointmentTime: string }) {
  return post<Appointment>('/api/appointments', data)
}

export function cancelAppointment(id: number) {
  return post(`/api/appointments/${id}/cancel`)
}
