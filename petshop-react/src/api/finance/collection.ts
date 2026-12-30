import request from '../request'

export interface CollectionRecord {
  id: number
  loanType: string
  loanId: number
  userId: number
  merchantId: number
  overdueAmount: number
  overdueDays: number
  collectionMethod: string
  collectionStatus: string
  collectorId: number | null
  collectionNote: string
  promisedPaymentDate: string | null
  createdAt: string
  updatedAt: string
}

export interface CollectionStatistics {
  statusCounts: Record<string, number>
  methodCounts: Record<string, number>
  totalOverdueAmount: number
  averageOverdueDays: number
  totalRecords: number
  pendingAmount: number
  pendingCount: number
  completedAmount: number
  completedCount: number
}

export interface CollectionQueryParams {
  status?: string
  method?: string
  userId?: number
  merchantId?: number
}

export function getRecords(params?: CollectionQueryParams): Promise<CollectionRecord[]> {
  return request.get('/api/finance/collection/records', { params })
}

export function createRecord(data: Partial<CollectionRecord>): Promise<CollectionRecord> {
  return request.post('/api/finance/collection/record', data)
}

export function updateRecord(id: number, data: Partial<CollectionRecord>): Promise<CollectionRecord> {
  return request.put(`/api/finance/collection/record/${id}`, data)
}

export function getRecordById(id: number): Promise<CollectionRecord> {
  return request.get(`/api/finance/collection/record/${id}`)
}

export function updateStatus(id: number, status: string, note?: string): Promise<CollectionRecord> {
  return request.put(`/api/finance/collection/record/${id}/status`, null, {
    params: { status, note }
  })
}

export function setPromisedPaymentDate(id: number, promisedDate: string): Promise<CollectionRecord> {
  return request.put(`/api/finance/collection/record/${id}/promised-date`, null, {
    params: { promisedDate }
  })
}

export function assignCollector(id: number, collectorId: number): Promise<CollectionRecord> {
  return request.put(`/api/finance/collection/record/${id}/assign`, null, {
    params: { collectorId }
  })
}

export function getUserRecords(userId: number): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/user/${userId}`)
}

export function getMerchantRecords(merchantId: number): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/merchant/${merchantId}`)
}

export function getByStatus(status: string): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/status/${status}`)
}

export function getByMethod(method: string): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/method/${method}`)
}

export function getByLoan(loanType: string, loanId: number): Promise<CollectionRecord[]> {
  return request.get('/api/finance/collection/loan', {
    params: { loanType, loanId }
  })
}

export function getByCollector(collectorId: number): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/collector/${collectorId}`)
}

export function getByOverdueDays(days: number): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/overdue-days/${days}`)
}

export function getByOverdueAmount(amount: number): Promise<CollectionRecord[]> {
  return request.get(`/api/finance/collection/overdue-amount/${amount}`)
}

export function getReminders(days: number = 3): Promise<CollectionRecord[]> {
  return request.get('/api/finance/collection/reminders', {
    params: { days }
  })
}

export function sendReminder(id: number): Promise<boolean> {
  return request.post(`/api/finance/collection/record/${id}/send-reminder`)
}

export function getStatistics(): Promise<CollectionStatistics> {
  return request.get('/api/finance/collection/statistics')
}

export function getUserOverdueAmount(userId: number): Promise<number> {
  return request.get(`/api/finance/collection/user/${userId}/overdue-amount`)
}

export function getMerchantOverdueAmount(merchantId: number): Promise<number> {
  return request.get(`/api/finance/collection/merchant/${merchantId}/overdue-amount`)
}

export function deleteRecord(id: number): Promise<boolean> {
  return request.delete(`/api/finance/collection/record/${id}`)
}

export function batchDeleteRecords(ids: number[]): Promise<boolean> {
  return request.delete('/api/finance/collection/records', { data: ids })
}

export const COLLECTION_STATUS = [
  { value: 'pending', label: '待处理', color: '#E6A23C' },
  { value: 'in_progress', label: '进行中', color: '#409EFF' },
  { value: 'completed', label: '已完成', color: '#67C23A' },
  { value: 'failed', label: '催收失败', color: '#F56C6C' }
]

export const COLLECTION_METHODS = [
  { value: 'phone', label: '电话催收', icon: 'Phone' },
  { value: 'sms', label: '短信催收', icon: 'ChatDotRound' },
  { value: 'visit', label: '上门催收', icon: 'Location' },
  { value: 'legal', label: '法律途径', icon: 'Document' }
]

export const LOAN_TYPES = [
  { value: 'installment', label: '分期订单' },
  { value: 'merchant_loan', label: '商家贷款' }
]

export function getStatusLabel(status: string): string {
  const item = COLLECTION_STATUS.find((s) => s.value === status)
  return item ? item.label : '未知'
}

export function getStatusColor(status: string): string {
  const item = COLLECTION_STATUS.find((s) => s.value === status)
  return item ? item.color : '#909399'
}

export function getMethodLabel(method: string): string {
  const item = COLLECTION_METHODS.find((m) => m.value === method)
  return item ? item.label : '未知'
}

export function getLoanTypeLabel(loanType: string): string {
  const item = LOAN_TYPES.find((l) => l.value === loanType)
  return item ? item.label : '未知'
}
