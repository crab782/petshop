import request from '@/api/request'
import { type ApiResponse } from "@/types/api"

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

// 拼团订单
export interface GroupOrder {
  id: number
  activityId: number
  userId: number
  groupId: string
  status: 'pending' | 'success' | 'failed'
  paidAt: string
  createdAt: string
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

// 秒杀订单
export interface FlashOrder {
  id: number
  flashSaleId: number
  userId: number
  status: 'pending' | 'paid' | 'completed' | 'cancelled'
  paidAt: string
  createdAt: string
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

// 分销订单
export interface DistributionOrder {
  id: number
  orderId: string
  distributorId: number
  amount: number
  commission: number
  status: 'pending' | 'confirmed' | 'paid'
  createdAt: string
}

// 提现申请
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

// 分销树节点
export interface DistributionTreeNode {
  userId: number
  username: string
  level: number
  totalEarnings: number
  directInvites: number
  children: DistributionTreeNode[]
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

// 政策同意记录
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

// 纠纷处理记录
export interface DisputeHandlingRecord {
  id: number
  disputeId: number
  handlerId: number
  handlerName: string
  action: string
  comment: string
  createdAt: string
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

// 月度统计
export interface MonthlyStats {
  month: string
  revenue: number
  orders: number
  appointments: number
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
  rewardType?: 'points' | 'coupon' | 'none'
  rewardAmount?: number
  createdAt: string
  updatedAt: string
}

// 调查问题
export interface SurveyQuestion {
  id: number
  type: 'single_choice' | 'multiple_choice' | 'text' | 'rating' | 'scale'
  question: string
  options?: string[]
  required: boolean
  order: number
}

// 调查回答
export interface SurveyResponse {
  id: number
  surveyId: number
  userId: number
  username: string
  answers: SurveyAnswer[]
  score?: number
  createdAt: string
}

// 问题回答
export interface SurveyAnswer {
  questionId: number
  answer: string | number | string[]
}

// 调查统计
export interface SurveyStats {
  surveyId: number
  totalParticipants: number
  completionRate: number
  averageScore?: number
  questionStats: QuestionStat[]
}

// 问题统计
export interface QuestionStat {
  questionId: number
  question: string
  answers: {
    option: string
    count: number
    percentage: number
  }[]
}

// 导出记录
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

// 拼团活动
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

export function getGroupBuyingActivity(id: number) {
  return request<ApiResponse<GroupBuyingActivity>>({
    url: `/api/admin/marketing/group-buying/${id}`,
    method: 'get'
  })
}

export function createGroupBuyingActivity(data: Partial<GroupBuyingActivity>) {
  return request<ApiResponse<GroupBuyingActivity>>({
    url: '/api/admin/marketing/group-buying',
    method: 'post',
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

export function deleteGroupBuyingActivity(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/group-buying/${id}`,
    method: 'delete'
  })
}

export function startGroupBuying(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/group-buying/${id}/start`,
    method: 'post'
  })
}

export function endGroupBuying(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/group-buying/${id}/end`,
    method: 'post'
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

// 秒杀活动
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

export function getFlashSale(id: number) {
  return request<ApiResponse<FlashSale>>({
    url: `/api/admin/marketing/flash-sales/${id}`,
    method: 'get'
  })
}

export function createFlashSale(data: Partial<FlashSale>) {
  return request<ApiResponse<FlashSale>>({
    url: '/api/admin/marketing/flash-sales',
    method: 'post',
    data
  })
}

export function updateFlashSale(id: number, data: Partial<FlashSale>) {
  return request<ApiResponse<FlashSale>>({
    url: `/api/admin/marketing/flash-sales/${id}`,
    method: 'put',
    data
  })
}

export function deleteFlashSale(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/flash-sales/${id}`,
    method: 'delete'
  })
}

export function startFlashSale(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/flash-sales/${id}/start`,
    method: 'post'
  })
}

export function endFlashSale(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/flash-sales/${id}/end`,
    method: 'post'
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

// 分销管理
export function getDistributions(params?: {
  page?: number
  size?: number
  status?: string
  level?: number
}) {
  return request<ApiResponse<Distribution[]>>({
    url: '/api/admin/marketing/distributions',
    method: 'get',
    params
  })
}

export function getDistribution(id: number) {
  return request<ApiResponse<Distribution>>({
    url: `/api/admin/marketing/distributions/${id}`,
    method: 'get'
  })
}

export function createDistribution(data: Partial<Distribution>) {
  return request<ApiResponse<Distribution>>({
    url: '/api/admin/marketing/distributions',
    method: 'post',
    data
  })
}

export function updateDistribution(id: number, data: Partial<Distribution>) {
  return request<ApiResponse<Distribution>>({
    url: `/api/admin/marketing/distributions/${id}`,
    method: 'put',
    data
  })
}

export function deleteDistribution(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/distributions/${id}`,
    method: 'delete'
  })
}

export function activateDistribution(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/distributions/${id}/activate`,
    method: 'post'
  })
}

export function deactivateDistribution(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/distributions/${id}/deactivate`,
    method: 'post'
  })
}

export function getDistributionOrders(distributorId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<DistributionOrder[]>>({
    url: `/api/admin/marketing/distributions/${distributorId}/orders`,
    method: 'get',
    params
  })
}

export function getWithdrawals(params?: {
  page?: number
  size?: number
  status?: string
}) {
  return request<ApiResponse<Withdrawal[]>>({
    url: '/api/admin/marketing/withdrawals',
    method: 'get',
    params
  })
}

export function approveWithdrawal(id: number, data?: { remark?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/withdrawals/${id}/approve`,
    method: 'post',
    data
  })
}

