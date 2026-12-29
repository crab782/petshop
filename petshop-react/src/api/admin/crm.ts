import request from '../request'

// ==================== 类型定义 ====================

/**
 * 用户信息
 */
export interface CRMUser {
  id: number
  username: string
  email?: string
  phone?: string
  avatar?: string
  gender?: 'male' | 'female'
  birthday?: string
  status: 'active' | 'inactive' | 'frozen'
  riskLevel?: 'low' | 'medium' | 'high'
  tags?: UserTag[]
  totalConsumption?: number
  orderCount?: number
  lastLoginTime?: string
  createTime: string
  updateTime: string
}

/**
 * 用户标签
 */
export interface UserTag {
  id: number
  name: string
  color?: string
  createTime?: string
}

/**
 * 用户画像
 */
export interface UserPortrait {
  userId: number
  username: string
  totalConsumption: number
  orderCount: number
  avgOrderValue: number
  lastOrderTime?: string
  favoriteServices?: string[]
  favoriteProducts?: string[]
  visitFrequency?: number
  churnRisk?: 'low' | 'medium' | 'high'
  tags?: string[]
  gender?: string
  ageRange?: string
  activeTimeSlots?: string[]
}

/**
 * 消费行为统计
 */
export interface ConsumptionBehavior {
  totalConsumption: number
  monthConsumption: number
  weekConsumption: number
  orderCount: number
  monthOrderCount: number
  weekOrderCount: number
  avgOrderValue: number
  maxOrderValue: number
  minOrderValue: number
  consumptionTrend: {
    date: string
    amount: number
    orderCount: number
  }[]
  categoryPreference: {
    category: string
    amount: number
    percentage: number
  }[]
}

/**
 * 活跃度统计
 */
export interface ActivityStats {
  totalLogins: number
  monthLogins: number
  weekLogins: number
  lastLoginTime?: string
  loginFrequency: number
  activeDays: number
  activityTrend: {
    date: string
    logins: number
    actions: number
  }[]
  activityScore: number
}

/**
 * 用户行为记录
 */
export interface UserBehavior {
  id: number
  userId: number
  type: 'login' | 'view' | 'order' | 'appointment' | 'review' | 'favorite' | 'cart'
  action: string
  targetId?: number
  targetType?: string
  targetName?: string
  ipAddress?: string
  device?: string
  createTime: string
}

/**
 * 违规记录
 */
export interface ViolationRecord {
  id: number
  userId: number
  type: 'spam' | 'fraud' | 'abuse' | 'cancel' | 'other'
  description: string
  level: 'warning' | 'minor' | 'serious' | 'critical'
  status: 'pending' | 'processed' | 'appealed'
  penalty?: string
  penaltyExpiry?: string
  operator?: number
  operatorName?: string
  appealReason?: string
  appealTime?: string
  createTime: string
  updateTime: string
}

/**
 * 风险用户统计
 */
export interface RiskStats {
  totalRiskUsers: number
  highRiskUsers: number
  mediumRiskUsers: number
  lowRiskUsers: number
  violationUsers: number
  frozenUsers: number
  riskTrend: {
    date: string
    highRisk: number
    mediumRisk: number
    lowRisk: number
  }[]
}

/**
 * 流失预警用户
 */
export interface ChurnWarning {
  id: number
  userId: number
  username: string
  phone?: string
  email?: string
  level: 'high' | 'medium' | 'low'
  reason: string[]
  lastLoginDays: number
  lastOrderDays: number
  consumptionDecline: number
  activityDecline: number
  status: 'pending' | 'contacted' | 'recalled' | 'ignored'
  recallCount: number
  lastRecallTime?: string
  createTime: string
}

/**
 * 召回记录
 */
export interface RecallRecord {
  id: number
  warningId: number
  userId: number
  username: string
  channel: 'sms' | 'email' | 'wechat' | 'phone'
  content?: string
  couponId?: number
  couponName?: string
  couponValue?: number
  status: 'sent' | 'delivered' | 'opened' | 'clicked' | 'converted' | 'failed'
  sendTime?: string
  deliverTime?: string
  openTime?: string
  clickTime?: string
  convertTime?: string
  operator?: number
  operatorName?: string
  createTime: string
}

