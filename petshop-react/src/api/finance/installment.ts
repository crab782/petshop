import request from '../request'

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

export interface CreateOrderRequest {
  productOrderId?: number
  appointmentId?: number
  planId: number
  totalAmount: number
  downPayment?: number
  periods: number
}

export interface RepayRequest {
  amount: number
  repaymentNo: number
}

export function getAvailablePlans(amount: number): Promise<InstallmentPlan[]> {
  return request.get('/api/finance/installment/plans', { params: { amount } })
}

export function getAllPlans(): Promise<InstallmentPlan[]> {
  return request.get('/api/finance/installment/plans/all')
}

export function getPlanById(id: number): Promise<InstallmentPlan> {
  return request.get(`/api/finance/installment/plans/${id}`)
}

export function calculateInstallment(
  planId: number,
  amount: number,
  periods: number
): Promise<InstallmentCalculation> {
  return request.get('/api/finance/installment/calculate', {
    params: { planId, amount, periods }
  })
}

export function createOrder(data: CreateOrderRequest): Promise<InstallmentOrder> {
  return request.post('/api/finance/installment/order', data)
}

export function getOrderDetail(id: number): Promise<InstallmentOrderDetail> {
  return request.get(`/api/finance/installment/order/${id}`)
}

export function getMyOrders(status?: string): Promise<InstallmentOrder[]> {
  return request.get('/api/finance/installment/order/my', {
    params: { status }
  })
}

export function getRepaymentPlan(orderId: number): Promise<InstallmentRepayment[]> {
  return request.get(`/api/finance/installment/order/${orderId}/repayments`)
}

export function repay(orderId: number, data: RepayRequest): Promise<InstallmentRepayment> {
  return request.post(`/api/finance/installment/order/${orderId}/repay`, data)
}

export function cancelOrder(orderId: number): Promise<InstallmentOrder> {
  return request.post(`/api/finance/installment/order/${orderId}/cancel`)
}

export function getPendingRepayments(): Promise<InstallmentRepayment[]> {
  return request.get('/api/finance/installment/repayments/pending')
}
