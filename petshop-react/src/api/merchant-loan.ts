import { api } from './index'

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
 * 商户贷款
 */
export interface MerchantLoan {
  id: number
  loanNo: string
  applicationId: number
  merchantId: number
  loanAmount: number
  period: number
  interestRate: number
  totalRepayment: number
  monthlyPayment: number
  firstPaymentDate: string
  status: 'active' | 'completed' | 'overdue'
  disbursedAt?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 商户贷款还款计划
 */
export interface MerchantLoanRepayment {
  id: number
  loanId: number
  repaymentNo: number
  repaymentAmount: number
  principal: number
  interest: number
  dueDate: string
  paidAmount: number
  paidDate?: string
  status: 'pending' | 'paid' | 'overdue'
  overdueDays: number
  overdueFee: number
  createdAt?: string
  updatedAt?: string
}

/**
 * 贷款详情
 */
export interface LoanDetail {
  loan: MerchantLoan
  repaymentPlan: MerchantLoanRepayment[]
  totalPaid: number
  remainingAmount: number
  paidCount: number
  pendingCount: number
}

/**
 * 申请统计
 */
export interface ApplicationStats {
  total: number
  pending: number
  approved: number
  rejected: number
  disbursed: number
}

/**
 * 贷款统计
 */
export interface LoanStats {
  totalLoans: number
  activeLoans: number
  completedLoans: number
  overdueLoans: number
  totalLoanAmount: number
  remainingAmount: number
}

/**
 * 还款统计
 */
export interface RepaymentStats {
  totalRepayments: number
  paidRepayments: number
  pendingRepayments: number
  overdueRepayments: number
  totalPaidAmount: number
  totalOverdueFee: number
}

/**
 * 预付款计算结果
 */
export interface PrepaymentCalculation {
  prepaymentAmount: number
  loanAmount: number
  interestRate: number
  period: number
}

/**
 * 获取贷款产品列表
 */
export const getMerchantLoanProducts = () => {
  return api.get<MerchantLoanProduct[]>('/api/finance/merchant-loan/products')
}

/**
 * 获取贷款产品详情
 */
export const getMerchantLoanProductDetail = (id: number) => {
  return api.get<MerchantLoanProduct>(`/api/finance/merchant-loan/products/${id}`)
}

/**
 * 获取可用贷款产品
 */
export const getAvailableLoanProducts = (amount: number, period: number) => {
  return api.get<MerchantLoanProduct[]>('/api/finance/merchant-loan/products/available', {
    params: { amount, period }
  })
}

/**
 * 申请贷款
 */
export const applyMerchantLoan = (data: Partial<MerchantLoanApplication>) => {
  return api.post<MerchantLoanApplication>('/api/finance/merchant-loan/apply', data)
}

/**
 * 获取我的贷款申请列表
 */
export const getMyLoanApplications = (params?: { status?: string; page?: number; size?: number }) => {
  return api.get<{ content: MerchantLoanApplication[]; totalElements: number }>('/api/finance/merchant-loan/applications', {
    params
  })
}

/**
 * 获取贷款申请详情
 */
export const getLoanApplicationDetail = (id: number) => {
  return api.get<MerchantLoanApplication>(`/api/finance/merchant-loan/applications/${id}`)
}

/**
 * 取消贷款申请
 */
export const cancelLoanApplication = (id: number) => {
  return api.post<MerchantLoanApplication>(`/api/finance/merchant-loan/applications/${id}/cancel`)
}

/**
 * 获取申请统计
 */
export const getLoanApplicationStats = () => {
  return api.get<ApplicationStats>('/api/finance/merchant-loan/applications/stats')
}

/**
 * 获取我的贷款列表
 */
export const getMyLoans = (params?: { status?: string; page?: number; size?: number }) => {
  return api.get<{ content: MerchantLoan[]; totalElements: number }>('/api/finance/merchant-loan/my-loans', {
    params
  })
}

/**
 * 获取贷款详情
 */
export const getLoanDetail = (id: number) => {
  return api.get<LoanDetail>(`/api/finance/merchant-loan/loans/${id}`)
}

/**
 * 获取还款计划
 */
export const getLoanRepaymentPlan = (id: number) => {
  return api.get<MerchantLoanRepayment[]>(`/api/finance/merchant-loan/loans/${id}/repayment-plan`)
}

/**
 * 还款
 */
export const repayMerchantLoan = (id: number, data: { amount: number; repaymentNo?: number }) => {
  return api.post<MerchantLoanRepayment>(`/api/finance/merchant-loan/loans/${id}/repay`, data)
}

/**
 * 计算提前还款金额
 */
export const calculateLoanPrepayment = (id: number) => {
  return api.get<PrepaymentCalculation>(`/api/finance/merchant-loan/loans/${id}/prepayment-calc`)
}

/**
 * 获取贷款统计
 */
export const getLoanStats = () => {
  return api.get<LoanStats>('/api/finance/merchant-loan/loans/stats')
}

/**
 * 获取还款记录列表
 */
export const getLoanRepayments = (params?: { page?: number; size?: number }) => {
  return api.get<{ content: MerchantLoanRepayment[]; totalElements: number }>('/api/finance/merchant-loan/repayments', {
    params
  })
}

/**
 * 获取还款统计
 */
export const getRepaymentStats = () => {
  return api.get<RepaymentStats>('/api/finance/merchant-loan/repayments/stats')
}

/**
 * 获取下一期还款
 */
export const getNextLoanRepayment = (loanId: number) => {
  return api.get<MerchantLoanRepayment>(`/api/finance/merchant-loan/loans/${loanId}/next-repayment`)
}
