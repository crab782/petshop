import request from '../request'

export interface MerchantExit {
  id: number
  merchantId: number
  merchantName?: string
  exitType: 'voluntary' | 'forced'
  exitTypeLabel?: string
  exitReason: string
  exitDescription?: string
  settlementAmount?: number
  pendingOrderCount?: number
  pendingRefundAmount?: number
  violationRecords?: string
  blacklistDays?: number
  applyTime?: string
  reviewStatus: 'applying' | 'reviewing' | 'approved' | 'rejected' | 'settling' | 'completed'
  reviewStatusLabel?: string
  reviewedBy?: number
  reviewerName?: string
  reviewedAt?: string
  reviewComment?: string
  settlementCompletedAt?: string
  qualificationsCancelled?: boolean
  accountClosed?: boolean
  closedAt?: string
  closureReason?: string
  status: 'active' | 'frozen' | 'settling' | 'cancelled'
  statusLabel?: string
  createdAt: string
  updatedAt: string
}

export interface MerchantExitQuery {
  page: number
  pageSize: number
  keyword?: string
  exitType?: 'voluntary' | 'forced'
  reviewStatus?: 'applying' | 'reviewing' | 'approved' | 'rejected' | 'settling' | 'completed'
  status?: 'active' | 'frozen' | 'settling' | 'cancelled'
  startDate?: string
  endDate?: string
}

export interface MerchantExitListResponse {
  records: MerchantExit[]
  total: number
  page: number
  pageSize: number
}

export interface MerchantExitRequest {
  merchantId: number
  exitType: 'voluntary' | 'forced'
  exitReason: string
  exitDescription?: string
}

export interface ExitReviewRequest {
  id: number
  reviewResult: 'approved' | 'rejected'
  reviewComment?: string
  reviewerId?: number
}

export interface ExitFreezeRequest {
  merchantId: number
  freezeReason: string
  freezeDescription?: string
  operatorId?: number
}

export interface ExitEligibilityCheck {
  eligible: boolean
  pendingOrderCount: number
  pendingSettlementAmount: number
  pendingRefundAmount: number
  message: string
}

export const applyExit = (data: MerchantExitRequest) => {
  return request.post<MerchantExit>('/api/merchant/exit', data)
}

export const getExitById = (id: number) => {
  return request.get<MerchantExit>(`/api/merchant/exit/${id}`)
}

export const reviewExit = (id: number, data: ExitReviewRequest) => {
  return request.put<MerchantExit>(`/api/merchant/exit/${id}/review`, data)
}

export const freezeMerchant = (data: ExitFreezeRequest) => {
  return request.post<MerchantExit>('/api/merchant/exit/freeze', data)
}

export const unfreezeMerchant = (merchantId: number) => {
  return request.post<MerchantExit>(`/api/merchant/exit/${merchantId}/unfreeze`)
}

export const getExitList = (params: MerchantExitQuery) => {
  return request.get<MerchantExitListResponse>('/api/merchant/exit/list', { params })
}

export const checkExitEligibility = (merchantId: number) => {
  return request.get<ExitEligibilityCheck>('/api/merchant/exit/check-eligibility', {
    params: { merchantId }
  })
}
