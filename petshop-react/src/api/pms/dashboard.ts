import request from '../request'

export interface PmsDashboardStats {
  serviceItemStats?: {
    totalServiceItems?: number
    activeServiceItems?: number
    pendingAuditItems?: number
    newItemsThisMonth?: number
  }
  appointmentStats?: {
    totalAppointments?: number
    todayAppointments?: number
    pendingAppointments?: number
    exceptionAppointments?: number
    completionRate?: number
    satisfactionRate?: number
  }
  merchantStats?: {
    totalMerchants?: number
    activeMerchants?: number
    pendingAuditMerchants?: number
    newMerchantsThisMonth?: number
  }
  qualityStats?: {
    totalQualityChecks?: number
    passedChecks?: number
    failedChecks?: number
    passRate?: number
    violationRecords?: number
    pendingSuggestions?: number
  }
  revenueStats?: {
    totalRevenue?: number
    todayRevenue?: number
    monthRevenue?: number
    avgOrderValue?: number
    revenueGrowthRate?: number
  }
  trainingStats?: {
    totalTrainings?: number
    ongoingTrainings?: number
    completedTrainings?: number
    totalParticipants?: number
  }
}

export type PmsDashboardData = PmsDashboardStats

export const getPmsDashboardData = () => {
  return request.get<PmsDashboardStats>('/api/admin/pms/dashboard/stats')
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const batchCompleteTodos = (ids: number[]) => {
  return request.put<{ completedCount: number }>('/api/pms/dashboard/todos/batch/complete', {
    ids
  })
}

export const batchMarkNotificationsAsRead = (ids: number[]) => {
  return request.put<{ markedCount: number }>('/api/pms/dashboard/notifications/batch/read', {
    ids
  })
}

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

export const getCancellationRateRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/cancellation-rate', {
    params
  })
}

export const getExceptionHandleTodos = (params?: {
  limit?: number
}) => {
  return request.get<ExceptionHandleTodo[]>('/api/pms/dashboard/todos/exceptions', {
    params
  })
}

export const getFrequentlyUsedFeatures = () => {
  return request.get<Array<{
    name: string
    path: string
    count: number
    icon: string
  }>>('/api/pms/dashboard/frequently-used')
}

export const getMerchantRatingRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/merchant-rating', {
    params
  })
}

export const getMerchantRevenueRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/merchant-revenue', {
    params
  })
}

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

export const getProjectTaskTodos = (params?: {
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos/project-tasks', { params })
}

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

export const getQualityScoreRanking = (params?: {
  month?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/quality-score', {
    params
  })
}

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

export const getQuickAccess = () => {
  return request.get<QuickAccess[]>('/api/pms/dashboard/quick-access')
}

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

export const getServiceAppointmentRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/service-appointments', {
    params
  })
}

export const getServiceAuditTodos = (params?: {
  limit?: number
}) => {
  return request.get<ServiceAuditTodo[]>('/api/pms/dashboard/todos/service-audits', {
    params
  })
}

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

export const getSuggestionReviewTodos = (params?: {
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos/suggestions', { params })
}

export const getTodoItems = (params?: {
  type?: string
  status?: string
  priority?: string
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos', { params })
}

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

export const getTrainingParticipationRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/training-participation', {
    params
  })
}

export const getTrainingTodos = (params?: {
  limit?: number
}) => {
  return request.get<TodoItem[]>('/api/pms/dashboard/todos/trainings', { params })
}

export const getUnreadNotificationCount = () => {
  return request.get<{ count: number }>('/api/pms/dashboard/notifications/unread-count')
}

export const getViolationHandleTodos = (params?: {
  limit?: number
}) => {
  return request.get<ViolationHandleTodo[]>('/api/pms/dashboard/todos/violations', {
    params
  })
}

export const getViolationRateRanking = (params?: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request.get<RankingItem[]>('/api/pms/dashboard/ranking/violation-rate', {
    params
  })
}

export const markAllNotificationsAsRead = () => {
  return request.put<{ markedCount: number }>('/api/pms/dashboard/notifications/read-all')
}

export const markNotificationAsRead = (id: number) => {
  return request.put(`/api/pms/dashboard/notifications/${id}/read`)
}

export const updateTodoStatus = (id: number, status: 'pending' | 'in_progress' | 'completed') => {
  return request.put<TodoItem>(`/api/pms/dashboard/todos/${id}/status`, { status })
}
