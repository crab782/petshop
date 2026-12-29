import request from './request'
import { api } from './axios'

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PagedData<T> {
  data: T[]
  total: number
}

// 平台调查
export interface PlatformSurvey {
  id: number
  title: string
  description?: string
  type: 'satisfaction' | 'feedback' | 'research' | 'other'
  questions: SurveyQuestion[]
  startDate: string
  endDate: string
  status: 'draft' | 'active' | 'paused' | 'closed'
  targetUsers?: number[]
  maxParticipants?: number
  currentParticipants: number
  averageScore?: number
  rewardType?: 'points' | 'coupon' | 'none'
  rewardAmount?: number
  createdAt: string
  updatedAt: string
}

export interface SurveyQuestion {
  id: number
  type: 'single_choice' | 'multiple_choice' | 'text' | 'rating' | 'scale'
  question: string
  options?: string[]
  required: boolean
  order: number
}

export interface SurveyAnswer {
  questionId: number
  answer: string | number | string[]
}

export interface SurveyResponse {
  id: number
  surveyId: number
  userId: number
  username: string
  answers: SurveyAnswer[]
  score?: number
  createdAt: string
}

export interface QuestionStat {
  questionId: number
  question: string
  answers: {
    option: string
    count: number
    percentage: number
  }[]
}

export interface SurveyStats {
  surveyId: number
  totalParticipants: number
  completionRate: number
  averageScore?: number
  questionStats: QuestionStat[]
}

export function getPlatformSurveys(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
}) {
  return api.get<ApiResponse<PagedData<PlatformSurvey>>>('/api/admin/users/surveys', { params })
}

export function getPlatformSurvey(id: number) {
  return api.get<ApiResponse<PlatformSurvey>>(`/api/admin/users/surveys/${id}`)
}

export function createPlatformSurvey(data: Partial<PlatformSurvey>) {
  return api.post<ApiResponse<PlatformSurvey>>('/api/admin/users/surveys', data)
}

export function updatePlatformSurvey(id: number, data: Partial<PlatformSurvey>) {
  return api.put<ApiResponse<PlatformSurvey>>(`/api/admin/users/surveys/${id}`, data)
}

export function deletePlatformSurvey(id: number) {
  return api.delete<ApiResponse<void>>(`/api/admin/users/surveys/${id}`)
}

export function publishSurvey(id: number) {
  return api.post<ApiResponse<void>>(`/api/admin/users/surveys/${id}/publish`)
}

export function pauseSurvey(id: number) {
  return api.post<ApiResponse<void>>(`/api/admin/users/surveys/${id}/pause`)
}

export function closeSurvey(id: number) {
  return api.post<ApiResponse<void>>(`/api/admin/users/surveys/${id}/close`)
}

export function getSurveyResponses(surveyId: number, params?: { page?: number; size?: number }) {
  return api.get<ApiResponse<PagedData<SurveyResponse>>>(
    `/api/admin/users/surveys/${surveyId}/responses`,
    { params }
  )
}

export function submitResponse(data: { surveyId: number; answers: SurveyAnswer[] }) {
  return api.post<ApiResponse<SurveyResponse>>('/api/admin/users/survey-responses', data)
}

export function getSurveyStats(surveyId: number) {
  return api.get<ApiResponse<SurveyStats>>(`/api/admin/users/surveys/${surveyId}/stats`)
}

export function checkUserParticipation(surveyId: number, userId: number) {
  return api.get<ApiResponse<{ participated: boolean; responseId?: number }>>(
    `/api/admin/users/surveys/${surveyId}/participation`,
    { params: { userId } }
  )
}

export function grantReward(responseId: number, data: { rewardType: string; rewardAmount: number }) {
  return api.post<ApiResponse<void>>(`/api/admin/users/survey-responses/${responseId}/reward`, data)
}

