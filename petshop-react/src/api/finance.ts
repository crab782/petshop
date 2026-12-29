import request from './request'
import { api } from './axios'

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
 * 分页响应
 */
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

/**
 * 财务报告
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
 * 获取财务概览
 */
export const getAdminFinanceOverview = () => {
  return api.get<FinanceOverview>('/api/admin/finance/overview')
}

/**
 * 获取保险统计
 */
export const getAdminInsuranceStats = () => {
  return api.get<InsuranceStats>('/api/admin/finance/insurance/stats')
}

/**
 * 获取分期统计
 */
export const getAdminInstallmentStats = () => {
  return api.get<InstallmentStats>('/api/admin/finance/installment/stats')
}

/**
 * 获取贷款统计
 */
export const getAdminLoanStats = () => {
  return api.get<LoanStats>('/api/admin/finance/merchant-loan/stats')
}

/**
 * 获取风险统计
 */
export const getAdminRiskStats = () => {
  return api.get<RiskStats>('/api/admin/finance/risk/stats')
}

/**
 * 获取保险产品列表
 */
export const getAdminInsuranceProducts = (params?: FinanceListParams) => {
  return api.get<PageResponse<InsuranceProduct>>('/api/admin/finance/insurance/products', { params })
}

/**
 * 创建保险产品
 */
export const createAdminInsuranceProduct = (data: Partial<InsuranceProduct>) => {
  return api.post<InsuranceProduct>('/api/admin/finance/insurance/products', data)
}

/**
 * 更新保险产品
 */
export const updateAdminInsuranceProduct = (id: number, data: Partial<InsuranceProduct>) => {
  return api.put<InsuranceProduct>(`/api/admin/finance/insurance/products/${id}`, data)
}

/**
 * 更新保险产品状态
 */
export const updateAdminInsuranceProductStatus = (id: number, status: string) => {
  return api.put<InsuranceProduct>(`/api/admin/finance/insurance/product/${id}/status`, null, {
    params: { status }
  })
}

/**
 * 获取分期计划列表
 */
export const getAdminInstallmentPlans = () => {
  return api.get<InstallmentPlan[]>('/api/admin/finance/installment/plans')
}

/**
 * 创建分期计划
 */
export const createAdminInstallmentPlan = (data: Partial<InstallmentPlan>) => {
  return api.post<InstallmentPlan>('/api/admin/finance/installment/plans', data)
}

/**
 * 更新分期计划
 */
export const updateAdminInstallmentPlan = (id: number, data: Partial<InstallmentPlan>) => {
  return api.put<InstallmentPlan>(`/api/admin/finance/installment/plans/${id}`, data)
}

/**
 * 更新分期计划状态
 */
export const updateAdminInstallmentPlanStatus = (id: number, status: string) => {
  return api.put<InstallmentPlan>(`/api/admin/finance/installment/plan/${id}/status`, null, {
    params: { status }
  })
}

/**
 * 获取商户贷款产品列表
 */
export const getAdminMerchantLoanProducts = () => {
  return api.get<MerchantLoanProduct[]>('/api/admin/finance/merchant-loan/products')
}

/**
 * 创建商户贷款产品
 */
export const createAdminMerchantLoanProduct = (data: Partial<MerchantLoanProduct>) => {
  return api.post<MerchantLoanProduct>('/api/admin/finance/merchant-loan/products', data)
}

/**
 * 更新商户贷款产品
 */
export const updateAdminMerchantLoanProduct = (id: number, data: Partial<MerchantLoanProduct>) => {
  return api.put<MerchantLoanProduct>(`/api/admin/finance/merchant-loan/products/${id}`, data)
}

/**
 * 更新商户贷款产品状态
 */
export const updateAdminMerchantLoanProductStatus = (id: number, status: string) => {
  return api.put<MerchantLoanProduct>(`/api/admin/finance/merchant-loan/product/${id}/status`, null, {
    params: { status }
  })
}

/**
 * 获取贷款申请列表
 */
export const getAdminLoanApplications = (params?: { status?: string; page?: number; size?: number }) => {
  return api.get<PageResponse<MerchantLoanApplication>>('/api/admin/finance/loan-applications', { params })
}

/**
 * 批准贷款申请
 */
export const approveAdminLoanApplication = (
  id: number,
  reviewerId: number,
  approvedAmount: number,
  approvedPeriod: number,
  interestRate: number,
  reviewComment?: string
) => {
  return api.put<MerchantLoanApplication>(`/api/admin/finance/loan-applications/${id}/approve`, null, {
    params: { reviewerId, approvedAmount, approvedPeriod, interestRate, reviewComment }
  })
}

/**
 * 拒绝贷款申请
 */
