import request from '../request'

export interface MerchantCredit {
  id: number
  merchantId: number
  merchantName?: string
  creditScore: number
  creditLevel: string
  creditLevelName?: string
  completionRate: number
  complaintRate: number
  serviceQualityScore: number
  complianceScore: number
  lastCalculationTime?: string
  manualAdjustScore?: number
  adjustReason?: string
  adjustTime?: string
  adjustBy?: number
  adjustByName?: string
  createdTime?: string
  updatedTime?: string
}

export interface CreditScoreLog {
  id: number
  merchantId: number
  merchantName?: string
  previousScore: number
  newScore: number
  previousLevel: string
  newLevel: string
  previousLevelName?: string
  newLevelName?: string
  eventType: string
  eventDescription: string
  scoreChange: number
  createdTime?: string
}

export interface CreditAdjustRequest {
  merchantId: number
  adjustScore: number
  adjustReason: string
  approverId?: number
  approvalRemark?: string
}

export interface CreditStatistics {
  totalMerchants: number
  averageScore: number
  levelDistribution: Record<string, number>
}

export function getCreditByMerchantId(merchantId: number): Promise<MerchantCredit> {
  return request.get(`/merchant/credit/${merchantId}`)
}

export function getCreditScoreDetail(merchantId: number): Promise<MerchantCredit> {
  return request.get('/merchant/credit/score', { params: { merchantId } })
}

export function adjustCredit(id: number, data: CreditAdjustRequest): Promise<MerchantCredit> {
  return request.put(`/merchant/credit/${id}/adjust`, data)
}

export function getCreditList(params: {
  merchantName?: string
  creditLevel?: string
  pageNum: number
  pageSize: number
}): Promise<MerchantCredit[]> {
  return request.get('/merchant/credit/list', { params })
}

export function getCreditStatistics(): Promise<CreditStatistics> {
  return request.get('/merchant/credit/statistics')
}

export function getCreditLogs(merchantId: number): Promise<CreditScoreLog[]> {
  return request.get(`/merchant/credit/${merchantId}/logs`)
}

export const CREDIT_LEVELS = [
  { level: 'EXCELLENT', name: '优秀', min: 90, max: 100, color: '#67C23A' },
  { level: 'GOOD', name: '良好', min: 80, max: 89, color: '#409EFF' },
  { level: 'AVERAGE', name: '一般', min: 70, max: 79, color: '#E6A23C' },
  { level: 'POOR', name: '较差', min: 60, max: 69, color: '#F56C6C' },
  { level: 'BAD', name: '差', min: 0, max: 59, color: '#909399' }
]

export function getCreditLevelColor(level: string): string {
  const levelInfo = CREDIT_LEVELS.find(l => l.level === level)
  return levelInfo?.color || '#909399'
}

export function getCreditLevelName(level: string): string {
  const levelInfo = CREDIT_LEVELS.find(l => l.level === level)
  return levelInfo?.name || '未知'
}

export function getCreditLevelTagType(level: string): string {
  const typeMap: Record<string, string> = {
    'EXCELLENT': 'success',
    'GOOD': '',
    'AVERAGE': 'warning',
    'POOR': 'danger',
    'BAD': 'info'
  }
  return typeMap[level] || 'info'
}
