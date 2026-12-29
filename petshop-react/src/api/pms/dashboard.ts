import request from '../request'

/**
 * PMS 首页统计数据类型
 */
export interface PmsDashboardData {
  // 服务相关统计
  totalServices: number
  pendingServiceAudits: number
  enabledServices: number
  disabledServices: number
  
  // 预约相关统计
  totalAppointmentsToday: number
  pendingAppointments: number
  completedAppointmentsToday: number
  cancelledAppointmentsToday: number
  appointmentCompletionRate: number
  
  // 运营项目相关统计
  totalProjects: number
  ongoingProjects: number
  completedProjectsThisMonth: number
  
  // 服务质量相关统计
  avgQualityScore: number
  totalTrainings: number
  pendingServiceExceptions: number
  
  // 违规处理统计
  pendingViolations: number
  investigatingViolations: number
  
  // 优化建议统计
  pendingSuggestions: number
  adoptedSuggestionsRate: number
  
  // 营收统计
  revenueToday: number
  revenueWeek: number
  revenueMonth: number
  
  // 时间戳
  lastUpdated: string
}

/**
 * 趋势数据类型
 */
export interface TrendData {
  date: string
  value: number
  comparedToPrevious: number
  trend: 'up' | 'down' | 'stable'
}

/**
 * 趋势分析数据类型
 */
export interface TrendAnalysis {
  serviceName: string
  currentPeriod: number
  previousPeriod: number
  growthRate: number
  trend: 'up' | 'down' | 'stable'
  data: TrendData[]
}

/**
 * 排行榜项类型
 */
export interface RankingItem {
  rank: number
  id: number
  name: string
  value: number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  comparedToPrevious?: number
}

/**
 * 待办事项类型
 */
export interface TodoItem {
  id: number
  type: 'service_audit' | 'violation_handle' | 'exception_handle' | 'training' | 'suggestion_review' | 'project_task'
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate?: string
  relatedId?: number
  relatedName?: string
  status: 'pending' | 'in_progress' | 'completed'
  createdAt: string
}

/**
 * 服务审核待办类型
 */
export interface ServiceAuditTodo {
  id: number
  serviceId: number
  serviceName: string
  merchantId: number
  merchantName: string
  auditType: 'new' | 'modify' | 'offline'
  createdAt: string
  priority: 'low' | 'medium' | 'high'
}

/**
 * 违规处理待办类型
 */
export interface ViolationHandleTodo {
  id: number
  merchantId: number
  merchantName: string
  violationType: string
  status: 'pending' | 'investigating'
  createdAt: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
}

/**
 * 异常处理待办类型
 */
export interface ExceptionHandleTodo {
  id: number
  appointmentId: number
  orderNo?: string
  exceptionType: string
  status: 'pending' | 'handling'
  createdAt: string
  priority: 'low' | 'medium' | 'high'
}

/**
 * 快捷入口类型
 */
export interface QuickAccess {
  name: string
  path: string
  icon: string
  description?: string
  count?: number
}

/**
 * ==================== 首页统计数据接口 ====================
 */

/**
 * 获取 PMS 首页统计数据
 * @param params - 查询参数
 * @returns PMS 首页统计数据
 */
export const getPmsDashboardData = (params?: {
  date?: string
  includeTrends?: boolean
}) => {
  return request.get<PmsDashboardData>('/api/pms/dashboard', { params })
}

/**
 * 获取实时统计数据
 * @returns 实时统计数据
 */
export const getRealtimeStats = () => {
  return request.get<{
    currentOnlineUsers: number
    currentAppointments: number
    pendingServiceAudits: number
    pendingViolations: number
    activeProjects: number
    lastUpdated: string
  }>('/api/pms/dashboard/realtime')
}

/**
 * 获取服务统计概览
 * @param params - 查询参数
 * @returns 服务统计概览
 */
export const getServiceOverview = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalServices: number
    enabledServices: number
    disabledServices: number
    pendingAudits: number
    newServicesThisWeek: number
    popularServices: number
    avgPrice: number
  }>('/api/pms/dashboard/service-overview', { params })
}

/**
 * 获取预约统计概览
 * @param params - 查询参数
 * @returns 预约统计概览
 */
export const getAppointmentOverview = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalAppointments: number
    completedAppointments: number
    cancelledAppointments: number
    pendingAppointments: number
    completionRate: number
    cancellationRate: number
    avgResponseTime: number
    revenue: number
  }>('/api/pms/dashboard/appointment-overview', { params })
}

/**
 * 获取运营项目概览
 * @param params - 查询参数
 * @returns 运营项目概览
 */
export const getProjectOverview = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalProjects: number
    ongoingProjects: number
    completedProjects: number
    planningProjects: number
    totalBudget: number
    avgRoi: number
  }>('/api/pms/dashboard/project-overview', { params })
}

/**
 * 获取服务质量概览
 * @param params - 查询参数
 * @returns 服务质量概览
 */
