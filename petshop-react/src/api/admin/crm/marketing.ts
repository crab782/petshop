import request from '../../request'

// ==================== 类型定义 ====================

/**
 * 营销活动
 */
export interface MarketingCampaign {
  id: number
  name: string
  type: 'discount' | 'coupon' | 'points' | 'gift' | 'groupbuy' | 'seckill'
  description?: string
  startTime: string
  endTime: string
  budget?: number
  usedBudget?: number
  targetAudience: 'all' | 'new' | 'active' | 'vip'
  rules?: CampaignRules
  status: 'draft' | 'active' | 'ended' | 'disabled'
  participantCount?: number
  conversionRate?: number
  revenue?: number
  roi?: number
  createTime: string
  updateTime: string
}

/**
 * 活动规则
 */
export interface CampaignRules {
  discountType?: 'percentage' | 'fixed'
  discountValue?: number
  minPurchase?: number
  maxDiscount?: number
  applicableServices?: number[]
  applicableProducts?: number[]
  applicableMerchants?: number[]
  participationLimit?: number
  requirements?: string
}

/**
 * 优惠券
 */
export interface Coupon {
  id: number
  name: string
  type: 'discount' | 'reduction' | 'shipping'
  value: number
  minPurchase: number
  maxDiscount?: number
  totalQuantity: number
  issuedQuantity: number
  usedQuantity: number
  remainingQuantity: number
  perLimit: number
  validType: 'date' | 'period'
  validStart?: string
  validEnd?: string
  validDays?: number
  applicableServices?: number[]
  applicableProducts?: number[]
  applicableMerchants?: number[]
  status: 'draft' | 'active' | 'ended' | 'disabled'
  createTime: string
  updateTime: string
}

/**
 * 优惠券领取记录
 */
export interface CouponRecord {
  id: number
  couponId: number
  couponName: string
  userId: number
  userName: string
  userPhone?: string
  status: 'unused' | 'used' | 'expired'
  obtainTime: string
  useTime?: string
  expireTime: string
}

/**
 * 营销统计
 */
export interface MarketingStats {
  totalCampaigns: number
  activeCampaigns: number
  totalCoupons: number
  issuedCoupons: number
  usedCoupons: number
  totalParticipants: number
  totalRevenue: number
  roi: number
  conversionRate: number
}

/**
 * 活动效果统计
 */
export interface CampaignEffectStats {
  campaignId: number
  campaignName: string
  participantCount: number
  conversionCount: number
  conversionRate: number
  revenue: number
  cost: number
  roi: number
  trendData: {
    date: string
    participants: number
    conversions: number
    revenue: number
  }[]
}

/**
 * ROI 分析数据
 */
export interface ROIAnalysis {
  campaignId: number
  campaignName: string
  cost: number
  revenue: number
  roi: number
  profit: number
}

/**
 * 转化率分析数据
 */
export interface ConversionFunnel {
  stage: string
  count: number
  rate: number
}

/**
 * 优惠券使用统计
 */
export interface CouponUsageStats {
  couponId: number
  couponName: string
  totalQuantity: number
  issuedQuantity: number
  usedQuantity: number
  usageRate: number
}

/**
 * 活动对比数据
 */
export interface CampaignComparison {
  campaignId: number
  campaignName: string
  type: string
  participantCount: number
  conversionRate: number
  revenue: number
  roi: number
  cost: number
}

// ==================== 查询参数类型 ====================

export interface CampaignListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface CouponListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
}

export interface CouponRecordListParams {
  page?: number
  pageSize?: number
  couponId?: number
  status?: string
  startDate?: string
  endDate?: string
}

// ==================== 营销活动 API ====================

/**
 * 获取活动列表
 */