// 分销商
export interface Distribution {
  id: number
  userId: number
  username: string
  level: number
  commissionRate: number
  totalEarnings: number
  withdrawnAmount: number
  pendingAmount: number
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export interface DistributionOrder {
  id: number
  orderId: string
  distributorId: number
  amount: number
  commission: number
  status: 'pending' | 'confirmed' | 'paid'
  createdAt: string
}

export interface Withdrawal {
  id: number
  distributorId: number
  username: string
  amount: number
  bankAccount?: string
  alipayAccount?: string
  wechatAccount?: string
  status: 'pending' | 'approved' | 'rejected'
  reason?: string
  createdAt: string
  updatedAt: string
}

export interface DistributionTreeNode {
  userId: number
  username: string
  level: number
  totalEarnings: number
  directInvites: number
  children: DistributionTreeNode[]
}

/** 后端部分接口在 data.data 内再包一层 { code, data }，这里统一解包 */
export function unwrapDistributionPayload<T>(response: unknown): T | undefined {
  const outer = response as { data?: unknown } | null | undefined
  const payload = outer?.data as { code?: number; data?: T } | undefined
  if (payload && payload.code === 200 && payload.data !== undefined) return payload.data
  return undefined
}

export function getDistributions(params?: { page?: number; size?: number; status?: string; level?: number }) {
  return api.get<ApiResponse<{ code: number; data: Distribution[] }>>(
    '/api/admin/marketing/distributions',
    { params }
  )
}

export function createDistribution(data: Partial<Distribution>) {
  return api.post<ApiResponse<Distribution>>('/api/admin/marketing/distributions', data)
}

export function updateDistribution(id: number, data: Partial<Distribution>) {
  return api.put<ApiResponse<Distribution>>(`/api/admin/marketing/distributions/${id}`, data)
}

export function deleteDistribution(id: number) {
  return api.delete<ApiResponse<void>>(`/api/admin/marketing/distributions/${id}`)
}

export function activateDistribution(id: number) {
  return api.post<ApiResponse<void>>(`/api/admin/marketing/distributions/${id}/activate`)
}

export function deactivateDistribution(id: number) {
  return api.post<ApiResponse<void>>(`/api/admin/marketing/distributions/${id}/deactivate`)
}

export function getDistributionOrders(distributorId: number, params?: { page?: number; size?: number }) {
  return api.get<ApiResponse<{ code: number; data: DistributionOrder[] }>>(
    `/api/admin/marketing/distributions/${distributorId}/orders`,
    { params }
  )
}

export function getWithdrawals(params?: { page?: number; size?: number; status?: string }) {
  return api.get<ApiResponse<{ code: number; data: Withdrawal[] }>>(
    '/api/admin/marketing/withdrawals',
    { params }
  )
}

export function approveWithdrawal(id: number, data?: { remark?: string }) {
  return api.post<ApiResponse<void>>(`/api/admin/marketing/withdrawals/${id}/approve`, data)
}

export function rejectWithdrawal(id: number, data: { reason: string }) {
  return api.post<ApiResponse<void>>(`/api/admin/marketing/withdrawals/${id}/reject`, data)
}

export function getDistributionTree(userId: number) {
  return api.get<ApiResponse<{ code: number; data: DistributionTreeNode }>>(
    `/api/admin/marketing/distributions/${userId}/tree`
  )
}

// 店铺资质
export interface ShopQualification {
  id: number
  shopId: number
  shopName: string
  merchantId: number
  merchantName: string
  qualificationType: string
  qualificationName: string
  certificateNumber: string
  images: string[]
  validFrom: string
  validTo: string
  status: 'pending' | 'approved' | 'rejected' | 'expired'
  createdAt: string
  updatedAt: string
}

export function getShopQualifications(params?: {
  page?: number
  size?: number
  status?: string
  qualificationType?: string
}) {
  return api.get<ShopQualification[]>('/api/admin/shop/qualifications', { params })
}

export function getShopQualification(id: number) {
  return api.get<ShopQualification>(`/api/admin/shop/qualifications/${id}`)
}

export function createQualification(data: Partial<ShopQualification>) {
  return api.post<ShopQualification>('/api/admin/shop/qualifications', data)
}

export function updateQualification(id: number, data: Partial<ShopQualification>) {
  return api.put<ShopQualification>(`/api/admin/shop/qualifications/${id}`, data)
}

export function deleteQualification(id: number) {
  return api.delete<void>(`/api/admin/shop/qualifications/${id}`)
}

export function batchDeleteQualifications(ids: number[]) {
  return api.delete<void>('/api/admin/shop/qualifications/batch', { data: { ids } })
}

export function getExpiredQualifications(days?: number) {
  return api.get<ShopQualification[]>('/api/admin/shop/qualifications/expired', {
    params: { days },
  })
}

export function updateQualificationStatus(id: number, data: { status: string }) {
  return api.put<ShopQualification>(`/api/admin/shop/qualifications/${id}/status`, data)
}

// 合规政策
export interface CompliancePolicy {
  id: number
  title: string
  type: string
  content: string
  version: string
  status: 'draft' | 'published' | 'archived'
  publishedAt?: string
  effectiveDate: string
  expiryDate?: string
  createdAt: string
  updatedAt: string
}

export interface PolicyConsent {
  id: number
  userId: number
  policyId: number
  policyType: string
  policyVersion: string
  agreed: boolean
  ip: string
  createdAt: string
}

export function unwrapNestedApiResponse<T>(response: unknown): T | undefined {
  const outer = response as { data?: unknown } | null | undefined
  const payload = outer?.data as { code?: number; data?: T } | undefined
  if (payload && payload.code === 200 && payload.data !== undefined) return payload.data
  return undefined
}

export function getCompliancePolicies(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
}) {
  return api.get<ApiResponse<{ code: number; data: CompliancePolicy[] }>>(
    '/api/admin/compliance/policies',
    { params }
  )
}

