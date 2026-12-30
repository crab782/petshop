import request from '../request'

export interface CreditAssessment {
  id: number
  userId?: number
  merchantId?: number
  creditScore: number
  creditLevel: string
  assessmentData: string
  riskLevel: string
  assessedAt: string
  validUntil: string
  createdAt: string
  updatedAt: string
}

export interface CreditStatistics {
  levelCounts: Record<string, number>
  riskCounts: Record<string, number>
  averageScore: number
  totalAssessments: number
}

export interface CreditLevelInfo {
  creditScore: number
  creditLevel: string
  riskLevel: string
}

export function getMyCreditScore(): Promise<CreditAssessment> {
  return request.get('/api/finance/credit/my-score')
}

export function assessCredit(userId?: number, merchantId?: number): Promise<CreditAssessment> {
  return request.post('/api/finance/credit/assess', null, {
    params: { userId, merchantId }
  })
}

export function getAssessmentById(id: number): Promise<CreditAssessment> {
  return request.get(`/api/finance/credit/${id}`)
}

export function getUserAssessments(userId: number): Promise<CreditAssessment[]> {
  return request.get(`/api/finance/credit/user/${userId}`)
}

export function getMerchantAssessments(merchantId: number): Promise<CreditAssessment[]> {
  return request.get(`/api/finance/credit/merchant/${merchantId}`)
}

export function getByCreditLevel(creditLevel: string): Promise<CreditAssessment[]> {
  return request.get(`/api/finance/credit/level/${creditLevel}`)
}

export function getByRiskLevel(riskLevel: string): Promise<CreditAssessment[]> {
  return request.get(`/api/finance/credit/risk/${riskLevel}`)
}

export function getByTimeRange(startTime: string, endTime: string): Promise<CreditAssessment[]> {
  return request.get('/api/finance/credit/time-range', {
    params: { startTime, endTime }
  })
}

export function getByScoreBelow(score: number): Promise<CreditAssessment[]> {
  return request.get(`/api/finance/credit/score-below/${score}`)
}

export function getByScoreRange(minScore: number, maxScore: number): Promise<CreditAssessment[]> {
  return request.get('/api/finance/credit/score-range', {
    params: { minScore, maxScore }
  })
}

export function getCreditStatistics(): Promise<CreditStatistics> {
  return request.get('/api/finance/credit/statistics')
}

export function calculateCreditScore(userId?: number, merchantId?: number): Promise<number> {
  return request.get('/api/finance/credit/calculate-score', {
    params: { userId, merchantId }
  })
}

export function getCreditLevelInfo(score: number): Promise<CreditLevelInfo> {
  return request.get('/api/finance/credit/level-info', {
    params: { score }
  })
}

export function deleteAssessment(id: number): Promise<boolean> {
  return request.delete(`/api/finance/credit/${id}`)
}

export const CREDIT_LEVELS = [
  { level: 'AAA', min: 850, max: 900, description: '极优秀' },
  { level: 'AA', min: 800, max: 849, description: '优秀' },
  { level: 'A', min: 750, max: 799, description: '良好' },
  { level: 'BBB', min: 700, max: 749, description: '较好' },
  { level: 'BB', min: 650, max: 699, description: '一般' },
  { level: 'B', min: 600, max: 649, description: '中等' },
  { level: 'CCC', min: 550, max: 599, description: '较差' },
  { level: 'CC', min: 500, max: 549, description: '差' },
  { level: 'C', min: 450, max: 499, description: '很差' },
  { level: 'D', min: 300, max: 449, description: '极差' }
]

export const RISK_LEVELS = [
  { level: 'low', min: 700, max: 900, description: '低风险', color: '#67C23A' },
  { level: 'medium', min: 600, max: 699, description: '中等风险', color: '#E6A23C' },
  { level: 'high', min: 500, max: 599, description: '高风险', color: '#F56C6C' },
  { level: 'very_high', min: 300, max: 499, description: '极高风险', color: '#909399' }
]

export function getCreditLevelColor(level: string): string {
  const colors: Record<string, string> = {
    'AAA': '#67C23A',
    'AA': '#85CE61',
    'A': '#A0DA5A',
    'BBB': '#E6A23C',
    'BB': '#EBB563',
    'B': '#F56C6C',
    'CCC': '#F78989',
    'CC': '#FA909A',
    'C': '#FDE2E2',
    'D': '#909399'
  }
  return colors[level] || '#909399'
}

export function getRiskLevelColor(riskLevel: string): string {
  const colors: Record<string, string> = {
    'low': '#67C23A',
    'medium': '#E6A23C',
    'high': '#F56C6C',
    'very_high': '#909399'
  }
  return colors[riskLevel] || '#909399'
}

export function getRiskLevelText(riskLevel: string): string {
  const texts: Record<string, string> = {
    'low': '低风险',
    'medium': '中等风险',
    'high': '高风险',
    'very_high': '极高风险'
  }
  return texts[riskLevel] || '未知'
}
