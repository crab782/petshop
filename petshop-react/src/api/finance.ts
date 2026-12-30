import request from './request'

/**
 * 财务概览
 */
export interface FinanceOverview {
  insurance: {
    totalPolicies: number
    pendingClaims: number
  }
  installment: {
    totalOrders: number
    overdueRate: number
  }
  loan: {
    totalLoans: number
    overdueRate: number
  }
  risk: {
    avgCreditScore: number
    highRiskCount: number
  }
}

/**
 * 保险统计
 */
export interface InsuranceStats {
  byType: Array<{
    type: string
    count: number
  }>
  byStatus: Array<{
    status: string
    count: number
  }>
  monthlyTrend: Array<{
    month: string
    count: number
    amount: number
  }>
}

/**
 * 分期统计
 */
export interface InstallmentStats {
  byProvider: Array<{
    provider: string
    count: number
  }>
  byStatus: Array<{
    status: string
    count: number
  }>
  monthlyTrend: Array<{
    month: string
    count: number
    amount: number
  }>
}

/**
 * 贷款统计
 */
export interface LoanStats {
  byProduct: Array<{
    productId: number
    productName: string
    count: number
  }>
  byStatus: Array<{
    status: string
    count: number
  }>
  monthlyTrend: Array<{
    month: string
    count: number
    amount: number
  }>
}

/**
 * 风险统计
 */
export interface RiskStats {
  byCreditLevel: Array<{
    level: string
    count: number
  }>
  byRiskLevel: Array<{
    level: string
    count: number
  }>
  collection: {
    pending: number
    inProgress: number
    completed: number
  }
}

/**
 * 分期计划
 */
