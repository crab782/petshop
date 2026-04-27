import request from '../request'

// ==================== 类型定义 ====================

/**
 * 满减活动
 */
export interface FullReductionPromotion {
  id: number
  merchantId: number
  activityName: string
  activityType: 1 | 2
  thresholdAmount?: number
  thresholdQuantity?: number
  reductionAmount: number
  maxDiscountAmount?: number
  applicableScope: 1 | 2 | 3
  applicableProductIds?: string
  applicableCategoryIds?: string
  totalLimit?: number
  usedCount: number
  perUserLimit: number
  startTime: string
  endTime: string
  status: 0 | 1 | 2 | 3
  description?: string
  createdAt: string
  updatedAt: string
}

/**
 * 折扣活动
 */
export interface DiscountPromotion {
  id: number
  merchantId: number
  activityName: string
  discountType: 1 | 2
  discountRate: number
  maxDiscountAmount?: number
  applicableProductIds?: string
  applicableCategoryIds?: string
  minPurchaseAmount?: number
  totalLimit?: number
  usedCount: number
  perUserLimit: number
  startTime: string
  endTime: string
  status: 0 | 1 | 2 | 3
  description?: string
  createdAt: string
  updatedAt: string
}

/**
 * 秒杀活动
 */
export interface FlashSalePromotion {
  id: number
  merchantId: number
  activityName: string
  productId?: number
  serviceId?: number
  flashPrice: number
  originalPrice: number
  totalQuantity: number
  soldQuantity: number
  limitPerUser: number
  startTime: string
  endTime: string
  purchaseStartTime?: string
  purchaseEndTime?: string
  status: 0 | 1 | 2 | 3
  antiBotEnabled: boolean
  captchaRequired: boolean
  description?: string
  createdAt: string
  updatedAt: string
}

/**
 * 拼团活动
 */
export interface GroupBuyingPromotion {
  id: number
  merchantId: number
  activityName: string
  productId?: number
  serviceId?: number
  groupSize: number
  groupPrice: number
  originalPrice: number
  maxGroups?: number
  createdGroups: number
  maxJoinPerUser: number
  virtualGroups: number
  autoJoin: boolean
  autoRefund: boolean
  refundTime: number
  shareTitle?: string
  shareDescription?: string
  shareImage?: string
  startTime: string
  endTime: string
  status: 0 | 1 | 2 | 3
  description?: string
  createdAt: string
  updatedAt: string
}

/**
 * 活动叠加规则
 */
export interface PromotionStackRule {
  id: number
  merchantId: number
  ruleName: string
  priority: number
  applicablePromotions: string
  stackType: 1 | 2 | 3
  stackRules: string
  maxStackCount: number
  calculationOrder: string
  status: 0 | 1
  description?: string
  createdAt: string
  updatedAt: string
}

// ==================== 查询参数类型 ====================

export interface PromotionListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  merchantId?: number
}

export interface CheckEligibilityParams {
  promotionId: number
  orderAmount: number
  orderQuantity?: number
  userId: number
}

// ==================== 满减活动 API ====================

/**
 * 获取满减活动列表
 */
export const getFullReductions = (params?: PromotionListParams) => {
  return request.get<{
    total: number
    data: FullReductionPromotion[]
    page: number
    size: number
  }>('/api/promotion/full-reduction', { params })
}

/**
 * 获取满减活动详情
 */
export const getFullReductionDetail = (id: number) => {
  return request.get<FullReductionPromotion>(`/api/promotion/full-reduction/${id}`)
}

/**
 * 创建满减活动
 */
export const createFullReduction = (data: Partial<FullReductionPromotion>) => {
  return request.post<FullReductionPromotion>('/api/promotion/full-reduction', data)
}

/**
 * 更新满减活动
 */
export const updateFullReduction = (id: number, data: Partial<FullReductionPromotion>) => {
  return request.put<FullReductionPromotion>(`/api/promotion/full-reduction/${id}`, data)
}

/**
 * 删除满减活动
 */
export const deleteFullReduction = (id: number) => {
  return request.delete(`/api/promotion/full-reduction/${id}`)
}

/**
 * 开始满减活动
 */
export const startFullReduction = (id: number) => {
  return request.post<FullReductionPromotion>(`/api/promotion/full-reduction/${id}/start`)
}

