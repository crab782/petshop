import request from './request'

// ==================== 类型定义 ====================

/**
 * 客户信息
 */
export interface Customer {
  id: number
  name: string
  phone: string
  email?: string
  avatar?: string
  gender?: 'male' | 'female'
  birthday?: string
  source?: string
  level?: string
  levelId?: number
  tags?: CustomerTag[]
  totalConsumption?: number
  orderCount?: number
  lastVisitTime?: string
  createTime: string
  updateTime: string
}

/**
 * 客户标签
 */
export interface CustomerTag {
  id: number
  name: string
  color?: string
  createTime?: string
}

/**
 * 跟进记录
 */
export interface CustomerFollowup {
  id: number
  customerId: number
  customerName?: string
  type: 'phone' | 'visit' | 'wechat' | 'sms' | 'other'
  content: string
  nextFollowupTime?: string
  followupBy?: number
  followupByName?: string
  createTime: string
}

/**
 * 客户画像
 */
export interface CustomerPortrait {
  customerId: number
  customerName: string
  totalConsumption: number
  orderCount: number
  avgOrderValue: number
  lastOrderTime?: string
  favoriteServices?: string[]
  favoriteProducts?: string[]
  visitFrequency?: number
  churnRisk?: 'low' | 'medium' | 'high'
  tags?: string[]
}

/**
 * 客户统计
 */
export interface CustomerStats {
  totalCustomers: number
  newCustomersToday: number
  newCustomersThisWeek: number
  newCustomersThisMonth: number
  activeCustomers: number
  inactiveCustomers: number
  highValueCustomers: number
  churnRiskCustomers: number
}

/**
 * 会员信息
 */
export interface Member {
  id: number
  userId: number
  username: string
  phone: string
  email?: string
  avatar?: string
  levelId: number
  levelName?: string
  points: number
  totalPoints: number
  consumedAmount: number
  orderCount: number
  lastOrderTime?: string
  birthday?: string
  remark?: string
  status: 'active' | 'inactive' | 'frozen'
  createTime: string
  updateTime: string
}

/**
 * 会员等级
 */
export interface MemberLevel {
  id: number
  name: string
  minPoints: number
  minConsumption: number
  discount: number
  benefits?: string
  icon?: string
  sort: number
  status: 'enabled' | 'disabled'
  createTime: string
}

/**
 * 积分流水
 */
export interface MemberPointLog {
  id: number
  memberId: number
  type: 'earn' | 'spend' | 'adjust' | 'expire'
  points: number
  balance: number
  source: string
  description?: string
  operator?: number
  operatorName?: string
  createTime: string
}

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
  targetAudience?: 'all' | 'new' | 'active' | 'vip'
  status: 'draft' | 'active' | 'ended' | 'disabled'
  participantCount?: number
  conversionRate?: number
  revenue?: number
  createTime: string
  updateTime: string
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
}

/**
 * 服务请求
 */
export interface ServiceRequest {
  id: number
  customerId: number
  customerName?: string
  type: 'complaint' | 'suggestion' | 'consultation' | 'after_sales'
  title: string
  content: string
  status: 'pending' | 'processing' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  handlerId?: number
  handlerName?: string
  response?: string
  responseTime?: string
  satisfaction?: number
  satisfactionComment?: string
  createTime: string
  updateTime: string
}

/**
 * 满意度调查
 */
export interface ServiceSurvey {
  id: number
  title: string
  description?: string
  type: 'service' | 'product' | 'overall'
  questions: SurveyQuestion[]
  status: 'draft' | 'active' | 'ended'
  startTime: string
  endTime: string
  responseCount?: number
  avgSatisfaction?: number
  createTime: string
  updateTime: string
}

/**
 * 调查问题
 */
export interface SurveyQuestion {
  id: number
  surveyId?: number
  type: 'rating' | 'choice' | 'text'
  content: string
  options?: string[]
  required: boolean
  sort: number
}

/**
 * 调查统计
 */
export interface SurveyStats {
  totalResponses: number
  avgSatisfaction: number
  satisfactionDistribution: {
    rating: number
    count: number
    percentage: number
  }[]
  questionStats: {
    questionId: number
    questionContent: string
    avgRating?: number
    responses?: any[]
  }[]
}

/**
 * 复购统计
 */
export interface RepurchaseStats {
  totalRepurchaseRate: number
  monthRepurchaseRate: number
  quarterRepurchaseRate: number
  yearRepurchaseRate: number
  avgRepurchaseCycle: number
  topRepurchaseCategories?: string[]
}

/**
 * 复购趋势
 */
export interface RepurchaseTrend {
  date: string
  repurchaseCount: number
  repurchaseRate: number
  customerCount: number
}

/**
 * 复购客户
 */