export const rejectAdminLoanApplication = (id: number, reviewerId: number, reviewComment: string) => {
  return api.put<MerchantLoanApplication>(`/api/admin/finance/loan-applications/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}

/**
 * 获取理赔列表
 */
export const getAdminClaims = (params?: { status?: string; page?: number; size?: number }) => {
  return api.get<PageResponse<InsuranceClaimDTO>>('/api/admin/finance/claims', { params })
}

/**
 * 批准理赔
 */
export const approveAdminClaim = (id: number, reviewerId: number, reviewComment: string, approvedAmount: number) => {
  return api.put<InsuranceClaimDTO>(`/api/admin/finance/claims/${id}/approve`, null, {
    params: { reviewerId, reviewComment, approvedAmount }
  })
}

/**
 * 拒绝理赔
 */
export const rejectAdminClaim = (id: number, reviewerId: number, reviewComment: string) => {
  return api.put<InsuranceClaimDTO>(`/api/admin/finance/claims/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}

/**
 * 获取高风险用户列表
 */
export const getAdminHighRiskUsers = () => {
  return api.get<HighRiskUser[]>('/api/admin/finance/high-risk-users')
}

/**
 * 获取财务报告
 */
export const getAdminFinanceReports = (params?: { period?: string; startDate?: string; endDate?: string }) => {
  return api.get<FinanceReport>('/api/admin/finance/reports', { params })
}

/**
 * 保险产品 (复用)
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
 * 商户贷款产品 (复用)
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
 * 商户贷款申请 (复用)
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


/* Vue API 兼容补齐 */
export const approveClaim = (id: number, reviewerId: number, reviewComment: string, approvedAmount: number) => {
  return request.put<InsuranceClaimDTO>(`/api/admin/finance/claims/${id}/approve`, null, {
    params: { reviewerId, reviewComment, approvedAmount }
  })
}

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

export const createInstallmentPlan = (data: Partial<InstallmentPlan>) => {
  return request.post<InstallmentPlan>('/api/admin/finance/installment/plans', data)
}

export const createInsuranceProduct = (data: Partial<InsuranceProduct>) => {
  return request.post<InsuranceProduct>('/api/admin/finance/insurance/products', data)
}

export const createMerchantLoanProduct = (data: Partial<MerchantLoanProduct>) => {
  return request.post<MerchantLoanProduct>('/api/admin/finance/merchant-loan/products', data)
}

export const getClaims = (params?: {
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<PageResponse<InsuranceClaimDTO>>('/api/admin/finance/claims', { params })
}

export const getFinanceOverview = () => {
  return request.get<FinanceOverview>('/api/admin/finance/overview')
}

export const getFinanceReports = (params?: {
  period?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<FinanceReport>('/api/admin/finance/reports', { params })
}

export const getInstallmentPlans = () => {
  return request.get<InstallmentPlan[]>('/api/admin/finance/installment/plans')
}

export const getInstallmentStats = () => {
  return request.get<InstallmentStats>('/api/admin/finance/installment/stats')
}

export const getInsuranceProducts = (params?: {
  name?: string
  type?: string
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<PageResponse<InsuranceProduct>>('/api/admin/finance/insurance/products', { params })
}

export const getInsuranceStats = () => {
  return request.get<InsuranceStats>('/api/admin/finance/insurance/stats')
}

export const getLoanApplications = (params?: {
  status?: string
  page?: number
  size?: number
}) => {
  return request.get<PageResponse<MerchantLoanApplication>>('/api/admin/finance/loan-applications', { params })
}

export const getLoanStats = () => {
  return request.get<LoanStats>('/api/admin/finance/merchant-loan/stats')
}

export const getMerchantLoanProducts = () => {
  return request.get<MerchantLoanProduct[]>('/api/admin/finance/merchant-loan/products')
}

export const getRiskStats = () => {
  return request.get<RiskStats>('/api/admin/finance/risk/stats')
}

export const rejectClaim = (id: number, reviewerId: number, reviewComment: string) => {
  return request.put<InsuranceClaimDTO>(`/api/admin/finance/claims/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}

export const rejectLoanApplication = (id: number, reviewerId: number, reviewComment: string) => {
  return request.put<MerchantLoanApplication>(`/api/admin/finance/loan-applications/${id}/reject`, null, {
    params: { reviewerId, reviewComment }
  })
}

export const updateInstallmentPlan = (id: number, data: Partial<InstallmentPlan>) => {
  return request.put<InstallmentPlan>(`/api/admin/finance/installment/plans/${id}`, data)
}

export const updateInstallmentPlanStatus = (id: number, status: string) => {
  return request.put<InstallmentPlan>(`/api/admin/finance/installment/plan/${id}/status`, null, {
    params: { status }
  })
}

export const updateInsuranceProduct = (id: number, data: Partial<InsuranceProduct>) => {
  return request.put<InsuranceProduct>(`/api/admin/finance/insurance/products/${id}`, data)
}

export const updateInsuranceProductStatus = (id: number, status: string) => {
  return request.put<InsuranceProduct>(`/api/admin/finance/insurance/product/${id}/status`, null, {
    params: { status }
  })
}

export const updateMerchantLoanProduct = (id: number, data: Partial<MerchantLoanProduct>) => {
  return request.put<MerchantLoanProduct>(`/api/admin/finance/merchant-loan/products/${id}`, data)
}

export const updateMerchantLoanProductStatus = (id: number, status: string) => {
  return request.put<MerchantLoanProduct>(`/api/admin/finance/merchant-loan/product/${id}/status`, null, {
    params: { status }
  })
}

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
export const getHighRiskUsers = () => {
  return request.get<HighRiskUser[]>('/api/admin/finance/high-risk-users')
}
