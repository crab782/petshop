import request from './request'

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

export interface LoanDetail {
  loan: MerchantLoan
  repaymentPlan: MerchantLoanRepayment[]
  totalPaid: number
  remainingAmount: number
  paidCount: number
  pendingCount: number
}

export interface ApplicationStats {
  total: number
  pending: number
  approved: number
  rejected: number
  disbursed: number
}

export interface LoanStats {
  totalLoans: number
  activeLoans: number
  completedLoans: number
  overdueLoans: number
  totalLoanAmount: number
  remainingAmount: number
}

export interface RepaymentStats {
  totalRepayments: number
  paidRepayments: number
  pendingRepayments: number
  overdueRepayments: number
  totalPaidAmount: number
  totalOverdueFee: number
}

export const getLoanProducts = () => {
  return request.get<MerchantLoanProduct[]>('/api/finance/merchant-loan/products')
}

export const getLoanProductDetail = (id: number) => {
  return request.get<MerchantLoanProduct>(`/api/finance/merchant-loan/products/${id}`)
}

export const getAvailableProducts = (amount: number, period: number) => {
  return request.get<MerchantLoanProduct[]>('/api/finance/merchant-loan/products/available', {
    params: { amount, period }
  })
}

export const applyLoan = (data: Partial<MerchantLoanApplication>) => {
  return request.post<MerchantLoanApplication>('/api/finance/merchant-loan/apply', data)
}

export const getMyApplications = (params?: { status?: string; page?: number; size?: number }) => {
  return request.get<{ content: MerchantLoanApplication[]; totalElements: number }>('/api/finance/merchant-loan/applications', {
    params
  })
}

export const getApplicationDetail = (id: number) => {
  return request.get<MerchantLoanApplication>(`/api/finance/merchant-loan/applications/${id}`)
}

export const cancelApplication = (id: number) => {
  return request.post<MerchantLoanApplication>(`/api/finance/merchant-loan/applications/${id}/cancel`)
}

export const getApplicationStats = () => {
  return request.get<ApplicationStats>('/api/finance/merchant-loan/applications/stats')
}

export const getMyLoans = (params?: { status?: string; page?: number; size?: number }) => {
  return request.get<{ content: MerchantLoan[]; totalElements: number }>('/api/finance/merchant-loan/my-loans', {
    params
  })
}

export const getLoanDetail = (id: number) => {
  return request.get<LoanDetail>(`/api/finance/merchant-loan/loans/${id}`)
}

export const getRepaymentPlan = (id: number) => {
  return request.get<MerchantLoanRepayment[]>(`/api/finance/merchant-loan/loans/${id}/repayment-plan`)
}

export const repayLoan = (id: number, data: { amount: number; repaymentNo?: number }) => {
  return request.post<MerchantLoanRepayment>(`/api/finance/merchant-loan/loans/${id}/repay`, data)
}

export const calculatePrepayment = (id: number) => {
  return request.get<{
    prepaymentAmount: number
    loanAmount: number
    interestRate: number
    period: number
  }>(`/api/finance/merchant-loan/loans/${id}/prepayment-calc`)
}

export const getLoanStats = () => {
  return request.get<LoanStats>('/api/finance/merchant-loan/loans/stats')
}

export const getRepayments = (params?: { page?: number; size?: number }) => {
  return request.get<{ content: MerchantLoanRepayment[]; totalElements: number }>('/api/finance/merchant-loan/repayments', {
    params
  })
}

export const getRepaymentStats = () => {
  return request.get<RepaymentStats>('/api/finance/merchant-loan/repayments/stats')
}

export const getNextRepayment = (loanId: number) => {
  return request.get<MerchantLoanRepayment>(`/api/finance/merchant-loan/loans/${loanId}/next-repayment`)
}