export interface RepurchaseCustomer {
  customerId: number
  customerName: string
  phone?: string
  orderCount: number
  totalConsumption: number
  avgConsumption: number
  lastOrderTime: string
  repurchaseRate: number
  favoriteCategories?: string[]
}

/**
 * 复购提醒
 */
export interface RepurchaseReminder {
  id: number
  customerId: number
  customerName: string
  productId?: number
  productName?: string
  serviceId?: number
  serviceName?: string
  lastPurchaseTime: string
  estimatedRepurchaseTime: string
  daysUntilRepurchase: number
  status: 'pending' | 'sent' | 'ignored'
  sendChannel?: 'sms' | 'wechat' | 'email'
  sendTime?: string
  createTime: string
}

/**
 * 推荐记录
 */
export interface Referral {
  id: number
  referrerId: number
  referrerName: string
  referredId: number
  referredName: string
  referredPhone?: string
  status: 'pending' | 'completed' | 'invalid'
  rewardAmount?: number
  rewardStatus: 'pending' | 'sent' | 'failed'
  rewardTime?: string
  createTime: string
}

// ==================== 查询参数类型 ====================

export interface CustomerListParams {
  page?: number
  pageSize?: number
  keyword?: string
  levelId?: number
  tagId?: number
  source?: string
  gender?: string
  minConsumption?: number
  maxConsumption?: number
  startDate?: string
  endDate?: string
  status?: string
}

export interface MemberListParams {
  page?: number
  pageSize?: number
  keyword?: string
  levelId?: number
  minPoints?: number
  maxPoints?: number
  status?: string
  startDate?: string
  endDate?: string
}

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

export interface ServiceRequestListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
  priority?: string
  startDate?: string
  endDate?: string
}

export interface ServiceSurveyListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
}

// ==================== 客户管理 API ====================

/**
 * 获取客户列表
 * @param params 查询参数
 * @returns 客户列表和分页信息
 */
