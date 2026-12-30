import { api } from './axios'

export interface InstallmentPlan {
  id: number
  name: string
  provider: string
  minAmount: number
  maxAmount: number
  periods: string
  interestRates: string
  status: string
  createdAt: string
  updatedAt: string
}

export interface InstallmentOrder {
  id: number
  orderNo: string
  userId: number
  productOrderId: number
  appointmentId: number
  planId: number
  totalAmount: number
  downPayment: number
  loanAmount: number
  periods: number
  interestRate: number
  totalInterest: number
  totalRepayment: number
  monthlyPayment: number
  firstPaymentDate: string
  status: string
  providerOrderNo: string
  createdAt: string
  updatedAt: string
}

export interface InstallmentRepayment {
  id: number
  orderId: number
  repaymentNo: number
  repaymentAmount: number
  principal: number
  interest: number
  dueDate: string
  paidAmount: number
  paidDate: string
  status: string
  overdueDays: number
  overdueFee: number
  createdAt: string
  updatedAt: string
}

export interface InstallmentCalculation {
  totalAmount: number
  downPayment: number
  loanAmount: number
  interestRate: number
  totalInterest: number
  totalRepayment: number
  monthlyPayment: number
  periods: number
}

export interface InstallmentOrderDetail {
  order: InstallmentOrder
  repayments: InstallmentRepayment[]
  paidAmount: number
  remainingAmount: number
  paidPeriods: number
  remainingPeriods: number
}

export interface CreateInstallmentOrderRequest {
  productOrderId?: number
  appointmentId?: number
  planId: number
  totalAmount: number
  downPayment?: number
  periods: number
}

export interface RepayInstallmentRequest {
  amount: number
  repaymentNo: number
}

export function getAvailableInstallmentPlans(amount: number): Promise<InstallmentPlan[]> {
  return api.get('/api/finance/installment/plans', { params: { amount } })
}

export function getAllInstallmentPlans(): Promise<InstallmentPlan[]> {
  return api.get('/api/finance/installment/plans/all')
}

export function getInstallmentPlanById(id: number): Promise<InstallmentPlan> {
  return api.get(`/api/finance/installment/plans/${id}`)
}

export function calculateInstallment(
  planId: number,
  amount: number,
  periods: number
): Promise<InstallmentCalculation> {
  return api.get('/api/finance/installment/calculate', {
    params: { planId, amount, periods }
  })
}

export function createInstallmentOrder(data: CreateInstallmentOrderRequest): Promise<InstallmentOrder> {
  return api.post('/api/finance/installment/order', data)
}

export function getInstallmentOrderDetailById(id: number): Promise<InstallmentOrderDetail> {
  return api.get(`/api/finance/installment/order/${id}`)
}

export function getMyInstallmentOrders(status?: string): Promise<InstallmentOrder[]> {
  return api.get('/api/finance/installment/order/my', { params: { status } })
}

export function getInstallmentRepaymentPlan(orderId: number): Promise<InstallmentRepayment[]> {
  return api.get(`/api/finance/installment/order/${orderId}/repayments`)
}

export function repayInstallmentOrder(orderId: number, data: RepayInstallmentRequest): Promise<InstallmentRepayment> {
  return api.post(`/api/finance/installment/order/${orderId}/repay`, data)
}

export function cancelInstallmentOrder(orderId: number): Promise<InstallmentOrder> {
  return api.post(`/api/finance/installment/order/${orderId}/cancel`)
}

export function getPendingInstallmentRepayments(): Promise<InstallmentRepayment[]> {
  return api.get('/api/finance/installment/repayments/pending')
}
