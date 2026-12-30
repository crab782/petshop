import request from '../request'

export type ExitReviewStatus =
  | 'pending'
  | 'applying'
  | 'reviewing'
  | 'approved'
  | 'rejected'
  | 'settling'
  | 'completed'

export type ExitStatus = 'active' | 'frozen' | 'settling' | 'cancelled'

export type ExitType = 'voluntary' | 'forced'

export interface MerchantExit {
  id: number
  merchantId: number
  merchantName?: string
  exitType: ExitType
  exitTypeLabel?: string
  exitReason: string
  exitDescription?: string
  settlementAmount?: number
  pendingOrderCount?: number
  pendingRefundAmount?: number
  violationRecords?: string
  blacklistDays?: number
  applyTime?: string
  reviewStatus: ExitReviewStatus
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
  freezeReason?: string
  status: ExitStatus
  statusLabel?: string
  createdAt?: string
  updatedAt?: string
}

export interface MerchantExitQuery {
  page: number
  pageSize: number
  keyword?: string
  exitType?: ExitType | ''
  reviewStatus?: ExitReviewStatus | ''
  status?: ExitStatus | ''
  startDate?: string
  endDate?: string
}

export interface MerchantExitListResponse {
  records: MerchantExit[]
  total: number
  page: number
  pageSize: number
  pages?: number
}

export interface MerchantExitRequest {
  merchantId: number
  exitType: ExitType
  exitReason: string
  exitDescription?: string
}

export interface ExitReviewRequest {
  id: number
  reviewResult: 'approved' | 'rejected'
  reviewComment: string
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

export interface ExitStatistics {
  total: number
  reviewStatusCounts: Record<string, number>
  statusCounts: Record<string, number>
}

const BASE = '/api/admin/exit'

export const applyExit = (data: MerchantExitRequest) => {
  return request.post<MerchantExit>(BASE, data)
}

export const getExitById = (id: number) => {
  return request.get<MerchantExit>(`${BASE}/${id}`)
}

export const reviewExit = (id: number, data: ExitReviewRequest) => {
  return request.put<MerchantExit>(`${BASE}/${id}/review`, data)
}

export const freezeMerchant = (data: ExitFreezeRequest) => {
  return request.post<MerchantExit>(`${BASE}/freeze`, data)
}

export const unfreezeMerchant = (merchantId: number, operatorId?: number) => {
  return request.post<MerchantExit>(`${BASE}/${merchantId}/unfreeze`, undefined, {
    params: operatorId == null ? undefined : { operatorId },
  })
}

export const getExitList = (params: MerchantExitQuery) => {
  return request.get<MerchantExitListResponse>(`${BASE}/list`, { params })
}

export const checkExitEligibility = (merchantId: number) => {
  return request.get<ExitEligibilityCheck>(`${BASE}/check-eligibility`, {
    params: { merchantId },
  })
}

export const getExitStatistics = () => {
  return request.get<ExitStatistics>(`${BASE}/statistics`)
}
