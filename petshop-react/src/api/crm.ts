import request from './request'
import { api } from './axios'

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
  points?: number
  createTime: string
  updateTime: string
}

export interface CustomerTag {
  id: number
  name: string
  color?: string
  createTime?: string
}

export interface CustomerFollowup {
  id: number
  customerId: number
  customerName?: string
  type: 'phone' | 'visit' | 'wechat' | 'email' | 'sms' | 'other'
  content: string
  followUpTime: string
  nextFollowUpTime?: string
  status: 'pending' | 'completed' | 'cancelled'
  followupBy?: number
  followupByName?: string
  createTime: string
}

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

export interface SurveyQuestion {
  id: number
  surveyId?: number
  type: 'rating' | 'choice' | 'text'
  content: string
  options?: string[]
  required: boolean
  sort: number
}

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
    responses?: unknown[]
  }[]
}

export interface RepurchaseStats {
  totalRepurchaseRate: number
  monthRepurchaseRate: number
  quarterRepurchaseRate: number
  yearRepurchaseRate: number
  avgRepurchaseCycle: number
  topRepurchaseCategories?: string[]
}

export interface RepurchaseTrend {
  date: string
  repurchaseCount: number
  repurchaseRate: number
  customerCount: number
}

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

export type Followup = CustomerFollowup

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

export interface FollowupListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
  customerId?: number
  type?: string
  startDate?: string
  endDate?: string
}

