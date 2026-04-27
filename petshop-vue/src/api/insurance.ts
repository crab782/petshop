import request from './request'

export interface InsuranceProduct {
  id: number
  name: string
  type: string
  insuranceCompany: string
  coverageAmount: number
  premiumRate: number
  minPremium: number
  coveragePeriod: number
  waitingPeriod: number
  description?: string
  terms?: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface InsurancePolicy {
  id: number
  policyNumber: string
  userId: number
  userName?: string
  petId: number
  petName?: string
  productId: number
  productName?: string
  productType?: string
  merchantId?: number
  merchantName?: string
  orderId?: number
  coverageAmount: number
  premium: number
  startDate: string
  endDate: string
  status: string
  statusText?: string
  insuranceCompanyOrderNo?: string
  insuranceCompany?: string
  coveragePeriod?: number
  waitingPeriod?: number
  createdAt?: string
  updatedAt?: string
}

export interface PurchaseInsuranceRequest {
  userId: number
  petId: number
  productId: number
  merchantId?: number
  orderId?: number
  coverageAmount: number
  premium: number
}

export interface InsuranceClaim {
  id: number
  claimNumber: string
  policyId: number
  policyNumber?: string
  userId: number
  userName?: string
  petId?: number
  petName?: string
  claimAmount: number
  approvedAmount?: number
  reason: string
  description?: string
  evidenceImages?: string
  medicalRecords?: string
  status: string
  statusText?: string
  submittedAt?: string
  reviewedAt?: string
  reviewerId?: number
  reviewerName?: string
  reviewComment?: string
  paidAt?: string
  insuranceCompanyClaimNo?: string
  createdAt?: string
  updatedAt?: string
}

export interface ClaimApplicationRequest {
  policyId: number
  userId: number
  claimAmount: number
  reason: string
  description?: string
  evidenceImages?: string
  medicalRecords?: string
}

export const getInsuranceProducts = (params?: {
  name?: string
  type?: string
  status?: string
  insuranceCompany?: string
  page?: number
  size?: number
}) => {
  return request.get<{ content: InsuranceProduct[]; totalElements: number }>(
    '/api/finance/insurance/products',
    { params }
  )
}

export const getInsuranceProductDetail = (id: number) => {
  return request.get<InsuranceProduct>(`/api/finance/insurance/products/${id}`)
}

export const purchaseInsurance = (data: PurchaseInsuranceRequest) => {
  return request.post<InsurancePolicy>('/api/finance/insurance/policy', data)
}

export const getPolicyDetail = (id: number) => {
  return request.get<InsurancePolicy>(`/api/finance/insurance/policy/${id}`)
}

export const getMyPolicies = (params?: {
  userId: number
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<{ content: InsurancePolicy[]; totalElements: number }>(
    '/api/finance/insurance/policy/my',
    { params }
  )
}

export const cancelPolicy = (id: number, reason?: string) => {
  return request.put<InsurancePolicy>(`/api/finance/insurance/policy/${id}/cancel`, null, {
    params: { reason }
  })
}

export const submitClaim = (data: ClaimApplicationRequest) => {
  return request.post<InsuranceClaim>('/api/finance/insurance/claim', data)
}

export const getClaimDetail = (id: number) => {
  return request.get<InsuranceClaim>(`/api/finance/insurance/claim/${id}`)
}

export const getMyClaims = (params?: {
  userId: number
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<{ content: InsuranceClaim[]; totalElements: number }>(
    '/api/finance/insurance/claim/my',
    { params }
  )
}

export const getClaimsByPolicyId = (policyId: number) => {
  return request.get<InsuranceClaim[]>(`/api/finance/insurance/claim/policy/${policyId}`)
}

export const auditClaim = (
  id: number,
  status: string,
  reviewerId: number,
  reviewComment?: string,
  approvedAmount?: number
) => {
  return request.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/audit`, null, {
    params: { status, reviewerId, reviewComment, approvedAmount }
  })
}

export const approveClaim = (
  id: number,
  reviewerId: number,
  reviewComment: string,
  approvedAmount: number
) => {
  return request.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/approve`, null, {
    params: { reviewerId, reviewComment, approvedAmount }
  })
}

export const rejectClaim = (id: number, reviewerId: number, reviewComment: string) => {
  return request.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}

export const markClaimAsPaid = (id: number) => {
  return request.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/paid`)
}