export const getQualityOverview = (params?: {
  month?: string
}) => {
  return request.get<{
    avgQualityScore: number
    totalTrainings: number
    completedTrainings: number
    avgTrainingScore: number
    pendingExceptions: number
    totalViolations: number
    resolvedViolations: number
  }>('/api/pms/dashboard/quality-overview', { params })
}

/**
 * ==================== 趋势分析接口 ====================
 */

/**
 * 获取服务趋势分析
 * @param params - 查询参数
 * @returns 服务趋势分析数据
 */
export const getServiceTrendAnalysis = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month'
}) => {
  return request.get<{
    serviceCountTrend: TrendData[]
    auditCountTrend: TrendData[]
    priceTrend: TrendData[]
    topGrowthServices: TrendAnalysis[]
    topDeclineServices: TrendAnalysis[]
  }>('/api/pms/dashboard/service-trend', { params })
}

/**
 * 获取预约趋势分析
 * @param params - 查询参数
 * @returns 预约趋势分析数据
 */
export const getAppointmentTrendAnalysis = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month'
}) => {
  return request.get<{
    appointmentCountTrend: TrendData[]
    completionRateTrend: TrendData[]
    revenueTrend: TrendData[]
    cancellationRateTrend: TrendData[]
    byServiceType: Array<{
      serviceType: string
      currentPeriod: number
      previousPeriod: number
      growthRate: number
      trend: 'up' | 'down' | 'stable'
    }>
  }>('/api/pms/dashboard/appointment-trend', { params })
}

/**
 * 获取营收趋势分析
 * @param params - 查询参数
 * @returns 营收趋势分析数据
 */
export const getRevenueTrendAnalysis = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'day' | 'week' | 'month'
}) => {
  return request.get<{
    totalRevenueTrend: TrendData[]
    serviceRevenueTrend: TrendData[]
    productRevenueTrend: TrendData[]
    avgOrderValueTrend: TrendData[]
    byMerchant: Array<{
      merchantId: number
      merchantName: string
      revenue: number
      growthRate: number
      trend: 'up' | 'down' | 'stable'
    }>
  }>('/api/pms/dashboard/revenue-trend', { params })
}

/**
 * 获取服务质量趋势分析
 * @param params - 查询参数
 * @returns 服务质量趋势分析数据
 */
export const getQualityTrendAnalysis = (params?: {
  startDate?: string
  endDate?: string
  timeUnit?: 'month'
}) => {
  return request.get<{
    qualityScoreTrend: TrendData[]
    trainingCountTrend: TrendData[]
    exceptionCountTrend: TrendData[]
    satisfactionRateTrend: TrendData[]
  }>('/api/pms/dashboard/quality-trend', { params })
}

/**
 * ==================== 排行榜接口 ====================
 */

/**
 * 获取服务预约排行榜
 * @param params - 查询参数
 * @returns 服务预约排行榜
 */
export const getServiceAppointmentRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/service-appointments', {
    params
  })
}

/**
 * 获取商家营收排行榜
 * @param params - 查询参数
 * @returns 商家营收排行榜
 */
export const getMerchantRevenueRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/merchant-revenue', {
    params
  })
}

/**
 * 获取服务质量排行榜
 * @param params - 查询参数
 * @returns 服务质量排行榜
 */
export const getQualityScoreRanking = (params?: {
  month?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/quality-score', {
    params
  })
}

/**
 * 获取商家评分排行榜
 * @param params - 查询参数
 * @returns 商家评分排行榜
 */
export const getMerchantRatingRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/merchant-rating', {
    params
  })
}

/**
 * 获取服务取消率排行榜（低到高的健康排行榜）
 * @param params - 查询参数
 * @returns 服务取消率排行榜
 */
export const getCancellationRateRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/cancellation-rate', {
    params
  })
}

/**
 * 获取培训参与度排行榜
 * @param params - 查询参数
 * @returns 培训参与度排行榜
 */
export const getTrainingParticipationRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/training-participation', {
    params
  })
}

/**
 * 获取违规率排行榜（低到高的健康排行榜）
 * @param params - 查询参数
 * @returns 违规率排行榜
 */
export const getViolationRateRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/violation-rate', {
    params
  })
}

/**
 * ==================== 待办事项接口 ====================
 */

/**
 * 获取待办事项列表
 * @param params - 查询参数
 * @returns 待办事项列表
 */
