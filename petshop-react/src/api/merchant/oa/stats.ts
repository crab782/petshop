import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 审批统计
 */
export interface ApprovalStats {
  total: number
  pending: number
  approved: number
  rejected: number
  withdrawn: number
  avgDuration: number
  passRate: number
  dailyStats: {
    date: string
    total: number
    approved: number
    rejected: number
  }[]
}

/**
 * 任务统计
 */
export interface TaskStats {
  total: number
  todo: number
  inProgress: number
  completed: number
  overdue: number
  completionRate: number
  overdueRate: number
  dailyStats: {
    date: string
    total: number
    completed: number
    overdue: number
  }[]
}

/**
 * 会议统计
 */
export interface MeetingStats {
  total: number
  scheduled: number
  inProgress: number
  completed: number
  cancelled: number
  totalAttendees: number
  avgAttendees: number
  checkInRate: number
  dailyStats: {
    date: string
    total: number
    completed: number
    checkInRate: number
  }[]
}

/**
 * OA 首页统计概览
 */
export interface OAStatsOverview {
  pendingApprovals: number
  pendingTasks: number
  expiringTasks: number
  totalDocuments: number
  approvalStats: {
    total: number
    approved: number
    rejected: number
    avgDuration: number
  }
  taskStats: {
    total: number
    completed: number
    overdue: number
    completionRate: number
  }
  meetingStats: {
    total: number
    attended: number
    attendanceRate: number
  }
}

/**
 * 报表导出参数
 */
export interface ExportParams {
  startDate?: string
  endDate?: string
  type?: string
}

// ==================== 统计 API ====================

/**
 * 获取 OA 首页统计概览
 * @returns 统计概览数据
 */
export const getDashboardStats = () => {
  return request.get<OAStatsOverview>('/api/merchant/oa/stats/overview')
}

/**
 * 获取审批统计
 * @param params 查询参数
 * @returns 审批统计数据
 */
export const getApprovalStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<ApprovalStats>('/api/merchant/oa/stats/approvals', { params })
}

/**
 * 获取任务统计
 * @param params 查询参数
 * @returns 任务统计数据
 */
export const getTaskStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<TaskStats>('/api/merchant/oa/stats/tasks', { params })
}

/**
 * 获取会议统计
 * @param params 查询参数
 * @returns 会议统计数据
 */
export const getMeetingStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<MeetingStats>('/api/merchant/oa/stats/meetings', { params })
}

// ==================== 报表导出 API ====================

/**
 * 导出审批报表
 * @param params 导出参数
 * @returns Blob 数据
 */
export const exportApprovalReport = (params?: ExportParams) => {
  return request.get<Blob>('/api/merchant/oa/stats/export/approvals', {
    params,
    responseType: 'blob'
  })
}

/**
 * 导出任务报表
 * @param params 导出参数
 * @returns Blob 数据
 */
export const exportTaskReport = (params?: ExportParams) => {
  return request.get<Blob>('/api/merchant/oa/stats/export/tasks', {
    params,
    responseType: 'blob'
  })
}

/**
 * 导出会议报表
 * @param params 导出参数
 * @returns Blob 数据
 */
export const exportMeetingReport = (params?: ExportParams) => {
  return request.get<Blob>('/api/merchant/oa/stats/export/meetings', {
    params,
    responseType: 'blob'
  })
}

/**
 * 导出综合报表
 * @param params 导出参数
 * @returns Blob 数据
 */
export const exportComprehensiveReport = (params?: ExportParams) => {
  return request.get<Blob>('/api/merchant/oa/stats/export/comprehensive', {
    params,
    responseType: 'blob'
  })
}