export function createCompliancePolicy(data: Partial<CompliancePolicy>) {
  return api.post<ApiResponse<CompliancePolicy>>('/api/admin/compliance/policies', data)
}

export function updateCompliancePolicy(id: number, data: Partial<CompliancePolicy>) {
  return api.put<ApiResponse<CompliancePolicy>>(`/api/admin/compliance/policies/${id}`, data)
}

export function deleteCompliancePolicy(id: number) {
  return api.delete<ApiResponse<void>>(`/api/admin/compliance/policies/${id}`)
}

export function getPolicyByType(type: string) {
  return api.get<ApiResponse<CompliancePolicy>>(`/api/admin/compliance/policies/type/${type}`)
}

export function publishPolicy(id: number) {
  return api.post<ApiResponse<void>>(`/api/admin/compliance/policies/${id}/publish`)
}

export function getPolicyConsents(policyId: number, params?: { page?: number; size?: number }) {
  return api.get<ApiResponse<{ code: number; data: PolicyConsent[] }>>(
    `/api/admin/compliance/policies/${policyId}/consents`,
    { params }
  )
}


/* Vue API 兼容补齐 */
export function arbitrateDispute(id: number, data: { arbitrationResult: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/arbitrate`,
    method: 'post',
    data
  })
}

export function assignHandler(id: number, data: { handlerId: number }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/assign`,
    method: 'post',
    data
  })
}

export function auditClosure(id: number, data: {
  status: 'approved' | 'rejected'
  reason?: string
}) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/closures/${id}/audit`,
    method: 'post',
    data
  })
}

export function auditDispute(id: number, data: { result: string; comment?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/audit`,
    method: 'post',
    data
  })
}

export function auditQualification(id: number, data: {
  status: 'approved' | 'rejected'
  reason?: string
}) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/qualification-audits/${id}/audit`,
    method: 'post',
    data
  })
}

export function cancelClosure(id: number, data?: { reason?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/closures/${id}/cancel`,
    method: 'post',
    data
  })
}

export function closeDispute(id: number, data?: { comment?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/close`,
    method: 'post',
    data
  })
}

export function confirmResult(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/confirm`,
    method: 'post'
  })
}

export function createFlashSale(data: Partial<FlashSale>) {
  return request<ApiResponse<FlashSale>>({
    url: '/api/admin/marketing/flash-sales',
    method: 'post',
    data
  })
}

export function createGroupBuyingActivity(data: Partial<GroupBuyingActivity>) {
  return request<ApiResponse<GroupBuyingActivity>>({
    url: '/api/admin/marketing/group-buying',
    method: 'post',
    data
  })
}

export function createPrivacyConfig(data: Partial<PrivacyConfig>) {
  return request<ApiResponse<PrivacyConfig>>({
    url: '/api/admin/compliance/privacy-configs',
    method: 'post',
    data
  })
}

