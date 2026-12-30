import request from '../request'

export interface MerchantApplication {
  id: number
  applicationNo: string
  merchantType: 'individual' | 'enterprise' | 'chain'
  merchantName: string
  businessScope?: string
  contactPerson: string
  contactPhone: string
  contactEmail: string
  businessAddress?: string
  registeredAddress?: string
  legalRepresentative?: string
  registeredCapital?: number
  establishedDate?: string
  creditCode?: string
  brandName?: string
  chainStoreCount?: number
  remarks?: string
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'withdrawn'
  rejectReason?: string
  withdrawReason?: string
  submittedAt?: string
  reviewedAt?: string
  reviewedBy?: number
  reviewedByName?: string
  createdAt: string
  updatedAt: string
}

export interface MerchantApplicationQuery {
  page: number
  pageSize: number
  keyword?: string
  merchantType?: 'individual' | 'enterprise' | 'chain'
  status?: 'all' | 'pending' | 'reviewing' | 'approved' | 'rejected' | 'withdrawn'
  startDate?: string
  endDate?: string
}

export interface MerchantApplicationListResponse {
  list: MerchantApplication[]
  total: number
  page: number
  pageSize: number
}

export interface MerchantApplicationStatistics {
  totalCount: number
  pendingCount: number
  reviewingCount: number
  approvedCount: number
  rejectedCount: number
  withdrawnCount: number
  todayCount: number
  weekCount: number
  monthCount: number
}

export interface ReviewApplicationData {
  status: 'approved' | 'rejected'
  rejectReason?: string
}

export const submitApplication = (data: Omit<MerchantApplication, 'id' | 'applicationNo' | 'status' | 'createdAt' | 'updatedAt'>) => {
  return request.post<MerchantApplication>('/api/merchant/applications', data)
}

export const getApplicationById = (id: number) => {
  return request.get<MerchantApplication>(`/api/merchant/applications/${id}`)
}

export const getApplicationByNo = (applicationNo: string) => {
  return request.get<MerchantApplication>(`/api/merchant/applications/by-no/${applicationNo}`)
}

export const updateApplication = (id: number, data: Partial<MerchantApplication>) => {
  return request.put<MerchantApplication>(`/api/merchant/applications/${id}`, data)
}

export const withdrawApplication = (id: number, reason: string) => {
  return request.post<MerchantApplication>(`/api/merchant/applications/${id}/withdraw`, { reason })
}

export const getApplicationList = (params: MerchantApplicationQuery) => {
  return request.get<MerchantApplicationListResponse>('/api/merchant/applications/list', { params })
}

export const getMyApplications = (
  page: number = 1,
  size: number = 10,
  filters?: { keyword?: string; merchantType?: string; status?: string }
) => {
  return request.get<MerchantApplicationListResponse>('/api/merchant/applications/my', {
    params: {
      page,
      size,
      keyword: filters?.keyword || undefined,
      merchantType: filters?.merchantType || undefined,
      status: filters?.status || undefined
    }
  })
}

export const reviewApplication = (id: number, data: ReviewApplicationData) => {
  return request.post<MerchantApplication>(`/api/merchant/applications/${id}/review`, data)
}

export const batchReviewApplications = (data: {
  ids: number[]
  status: 'approved' | 'rejected'
  rejectReason?: string
}) => {
  return request.post<MerchantApplication[]>('/api/merchant/applications/batch-review', data)
}

export const getStatistics = () => {
  return request.get<MerchantApplicationStatistics>('/api/merchant/applications/statistics')
}