export const getTodoItems = (params?: {
  type?: string
  status?: string
  priority?: string
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos', { params })
}

/**
 * 获取待办事项统计
 * @returns 待办事项统计
 */
export const getTodoStatistics = () => {
  return request.get<{
    totalTodos: number
    pendingTodos: number
    inProgressTodos: number
    urgentTodos: number
    highPriorityTodos: number
    overdueTodos: number
    byType: Array<{
      type: string
      count: number
      pendingCount: number
    }>
  }>('/api/pms/dashboard/todos/statistics')
}

/**
 * 获取服务审核待办列表
 * @param params - 查询参数
 * @returns 服务审核待办列表
 */
export const getServiceAuditTodos = (params?: {
  limit?: number
}) => {
  return request.get<ServiceAuditTodo[]>('/api/pms/dashboard/todos/service-audits', {
    params
  })
}

/**
 * 获取违规处理待办列表
 * @param params - 查询参数
 * @returns 违规处理待办列表
 */
export const getViolationHandleTodos = (params?: {
  limit?: number
}) => {
  return request.get<ViolationHandleTodo[]>('/api/pms/dashboard/todos/violations', {
    params
  })
}

/**
 * 获取异常处理待办列表
 * @param params - 查询参数
 * @returns 异常处理待办列表
 */
export const getExceptionHandleTodos = (params?: {
  limit?: number
}) => {
  return request.get<ExceptionHandleTodo[]>('/api/pms/dashboard/todos/exceptions', {
    params
  })
}

/**
 * 获取培训待办列表
 * @param params - 查询参数
 * @returns 培训待办列表
 */
export const getTrainingTodos = (params?: {
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos/trainings', { params })
}

/**
 * 获取建议审核待办列表
 * @param params - 查询参数
 * @returns 建议审核待办列表
 */
export const getSuggestionReviewTodos = (params?: {
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos/suggestions', { params })
}

/**
 * 获取项目任务待办列表
 * @param params - 查询参数
 * @returns 项目任务待办列表
 */
export const getProjectTaskTodos = (params?: {
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos/project-tasks', { params })
}

/**
 * 更新待办事项状态
 * @param id - 待办事项 ID
 * @param status - 状态
 * @returns 更新后的待办事项
 */
export const updateTodoStatus = (id: number, status: 'pending' | 'in_progress' | 'completed') => {
  return request.put<TodoItem>(`/api/pms/dashboard/todos/${id}/status`, { status })
}

/**
 * 批量完成待办事项
 * @param ids - 待办事项 ID 数组
 * @returns 批量完成结果
 */
export const batchCompleteTodos = (ids: number[]) => {
  return request.put<{ completedCount: number }>('/api/pms/dashboard/todos/batch/complete', {
    ids
  })
}

/**
 * ==================== 快捷入口接口 ====================
 */

/**
 * 获取快捷入口列表
 * @returns 快捷入口列表
 */
export const getQuickAccess = () => {
  return request.get<QuickAccess[]>('/api/pms/dashboard/quick-access')
}

/**
 * 获取常用功能统计
 * @returns 常用功能统计
 */
export const getFrequentlyUsedFeatures = () => {
  return request.get<Array<{
    name: string
    path: string
    count: number
    icon: string
  }>>('/api/pms/dashboard/frequently-used')
}

/**
 * ==================== 消息通知接口 ====================
 */

/**
 * 获取 PMS 系统消息列表
 * @param params - 查询参数
 * @returns PMS 系统消息列表
 */
export const getPmsNotifications = (params?: {
  type?: string
  isRead?: boolean
  limit?: number
}) => {
  return request.get<Array<{
    id: number
    type: string
    title: string
    content: string
    isRead: boolean
    createdAt: string
    relatedId?: number
    relatedType?: string
  }>>('/api/pms/dashboard/notifications', { params })
}

/**
 * 获取未读消息数量
 * @returns 未读消息数量
 */
export const getUnreadNotificationCount = () => {
  return request.get<{ count: number }>('/api/pms/dashboard/notifications/unread-count')
}

/**
 * 标记消息为已读
 * @param id - 消息 ID
 * @returns 标记结果
 */
export const markNotificationAsRead = (id: number) => {
  return request.put(`/api/pms/dashboard/notifications/${id}/read`)
}

/**
 * 批量标记消息为已读
 * @param ids - 消息 ID 数组
 * @returns 批量标记结果
 */
export const batchMarkNotificationsAsRead = (ids: number[]) => {
  return request.put<{ markedCount: number }>('/api/pms/dashboard/notifications/batch/read', {
    ids
  })
}

/**
 * 标记所有消息为已读
 * @returns 标记结果
 */
export const markAllNotificationsAsRead = () => {
  return request.put<{ markedCount: number }>('/api/pms/dashboard/notifications/read-all')
}

/**
 * ==================== 数据导出接口 ====================
 */

/**
 * 导出 PMS 统计数据
 * @param params - 导出参数
 * @returns 导出结果
 */
export const exportPmsData = (params?: {
  startDate?: string
  endDate?: string
  dataType?: 'all' | 'service' | 'appointment' | 'project' | 'quality'
  format?: 'excel' | 'pdf' | 'csv'
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>('/api/pms/dashboard/export', params)
}

/**
 * 生成 PMS 数据报告
 * @param params - 报告参数
 * @returns 报告生成结果
 */
export const generatePmsReport = (params?: {
  startDate?: string
  endDate?: string
  reportType?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  includeCharts?: boolean
  includeDetails?: boolean
}) => {
  return request.post<{
    reportId: number
    downloadUrl: string
    fileName: string
    generatedAt: string
    expiresAt: string
  }>('/api/pms/dashboard/report', params)
}