export interface InstallmentPlan {
  id: number
  name: string
  provider: string
  minAmount: number
  maxAmount: number
  periods: string
  interestRates: string
  status: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 高风险用户
 */
export interface HighRiskUser {
  id: number
  userId?: number
  merchantId?: number
  creditScore: number
  creditLevel: string
  riskLevel: string
  assessedAt: string
}

/**
 * 分页响应（兼容 Spring Page 与 MyBatis-Plus Page）
 */
export interface PageResponse<T> {
  content?: T[]
  records?: T[]
  totalElements?: number
  total?: number
  totalPages?: number
  pages?: number
  size: number
  number?: number
  current?: number
}

/**
 * 财务报告（兼容保留，映射至真实概览数据）
 */
export interface FinanceReport {
  period: string
  revenue: number
  revenueGrowth: number
  orders: number
  ordersGrowth: number
  customers: number
  customersGrowth: number
  profit: number
  profitMargin: number
  profitMarginGrowth: number
  revenueByCategory: Array<{
    name: string
    revenue: number
    orders: number
  }>
  revenueByService: Array<{
    name: string
    revenue: number
    orders: number
  }>
  revenueByProduct: Array<{
    name: string
    revenue: number
    orders: number
  }>
  dailyRevenue: Array<{
    date: string
    serviceRevenue: number
    productRevenue: number
    totalRevenue: number
  }>
  topMerchants: Array<{
    name: string
    revenue: number
    orders: number
    growth: number
  }>
}

/**
 * 查询参数
 */
export interface FinanceListParams {
  name?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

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
 * 商户贷款产品
 */
export interface MerchantLoanProduct {
  id: number
  name: string
  minAmount: number
  maxAmount: number
  minPeriod: number
  maxPeriod: number
  minInterestRate: number
  maxInterestRate: number
  requirement?: string
  status: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 商户贷款申请
 */
export interface MerchantLoanApplication {
  id: number
  applicationNo: string
  merchantId: number
  productId: number
  applyAmount: number
  applyPeriod: number
  annualRevenue?: number
  monthlyAvgRevenue?: number
  creditScore?: number
  approvedAmount?: number
  approvedPeriod?: number
  interestRate?: number
  status: 'pending' | 'approved' | 'rejected' | 'disbursed' | 'cancelled'
  submittedAt?: string
  reviewedAt?: string
  reviewerId?: number
  reviewComment?: string
  disbursedAt?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 保险理赔 DTO
 */
export interface InsuranceClaimDTO {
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

/* ==================== 概览与统计 ==================== */

export const getFinanceOverview = () => {
  return request.get<FinanceOverview>('/api/admin/finance/overview')
}
export const getAdminFinanceOverview = getFinanceOverview

export const getInsuranceStats = () => {
  return request.get<InsuranceStats>('/api/admin/finance/insurance/stats')
}
export const getAdminInsuranceStats = getInsuranceStats

export const getInstallmentStats = () => {
  return request.get<InstallmentStats>('/api/admin/finance/installment/stats')
}
export const getAdminInstallmentStats = getInstallmentStats

export const getLoanStats = () => {
  return request.get<LoanStats>('/api/admin/finance/merchant-loan/stats')
}
export const getAdminLoanStats = getLoanStats

export const getRiskStats = () => {
  return request.get<RiskStats>('/api/admin/finance/risk/stats')
}
export const getAdminRiskStats = getRiskStats

export const getHighRiskUsers = () => {
  return request.get<HighRiskUser[]>('/api/admin/finance/high-risk-users')
}
export const getAdminHighRiskUsers = getHighRiskUsers

/** 财务报告（后端未提供独立报告接口，使用真实概览数据） */
export const getFinanceReports = (params?: { period?: string; startDate?: string; endDate?: string }) => {
  return request.get<FinanceReport>('/api/admin/finance/overview', { params })
}
export const getAdminFinanceReports = getFinanceReports

/* ==================== 保险产品 ==================== */

export const getInsuranceProducts = (params?: FinanceListParams) => {
  return request.get<PageResponse<InsuranceProduct>>('/api/admin/finance/insurance/products', { params })
}
export const getAdminInsuranceProducts = getInsuranceProducts

export const createInsuranceProduct = (data: Partial<InsuranceProduct>) => {
  return request.post<InsuranceProduct>('/api/admin/finance/insurance/products', data)
}
export const createAdminInsuranceProduct = createInsuranceProduct

export const updateInsuranceProduct = (id: number, data: Partial<InsuranceProduct>) => {
  return request.put<InsuranceProduct>(`/api/admin/finance/insurance/products/${id}`, data)
}
export const updateAdminInsuranceProduct = updateInsuranceProduct

export const updateInsuranceProductStatus = (id: number, status: string) => {
  return request.put<InsuranceProduct>(`/api/admin/finance/insurance/product/${id}/status`, null, {
    params: { status }
  })
}
export const updateAdminInsuranceProductStatus = updateInsuranceProductStatus

export const deleteInsuranceProduct = (id: number) => {
  return request.delete<boolean>(`/api/admin/finance/insurance/products/${id}`)
}
export const deleteAdminInsuranceProduct = deleteInsuranceProduct

/* ==================== 分期方案 ==================== */

export const getInstallmentPlans = () => {
  return request.get<InstallmentPlan[]>('/api/admin/finance/installment/plans')
}
export const getAdminInstallmentPlans = getInstallmentPlans

export const createInstallmentPlan = (data: Partial<InstallmentPlan>) => {
  return request.post<InstallmentPlan>('/api/admin/finance/installment/plans', data)
}
export const createAdminInstallmentPlan = createInstallmentPlan

export const updateInstallmentPlan = (id: number, data: Partial<InstallmentPlan>) => {
  return request.put<InstallmentPlan>(`/api/admin/finance/installment/plans/${id}`, data)
}
export const updateAdminInstallmentPlan = updateInstallmentPlan

export const updateInstallmentPlanStatus = (id: number, status: string) => {
  return request.put<InstallmentPlan>(`/api/admin/finance/installment/plan/${id}/status`, null, {
    params: { status }
  })
}
export const updateAdminInstallmentPlanStatus = updateInstallmentPlanStatus

export const deleteInstallmentPlan = (id: number) => {
  return request.delete<boolean>(`/api/admin/finance/installment/plans/${id}`)
}
export const deleteAdminInstallmentPlan = deleteInstallmentPlan

/* ==================== 商户贷款产品 ==================== */

export const getMerchantLoanProducts = () => {
  return request.get<MerchantLoanProduct[]>('/api/admin/finance/merchant-loan/products')
}
export const getAdminMerchantLoanProducts = getMerchantLoanProducts

export const createMerchantLoanProduct = (data: Partial<MerchantLoanProduct>) => {
  return request.post<MerchantLoanProduct>('/api/admin/finance/merchant-loan/products', data)
}
export const createAdminMerchantLoanProduct = createMerchantLoanProduct

export const updateMerchantLoanProduct = (id: number, data: Partial<MerchantLoanProduct>) => {
  return request.put<MerchantLoanProduct>(`/api/admin/finance/merchant-loan/products/${id}`, data)
}
export const updateAdminMerchantLoanProduct = updateMerchantLoanProduct

export const updateMerchantLoanProductStatus = (id: number, status: string) => {
  return request.put<MerchantLoanProduct>(`/api/admin/finance/merchant-loan/product/${id}/status`, null, {
    params: { status }
  })
}
export const updateAdminMerchantLoanProductStatus = updateMerchantLoanProductStatus

export const deleteMerchantLoanProduct = (id: number) => {
  return request.delete<boolean>(`/api/admin/finance/merchant-loan/products/${id}`)
}
export const deleteAdminMerchantLoanProduct = deleteMerchantLoanProduct

/* ==================== 贷款申请审核 ==================== */

export const getLoanApplications = (params?: { status?: string; page?: number; size?: number }) => {
  return request.get<PageResponse<MerchantLoanApplication>>('/api/admin/finance/loan-applications', { params })
}
export const getAdminLoanApplications = getLoanApplications

export const approveLoanApplication = (
  id: number,
  reviewerId: number,
  approvedAmount: number,
  approvedPeriod: number,
  interestRate: number,
  reviewComment?: string
) => {
  return request.put<MerchantLoanApplication>(`/api/admin/finance/loan-applications/${id}/approve`, null, {
    params: { reviewerId, approvedAmount, approvedPeriod, interestRate, reviewComment }
  })
}
export const approveAdminLoanApplication = approveLoanApplication

export const rejectLoanApplication = (id: number, reviewerId: number, reviewComment: string) => {
  return request.put<MerchantLoanApplication>(`/api/admin/finance/loan-applications/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}
export const rejectAdminLoanApplication = rejectLoanApplication

/* ==================== 保险理赔审核 ==================== */

export const getClaims = (params?: { status?: string; page?: number; size?: number }) => {
  return request.get<PageResponse<InsuranceClaimDTO>>('/api/admin/finance/claims', { params })
}
export const getAdminClaims = getClaims

export const approveClaim = (id: number, reviewerId: number, reviewComment: string, approvedAmount: number) => {
  return request.put<InsuranceClaimDTO>(`/api/admin/finance/claims/${id}/approve`, null, {
    params: { reviewerId, reviewComment, approvedAmount }
  })
}
export const approveAdminClaim = approveClaim

export const rejectClaim = (id: number, reviewerId: number, reviewComment: string) => {
  return request.put<InsuranceClaimDTO>(`/api/admin/finance/claims/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}
export const rejectAdminClaim = rejectClaim