/**
 * 流失率统计
 */
export interface ChurnStats {
  totalChurnUsers: number
  churnRate: number
  monthChurnRate: number
  quarterChurnRate: number
  yearChurnRate: number
  avgChurnCycle: number
  churnReasonDistribution: {
    reason: string
    count: number
    percentage: number
  }[]
  churnTrend: {
    date: string
    churnCount: number
    churnRate: number
  }[]
  recallStats: {
    totalRecalls: number
    successRecalls: number
    recallRate: number
    avgRecallCost: number
  }
}

// ==================== 查询参数类型 ====================

export interface UserListParams {
  page?: number
  pageSize?: number
  keyword?: string
  phone?: string
  email?: string
  status?: string
  riskLevel?: string
  tagId?: number
  startDate?: string
  endDate?: string
}

export interface ViolationListParams {
  page?: number
  pageSize?: number
  userId?: number
  type?: string
  level?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface ChurnWarningListParams {
  page?: number
  pageSize?: number
  level?: string
  status?: string
  keyword?: string
}

export interface RecallRecordListParams {
  page?: number
  pageSize?: number
  warningId?: number
  userId?: number
  status?: string
  startDate?: string
  endDate?: string
}

// ==================== 用户管理 API ====================

/**
 * 获取用户列表
 * @param params 查询参数
 * @returns 用户列表和分页信息
 */
export const getUsers = (params?: UserListParams) => {
  return request.get<{
    total: number
    data: CRMUser[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/users', { params })
}

/**
 * 获取用户详情
 * @param id 用户 ID
 * @returns 用户详情
 */
export const getUserDetail = (id: number) => {
  return request.get<CRMUser>(`/api/admin/crm/users/${id}`)
}

/**
 * 更新用户状态
 * @param id 用户 ID
 * @param status 状态
 * @returns 更新后的用户信息
 */
export const updateUserStatus = (id: number, status: 'active' | 'inactive' | 'frozen') => {
  return request.put<CRMUser>(`/api/admin/crm/users/${id}/status`, { status })
}

/**
 * 添加用户标签
 * @param userId 用户 ID
 * @param tagId 标签 ID
 */
export const addUserTag = (userId: number, tagId: number) => {
  return request.post(`/api/admin/crm/users/${userId}/tags`, { tagId })
}

/**
 * 删除用户标签
 * @param userId 用户 ID
 * @param tagId 标签 ID
 */
export const removeUserTag = (userId: number, tagId: number) => {
  return request.delete(`/api/admin/crm/users/${userId}/tags/${tagId}`)
}

/**
 * 获取用户画像
 * @param userId 用户 ID
 * @returns 用户画像信息
 */
export const getUserPortrait = (userId: number) => {
  return request.get<UserPortrait>(`/api/admin/crm/users/${userId}/portrait`)
}

/**
 * 获取消费行为统计
 * @param userId 用户 ID
 * @returns 消费行为统计数据
 */
export const getConsumptionBehavior = (userId: number) => {
  return request.get<ConsumptionBehavior>(`/api/admin/crm/users/${userId}/consumption`)
}

/**
 * 获取活跃度统计
 * @param userId 用户 ID
 * @returns 活跃度统计数据
 */
export const getActivityStats = (userId: number) => {
  return request.get<ActivityStats>(`/api/admin/crm/users/${userId}/activity`)
}

/**
 * 获取用户行为记录
 * @param userId 用户 ID
 * @param params 查询参数
 * @returns 用户行为记录列表
 */
export const getUserBehaviors = (userId: number, params?: { page?: number; pageSize?: number; type?: string }) => {
  return request.get<{
    total: number
    data: UserBehavior[]
    totalPages: number
    pageSize: number
    page: number
  }>(`/api/admin/crm/users/${userId}/behaviors`, { params })
}

// ==================== 标签管理 API ====================

/**
 * 获取用户标签列表
 * @returns 标签列表
 */
export const getUserTags = () => {
  return request.get<UserTag[]>('/api/admin/crm/users/tags')
}

/**
 * 创建用户标签
 * @param data 标签信息
 * @returns 创建的标签
 */
export const createUserTag = (data: { name: string; color: string }) => {
  return request.post<UserTag>('/api/admin/crm/users/tags', data)
}

/**
 * 更新用户标签
 * @param id 标签 ID
 * @param data 标签信息
 * @returns 更新后的标签
 */
export const updateUserTag = (id: number, data: { name?: string; color?: string }) => {
  return request.put<UserTag>(`/api/admin/crm/users/tags/${id}`, data)
}

/**
 * 删除用户标签
 * @param id 标签 ID
 */
export const deleteUserTag = (id: number) => {
  return request.delete(`/api/admin/crm/users/tags/${id}`)
}

// ==================== 风险管理 API ====================

/**
 * 获取风险用户列表
 * @param params 查询参数
 * @returns 风险用户列表和分页信息
 */
export const getRiskUsers = (params?: UserListParams) => {
  return request.get<{
    total: number
    data: CRMUser[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/risks/users', { params })
}

/**
 * 获取风险统计
 * @returns 风险统计数据
 */
export const getRiskStats = () => {
  return request.get<RiskStats>('/api/admin/crm/risks/stats')
}

/**
 * 记录违规
 * @param data 违规记录信息
 * @returns 创建的违规记录
 */
export const recordViolation = (data: Partial<ViolationRecord>) => {
  return request.post<ViolationRecord>('/api/admin/crm/risks/violations', data)
}

/**
 * 获取违规记录列表
 * @param params 查询参数
 * @returns 违规记录列表和分页信息
 */
export const getViolationRecords = (params?: ViolationListParams) => {
  return request.get<{
    total: number
    data: ViolationRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/risks/violations', { params })
}

/**
 * 获取用户违规记录
 * @param userId 用户 ID
 * @returns 用户违规记录列表
 */
export const getUserViolations = (userId: number) => {
  return request.get<ViolationRecord[]>(`/api/admin/crm/risks/users/${userId}/violations`)
}

/**
 * 更新违规记录状态
 * @param id 违规记录 ID
 * @param status 状态
 * @param penalty 处罚
 * @returns 更新后的违规记录
 */
export const updateViolationStatus = (id: number, status: 'processed' | 'appealed', penalty?: string) => {
  return request.put<ViolationRecord>(`/api/admin/crm/risks/violations/${id}/status`, { status, penalty })
}

/**
 * 调整风险等级
 * @param userId 用户 ID
 * @param riskLevel 风险等级
 * @returns 调整结果
 */
export const adjustRiskLevel = (userId: number, riskLevel: 'low' | 'medium' | 'high') => {
  return request.put(`/api/admin/crm/risks/users/${userId}/risk-level`, { riskLevel })
}

// ==================== 流失预警 API ====================

/**
 * 获取流失预警用户列表
 * @param params 查询参数
 * @returns 流失预警用户列表和分页信息
 */
export const getChurnWarnings = (params?: ChurnWarningListParams) => {
  return request.get<{
    total: number
    data: ChurnWarning[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/churn/warnings', { params })
}

/**
 * 获取流失率统计
 * @returns 流失率统计数据
 */
export const getChurnStats = () => {
  return request.get<ChurnStats>('/api/admin/crm/churn/stats')
}

/**
 * 发送召回消息
 * @param data 召回信息
 * @returns 召回记录
 */
export const sendRecall = (data: {
  warningId: number
  channel: 'sms' | 'email' | 'wechat' | 'phone'
  content?: string
  couponId?: number
}) => {
  return request.post<RecallRecord>('/api/admin/crm/churn/recalls/send', data)
}

/**
 * 获取召回记录列表
 * @param params 查询参数
 * @returns 召回记录列表和分页信息
 */
export const getRecallRecords = (params?: RecallRecordListParams) => {
  return request.get<{
    total: number
    data: RecallRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/churn/recalls', { params })
}

/**
 * 获取用户召回记录
 * @param userId 用户 ID
 * @returns 用户召回记录列表
 */
export const getUserRecalls = (userId: number) => {
  return request.get<RecallRecord[]>(`/api/admin/crm/churn/users/${userId}/recalls`)
}

/**
 * 更新预警状态
 * @param warningId 预警 ID
 * @param status 状态
 * @returns 更新后的预警信息
 */
export const updateWarningStatus = (warningId: number, status: 'contacted' | 'recalled' | 'ignored') => {
  return request.put(`/api/admin/crm/churn/warnings/${warningId}/status`, { status })
}

/**
 * 获取流失用户列表
 * @param params 查询参数
 * @returns 流失用户列表和分页信息
 */
export const getChurnUsers = (params?: {
  page?: number
  pageSize?: number
  level?: string
  status?: string
  keyword?: string
}) => {
  return request.get<{
    total: number
    data: CRMUser[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/churn/users', { params })
}

/**
 * 发送留存消息
 * @param data 消息信息
 * @returns 发送结果
 */
export const sendRetentionMessage = (data: {
  userIds: number[]
  title: string
  content: string
  channel?: 'sms' | 'email' | 'wechat'
}) => {
  return request.post('/api/admin/crm/churn/retention/send', data)
}

/**
 * 创建留存优惠券
 * @param data 优惠券信息
 * @returns 创建的优惠券
 */
export const createRetentionCoupon = (data: {
  name: string
  discountType: 'fixed' | 'percent'
  discountValue: number
  minAmount: number
  validDays: number
}) => {
  return request.post('/api/admin/crm/churn/retention/coupons', data)
}

// ==================== 会员管理 API ====================

export interface Member {
  id: number
  username: string
  email?: string
  phone?: string
  avatar?: string
  level?: string
  levelName?: string
  points: number
  totalConsumption: number
  orderCount: number
  status: 'active' | 'inactive' | 'frozen'
  joinDate: string
  lastActiveTime?: string
  createTime: string
  updateTime: string
}

export interface MemberLevel {
  id: number
  name: string
  code: string
  minPoints: number
  maxPoints?: number
  discount: number
  benefits?: string[]
  icon?: string
  color?: string
  sort: number
  status: 'active' | 'inactive'
  createTime: string
  updateTime: string
}

export interface MemberStats {
  totalMembers: number
  activeMembers: number
  newMembersThisMonth: number
  totalPoints: number
  averagePoints: number
  levelDistribution: { level: string; count: number }[]
}

export const getMembers = (params?: {
  page?: number
  pageSize?: number
  level?: string
  status?: string
  keyword?: string
  minPoints?: number
  maxPoints?: number
}) => {
  return request.get<{
    total: number
    data: Member[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/members', { params })
}

export const getMemberStats = () => {
  return request.get<MemberStats>('/api/admin/crm/members/stats')
}

export const adjustMemberPoints = (memberId: number, points: number, reason?: string) => {
  return request.post(`/api/admin/crm/members/${memberId}/points`, { points, reason })
}

export const adjustMemberLevel = (memberId: number, level: string, reason?: string) => {
  return request.post(`/api/admin/crm/members/${memberId}/level`, { level, reason })
}

export const getMemberLevels = () => {
  return request.get<MemberLevel[]>('/api/admin/crm/members/levels')
}

export const createMemberLevel = (data: Omit<MemberLevel, 'id' | 'createTime' | 'updateTime'>) => {
  return request.post<MemberLevel>('/api/admin/crm/members/levels', data)
}

export const updateMemberLevel = (id: number, data: Partial<MemberLevel>) => {
  return request.put<MemberLevel>(`/api/admin/crm/members/levels/${id}`, data)
}

export const deleteMemberLevel = (id: number) => {
  return request.delete(`/api/admin/crm/members/levels/${id}`)
}

// ==================== 投诉管理 API ====================

export interface Complaint {
  id: number
  complaintNo: string
  userId: number
  userName: string
  orderId?: number
  type: 'service' | 'product' | 'delivery' | 'other'
  typeName: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'processing' | 'resolved' | 'closed'
  title: string
  content: string
  attachments?: string[]
  assignedTo?: number
  assignedToName?: string
  resolution?: string
  resolvedAt?: string
  createTime: string
  updateTime: string
}

export const getComplaints = (params?: {
  page?: number
  pageSize?: number
  status?: string
  type?: string
  priority?: string
  keyword?: string
}) => {
  return request.get<{
    total: number
    data: Complaint[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/complaints', { params })
}

export const processComplaint = (id: number, data: {
  action: 'assign' | 'resolve' | 'close'
  assigneeId?: number
  resolution?: string
}) => {
  return request.post(`/api/admin/crm/complaints/${id}/process`, data)
}

export const getComplaintStats = () => {
  return request.get<{
    total: number
    byStatus: Record<string, number>
    byType: Record<string, number>
    avgResolutionTime: number
  }>('/api/admin/crm/complaints/stats')
}

export const updateMemberLevelStatus = (id: number, status: 'active' | 'inactive') => {
  return request.put(`/api/admin/crm/member-levels/${id}/status`, { status })
}

export const getComplaintDetail = (id: number) => {
  return request.get<Complaint>(`/api/admin/crm/complaints/${id}`)
}

// ==================== 营销活动 API ====================

export interface Campaign {
  id: number
  name: string
  type: 'discount' | 'coupon' | 'points' | 'referral' | 'seasonal'
  status: 'draft' | 'active' | 'paused' | 'completed'
  startDate: string
  endDate: string
  description?: string
  targetAudience?: string
  budget?: number
  spent?: number
  participants?: number
  conversions?: number
  createTime: string
  updateTime: string
}

export const getCampaigns = (params?: {
  page?: number
  pageSize?: number
  status?: string
  type?: string
  keyword?: string
}) => {
  return request.get<{
    total: number
    data: Campaign[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/campaigns', { params })
}

// ==================== 工单管理 API ====================

export interface Ticket {
  id: number
  ticketNo: string
  userId: number
  userName: string
  subject: string
  content: string
  category: 'consultation' | 'complaint' | 'suggestion' | 'technical' | 'other'
  categoryName: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed'
  assignedTo?: number
  assignedToName?: string
  attachments?: string[]
  replies?: TicketReply[]
  resolvedAt?: string
  closedAt?: string
  createTime: string
  updateTime: string
}

export interface TicketReply {
  id: number
  ticketId: number
  userId: number
  userName: string
  content: string
  isStaff: boolean
  attachments?: string[]
  createTime: string
}

export const getTickets = (params?: {
  page?: number
  pageSize?: number
  status?: string
  category?: string
  priority?: string
  keyword?: string
}) => {
  return request.get<{
    total: number
    data: Ticket[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/tickets', { params })
}

export const replyTicket = (id: number, content: string, attachments?: string[]) => {
  return request.post<TicketReply>(`/api/admin/crm/tickets/${id}/reply`, { content, attachments })
}

export const closeTicket = (id: number, reason?: string) => {
  return request.post(`/api/admin/crm/tickets/${id}/close`, { reason })
}

export const assignTicket = (id: number, assigneeId: number) => {
  return request.post(`/api/admin/crm/tickets/${id}/assign`, { assigneeId })
}

export interface Agent {
  id: number
  name: string
  username: string
  phone?: string
  email?: string
  department?: string
  role: 'agent' | 'supervisor' | 'manager'
  status: 'active' | 'inactive' | 'busy'
  currentTickets: number
  resolvedTickets: number
  avgResolutionTime: number
  satisfaction: number
  createTime: string
  updateTime: string
}

export const getAgents = (params?: {
  page?: number
  pageSize?: number
  status?: string
  department?: string
  keyword?: string
}) => {
  return request.get<{
    total: number
    data: Agent[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/agents', { params })
}

export const createAgent = (data: {
  name: string
  username: string
  password: string
  phone?: string
  email?: string
  department?: string
  role?: string
}) => {
  return request.post<Agent>('/api/admin/crm/agents', data)
}

export const updateCampaignStatus = (id: number, status: string) => {
  return request.put(`/api/admin/crm/campaigns/${id}/status`, { status })
}

export const deleteCampaign = (id: number) => {
  return request.delete(`/api/admin/crm/campaigns/${id}`)
}

export const getMarketingAnalytics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get('/api/admin/crm/marketing/analytics', { params })
}

export interface CampaignDetail {
  id: number
  name: string
  type: 'discount' | 'coupon' | 'points' | 'referral' | 'seasonal'
  status: 'draft' | 'active' | 'paused' | 'completed'
  startDate: string
  endDate: string
  description?: string
  targetAudience?: string
  budget?: number
  spent?: number
  participants?: number
  conversions?: number
  createTime: string
  updateTime: string
}

export interface CouponItem {
  id: number
  name: string
  type: 'discount' | 'reduction' | 'shipping'
  value: number
  minPurchase: number
  totalQuantity: number
  issuedQuantity: number
  usedQuantity: number
  validStart?: string
  validEnd?: string
  status: 'draft' | 'active' | 'ended' | 'disabled'
  createTime: string
  updateTime: string
}

export const getCampaignDetail = (id: number) => {
  return request.get<CampaignDetail>(`/api/admin/crm/campaigns/${id}`)
}

export const createCampaign = (data: Partial<CampaignDetail>) => {
  return request.post<CampaignDetail>('/api/admin/crm/campaigns', data)
}

export const updateCampaign = (id: number, data: Partial<CampaignDetail>) => {
  return request.put<CampaignDetail>(`/api/admin/crm/campaigns/${id}`, data)
}

export const getCoupons = (params?: {
  page?: number
  pageSize?: number
  status?: string
  type?: string
  keyword?: string
}) => {
  return request.get<{
    total: number
    data: CouponItem[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/coupons', { params })
}

export const createCoupon = (data: Partial<CouponItem>) => {
  return request.post<CouponItem>('/api/admin/crm/coupons', data)
}

export const updateCoupon = (id: number, data: Partial<CouponItem>) => {
  return request.put<CouponItem>(`/api/admin/crm/coupons/${id}`, data)
}

export const deleteCoupon = (id: number) => {
  return request.delete(`/api/admin/crm/coupons/${id}`)
}

export const updateAgent = (id: number, data: Partial<Agent>) => {
  return request.put<Agent>(`/api/admin/crm/agents/${id}`, data)
}

export const deleteAgent = (id: number) => {
  return request.delete(`/api/admin/crm/agents/${id}`)
}

// ==================== 口碑管理 API ====================

export interface Review {
  id: number
  userId: number
  userName: string
  orderId?: number
  type: 'service' | 'product'
  rating: number
  content: string
  images?: string[]
  reply?: string
  replyTime?: string
  status: 'pending' | 'replied' | 'hidden'
  createTime: string
  updateTime: string
}

export interface ReviewListParams {
  page?: number
  pageSize?: number
  keyword?: string
  rating?: number
  status?: string
  type?: string
}

export interface ReputationStats {
  avgRating: number
  totalReviews: number
  positiveRate: number
  responseRate: number
  ratingDistribution: {
    five: number
    four: number
    three: number
    two: number
    one: number
  }
  reviewTrend: {
    date: string
    count: number
    avgRating: number
  }[]
  merchantRanking: {
    id: number
    name: string
    avgRating: number
    reviewCount: number
    positiveRate: number
    responseRate: number
  }[]
}

export const getReviews = (params?: ReviewListParams) => {
  return request.get<{
    total: number
    data: Review[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/reviews', { params })
}

export const replyReview = (id: number, content: string) => {
  return request.post(`/api/admin/crm/reviews/${id}/reply`, { content })
}

export const getReputationStats = (timeRange?: string) => {
  return request.get<ReputationStats>('/api/admin/crm/reputation/stats', { params: { timeRange } })
}

// ==================== 激励管理 API ====================

export interface Incentive {
  id: number
  name: string
  type: 'points' | 'coupon' | 'cash'
  value: number
  condition: {
    minRating?: number
    minOrders?: number
  }
  description?: string
  status: 'active' | 'inactive'
  createTime: string
  updateTime: string
}

export interface IncentiveListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
}

export interface IncentiveParams {
  name: string
  type: 'points' | 'coupon' | 'cash'
  value: number
  condition: {
    minRating?: number
    minOrders?: number
  }
  description?: string
  status: 'active' | 'inactive'
}

export const getIncentives = (params?: IncentiveListParams) => {
  return request.get<{
    total: number
    data: Incentive[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/crm/incentives', { params })
}

export const createIncentive = (data: IncentiveParams) => {
  return request.post<Incentive>('/api/admin/crm/incentives', data)
}

export const updateIncentive = (id: number, data: Partial<IncentiveParams>) => {
  return request.put<Incentive>(`/api/admin/crm/incentives/${id}`, data)
}

export const deleteIncentive = (id: number) => {
  return request.delete(`/api/admin/crm/incentives/${id}`)
}

// ==================== 营销分析 API ====================

export interface MarketingAnalytics {
  totalCampaigns: number
  totalParticipants: number
  totalConversions: number
  totalRevenue: number
  campaignTrend: {
    date: string
    participants: number
    conversions: number
  }[]
  couponTrend: {
    date: string
    claimed: number
    used: number
  }[]
  conversionTrend: {
    date: string
    rate: number
  }[]
  campaignRanking: {
    id: number
    name: string
    type: string
    participants: number
    conversions: number
    conversionRate: number
    revenue: number
  }[]
}

// ==================== 别名导出 ====================

export type Coupon = CouponItem

export interface CouponListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
}

export interface CouponParams {
  name: string
  type: string
  value: number
  minAmount: number
  totalCount: number
  perUserLimit: number
  startTime: string
  endTime: string
  status: string
}

export interface AgentListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
  department?: string
}

export interface AgentParams {
  name: string
  email: string
  phone: string
  avatar: string
  status: string
  maxTickets: number
  skills: string[]
}

export interface CampaignListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
}

export interface CampaignParams {
  name: string
  type: string
  status: string
  startDate: string
  endDate: string
  description?: string
  targetAudience?: string
  budget?: number
}

export interface MemberListParams {
  page?: number
  pageSize?: number
  keyword?: string
  level?: string
  status?: string
  minPoints?: number
  maxPoints?: number
}

export interface MemberLevelParams {
  name: string
  code: string
  minPoints: number
  maxPoints?: number
  discount: number
  benefits?: string[]
  icon?: string
  color?: string
  sort: number
  status: 'active' | 'inactive'
}

export interface ComplaintListParams {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  priority?: string
  status?: string
}

export interface TicketListParams {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  priority?: string
  status?: string
}

// ==================== 投诉管理兼容导出（对应 Pinia member store 异步 action） ====================

export type MemberComplaint = Complaint

export interface ComplaintStats {
  total: number
  byStatus: Record<string, number>
  byType: Record<string, number>
  avgResolutionTime: number
}

export const updateComplaint = (id: number, data: Partial<Complaint>) =>
  request.put(`/api/admin/crm/complaints/${id}`, data)

export const assignComplaintHandler = (complaintId: number, handlerId: number) =>
  processComplaint(complaintId, { action: 'assign', assigneeId: handlerId })

export const recordComplaintResponse = (
  complaintId: number,
  data: { response: string; satisfaction?: number }
) => processComplaint(complaintId, { action: 'resolve', resolution: data.response })


/* Vue API 兼容补齐 */
export type ConsumptionStats = any

export type MemberTrend = any

export type PointsStats = any

export type RepurchaseStats = any