export const getCampaigns = (params?: CampaignListParams) => {
  return request.get<{
    total: number
    data: MarketingCampaign[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/campaigns', { params })
}

/**
 * 获取活动详情
 */
export const getCampaignDetail = (id: number) => {
  return request.get<MarketingCampaign>(`/api/crm/campaigns/${id}`)
}

/**
 * 创建活动
 */
export const createCampaign = (data: Partial<MarketingCampaign>) => {
  return request.post<MarketingCampaign>('/api/crm/campaigns', data)
}

/**
 * 更新活动
 */
export const updateCampaign = (id: number, data: Partial<MarketingCampaign>) => {
  return request.put<MarketingCampaign>(`/api/crm/campaigns/${id}`, data)
}

/**
 * 删除活动
 */
export const deleteCampaign = (id: number) => {
  return request.delete(`/api/crm/campaigns/${id}`)
}

/**
 * 切换活动状态
 */
export const toggleCampaignStatus = (id: number, status: string) => {
  return request.put<MarketingCampaign>(`/api/crm/campaigns/${id}/status`, { status })
}

/**
 * 获取活动效果统计
 */
export const getCampaignEffectStats = (id: number) => {
  return request.get<CampaignEffectStats>(`/api/crm/campaigns/${id}/effect-stats`)
}

// ==================== 优惠券 API ====================

/**
 * 获取优惠券列表
 */
export const getCoupons = (params?: CouponListParams) => {
  return request.get<{
    total: number
    data: Coupon[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/coupons', { params })
}

/**
 * 获取优惠券详情
 */
export const getCouponDetail = (id: number) => {
  return request.get<Coupon>(`/api/crm/coupons/${id}`)
}

/**
 * 创建优惠券
 */
export const createCoupon = (data: Partial<Coupon>) => {
  return request.post<Coupon>('/api/crm/coupons', data)
}

/**
 * 更新优惠券
 */
export const updateCoupon = (id: number, data: Partial<Coupon>) => {
  return request.put<Coupon>(`/api/crm/coupons/${id}`, data)
}

/**
 * 删除优惠券
 */
export const deleteCoupon = (id: number) => {
  return request.delete(`/api/crm/coupons/${id}`)
}

/**
 * 切换优惠券状态
 */
export const toggleCouponStatus = (id: number, status: string) => {
  return request.put<Coupon>(`/api/crm/coupons/${id}/status`, { status })
}

/**
 * 发放优惠券（单个）
 */
export const issueCoupon = (data: { couponId: number; userId: number }) => {
  return request.post('/api/crm/coupons/issue', data)
}

/**
 * 批量发放优惠券
 */
export const batchIssueCoupons = (data: {
  couponId: number
  userIds: number[]
  sendNotification?: boolean
}) => {
  return request.post('/api/crm/coupons/batch-issue', data)
}

/**
 * 获取优惠券领取记录
 */
export const getCouponRecords = (params?: CouponRecordListParams) => {
  return request.get<{
    total: number
    data: CouponRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/coupon-records', { params })
}

// ==================== 营销统计 API ====================

/**
 * 获取营销统计概览
 */
export const getMarketingStats = () => {
  return request.get<MarketingStats>('/api/crm/marketing/stats')
}

/**
 * 获取活动效果分析数据
 */
export const getCampaignEffectAnalysis = (params?: {
  campaignId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<CampaignEffectStats[]>('/api/crm/marketing/effect-analysis', { params })
}

/**
 * 获取 ROI 分析数据
 */
export const getROIAnalysis = (params?: {
  campaignId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<ROIAnalysis[]>('/api/crm/marketing/roi-analysis', { params })
}

/**
 * 获取转化率分析数据
 */
export const getConversionFunnel = (campaignId?: number) => {
  return request.get<ConversionFunnel[]>(`/api/crm/marketing/conversion-funnel${campaignId ? `/${campaignId}` : ''}`)
}

/**
 * 获取优惠券使用统计
 */
export const getCouponUsageStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<CouponUsageStats[]>('/api/crm/marketing/coupon-usage-stats', { params })
}

/**
 * 获取活动对比数据
 */
export const getCampaignComparison = (params?: {
  campaignIds?: number[]
  startDate?: string
  endDate?: string
}) => {
  return request.get<CampaignComparison[]>('/api/crm/marketing/campaign-comparison', { params })
}

/**
 * 导出营销数据
 */
export const exportMarketingData = (params?: {
  type: 'campaign' | 'coupon' | 'stats'
  startDate?: string
  endDate?: string
  campaignId?: number
}) => {
  return request.post<Blob>('/api/crm/marketing/export', params, {
    responseType: 'blob'
  })
}