export function deleteFlashSale(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/flash-sales/${id}`,
    method: 'delete'
  })
}

export function deleteGroupBuyingActivity(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/group-buying/${id}`,
    method: 'delete'
  })
}

export function deletePrivacyConfig(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/privacy-configs/${id}`,
    method: 'delete'
  })
}

export function endFlashSale(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/flash-sales/${id}/end`,
    method: 'post'
  })
}

export function endGroupBuying(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/group-buying/${id}/end`,
    method: 'post'
  })
}

export function exportAppointments(params?: {
  startDate?: string
  endDate?: string
  merchantId?: number
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/users/exports/appointments',
    method: 'get',
    params
  })
}

export function exportPlatformSurveys(surveyId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/users/exports/surveys/${surveyId}`,
    method: 'get'
  })
}

export function exportProducts(params?: {
  merchantId?: number
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/users/exports/products',
    method: 'get',
    params
  })
}

export function exportReviews(params?: {
  startDate?: string
  endDate?: string
  merchantId?: number
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/users/exports/reviews',
    method: 'get',
    params
  })
}

export function exportServices(params?: {
  merchantId?: number
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/users/exports/services',
    method: 'get',
    params
  })
}

export function exportSurveyResponses(surveyId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/users/exports/survey-responses/${surveyId}`,
    method: 'get'
  })
}

export function exportUsers(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/users/exports/users',
    method: 'get',
    params
  })
}

export function forceCloseShop(id: number, data?: { reason?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/closures/${id}/force-close`,
    method: 'post',
    data
  })
}

export function getClosureHistory(shopId: number) {
  return request<ApiResponse<ShopClosure[]>>({
    url: `/api/admin/shop/closures/shop/${shopId}/history`,
    method: 'get'
  })
}

export function getDisputeStatistics(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/operations/disputes/statistics',
    method: 'get',
    params
  })
}

export function getExpiringAudits(days?: number) {
  return request<ApiResponse<QualificationAudit[]>>({
    url: '/api/admin/compliance/qualification-audits/expiring',
    method: 'get',
    params: { days }
  })
}

export function getExportStats(type: string, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<ExportRecord[]>>({
    url: `/api/admin/users/exports/${type}/stats`,
    method: 'get',
    params
  })
}

export function getFlashOrders(flashSaleId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<FlashOrder[]>>({
    url: `/api/admin/marketing/flash-sales/${flashSaleId}/orders`,
    method: 'get',
    params
  })
}

export function getFlashSales(params?: {
  page?: number
  size?: number
  status?: string
}) {
  return request<ApiResponse<FlashSale[]>>({
    url: '/api/admin/marketing/flash-sales',
    method: 'get',
    params
  })
}

export function getGroupBuyingActivities(params?: {
  page?: number
  size?: number
  status?: string
}) {
  return request<ApiResponse<GroupBuyingActivity[]>>({
    url: '/api/admin/marketing/group-buying',
    method: 'get',
    params
  })
}

export function getGroupOrders(activityId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<GroupOrder[]>>({
    url: `/api/admin/marketing/group-buying/${activityId}/orders`,
    method: 'get',
    params
  })
}

export function getPendingAudits() {
  return request<ApiResponse<QualificationAudit[]>>({
    url: '/api/admin/compliance/qualification-audits/pending',
    method: 'get'
  })
}

export function getPrivacyConfigs(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
}) {
  return request<ApiResponse<PrivacyConfig[]>>({
    url: '/api/admin/compliance/privacy-configs',
    method: 'get',
    params
  })
}

export function getQualificationAudit(id: number) {
  return request<ApiResponse<QualificationAudit>>({
    url: `/api/admin/compliance/qualification-audits/${id}`,
    method: 'get'
  })
}

export function getQualificationAudits(params?: {
  page?: number
  size?: number
  status?: string
  qualificationType?: string
}) {
  return request<ApiResponse<QualificationAudit[]>>({
    url: '/api/admin/compliance/qualification-audits',
    method: 'get',
    params
  })
}

export function getServiceDispute(id: number) {
  return request<ApiResponse<ServiceDispute>>({
    url: `/api/admin/operations/disputes/${id}`,
    method: 'get'
  })
}