/**
 * 结束满减活动
 */
export const endFullReduction = (id: number) => {
  return request.post<FullReductionPromotion>(`/api/promotion/full-reduction/${id}/end`)
}

/**
 * 检查满减资格
 */
export const checkFullReductionEligibility = (params: CheckEligibilityParams) => {
  return request.post<{ eligible: boolean; discount: number }>('/api/promotion/full-reduction/check', params)
}

/**
 * 计算满减优惠
 */
export const calculateFullReduction = (promotionId: number, orderAmount: number, orderQuantity?: number) => {
  return request.post<number>('/api/promotion/full-reduction/calculate', null, {
    params: { promotionId, orderAmount, orderQuantity }
  })
}

// ==================== 折扣活动 API ====================

/**
 * 获取折扣活动列表
 */
export const getDiscounts = (params?: PromotionListParams) => {
  return request.get<{
    total: number
    data: DiscountPromotion[]
    page: number
    size: number
  }>('/api/promotion/discount', { params })
}

/**
 * 获取折扣活动详情
 */
export const getDiscountDetail = (id: number) => {
  return request.get<DiscountPromotion>(`/api/promotion/discount/${id}`)
}

/**
 * 创建折扣活动
 */
export const createDiscount = (data: Partial<DiscountPromotion>) => {
  return request.post<DiscountPromotion>('/api/promotion/discount', data)
}

/**
 * 更新折扣活动
 */
export const updateDiscount = (id: number, data: Partial<DiscountPromotion>) => {
  return request.put<DiscountPromotion>(`/api/promotion/discount/${id}`, data)
}

/**
 * 删除折扣活动
 */
export const deleteDiscount = (id: number) => {
  return request.delete(`/api/promotion/discount/${id}`)
}

/**
 * 开始折扣活动
 */
export const startDiscount = (id: number) => {
  return request.post<DiscountPromotion>(`/api/promotion/discount/${id}/start`)
}

/**
 * 结束折扣活动
 */
export const endDiscount = (id: number) => {
  return request.post<DiscountPromotion>(`/api/promotion/discount/${id}/end`)
}

/**
 * 检查折扣资格
 */
export const checkDiscountEligibility = (params: CheckEligibilityParams) => {
  return request.post<{ eligible: boolean; discount: number }>('/api/promotion/discount/check', params)
}

/**
 * 计算折扣优惠
 */
export const calculateDiscount = (promotionId: number, orderAmount: number) => {
  return request.post<number>('/api/promotion/discount/calculate', null, {
    params: { promotionId, orderAmount }
  })
}

// ==================== 秒杀活动 API ====================

/**
 * 获取秒杀活动列表
 */
export const getFlashSales = (params?: PromotionListParams) => {
  return request.get<{
    total: number
    data: FlashSalePromotion[]
    page: number
    size: number
  }>('/api/promotion/flash-sale', { params })
}

/**
 * 获取秒杀活动详情
 */
export const getFlashSaleDetail = (id: number) => {
  return request.get<FlashSalePromotion>(`/api/promotion/flash-sale/${id}`)
}

/**
 * 创建秒杀活动
 */
export const createFlashSale = (data: Partial<FlashSalePromotion>) => {
  return request.post<FlashSalePromotion>('/api/promotion/flash-sale', data)
}

/**
 * 更新秒杀活动
 */
export const updateFlashSale = (id: number, data: Partial<FlashSalePromotion>) => {
  return request.put<FlashSalePromotion>(`/api/promotion/flash-sale/${id}`, data)
}

/**
 * 删除秒杀活动
 */
export const deleteFlashSale = (id: number) => {
  return request.delete(`/api/promotion/flash-sale/${id}`)
}

/**
 * 开始秒杀活动
 */
export const startFlashSale = (id: number) => {
  return request.post<FlashSalePromotion>(`/api/promotion/flash-sale/${id}/start`)
}

/**
 * 结束秒杀活动
 */
export const endFlashSale = (id: number) => {
  return request.post<FlashSalePromotion>(`/api/promotion/flash-sale/${id}/end`)
}

/**
 * 参与秒杀
 */
export const joinFlashSale = (flashId: number, userId: number, quantity: number) => {
  return request.post<{ success: boolean; orderId?: number; message: string }>(
    '/api/promotion/flash-sale/join',
    { flashId, userId, quantity }
  )
}