export const getCustomers = (params?: CustomerListParams) => {
  return api.get<{
    total: number
    data: Customer[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/customers', { params })
}

export const getCustomerDetail = (id: number) => {
  return api.get<Customer>(`/api/crm/customers/${id}`)
}

export const createCustomer = (data: Partial<Customer>) => {
  return api.post<Customer>('/api/crm/customers', data)
}

export const updateCustomer = (id: number, data: Partial<Customer>) => {
  return api.put<Customer>(`/api/crm/customers/${id}`, data)
}

export const deleteCustomer = (id: number) => {
  return api.delete(`/api/crm/customers/${id}`)
}

export const addCustomerTag = (customerId: number, tagId: number) => {
  return api.post(`/api/crm/customers/${customerId}/tags`, { tagId })
}

export const removeCustomerTag = (customerId: number, tagId: number) => {
  return api.delete(`/api/crm/customers/${customerId}/tags/${tagId}`)
}

export const getCustomerFollowups = (customerId: number) => {
  return api.get<CustomerFollowup[]>(`/api/crm/customers/${customerId}/followups`)
}

export const addCustomerFollowup = (customerId: number, data: Partial<CustomerFollowup>) => {
  return api.post<CustomerFollowup>(`/api/crm/customers/${customerId}/followups`, data)
}

export const getCustomerPortrait = (customerId: number) => {
  return api.get<CustomerPortrait>(`/api/crm/customers/${customerId}/portrait`)
}

export const getCustomerStats = () => {
  return api.get<CustomerStats>('/api/crm/customers/stats')
}

export const getMembers = (params?: MemberListParams) => {
  return api.get<{
    total: number
    data: Member[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/members', { params })
}

export const getMemberDetail = (id: number) => {
  return api.get<Member>(`/api/crm/members/${id}`)
}

export const updateMember = (id: number, data: Partial<Member>) => {
  return api.put<Member>(`/api/crm/members/${id}`, data)
}

export const getMemberLevels = () => {
  return api.get<MemberLevel[]>('/api/crm/members/levels')
}

export const createMemberLevel = (data: Partial<MemberLevel>) => {
  return api.post<MemberLevel>('/api/crm/members/levels', data)
}

export const updateMemberLevel = (id: number, data: Partial<MemberLevel>) => {
  return api.put<MemberLevel>(`/api/crm/members/levels/${id}`, data)
}

export const getMemberPoints = (id: number) => {
  return api.get<MemberPointLog[]>(`/api/crm/members/${id}/points`)
}

export const adjustMemberPoints = (id: number, data: {
  points: number
  type: 'earn' | 'spend' | 'adjust'
  source: string
  description?: string
}) => {
  return api.post<Member>(`/api/crm/members/${id}/points/adjust`, data)
}

export const getCampaigns = (params?: CampaignListParams) => {
  return api.get<{
    total: number
    data: MarketingCampaign[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/campaigns', { params })
}

export const getCampaignDetail = (id: number) => {
  return api.get<MarketingCampaign>(`/api/crm/campaigns/${id}`)
}

export const createCampaign = (data: Partial<MarketingCampaign>) => {
  return api.post<MarketingCampaign>('/api/crm/campaigns', data)
}

export const updateCampaign = (id: number, data: Partial<MarketingCampaign>) => {
  return api.put<MarketingCampaign>(`/api/crm/campaigns/${id}`, data)
}

export const deleteCampaign = (id: number) => {
  return api.delete(`/api/crm/campaigns/${id}`)
}

export const getCoupons = (params?: CouponListParams) => {
  return api.get<{
    total: number
    data: Coupon[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/coupons', { params })
}

export const getCouponDetail = (id: number) => {
  return api.get<Coupon>(`/api/crm/coupons/${id}`)
}

export const createCoupon = (data: Partial<Coupon>) => {
  return api.post<Coupon>('/api/crm/coupons', data)
}

export const updateCoupon = (id: number, data: Partial<Coupon>) => {
  return api.put<Coupon>(`/api/crm/coupons/${id}`, data)
}

export const deleteCoupon = (id: number) => {
  return api.delete(`/api/crm/coupons/${id}`)
}

export const getMarketingStats = () => {
  return api.get<MarketingStats>('/api/crm/marketing/stats')
}

export const getServiceRequests = (params?: ServiceRequestListParams) => {
  return api.get<{
    total: number
    data: ServiceRequest[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/service-requests', { params })
}

export const getServiceRequestDetail = (id: number) => {
  return api.get<ServiceRequest>(`/api/crm/service-requests/${id}`)
}

export const updateServiceRequest = (id: number, data: Partial<ServiceRequest>) => {
  return api.put<ServiceRequest>(`/api/crm/service-requests/${id}`, data)
}

export const getServiceSurveys = (params?: ServiceSurveyListParams) => {
  return api.get<{
    total: number
    data: ServiceSurvey[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/service-surveys', { params })
}

export const createSurvey = (data: Partial<ServiceSurvey>) => {
  return api.post<ServiceSurvey>('/api/crm/service-surveys', data)
}

export const getSurveyStats = (id: number) => {
  return api.get<SurveyStats>(`/api/crm/service-surveys/${id}/stats`)
}

export const getRepurchaseStats = () => {
  return api.get<RepurchaseStats>('/api/crm/repurchase/stats')
}

export const getRepurchaseTrends = (params?: { startDate?: string; endDate?: string }) => {
  return api.get<RepurchaseTrend[]>('/api/crm/repurchase/trends', { params })
}

export const getRepurchaseCustomers = (params?: { limit?: number; minRepurchaseRate?: number }) => {
  return api.get<RepurchaseCustomer[]>('/api/crm/repurchase/customers', { params })
}

export const getRepurchaseReminders = (params?: {
  page?: number
  pageSize?: number
  status?: string
  daysUntilRepurchase?: number
}) => {
  return api.get<{
    total: number
    data: RepurchaseReminder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/repurchase/reminders', { params })
}

export const sendRepurchaseReminder = (data: {
  customerId: number
  productId?: number
  serviceId?: number
  channel: 'sms' | 'wechat' | 'email'
  content?: string
}) => {
  return api.post('/api/crm/repurchase/reminders/send', data)
}

export const getReferrals = (params?: {
  page?: number
  pageSize?: number
  status?: string
  startDate?: string
  endDate?: string
}) => {
  return api.get<{
    total: number
    data: Referral[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/referrals', { params })
}

export const sendReferralReward = (id: number) => {
  return api.post(`/api/crm/referrals/${id}/reward`)
}

export const getCustomerTags = () => {
  return api.get<CustomerTag[]>('/api/crm/tags')
}

export const createCustomerTag = (data: { name: string; color: string }) => {
  return api.post<CustomerTag>('/api/crm/tags', data)
}

export const updateCustomerTag = (id: number, data: { name?: string; color?: string }) => {
  return api.put<CustomerTag>(`/api/crm/tags/${id}`, data)
}

export const deleteCustomerTag = (id: number) => {
  return api.delete(`/api/crm/tags/${id}`)
}

export const getFollowups = (params?: FollowupListParams) => {
  return api.get<{
    total: number
    data: CustomerFollowup[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/crm/followups', { params })
}

export const createFollowup = (data: Partial<Followup>) => {
  return api.post<Followup>('/api/crm/followups', data)
}


/* Vue API 兼容补齐 */
export function deleteMemberLevel(id: number) {
  return request({ url: `/api/crm/member-levels/${id}`, method: 'delete' })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type Campaign = any