export function getServiceDisputes(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
  priority?: string
}) {
  return request<ApiResponse<ServiceDispute[]>>({
    url: '/api/admin/operations/disputes',
    method: 'get',
    params
  })
}

export function getShopClosure(id: number) {
  return request<ApiResponse<ShopClosure>>({
    url: `/api/admin/shop/closures/${id}`,
    method: 'get'
  })
}

export function getShopClosures(params?: {
  page?: number
  size?: number
  status?: string
}) {
  return request<ApiResponse<ShopClosure[]>>({
    url: '/api/admin/shop/closures',
    method: 'get',
    params
  })
}

export function mediateDispute(id: number, data: { mediationResult: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/mediate`,
    method: 'post',
    data
  })
}

export function merchantResponse(id: number, data: { response: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/merchant-response`,
    method: 'post',
    data
  })
}

export function reopenShop(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/closures/${id}/reopen`,
    method: 'post'
  })
}

export function sendReminder(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/qualification-audits/${id}/reminder`,
    method: 'post'
  })
}

export function startFlashSale(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/flash-sales/${id}/start`,
    method: 'post'
  })
}

export function startGroupBuying(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/group-buying/${id}/start`,
    method: 'post'
  })
}

export function updateFlashSale(id: number, data: Partial<FlashSale>) {
  return request<ApiResponse<FlashSale>>({
    url: `/api/admin/marketing/flash-sales/${id}`,
    method: 'put',
    data
  })
}

export function updateGroupBuyingActivity(id: number, data: Partial<GroupBuyingActivity>) {
  return request<ApiResponse<GroupBuyingActivity>>({
    url: `/api/admin/marketing/group-buying/${id}`,
    method: 'put',
    data
  })
}

export function updatePrivacyConfig(id: number, data: Partial<PrivacyConfig>) {
  return request<ApiResponse<PrivacyConfig>>({
    url: `/api/admin/compliance/privacy-configs/${id}`,
    method: 'put',
    data
  })
}

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
// ==================== 类型定义 ====================

// 推广渠道
export interface MarketingChannel {
  id: number
  name: string
  type: string
  url: string
  budget: number
  spent: number
  status: 'active' | 'inactive'
  startDate: string
  endDate: string
  description?: string
  createdAt: string
  updatedAt: string
}
// 推广渠道统计
export interface ChannelStats {
  channelId: number
  channelName: string
  impressions: number
  clicks: number
  conversions: number
  ctr: number
  cpa: number
  roi: number
}
// 推广概览
export interface MarketingOverview {
  totalChannels: number
  activeChannels: number
  totalBudget: number
  totalSpent: number
  totalConversions: number
  averageRoi: number
}
// 拼团活动
export interface GroupBuyingActivity {
  id: number
  title: string
  description?: string
  productId?: number
  serviceName?: string
  groupSize: number
  groupPrice: number
  originalPrice: number
  startDate: string
  endDate: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  participationCount: number
  successfulGroups: number
  createdAt: string
  updatedAt: string
}
// 秒杀活动
export interface FlashSale {
  id: number
  title: string
  description?: string
  productId?: number
  serviceName?: string
  flashPrice: number
  originalPrice: number
  stock: number
  soldCount: number
  startDate: string
  endDate: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}