export function rejectWithdrawal(id: number, data: { reason: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/marketing/withdrawals/${id}/reject`,
    method: 'post',
    data
  })
}

export function getDistributionTree(userId: number) {
  return request<ApiResponse<DistributionTreeNode>>({
    url: `/api/admin/marketing/distributions/${userId}/tree`,
    method: 'get'
  })
}

// ==================== 合规运营 API ====================

// 隐私配置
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

export function getPrivacyConfig(id: number) {
  return request<ApiResponse<PrivacyConfig>>({
    url: `/api/admin/compliance/privacy-configs/${id}`,
    method: 'get'
  })
}

export function createPrivacyConfig(data: Partial<PrivacyConfig>) {
  return request<ApiResponse<PrivacyConfig>>({
    url: '/api/admin/compliance/privacy-configs',
    method: 'post',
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

export function deletePrivacyConfig(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/privacy-configs/${id}`,
    method: 'delete'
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

// 合规政策
export function getCompliancePolicies(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
}) {
  return request<ApiResponse<CompliancePolicy[]>>({
    url: '/api/admin/compliance/policies',
    method: 'get',
    params
  })
}

export function getCompliancePolicy(id: number) {
  return request<ApiResponse<CompliancePolicy>>({
    url: `/api/admin/compliance/policies/${id}`,
    method: 'get'
  })
}

export function createCompliancePolicy(data: Partial<CompliancePolicy>) {
  return request<ApiResponse<CompliancePolicy>>({
    url: '/api/admin/compliance/policies',
    method: 'post',
    data
  })
}

export function updateCompliancePolicy(id: number, data: Partial<CompliancePolicy>) {
  return request<ApiResponse<CompliancePolicy>>({
    url: `/api/admin/compliance/policies/${id}`,
    method: 'put',
    data
  })
}

export function deleteCompliancePolicy(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/policies/${id}`,
    method: 'delete'
  })
}

export function getPolicyByType(type: string) {
  return request<ApiResponse<CompliancePolicy>>({
    url: `/api/admin/compliance/policies/type/${type}`,
    method: 'get'
  })
}

export function publishPolicy(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/policies/${id}/publish`,
    method: 'post'
  })
}

