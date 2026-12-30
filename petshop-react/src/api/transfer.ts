import request from './request'

export interface UrgentTransfer {
  id: number
  title: string
  type?: string
  breed?: string
  age?: number | string
  gender?: string
  originalPrice?: number | string
  transferPrice?: number | string
  image?: string
  images?: string[]
  reason?: string
  description?: string
  condition?: string
  location?: string
  contactPhone?: string
  userId?: number
  userName?: string
  urgency?: string
  status?: string
  createdAt?: string
  views?: number
}

export interface UrgentTransferPage {
  data: UrgentTransfer[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export const getUrgentTransfers = (params?: {
  keyword?: string
  type?: string
  urgency?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<UrgentTransferPage>('/api/urgent-transfers', { params })
}

export const getUrgentTransferDetail = (id: number) => {
  return request.get<UrgentTransfer>(`/api/urgent-transfers/${id}`)
}