// 隐私配置
export interface PrivacyConfig {
  id: number
  type: string
  key: string
  value: string
  description?: string
  required: boolean
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}
// 用户同意记录
export interface UserConsent {
  id: number
  userId: number
  configId: number
  configType: string
  agreed: boolean
  version: string
  ip: string
  createdAt: string
}
// 资质审核
export interface QualificationAudit {
  id: number
  merchantId: number
  merchantName: string
  qualificationType: string
  qualificationName: string
  certificateNumber: string
  images: string[]
  validFrom: string
  validTo: string
  status: 'pending' | 'approved' | 'rejected' | 'expired'
  auditReason?: string
  auditorId?: number
  auditedAt?: string
  createdAt: string
  updatedAt: string
}
// 服务纠纷
export interface ServiceDispute {
  id: number
  disputeNo: string
  appointmentId?: number
  orderId?: number
  userId: number
  username: string
  merchantId: number
  merchantName: string
  type: 'service_quality' | 'refund' | 'no_show' | 'other'
  reason: string
  description: string
  images: string[]
  status: 'pending' | 'accepted' | 'handling' | 'mediating' | 'arbitrating' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high'
  assignedHandlerId?: number
  assignedHandlerName?: string
  merchantResponse?: string
  merchantResponseAt?: string
  platformResult?: string
  platformResultAt?: string
  resolvedAt?: string
  createdAt: string
  updatedAt: string
}
// 店铺关闭申请
export interface ShopClosure {
  id: number
  shopId: number
  shopName: string
  merchantId: number
  merchantName: string
  reason: string
  description?: string
  pendingOrders: number
  pendingAppointments: number
  status: 'pending' | 'approved' | 'rejected' | 'closing' | 'closed' | 'reopened'
  auditReason?: string
  auditorId?: number
  auditedAt?: string
  closedAt?: string
  reopenedAt?: string
  createdAt: string
  updatedAt: string
}
// 商家统计
export interface MerchantStats {
  merchantId: number
  merchantName: string
  totalRevenue: number
  totalOrders: number
  totalAppointments: number
  totalProducts: number
  totalServices: number
  averageRating: number
  totalReviews: number
  monthStats: MonthlyStats[]
}
// ==================== 营销运营 API ====================

