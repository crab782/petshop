import { api } from './index'

export interface ServiceRecordDTO {
  id: number
  recordNo?: string
  appointmentNo?: string
  userId?: number
  userName?: string
  petId?: number
  petName?: string
  serviceItemId?: number
  serviceItemName?: string
  technicianId?: number
  technicianName?: string
  startTime?: string
  endTime?: string
  actualDuration?: number
  qualityScore?: number
  customerSatisfaction?: number
  serviceResult?: string
  beforePhotos?: string[]
  afterPhotos?: string[]
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface ServiceRecordQuery {
  page?: number
  size?: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface ServiceRecordListResponse {
  list: ServiceRecordDTO[]
  total: number
  page: number
  size: number
}

export interface PmsServiceQualityCheck {
  id: number
  recordId: number
  checkDate: string
  checkType: string
  totalScore: number
  passStatus: number
  inspectorId: number
  issuesFound?: string
  improvementSuggestions?: string
  createdAt?: string
}

export const getServiceRecords = (params: ServiceRecordQuery) => {
  return api.get<ServiceRecordListResponse>('/api/merchant/pms/service-records', { params })
}

export const getServiceRecordDetail = (id: number) => {
  return api.get<ServiceRecordDTO>(`/api/merchant/pms/service-records/${id}`)
}

export const updateServiceRecord = (id: number, data: Partial<ServiceRecordDTO>) => {
  return api.put<ServiceRecordDTO>(`/api/merchant/pms/service-records/${id}`, data)
}

export const getQualityChecks = (recordId: number) => {
  return api.get<PmsServiceQualityCheck[]>(`/api/merchant/pms/service-records/${recordId}/quality-checks`)
}
