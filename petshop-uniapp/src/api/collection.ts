import { get, post, put, del } from '@/utils/request'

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
  collectorId: number
  collectionNote: string
  promisedPaymentDate: string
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
  pageNum?: number
  pageSize?: number
}

export function getRecords(params?: CollectionQueryParams): Promise<CollectionRecord[]> {
  return get('/finance/collection/records', params)
}

export function createRecord(data: Partial<CollectionRecord>): Promise<CollectionRecord> {
  return post('/finance/collection/record', data)
}

export function updateRecord(id: number, data: Partial<CollectionRecord>): Promise<CollectionRecord> {
  return put(`/finance/collection/record/${id}`, data)
}

export function getRecordById(id: number): Promise<CollectionRecord> {
  return get(`/finance/collection/record/${id}`)
}

export function updateStatus(id: number, status: string, note?: string): Promise<CollectionRecord> {
  return put(`/finance/collection/record/${id}/status`, null, {
    params: { status, note }
  } as any)
}

export function setPromisedPaymentDate(id: number, promisedDate: string): Promise<CollectionRecord> {
  return put(`/finance/collection/record/${id}/promised-date`, null, {
    params: { promisedDate }
  } as any)
}

export function assignCollector(id: number, collectorId: number): Promise<CollectionRecord> {
  return put(`/finance/collection/record/${id}/assign`, null, {
    params: { collectorId }
  } as any)
}

export function getUserRecords(userId: number): Promise<CollectionRecord[]> {
  return get(`/finance/collection/user/${userId}`)
}

export function getMerchantRecords(merchantId: number): Promise<CollectionRecord[]> {
  return get(`/finance/collection/merchant/${merchantId}`)
}

export function getByStatus(status: string): Promise<CollectionRecord[]> {
  return get(`/finance/collection/status/${status}`)
}

export function getByMethod(method: string): Promise<CollectionRecord[]> {
  return get(`/finance/collection/method/${method}`)
}

export function getByLoan(loanType: string, loanId: number): Promise<CollectionRecord[]> {
  return get('/finance/collection/loan', {
    params: { loanType, loanId }
  } as any)
}

export function getByCollector(collectorId: number): Promise<CollectionRecord[]> {
  return get(`/finance/collection/collector/${collectorId}`)
}

export function getByOverdueDays(days: number): Promise<CollectionRecord[]> {
  return get(`/finance/collection/overdue-days/${days}`)
}

export function getByOverdueAmount(amount: number): Promise<CollectionRecord[]> {
  return get(`/finance/collection/overdue-amount/${amount}`)
}

export function getReminders(days: number = 3): Promise<CollectionRecord[]> {
  return get('/finance/collection/reminders', { days })
}

export function sendReminder(id: number): Promise<boolean> {
  return post(`/finance/collection/record/${id}/send-reminder`)
}

export function getStatistics(): Promise<CollectionStatistics> {
  return get('/finance/collection/statistics')
}

export function getUserOverdueAmount(userId: number): Promise<number> {
  return get(`/finance/collection/user/${userId}/overdue-amount`)
}

export function getMerchantOverdueAmount(merchantId: number): Promise<number> {
  return get(`/finance/collection/merchant/${merchantId}/overdue-amount`)
}

export function deleteRecord(id: number): Promise<boolean> {
  return del(`/finance/collection/record/${id}`)
}

export function batchDeleteRecords(ids: number[]): Promise<boolean> {
  return del('/finance/collection/records', ids)
}

export const COLLECTION_STATUS = [
  { value: 'pending', label: '待处理', color: '#E6A23C' },
  { value: 'in_progress', label: '进行中', color: '#409EFF' },
  { value: 'completed', label: '已完成', color: '#67C23A' },
  { value: 'failed', label: '催收失败', color: '#F56C6C' }
]

export const COLLECTION_METHODS = [
  { value: 'phone', label: '电话催收', icon: 'phone' },
  { value: 'sms', label: '短信催收', icon: 'chat' },
  { value: 'visit', label: '上门催收', icon: 'location' },
  { value: 'legal', label: '法律途径', icon: 'description' }
]

export const LOAN_TYPES = [
  { value: 'installment', label: '分期订单' },
  { value: 'merchant_loan', label: '商家贷款' }
]

export function getStatusLabel(status: string): string {
  const item = COLLECTION_STATUS.find(s => s.value === status)
  return item ? item.label : '未知'
}

export function getStatusColor(status: string): string {
  const item = COLLECTION_STATUS.find(s => s.value === status)
  return item ? item.color : '#909399'
}

export function getMethodLabel(method: string): string {
  const item = COLLECTION_METHODS.find(m => m.value === method)
  return item ? item.label : '未知'
}

export function getLoanTypeLabel(loanType: string): string {
  const item = LOAN_TYPES.find(l => l.value === loanType)
  return item ? item.label : '未知'
}