// 推广渠道管理
export function getMarketingChannels(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
}) {
  return request<ApiResponse<MarketingChannel[]>>({
    url: '/api/admin/marketing/channels',
    method: 'get',
    params
  })
}
export function getMarketingChannel(id: number) {
  return request<ApiResponse<MarketingChannel>>({
    url: `/api/admin/marketing/channels/${id}`,
    method: 'get'
  })
}
export function createMarketingChannel(data: Partial<MarketingChannel>) {
  return request<ApiResponse<MarketingChannel>>({
    url: '/api/admin/marketing/channels',
    method: 'post',
    data
  })
}
export function updateMarketingChannel(id: number, data: Partial<MarketingChannel>) {
  return request<ApiResponse<MarketingChannel>>({
    url: `/api/admin/marketing/channels/${id}`,
    method: 'put',
    data
  })
}
export function deleteMarketingChannel(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/channels/${id}`,
    method: 'delete'
  })
}
export function batchDeleteChannels(ids: number[]) {
  return request<ApiResponse<void>>({
    url: '/api/admin/marketing/channels/batch',
    method: 'delete',
    data: { ids }
  })
}
export function activateChannel(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/channels/${id}/activate`,
    method: 'post'
  })
}
export function deactivateChannel(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/channels/${id}/deactivate`,
    method: 'post'
  })
}
export function getChannelStats(channelId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<ChannelStats>>({
    url: `/api/admin/marketing/channels/${channelId}/stats`,
    method: 'get',
    params
  })
}
export function getMarketingOverview(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<MarketingOverview>>({
    url: '/api/admin/marketing/overview',
    method: 'get',
    params
  })
}
export function getGroupBuyingActivity(id: number) {
  return request<ApiResponse<GroupBuyingActivity>>({
    url: `/api/admin/marketing/group-buying/${id}`,
    method: 'get'
  })
}
export function getFlashSale(id: number) {
  return request<ApiResponse<FlashSale>>({
    url: `/api/admin/marketing/flash-sales/${id}`,
    method: 'get'
  })
}
export function getDistribution(id: number) {
  return request<ApiResponse<Distribution>>({
    url: `/api/admin/marketing/distributions/${id}`,
    method: 'get'
  })
}
export function getPrivacyConfig(id: number) {
  return request<ApiResponse<PrivacyConfig>>({
    url: `/api/admin/compliance/privacy-configs/${id}`,
    method: 'get'
  })
}
export function getPrivacyConfigByType(type: string) {
  return request<ApiResponse<PrivacyConfig>>({
    url: `/api/admin/compliance/privacy-configs/type/${type}`,
    method: 'get'
  })
}
export function getPrivacyConfigByKey(key: string) {
  return request<ApiResponse<PrivacyConfig>>({
    url: `/api/admin/compliance/privacy-configs/key/${key}`,
    method: 'get'
  })
}
export function saveUserConsent(data: {
  userId: number
  configId: number
  agreed: boolean
  ip?: string
}) {
  return request<ApiResponse<UserConsent>>({
    url: '/api/admin/compliance/user-consents',
    method: 'post',
    data
  })
}
export function getUserConsents(userId: number) {
  return request<ApiResponse<UserConsent[]>>({
    url: `/api/admin/compliance/users/${userId}/consents`,
    method: 'get'
  })
}
export function withdrawConsent(consentId: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/consents/${consentId}/withdraw`,
    method: 'post'
  })
}
export function getCompliancePolicy(id: number) {
  return request<ApiResponse<CompliancePolicy>>({
    url: `/api/admin/compliance/policies/${id}`,
    method: 'get'
  })
}
export function savePolicyConsent(data: {
  userId: number
  policyId: number
  agreed: boolean
  ip?: string
}) {
  return request<ApiResponse<PolicyConsent>>({
    url: '/api/admin/compliance/policy-consents',
    method: 'post',
    data
  })
}
export function getAuditByMerchantId(merchantId: number) {
  return request<ApiResponse<QualificationAudit[]>>({
    url: `/api/admin/compliance/qualification-audits/merchant/${merchantId}`,
    method: 'get'
  })
}
export function createAudit(data: Partial<QualificationAudit>) {
  return request<ApiResponse<QualificationAudit>>({
    url: '/api/admin/compliance/qualification-audits',
    method: 'post',
    data
  })
}
export function updateAudit(id: number, data: Partial<QualificationAudit>) {
  return request<ApiResponse<QualificationAudit>>({
    url: `/api/admin/compliance/qualification-audits/${id}`,
    method: 'put',
    data
  })
}
export function deleteAudit(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/qualification-audits/${id}`,
    method: 'delete'
  })
}
export function createServiceDispute(data: Partial<ServiceDispute>) {
  return request<ApiResponse<ServiceDispute>>({
    url: '/api/admin/operations/disputes',
    method: 'post',
    data
  })
}
export function updateServiceDispute(id: number, data: Partial<ServiceDispute>) {
  return request<ApiResponse<ServiceDispute>>({
    url: `/api/admin/operations/disputes/${id}`,
    method: 'put',
    data
  })
}
export function deleteServiceDispute(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}`,
    method: 'delete'
  })
}
export function acceptDispute(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/accept`,
    method: 'post'
  })
}
export function handleDispute(id: number, data: { comment: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/handle`,
    method: 'post',
    data
  })
}
export function cancelDispute(id: number, data?: { reason?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/cancel`,
    method: 'post',
    data
  })
}
export function getMerchantDisputes(merchantId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<ServiceDispute[]>>({
    url: `/api/admin/operations/disputes/merchant/${merchantId}`,
    method: 'get',
    params
  })
}
export function getUserDisputes(userId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<ServiceDispute[]>>({
    url: `/api/admin/operations/disputes/user/${userId}`,
    method: 'get',
    params
  })
}
export function getPendingDisputes() {
  return request<ApiResponse<ServiceDispute[]>>({
    url: '/api/admin/operations/disputes/pending',
    method: 'get'
  })
}
export function getByShopId(shopId: number) {
  return request<ApiResponse<ShopQualification[]>>({
    url: `/api/admin/shop/qualifications/shop/${shopId}`,
    method: 'get'
  })
}
export function uploadQualificationImage(id: number, formData: FormData) {
  return request<ApiResponse<string[]>>({
    url: `/api/admin/shop/qualifications/${id}/images`,
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
export function getQualificationStats() {
  return request<ApiResponse<any>>({
    url: '/api/admin/shop/qualifications/stats',
    method: 'get'
  })
}
export function getPendingQualifications() {
  return request<ApiResponse<ShopQualification[]>>({
    url: '/api/admin/shop/qualifications/pending',
    method: 'get'
  })
}
export function getClosureByShopId(shopId: number) {
  return request<ApiResponse<ShopClosure>>({
    url: `/api/admin/shop/closures/shop/${shopId}`,
    method: 'get'
  })
}
export function applyClosure(data: Partial<ShopClosure>) {
  return request<ApiResponse<ShopClosure>>({
    url: '/api/admin/shop/closures',
    method: 'post',
    data
  })
}
export function getClosingShops() {
  return request<ApiResponse<ShopClosure[]>>({
    url: '/api/admin/shop/closures/closing',
    method: 'get'
  })
}
export function exportClosureRecords(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/shop/closures/export',
    method: 'get',
    params
  })
}
// 商家统计
export function getDashboardStats(merchantId: number) {
  return request<ApiResponse<MerchantStats>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats`,
    method: 'get'
  })
}
export function getRevenueStats(merchantId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/revenue`,
    method: 'get',
    params
  })
}
export function getAppointmentStats(merchantId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/appointments`,
    method: 'get',
    params
  })
}
export function getProductStats(merchantId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/products`,
    method: 'get'
  })
}
export function getServiceStats(merchantId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/services`,
    method: 'get'
  })
}
export function getReviewStats(merchantId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/reviews`,
    method: 'get'
  })
}
export function getRecentReviews(merchantId: number, limit?: number) {
  return request<ApiResponse<any[]>>({
    url: `/api/admin/shop/merchants/${merchantId}/reviews/recent`,
    method: 'get',
    params: { limit }
  })
}
export function getRecentAppointments(merchantId: number, limit?: number) {
  return request<ApiResponse<any[]>>({
    url: `/api/admin/shop/merchants/${merchantId}/appointments/recent`,
    method: 'get',
    params: { limit }
  })
}
export function getRecentOrders(merchantId: number, limit?: number) {
  return request<ApiResponse<any[]>>({
    url: `/api/admin/shop/merchants/${merchantId}/orders/recent`,
    method: 'get',
    params: { limit }
  })
}
export function getMonthlyStats(merchantId: number, year?: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/monthly`,
    method: 'get',
    params: { year }
  })
}
export function getYearlyStats(merchantId: number, years?: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/yearly`,
    method: 'get',
    params: { years }
  })
}
export function getProductRanking(merchantId: number, limit?: number) {
  return request<ApiResponse<any[]>>({
    url: `/api/admin/shop/merchants/${merchantId}/ranking/products`,
    method: 'get',
    params: { limit }
  })
}
export function getServiceRanking(merchantId: number, limit?: number) {
  return request<ApiResponse<any[]>>({
    url: `/api/admin/shop/merchants/${merchantId}/ranking/services`,
    method: 'get',
    params: { limit }
  })
}
export function getCustomerStats(merchantId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/stats/customers`,
    method: 'get',
    params
  })
}
export function getOrderTrend(merchantId: number, params?: {
  startDate?: string
  endDate?: string
  granularity?: 'day' | 'week' | 'month'
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/trend/orders`,
    method: 'get',
    params
  })
}
export function getRevenueTrend(merchantId: number, params?: {
  startDate?: string
  endDate?: string
  granularity?: 'day' | 'week' | 'month'
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/trend/revenue`,
    method: 'get',
    params
  })
}
export function exportRevenueStats(merchantId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/export/revenue`,
    method: 'get',
    params
  })
}
export function exportAppointmentStats(merchantId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/export/appointments`,
    method: 'get',
    params
  })
}
export function exportProductStats(merchantId: number, params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: `/api/admin/shop/merchants/${merchantId}/export/products`,
    method: 'get',
    params
  })
}
export function exportCrmSurveys(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<ApiResponse<any>>({
    url: '/api/admin/users/exports/crm-surveys',
    method: 'get',
    params
  })
}
export function exportMerchantDetails(merchantId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/users/exports/merchants/${merchantId}`,
    method: 'get'
  })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export interface ExportRecord {
  id: number
  type: string
  filename: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  downloadUrl?: string
  recordCount: number
  createdAt: string
  completedAt?: string
}
export interface FlashOrder {
  id: number
  flashSaleId: number
  userId: number
  status: 'pending' | 'paid' | 'completed' | 'cancelled'
  paidAt: string
  createdAt: string
}
export interface GroupOrder {
  id: number
  activityId: number
  userId: number
  groupId: string
  status: 'pending' | 'success' | 'failed'
  paidAt: string
  createdAt: string
}
export interface DisputeHandlingRecord {
  id: number
  disputeId: number
  handlerId: number
  handlerName: string
  action: string
  comment: string
  createdAt: string
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export interface MonthlyStats {
  month: string
  revenue: number
  orders: number
  appointments: number
}
