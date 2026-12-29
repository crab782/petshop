import { api } from './axios'

export interface Technician {
  id: number
  merchantId: number
  userId: number
  employeeNo: string
  name: string
  gender?: 'male' | 'female'
  technicianType: 'technician' | 'veterinarian' | 'nurse'
  level: 'junior' | 'intermediate' | 'senior' | 'expert'
  phone: string
  email: string
  avatar?: string
  bio?: string
  specialization?: string[]
  certificates?: string[]
  workStatus: 'active' | 'on_leave' | 'resigned'
  hireDate: string
  resignationDate?: string
  commissionRate: number
  baseSalary: number
  totalServices: number
  totalRevenue: number
  avgRating: number
  createdAt?: string
  updatedAt?: string
}

export interface TechnicianQuery {
  page?: number
  pageSize?: number
  name?: string
  technicianType?: string
  level?: string
  workStatus?: string
}

export interface TechnicianListResponse {
  data: Technician[]
  total: number
}

export interface TechnicianCreateRequest {
  employeeNo: string
  name: string
  gender?: string
  technicianType: string
  phone: string
  email: string
  hireDate: string
  level: string
  commissionRate: number
  baseSalary: number
  workStatus: string
  specialization?: string
  certificates?: string
  bio?: string
  avatar?: string
}

export const getTechnicianList = (params: TechnicianQuery) => {
  return api.get<TechnicianListResponse>('/api/merchant/pms/technicians', { params })
}

export const getTechnicianDetail = (id: number) => {
  return api.get<{ data: Technician }>(`/api/merchant/pms/technicians/${id}`)
}

export const createTechnician = (data: TechnicianCreateRequest) => {
  return api.post<Technician>('/api/merchant/pms/technicians', data)
}

export const updateTechnician = (id: number, data: Partial<TechnicianCreateRequest>) => {
  return api.put<Technician>(`/api/merchant/pms/technicians/${id}`, data)
}

export const deleteTechnician = (id: number) => {
  return api.delete(`/api/merchant/pms/technicians/${id}`)
}