export function getPolicyConsents(policyId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<PolicyConsent[]>>({
    url: `/api/admin/compliance/policies/${policyId}/consents`,
    method: 'get',
    params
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

// 资质审核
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

export function getQualificationAudit(id: number) {
  return request<ApiResponse<QualificationAudit>>({
    url: `/api/admin/compliance/qualification-audits/${id}`,
    method: 'get'
  })
}

export function getAuditByMerchantId(merchantId: number) {
  return request<ApiResponse<QualificationAudit[]>>({
    url: `/api/admin/compliance/qualification-audits/merchant/${merchantId}`,
    method: 'get'
  })
}

export function getPendingAudits() {
  return request<ApiResponse<QualificationAudit[]>>({
    url: '/api/admin/compliance/qualification-audits/pending',
    method: 'get'
  })
}

export function getExpiringAudits(days?: number) {
  return request<ApiResponse<QualificationAudit[]>>({
    url: '/api/admin/compliance/qualification-audits/expiring',
    method: 'get',
    params: { days }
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

export function sendReminder(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/compliance/qualification-audits/${id}/reminder`,
    method: 'post'
  })
}

// ==================== 服务运营 API ====================

// 服务纠纷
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

export function getServiceDispute(id: number) {
  return request<ApiResponse<ServiceDispute>>({
    url: `/api/admin/operations/disputes/${id}`,
    method: 'get'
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

export function assignHandler(id: number, data: { handlerId: number }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/assign`,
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

export function mediateDispute(id: number, data: { mediationResult: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/mediate`,
    method: 'post',
    data
  })
}

export function arbitrateDispute(id: number, data: { arbitrationResult: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/arbitrate`,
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

export function confirmResult(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/confirm`,
    method: 'post'
  })
}

export function closeDispute(id: number, data?: { comment?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/operations/disputes/${id}/close`,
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

// ==================== 店铺运营 API ====================

// 店铺资质
export function getShopQualifications(params?: {
  page?: number
  size?: number
  status?: string
  qualificationType?: string
}) {
  return request<ApiResponse<ShopQualification[]>>({
    url: '/api/admin/shop/qualifications',
    method: 'get',
    params
  })
}

export function getShopQualification(id: number) {
  return request<ApiResponse<ShopQualification>>({
    url: `/api/admin/shop/qualifications/${id}`,
    method: 'get'
  })
}

export function getByShopId(shopId: number) {
  return request<ApiResponse<ShopQualification[]>>({
    url: `/api/admin/shop/qualifications/shop/${shopId}`,
    method: 'get'
  })
}

export function createQualification(data: Partial<ShopQualification>) {
  return request<ApiResponse<ShopQualification>>({
    url: '/api/admin/shop/qualifications',
    method: 'post',
    data
  })
}

export function updateQualification(id: number, data: Partial<ShopQualification>) {
  return request<ApiResponse<ShopQualification>>({
    url: `/api/admin/shop/qualifications/${id}`,
    method: 'put',
    data
  })
}

export function deleteQualification(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/qualifications/${id}`,
    method: 'delete'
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

export function batchDeleteQualifications(ids: number[]) {
  return request<ApiResponse<void>>({
    url: '/api/admin/shop/qualifications/batch',
    method: 'delete',
    data: { ids }
  })
}

export function getQualificationStats() {
  return request<ApiResponse<any>>({
    url: '/api/admin/shop/qualifications/stats',
    method: 'get'
  })
}

export function getExpiredQualifications(days?: number) {
  return request<ApiResponse<ShopQualification[]>>({
    url: '/api/admin/shop/qualifications/expired',
    method: 'get',
    params: { days }
  })
}

export function updateQualificationStatus(id: number, data: { status: string }) {
  return request<ApiResponse<ShopQualification>>({
    url: `/api/admin/shop/qualifications/${id}/status`,
    method: 'put',
    data
  })
}

export function getPendingQualifications() {
  return request<ApiResponse<ShopQualification[]>>({
    url: '/api/admin/shop/qualifications/pending',
    method: 'get'
  })
}

// 店铺关闭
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

export function getShopClosure(id: number) {
  return request<ApiResponse<ShopClosure>>({
    url: `/api/admin/shop/closures/${id}`,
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

export function reopenShop(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/closures/${id}/reopen`,
    method: 'post'
  })
}

export function forceCloseShop(id: number, data?: { reason?: string }) {
  return request<ApiResponse<void>>({
    url: `/api/admin/shop/closures/${id}/force-close`,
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

export function getClosureHistory(shopId: number) {
  return request<ApiResponse<ShopClosure[]>>({
    url: `/api/admin/shop/closures/shop/${shopId}/history`,
    method: 'get'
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

// ==================== 用户运营 API ====================

// 满意度调查
export function getPlatformSurveys(params?: {
  page?: number
  size?: number
  status?: string
  type?: string
}) {
  return request<ApiResponse<PlatformSurvey[]>>({
    url: '/api/admin/users/surveys',
    method: 'get',
    params
  })
}

export function getPlatformSurvey(id: number) {
  return request<ApiResponse<PlatformSurvey>>({
    url: `/api/admin/users/surveys/${id}`,
    method: 'get'
  })
}

export function createPlatformSurvey(data: Partial<PlatformSurvey>) {
  return request<ApiResponse<PlatformSurvey>>({
    url: '/api/admin/users/surveys',
    method: 'post',
    data
  })
}

export function updatePlatformSurvey(id: number, data: Partial<PlatformSurvey>) {
  return request<ApiResponse<PlatformSurvey>>({
    url: `/api/admin/users/surveys/${id}`,
    method: 'put',
    data
  })
}

export function deletePlatformSurvey(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/users/surveys/${id}`,
    method: 'delete'
  })
}

export function publishSurvey(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/users/surveys/${id}/publish`,
    method: 'post'
  })
}

export function pauseSurvey(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/users/surveys/${id}/pause`,
    method: 'post'
  })
}

export function closeSurvey(id: number) {
  return request<ApiResponse<void>>({
    url: `/api/admin/users/surveys/${id}/close`,
    method: 'post'
  })
}

export function getSurveyResponses(surveyId: number, params?: {
  page?: number
  size?: number
}) {
  return request<ApiResponse<SurveyResponse[]>>({
    url: `/api/admin/users/surveys/${surveyId}/responses`,
    method: 'get',
    params
  })
}

export function submitResponse(data: {
  surveyId: number
  answers: SurveyAnswer[]
}) {
  return request<ApiResponse<SurveyResponse>>({
    url: '/api/admin/users/survey-responses',
    method: 'post',
    data
  })
}

export function getSurveyStats(surveyId: number) {
  return request<ApiResponse<SurveyStats>>({
    url: `/api/admin/users/surveys/${surveyId}/stats`,
    method: 'get'
  })
}

export function checkUserParticipation(surveyId: number, userId: number) {
  return request<ApiResponse<{ participated: boolean; responseId?: number }>>({
    url: `/api/admin/users/surveys/${surveyId}/participation`,
    method: 'get',
    params: { userId }
  })
}

export function grantReward(responseId: number, data: {
  rewardType: string
  rewardAmount: number
}) {
  return request<ApiResponse<void>>({
    url: `/api/admin/users/survey-responses/${responseId}/reward`,
    method: 'post',
    data
  })
}

// 数据导出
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

export function exportPlatformSurveys(surveyId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/users/exports/surveys/${surveyId}`,
    method: 'get'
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

export function exportMerchantDetails(merchantId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/users/exports/merchants/${merchantId}`,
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

export function exportSurveyResponses(surveyId: number) {
  return request<ApiResponse<any>>({
    url: `/api/admin/users/exports/survey-responses/${surveyId}`,
    method: 'get'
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