export const getCustomers = (params?: CustomerListParams) => {
  return request.get<{
    total: number
    data: Customer[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/customers', { params })
}

/**
 * 获取客户详情
 * @param id 客户 ID
 * @returns 客户详情
 */
export const getCustomerDetail = (id: number) => {
  return request.get<Customer>(`/api/crm/customers/${id}`)
}

/**
 * 创建客户
 * @param data 客户信息
 * @returns 创建的客户信息
 */
export const createCustomer = (data: Partial<Customer>) => {
  return request.post<Customer>('/api/crm/customers', data)
}

/**
 * 更新客户
 * @param id 客户 ID
 * @param data 客户信息
 * @returns 更新后的客户信息
 */
export const updateCustomer = (id: number, data: Partial<Customer>) => {
  return request.put<Customer>(`/api/crm/customers/${id}`, data)
}

/**
 * 删除客户
 * @param id 客户 ID
 */
export const deleteCustomer = (id: number) => {
  return request.delete(`/api/crm/customers/${id}`)
}

/**
 * 添加客户标签
 * @param customerId 客户 ID
 * @param tagId 标签 ID
 */
export const addCustomerTag = (customerId: number, tagId: number) => {
  return request.post(`/api/crm/customers/${customerId}/tags`, { tagId })
}

/**
 * 删除客户标签
 * @param customerId 客户 ID
 * @param tagId 标签 ID
 */
export const removeCustomerTag = (customerId: number, tagId: number) => {
  return request.delete(`/api/crm/customers/${customerId}/tags/${tagId}`)
}

/**
 * 获取跟进记录
 * @param customerId 客户 ID
 * @returns 跟进记录列表
 */
export const getCustomerFollowups = (customerId: number) => {
  return request.get<CustomerFollowup[]>(`/api/crm/customers/${customerId}/followups`)
}

/**
 * 添加跟进记录
 * @param customerId 客户 ID
 * @param data 跟进记录信息
 * @returns 创建的跟进记录
 */
export const addCustomerFollowup = (customerId: number, data: Partial<CustomerFollowup>) => {
  return request.post<CustomerFollowup>(`/api/crm/customers/${customerId}/followups`, data)
}

/**
 * 获取客户画像
 * @param customerId 客户 ID
 * @returns 客户画像信息
 */
export const getCustomerPortrait = (customerId: number) => {
  return request.get<CustomerPortrait>(`/api/crm/customers/${customerId}/portrait`)
}

/**
 * 获取客户统计
 * @returns 客户统计信息
 */
export const getCustomerStats = () => {
  return request.get<CustomerStats>('/api/crm/customers/stats')
}

// ==================== 会员管理 API ====================

/**
 * 获取会员列表
 * @param params 查询参数
 * @returns 会员列表和分页信息
 */
export const getMembers = (params?: MemberListParams) => {
  return request.get<{
    total: number
    data: Member[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/members', { params })
}

/**
 * 获取会员详情
 * @param id 会员 ID
 * @returns 会员详情
 */
export const getMemberDetail = (id: number) => {
  return request.get<Member>(`/api/crm/members/${id}`)
}

/**
 * 更新会员
 * @param id 会员 ID
 * @param data 会员信息
 * @returns 更新后的会员信息
 */
export const updateMember = (id: number, data: Partial<Member>) => {
  return request.put<Member>(`/api/crm/members/${id}`, data)
}

/**
 * 获取会员等级列表
 * @returns 会员等级列表
 */
export const getMemberLevels = () => {
  return request.get<MemberLevel[]>('/api/crm/members/levels')
}

/**
 * 创建会员等级
 * @param data 会员等级信息
 * @returns 创建的会员等级
 */
export const createMemberLevel = (data: Partial<MemberLevel>) => {
  return request.post<MemberLevel>('/api/crm/members/levels', data)
}

/**
 * 更新会员等级
 * @param id 会员等级 ID
 * @param data 会员等级信息
 * @returns 更新后的会员等级
 */
export const updateMemberLevel = (id: number, data: Partial<MemberLevel>) => {
  return request.put<MemberLevel>(`/api/crm/members/levels/${id}`, data)
}

/**
 * 获取积分流水
 * @param id 会员 ID
 * @returns 积分流水列表
 */
export const getMemberPoints = (id: number) => {
  return request.get<MemberPointLog[]>(`/api/crm/members/${id}/points`)
}

/**
 * 调整积分
 * @param id 会员 ID
 * @param data 积分调整信息
 * @returns 调整后的会员信息
 */
export const adjustMemberPoints = (id: number, data: {
  points: number
  type: 'earn' | 'spend' | 'adjust'
  source: string
  description?: string
}) => {
  return request.post<Member>(`/api/crm/members/${id}/points/adjust`, data)
}

// ==================== 营销管理 API ====================

/**
 * 获取活动列表
 * @param params 查询参数
 * @returns 活动列表和分页信息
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
 * @param id 活动 ID
 * @returns 活动详情
 */
export const getCampaignDetail = (id: number) => {
  return request.get<MarketingCampaign>(`/api/crm/campaigns/${id}`)
}

/**
 * 创建活动
 * @param data 活动信息
 * @returns 创建的活动
 */
export const createCampaign = (data: Partial<MarketingCampaign>) => {
  return request.post<MarketingCampaign>('/api/crm/campaigns', data)
}

/**
 * 更新活动
 * @param id 活动 ID
 * @param data 活动信息
 * @returns 更新后的活动
 */
export const updateCampaign = (id: number, data: Partial<MarketingCampaign>) => {
  return request.put<MarketingCampaign>(`/api/crm/campaigns/${id}`, data)
}

/**
 * 删除活动
 * @param id 活动 ID
 */
export const deleteCampaign = (id: number) => {
  return request.delete(`/api/crm/campaigns/${id}`)
}

/**
 * 获取优惠券列表
 * @param params 查询参数
 * @returns 优惠券列表和分页信息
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
 * @param id 优惠券 ID
 * @returns 优惠券详情
 */
export const getCouponDetail = (id: number) => {
  return request.get<Coupon>(`/api/crm/coupons/${id}`)
}

/**
 * 创建优惠券
 * @param data 优惠券信息
 * @returns 创建的优惠券
 */
export const createCoupon = (data: Partial<Coupon>) => {
  return request.post<Coupon>('/api/crm/coupons', data)
}

/**
 * 更新优惠券
 * @param id 优惠券 ID
 * @param data 优惠券信息
 * @returns 更新后的优惠券
 */
export const updateCoupon = (id: number, data: Partial<Coupon>) => {
  return request.put<Coupon>(`/api/crm/coupons/${id}`, data)
}

/**
 * 删除优惠券
 * @param id 优惠券 ID
 */
export const deleteCoupon = (id: number) => {
  return request.delete(`/api/crm/coupons/${id}`)
}

/**
 * 获取营销统计
 * @returns 营销统计信息
 */
export const getMarketingStats = () => {
  return request.get<MarketingStats>('/api/crm/marketing/stats')
}

// ==================== 客户服务 API ====================

/**
 * 获取服务请求列表
 * @param params 查询参数
 * @returns 服务请求列表和分页信息
 */
export const getServiceRequests = (params?: ServiceRequestListParams) => {
  return request.get<{
    total: number
    data: ServiceRequest[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/service-requests', { params })
}

/**
 * 获取服务请求详情
 * @param id 服务请求 ID
 * @returns 服务请求详情
 */
export const getServiceRequestDetail = (id: number) => {
  return request.get<ServiceRequest>(`/api/crm/service-requests/${id}`)
}

/**
 * 更新服务请求
 * @param id 服务请求 ID
 * @param data 服务请求信息
 * @returns 更新后的服务请求
 */
export const updateServiceRequest = (id: number, data: Partial<ServiceRequest>) => {
  return request.put<ServiceRequest>(`/api/crm/service-requests/${id}`, data)
}

/**
 * 获取满意度调查列表
 * @param params 查询参数
 * @returns 满意度调查列表和分页信息
 */
export const getServiceSurveys = (params?: ServiceSurveyListParams) => {
  return request.get<{
    total: number
    data: ServiceSurvey[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/service-surveys', { params })
}

/**
 * 创建调查
 * @param data 调查信息
 * @returns 创建的调查
 */
export const createSurvey = (data: Partial<ServiceSurvey>) => {
  return request.post<ServiceSurvey>('/api/crm/service-surveys', data)
}

/**
 * 获取调查统计
 * @param id 调查 ID
 * @returns 调查统计信息
 */
export const getSurveyStats = (id: number) => {
  return request.get<SurveyStats>(`/api/crm/service-surveys/${id}/stats`)
}

// ==================== 复购管理 API ====================

/**
 * 获取复购统计
 * @returns 复购统计信息
 */
export const getRepurchaseStats = () => {
  return request.get<RepurchaseStats>('/api/crm/repurchase/stats')
}

/**
 * 获取复购趋势
 * @param params 查询参数（startDate, endDate）
 * @returns 复购趋势数据
 */
export const getRepurchaseTrends = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<RepurchaseTrend[]>('/api/crm/repurchase/trends', { params })
}

/**
 * 获取高复购客户
 * @param params 查询参数（limit, minRepurchaseRate）
 * @returns 高复购客户列表
 */
export const getRepurchaseCustomers = (params?: { limit?: number; minRepurchaseRate?: number }) => {
  return request.get<RepurchaseCustomer[]>('/api/crm/repurchase/customers', { params })
}

/**
 * 获取复购提醒列表
 * @param params 查询参数
 * @returns 复购提醒列表和分页信息
 */
export const getRepurchaseReminders = (params?: {
  page?: number
  pageSize?: number
  status?: string
  daysUntilRepurchase?: number
}) => {
  return request.get<{
    total: number
    data: RepurchaseReminder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/repurchase/reminders', { params })
}

/**
 * 发送复购提醒
 * @param data 提醒信息
 * @returns 发送结果
 */
export const sendRepurchaseReminder = (data: {
  customerId: number
  productId?: number
  serviceId?: number
  channel: 'sms' | 'wechat' | 'email'
  content?: string
}) => {
  return request.post('/api/crm/repurchase/reminders/send', data)
}

/**
 * 获取推荐记录
 * @param params 查询参数
 * @returns 推荐记录列表和分页信息
 */
export const getReferrals = (params?: {
  page?: number
  pageSize?: number
  status?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    total: number
    data: Referral[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/referrals', { params })
}

/**
 * 发放推荐奖励
 * @param id 推荐记录 ID
 * @returns 发放结果
 */
export const sendReferralReward = (id: number) => {
  return request.post(`/api/crm/referrals/${id}/reward`)
}

// ==================== 标签管理 API ====================

/**
 * 获取标签列表
 * @returns 标签列表
 */
export const getCustomerTags = () => {
  return request.get<CustomerTag[]>('/api/crm/tags')
}

/**
 * 创建标签
 * @param data 标签信息
 * @returns 创建的标签
 */
export const createCustomerTag = (data: { name: string; color: string }) => {
  return request.post<CustomerTag>('/api/crm/tags', data)
}

/**
 * 更新标签
 * @param id 标签 ID
 * @param data 标签信息
 * @returns 更新后的标签
 */
export const updateCustomerTag = (id: number, data: { name?: string; color?: string }) => {
  return request.put<CustomerTag>(`/api/crm/tags/${id}`, data)
}

/**
 * 删除标签
 * @param id 标签 ID
 */
export const deleteCustomerTag = (id: number) => {
  return request.delete(`/api/crm/tags/${id}`)
}

/**
 * 获取跟进记录列表
 * @param params 查询参数
 * @returns 跟进记录列表
 */
export const getFollowups = (params?: {
  page?: number
  pageSize?: number
  customerId?: number
  type?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    total: number
    data: CustomerFollowup[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/followups', { params })
}

export interface Followup {
  id: number
  customerId: number
  customerName: string
  type: 'phone' | 'visit' | 'wechat' | 'email'
  content: string
  followUpTime: string
  nextFollowUpTime?: string
  status: 'pending' | 'completed' | 'cancelled'
  createTime: string
}

export interface FollowupListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
}

export const createFollowup = (data: Partial<Followup>) => {
  return request.post<Followup>('/api/crm/followups', data)
}

export function deleteMemberLevel(id: number) {
  return request({ url: `/api/crm/member-levels/${id}`, method: 'delete' })
}