/**
 * 获取秒杀订单
 */
export const getFlashSaleOrders = (flashId: number) => {
  return request.get<any[]>(`/api/promotion/flash-sale/${flashId}/orders`)
}

/**
 * 获取秒杀统计
 */
export const getFlashSaleStatistics = (flashId: number) => {
  return request.get<any>(`/api/promotion/flash-sale/${flashId}/stats`)
}

/**
 * 获取进行中的秒杀
 */
export const getActiveFlashSales = () => {
  return request.get<FlashSalePromotion[]>('/api/promotion/flash-sale/active')
}

// ==================== 拼团活动 API ====================

/**
 * 获取拼团活动列表
 */
export const getGroupBuyings = (params?: PromotionListParams) => {
  return request.get<{
    total: number
    data: GroupBuyingPromotion[]
    page: number
    size: number
  }>('/api/promotion/group-buying', { params })
}

/**
 * 获取拼团活动详情
 */
export const getGroupBuyingDetail = (id: number) => {
  return request.get<GroupBuyingPromotion>(`/api/promotion/group-buying/${id}`)
}

/**
 * 创建拼团活动
 */
export const createGroupBuying = (data: Partial<GroupBuyingPromotion>) => {
  return request.post<GroupBuyingPromotion>('/api/promotion/group-buying', data)
}

/**
 * 更新拼团活动
 */
export const updateGroupBuying = (id: number, data: Partial<GroupBuyingPromotion>) => {
  return request.put<GroupBuyingPromotion>(`/api/promotion/group-buying/${id}`, data)
}

/**
 * 删除拼团活动
 */
export const deleteGroupBuying = (id: number) => {
  return request.delete(`/api/promotion/group-buying/${id}`)
}

/**
 * 开始拼团活动
 */
export const startGroupBuying = (id: number) => {
  return request.post<GroupBuyingPromotion>(`/api/promotion/group-buying/${id}/start`)
}

/**
 * 结束拼团活动
 */
export const endGroupBuying = (id: number) => {
  return request.post<GroupBuyingPromotion>(`/api/promotion/group-buying/${id}/end`)
}

/**
 * 参与拼团
 */
export const joinGroupBuying = (groupId: number, userId: number, quantity: number, groupNo?: string) => {
  return request.post<{ success: boolean; groupNo?: string; orderId?: number; message: string }>(
    '/api/promotion/group-buying/join',
    { groupId, userId, quantity, groupNo }
  )
}

/**
 * 获取拼团订单
 */
export const getGroupBuyingOrders = (groupId: number) => {
  return request.get<any[]>(`/api/promotion/group-buying/${groupId}/orders`)
}

/**
 * 获取拼团统计
 */
export const getGroupBuyingStatistics = (groupId: number) => {
  return request.get<any>(`/api/promotion/group-buying/${groupId}/stats`)
}

/**
 * 获取拼团成员
 */
export const getGroupMembers = (groupNo: string) => {
  return request.get<any[]>(`/api/promotion/group-buying/groups/${groupNo}/members`)
}

// ==================== 活动叠加规则 API ====================

/**
 * 获取叠加规则列表
 */
export const getStackRules = (params?: { merchantId?: number }) => {
  return request.get<PromotionStackRule[]>('/api/promotion/stack-rule', { params })
}

/**
 * 创建叠加规则
 */
export const createStackRule = (data: Partial<PromotionStackRule>) => {
  return request.post<PromotionStackRule>('/api/promotion/stack-rule', data)
}

/**
 * 更新叠加规则
 */
export const updateStackRule = (id: number, data: Partial<PromotionStackRule>) => {
  return request.put<PromotionStackRule>(`/api/promotion/stack-rule/${id}`, data)
}

/**
 * 删除叠加规则
 */
export const deleteStackRule = (id: number) => {
  return request.delete(`/api/promotion/stack-rule/${id}`)
}

/**
 * 计算叠加优惠
 */
export const calculateStackedDiscount = (params: {
  promotionIds: number[]
  orderAmount: number
  orderQuantity?: number
  userId: number
}) => {
  return request.post<{
    totalDiscount: number
    breakdown: { promotionId: number; discount: number; type: string }[]
  }>('/api/promotion/calculate-stacked', params)
}
