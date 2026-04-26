import request from '@/utils/request'

/**
 * 薪资记录
 */
export interface Salary {
  id: number
  staffId: number
  staffName: string
  merchantId: number
  month: string
  baseSalary: number
  performanceSalary: number
  commission: number
  overtimePay: number
  bonus: number
  deduction: number
  attendanceDeduction: number
  tax: number
  socialSecurity: number
  housingFund: number
  actualSalary: number
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'cancelled'
  paymentDate?: string
  paymentMethod?: 'bank_transfer' | 'cash' | 'wechat' | 'alipay'
  bankCard?: string
  remarks?: string
  createdBy?: number
  createdByName?: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  paidBy?: number
  paidAt?: string
  createdAt: string
  updatedAt: string
}

/**
 * 绩效考核
 */
export interface Performance {
  id: number
  staffId: number
  staffName: string
  merchantId: number
  month: string
  kpiScore: number
  workQuality: number
  workEfficiency: number
  workAttitude: number
  teamwork: number
  customerSatisfaction: number
  totalScore: number
  rating: 'S' | 'A' | 'B' | 'C' | 'D'
  comment?: string
  improvementPlan?: string
  evaluatedBy?: number
  evaluatedByName?: string
  evaluatedAt?: string
  confirmed: boolean
  confirmedAt?: string
  createdAt: string
  updatedAt: string
}

/**
 * 薪资统计
 */
export interface SalaryStats {
  staffId: number
  staffName: string
  month: string
  baseSalary: number
  performanceSalary: number
  commission: number
  totalEarnings: number
  totalDeductions: number
  actualSalary: number
  paymentStatus: 'unpaid' | 'paid'
}

/**
 * 绩效统计
 */
export interface PerformanceStats {
  staffId: number
  staffName: string
  month: string
  totalScore: number
  rating: 'S' | 'A' | 'B' | 'C' | 'D'
  kpiScore: number
  serviceCount: number
  customerSatisfaction: number
}

/**
 * 薪资列表请求参数
 */
export interface SalaryListParams {
  page: number
  pageSize: number
  staffId?: number
  month?: string
  status?: 'draft' | 'pending' | 'approved' | 'paid' | 'cancelled'
}

/**
 * 绩效列表请求参数
 */
export interface PerformanceListParams {
  page: number
  pageSize: number
  staffId?: number
  month?: string
  rating?: 'S' | 'A' | 'B' | 'C' | 'D'
}

/**
 * 创建薪资
 */
export interface SalaryCreateRequest {
  staffId: number
  month: string
  baseSalary: number
  performanceSalary?: number
  commission?: number
  overtimePay?: number
  bonus?: number
  deduction?: number
  attendanceDeduction?: number
  tax?: number
  socialSecurity?: number
  housingFund?: number
  paymentMethod?: 'bank_transfer' | 'cash' | 'wechat' | 'alipay'
  bankCard?: string
  remarks?: string
}

/**
 * 更新薪资
 */
export interface SalaryUpdateRequest {
  baseSalary?: number
  performanceSalary?: number
  commission?: number
  overtimePay?: number
  bonus?: number
  deduction?: number
  attendanceDeduction?: number
  tax?: number
  socialSecurity?: number
  housingFund?: number
  status?: 'draft' | 'pending' | 'approved' | 'paid' | 'cancelled'
  paymentDate?: string
  paymentMethod?: string
  remarks?: string
}

/**
 * 绩效考核
 */
export interface PerformanceEvaluateRequest {
  staffId: number
  month: string
  kpiScore: number
  workQuality: number
  workEfficiency: number
  workAttitude: number
  teamwork: number
  customerSatisfaction: number
  comment?: string
  improvementPlan?: string
}

/**
 * 获取薪资列表
 */
export function getSalaryList(params: SalaryListParams) {
  return request.get<{ records: Salary[]; total: number }>('/api/merchant/salary', { params })
}

/**
 * 获取薪资详情
 */
export function getSalaryDetail(id: number) {
  return request.get<Salary>(`/api/merchant/salary/${id}`)
}

/**
 * 创建薪资
 */
export function createSalary(data: SalaryCreateRequest) {
  return request.post<{ id: number }>('/api/merchant/salary', data)
}

/**
 * 更新薪资
 */
export function updateSalary(id: number, data: SalaryUpdateRequest) {
  return request.put<Salary>(`/api/merchant/salary/${id}`, data)
}

/**
 * 删除薪资
 */
export function deleteSalary(id: number) {
  return request.delete(`/api/merchant/salary/${id}`)
}

/**
 * 批量创建薪资
 */
export function batchCreateSalary(data: { month: string; items: Omit<SalaryCreateRequest, 'month'>[] }) {
  return request.post<Salary[]>('/api/merchant/salary/batch', data)
}

/**
 * 审批薪资
 */
export function approveSalary(id: number) {
  return request.post<Salary>(`/api/merchant/salary/${id}/approve`)
}

/**
 * 发放薪资
 */
export function paySalary(id: number, data: { paymentDate: string; paymentMethod: string }) {
  return request.post<Salary>(`/api/merchant/salary/${id}/pay`, data)
}

/**
 * 获取绩效列表
 */
export function getPerformanceList(params: PerformanceListParams) {
  return request.get<{ records: Performance[]; total: number }>('/api/merchant/performance', { params })
}

/**
 * 获取绩效详情
 */
export function getPerformanceDetail(id: number) {
  return request.get<Performance>(`/api/merchant/performance/${id}`)
}

/**
 * 绩效考核
 */
export function evaluatePerformance(data: PerformanceEvaluateRequest) {
  return request.post<{ id: number }>('/api/merchant/performance/evaluate', data)
}

/**
 * 更新绩效
 */
export function updatePerformance(id: number, data: Partial<PerformanceEvaluateRequest>) {
  return request.put<Performance>(`/api/merchant/performance/${id}`, data)
}

/**
 * 确认绩效
 */
export function confirmPerformance(id: number) {
  return request.post<Performance>(`/api/merchant/performance/${id}/confirm`)
}

/**
 * 获取薪资统计
 */
export function getSalaryStats(month: string, staffId?: number) {
  return request.get<SalaryStats[]>('/api/merchant/salary/stats', { params: { month, staffId } })
}

/**
 * 获取绩效统计
 */
export function getPerformanceStats(month: string, staffId?: number) {
  return request.get<PerformanceStats[]>('/api/merchant/performance/stats', { params: { month, staffId } })
}

/**
 * 导出薪资报表
 */
export function exportSalaryReport(month: string) {
  return request.get<Blob>('/api/merchant/salary/export', {
    params: { month },
    responseType: 'blob'
  })
}

/**
 * 导出绩效报表
 */
export function exportPerformanceReport(month: string) {
  return request.get<Blob>('/api/merchant/performance/export', {
    params: { month },
    responseType: 'blob'
  })
}

/**
 * 获取员工佣金统计
 */
export function getStaffCommission(month: string, staffId: number) {
  return request.get<{
    staffId: number
    staffName: string
    month: string
    serviceCount: number
    totalRevenue: number
    commissionRate: number
    commissionAmount: number
  }>(`/api/merchant/salary/commission/${staffId}`, { params: { month } })
}
