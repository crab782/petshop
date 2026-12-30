import request from './request'
import { api } from './axios'

/**
 * 保险产品
 */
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

/**
 * 保险保单
 */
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

/**
 * 购买保险请求
 */
export interface PurchaseInsuranceRequest {
  userId: number
  petId: number
  productId: number
  merchantId?: number
  orderId?: number
  coverageAmount: number
  premium: number
}

/**
 * 保险理赔
 */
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

/**
 * 理赔申请请求
 */
export interface ClaimApplicationRequest {
  policyId: number
  userId: number
  claimAmount: number
  reason: string
  description?: string
  evidenceImages?: string
  medicalRecords?: string
}

/**
 * 保险产品查询参数
 */
export interface InsuranceProductQuery {
  name?: string
  type?: string
  status?: string
  insuranceCompany?: string
  page?: number
  size?: number
}

/**
 * 保险产品列表响应
 */
export interface InsuranceProductListResponse {
  content?: InsuranceProduct[]
  records?: InsuranceProduct[]
  totalElements?: number
  total?: number
}

/**
 * 保险保单查询参数
 */
export interface InsurancePolicyQuery {
  userId: number
  status?: string
  page?: number
  size?: number
}

/**
 * 保险保单列表响应
 */
export interface InsurancePolicyListResponse {
  content?: InsurancePolicy[]
  records?: InsurancePolicy[]
  totalElements?: number
  total?: number
}

/**
 * 保险理赔查询参数
 */
export interface InsuranceClaimQuery {
  userId?: number
  status?: string
  page?: number
  size?: number
}

/**
 * 保险理赔列表响应
 */
export interface InsuranceClaimListResponse {
  content?: InsuranceClaim[]
  records?: InsuranceClaim[]
  totalElements?: number
  total?: number
}

/**
 * 获取保险产品列表
 */
export const getInsuranceProducts = (params?: InsuranceProductQuery) => {
  return api.get<InsuranceProductListResponse>('/api/finance/insurance/products', { params })
}

/**
 * 获取保险产品详情
 */
export const getInsuranceProductDetail = (id: number) => {
  return api.get<InsuranceProduct>(`/api/finance/insurance/products/${id}`)
}

/**
 * 购买保险
 */
export const purchaseInsurance = (data: PurchaseInsuranceRequest) => {
  return api.post<InsurancePolicy>('/api/finance/insurance/policy', data)
}

/**
 * 获取保单详情
 */
export const getInsurancePolicyDetail = (id: number) => {
  return api.get<InsurancePolicy>(`/api/finance/insurance/policy/${id}`)
}

/**
 * 获取我的保单列表
 */
export const getMyInsurancePolicies = (params?: InsurancePolicyQuery) => {
  return api.get<InsurancePolicyListResponse>('/api/finance/insurance/policy/my', { params })
}

/**
 * 取消保单
 */
export const cancelInsurancePolicy = (id: number, reason?: string) => {
  return api.put<InsurancePolicy>(`/api/finance/insurance/policy/${id}/cancel`, null, {
    params: { reason }
  })
}

/**
 * 提交理赔申请
 */
export const submitInsuranceClaim = (data: ClaimApplicationRequest) => {
  return api.post<InsuranceClaim>('/api/finance/insurance/claim', data)
}

/**
 * 获取理赔详情
 */
export const getInsuranceClaimDetail = (id: number) => {
  return api.get<InsuranceClaim>(`/api/finance/insurance/claim/${id}`)
}

/**
 * 获取我的理赔列表
 */
export const getMyInsuranceClaims = (params?: InsuranceClaimQuery) => {
  return api.get<InsuranceClaimListResponse>('/api/finance/insurance/claim/my', { params })
}

/**
 * 根据保单 ID 获取理赔列表
 */
export const getClaimsByPolicyId = (policyId: number) => {
  return api.get<InsuranceClaim[]>(`/api/finance/insurance/claim/policy/${policyId}`)
}

/**
 * 审核理赔
 */
export const auditInsuranceClaim = (
  id: number,
  status: string,
  reviewerId: number,
  reviewComment?: string,
  approvedAmount?: number
) => {
  return api.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/audit`, null, {
    params: { status, reviewerId, reviewComment, approvedAmount }
  })
}

/**
 * 批准理赔
 */
export const approveInsuranceClaim = (
  id: number,
  reviewerId: number,
  reviewComment: string,
  approvedAmount: number
) => {
  return api.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/approve`, null, {
    params: { reviewerId, reviewComment, approvedAmount }
  })
}

/**
 * 拒绝理赔
 */
export const rejectInsuranceClaim = (id: number, reviewerId: number, reviewComment: string) => {
  return api.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}

/**
 * 标记理赔为已支付
 */
export const markInsuranceClaimAsPaid = (id: number) => {
  return api.put<InsuranceClaim>(`/api/finance/insurance/claim/${id}/paid`)
}


/* Vue API 兼容补齐 */
export const cancelPolicy = (id: number, reason?: string) => {
  return request.put<InsurancePolicy>(`/api/finance/insurance/policy/${id}/cancel`, null, {
    params: { reason }
  })
}

export const getMyClaims = (params?: {
  userId: number
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<InsuranceClaimListResponse>(
    '/api/finance/insurance/claim/my',
    { params }
  )
}

export const getMyPolicies = (params?: {
  userId: number
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<InsurancePolicyListResponse>(
    '/api/finance/insurance/policy/my',
    { params }
  )
}

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
export const getPolicyDetail = (id: number) => {
  return request.get<InsurancePolicy>(`/api/finance/insurance/policy/${id}`)
}
export const submitClaim = (data: ClaimApplicationRequest) => {
  return request.post<InsuranceClaim>('/api/finance/insurance/claim', data)
}
export const getClaimDetail = (id: number) => {
  return request.get<InsuranceClaim>(`/api/finance/insurance/claim/${id}`)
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
