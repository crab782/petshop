import request from '../request'

export interface MerchantTier {
  id: number
  merchantId: number
  merchantName?: string
  tierLevel: string
  tierLevelName?: string
  monthlyGmv: number
  tierStartTime?: string
  tierEndTime?: string
  trafficBoost?: number
  commissionRate?: number
  benefits?: TierBenefit[]
  benefitsConfig?: Record<string, any>
  autoUpgrade?: boolean
  autoDowngrade?: boolean
  createdTime?: string
  updatedTime?: string
}

export interface TierBenefit {
  id: number
  tierLevel: string
  tierLevelName?: string
  benefitName: string
  benefitType: string
  benefitTypeName?: string
  benefitDescription: string
  benefitValue: string
  isActive: boolean
  sortOrder: number
  createdTime?: string
  updatedTime?: string
}

export interface TierAdjustRequest {
  merchantId: number
  targetTier: string
  reason: string
  changeType?: string
}

export interface TierChangeLog {
  id: number
  merchantId: number
  merchantName?: string
  previousTier: string
  previousTierName?: string
  newTier: string
  newTierName?: string
  changeType: string
  changeTypeName?: string
  changeReason: string
  gmvAtChange?: number
  creditScoreAtChange?: number
  createdTime?: string
}

export interface TierStatistics {
  totalMerchants: number
  tierMerchantCount: Record<string, number>
  tierPercentage: Record<string, number>
  totalMonthlyGmv: number
  tierGmvSum: Record<string, number>
  avgCommissionRate: number
  upgradeCountThisMonth: number
  downgradeCountThisMonth: number
  tierChangeStats?: Record<string, any>
}

export function getTierByMerchantId(merchantId: number): Promise<MerchantTier> {
  return request.get(`/merchant/tier/${merchantId}`)
}

export function getTierBenefits(tierLevel: string): Promise<TierBenefit[]> {
  return request.get('/merchant/tier/benefits', { params: { tierLevel } })
}

export function adjustTier(id: number, data: TierAdjustRequest): Promise<MerchantTier> {
  return request.put(`/merchant/tier/${id}/adjust`, data)
}

export function getTierList(params: {
  tierLevel?: string
  pageNum: number
  pageSize: number
}): Promise<any> {
  return request.get('/merchant/tier/list', { params })
}

export function getTierStatistics(): Promise<TierStatistics> {
  return request.get('/merchant/tier/statistics')
}

export function getTierChangeLogs(merchantId: number): Promise<TierChangeLog[]> {
  return request.get(`/merchant/tier/${merchantId}/logs`)
}

export const TIER_LEVELS = [
  { level: 'BRONZE', name: '青铜', color: '#CD7F32', gmvMin: 0, trafficBoost: 0 },
  { level: 'SILVER', name: '白银', color: '#C0C0C0', gmvMin: 10000, trafficBoost: 20 },
  { level: 'GOLD', name: '黄金', color: '#FFD700', gmvMin: 30000, trafficBoost: 30 },
  { level: 'PLATINUM', name: '白金', color: '#E5E4E2', gmvMin: 50000, trafficBoost: 40 },
  { level: 'DIAMOND', name: '钻石', color: '#B9F2FF', gmvMin: 100000, trafficBoost: 50 }
]

export function getTierLevelColor(level: string): string {
  const levelInfo = TIER_LEVELS.find(l => l.level === level)
  return levelInfo?.color || '#909399'
}

export function getTierLevelName(level: string): string {
  const levelInfo = TIER_LEVELS.find(l => l.level === level)
  return levelInfo?.name || '未知'
}

export function getTierLevelTagType(level: string): string {
  const typeMap: Record<string, string> = {
    'BRONZE': 'info',
    'SILVER': '',
    'GOLD': 'warning',
    'PLATINUM': 'success',
    'DIAMOND': 'danger'
  }
  return typeMap[level] || 'info'
}
