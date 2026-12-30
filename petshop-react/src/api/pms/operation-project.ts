import request from '../request'

const toList = (res: any) => (Array.isArray(res) ? res : res?.list ?? res?.data ?? [])

export interface OperationProject {
  id?: number
  projectNo?: string
  projectName?: string
  projectType?: string
  priority?: number | string
  status?: number | string
  description?: string
  goals?: string
  ownerId?: number
  ownerName?: string
  merchantId?: number
  merchantName?: string
  startDate?: string
  endDate?: string
  actualStartDate?: string
  actualEndDate?: string
  budget?: number
  actualCost?: number
  progress?: number
  riskLevel?: number | string
  totalTasks?: number
  completedTasks?: number
  [key: string]: any
}

export interface ProjectTask {
  id?: number
  projectId?: number
  taskName?: string
  name?: string
  description?: string
  assigneeId?: number
  assigneeName?: string
  priority?: string | number
  status?: string | number
  startDate?: string
  endDate?: string
  progress?: number
  [key: string]: any
}

// ==================== 运营项目 ====================
export const getOperationProjects = (params?: any) => {
  return request.get<any>('/api/admin/pms/projects', { params })
}

export const getOperationProjectList = getOperationProjects

export const getOperationProjectDetail = (id: number) => {
  return request.get<OperationProject>(`/api/admin/pms/projects/${id}`)
}

export const createOperationProject = (data: any) => {
  return request.post<OperationProject>('/api/admin/pms/projects', data)
}

export const updateOperationProject = (id: number, data: any) => {
  return request.put<OperationProject>(`/api/admin/pms/projects/${id}`, data)
}

export const deleteOperationProject = (id: number) => {
  return request.delete(`/api/admin/pms/projects/${id}`)
}

export const updateOperationProjectStatus = (id: number, status: any) => {
  return updateOperationProject(id, { status })
}

// ==================== 项目任务 ====================
export const getProjectTasks = (projectId: number, params?: any) => {
  return request.get<any>(`/api/admin/pms/projects/${projectId}/tasks`, { params })
}

export const createProjectTask = (projectId: number, data: any) => {
  return request.post<any>(`/api/admin/pms/projects/${projectId}/tasks`, data)
}

export const updateProjectTask = (id: number, data: any) => {
  return request.put<any>(`/api/admin/pms/projects/tasks/${id}`, data)
}

export const deleteProjectTask = (id: number) => {
  return request.delete(`/api/admin/pms/projects/tasks/${id}`)
}

export const updateProjectTaskStatus = (id: number, status: any) => {
  return updateProjectTask(id, { status })
}

// ==================== 项目统计/报告 ====================
export const getProjectStatisticsSummary = (params?: any) => {
  return request.get<any>('/api/admin/pms/projects/statistics', { params })
}

export const getProjectStatistics = (params?: any) => {
  return request.get<any>('/api/admin/pms/projects', { params })
}

export const getProjectStatisticsDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/projects/${id}/report`)
}

export const getProjectReport = getProjectStatisticsDetail

export const normalizeProjectList = (res: any) => toList(res)

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const batchCreateProjectMetrics = (
  projectId: number,
  data: ProjectMetricRequest[]
) => {
  return request.post<{ createdCount: number }>(
    `/api/pms/operation-projects/${projectId}/metrics/batch`,
    data
  )
}

export const batchDeleteOperationProjects = (ids: number[]) => {
  return request.delete<{ deletedCount: number }>('/api/pms/operation-projects/batch', {
    data: { ids }
  })
}

export const batchDeleteProjectTasks = (projectId: number, taskIds: number[]) => {
  return request.delete<{ deletedCount: number }>(
    `/api/pms/operation-projects/${projectId}/tasks/batch`,
    { data: { taskIds } }
  )
}

export const batchUpdateOperationProjectStatus = (
  ids: number[],
  status: 'planning' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<{ updatedCount: number }>('/api/pms/operation-projects/batch/status', {
    ids,
    status
  })
}

export const batchUpdateProjectTaskStatus = (
  projectId: number,
  taskIds: number[],
  status: 'pending' | 'in_progress' | 'completed' | 'blocked'
) => {
  return request.put<{ updatedCount: number }>(
    `/api/pms/operation-projects/${projectId}/tasks/batch/status`,
    { taskIds, status }
  )
}

export const createProjectMetric = (projectId: number, data: ProjectMetricRequest) => {
  return request.post<ProjectMetric>(
    `/api/pms/operation-projects/${projectId}/metrics`,
    data
  )
}

export const deleteProjectMetric = (projectId: number, metricId: number) => {
  return request.delete(`/api/pms/operation-projects/${projectId}/metrics/${metricId}`)
}

export const getAllProjectEffectiveness = (params?: {
  startDate?: string
  endDate?: string
  projectType?: string
}) => {
  return request.get<ProjectEffectiveness[]>('/api/pms/operation-projects/effectiveness', {
    params
  })
}

export const getMemberTaskStatistics = (assigneeId: number) => {
  return request.get<{
    totalTasks: number
    completedTasks: number
    pendingTasks: number
    overdueTasks: number
    completionRate: number
    byProject: Array<{
      projectId: number
      projectName: string
      taskCount: number
      completedCount: number
    }>
  }>(`/api/pms/operation-projects/members/${assigneeId}/tasks/statistics`)
}

export const getMemberTasks = (
  assigneeId: number,
  params?: {
    status?: string
    projectId?: number
    page?: number
    pageSize?: number
  }
) => {
  return request.get<ProjectTask[]>(`/api/pms/operation-projects/members/${assigneeId}/tasks`, {
    params
  })
}

export const getOperationProjectStatistics = (params?: {
  startDate?: string
  endDate?: string
  projectType?: string
}) => {
  return request.get<ProjectStatistics>('/api/pms/operation-projects/statistics', { params })
}

export const getProjectEffectiveness = (id: number) => {
  return request.get<ProjectEffectiveness>(`/api/pms/operation-projects/${id}/effectiveness`)
}

export const getProjectMetricComparison = (
  projectId: number,
  params?: {
    metricNames?: string[]
    startDate?: string
    endDate?: string
  }
) => {
  return request.get<Array<{
    metricName: string
    currentValue: number
    previousValue: number
    changeRate: number
    trend: 'up' | 'down' | 'stable'
  }>>(`/api/pms/operation-projects/${projectId}/metrics/comparison`, { params })
}

export const getProjectMetricDetail = (projectId: number, metricId: number) => {
  return request.get<ProjectMetric>(
    `/api/pms/operation-projects/${projectId}/metrics/${metricId}`
  )
}

export const getProjectMetricStatistics = (projectId: number) => {
  return request.get<{
    totalMetrics: number
    metrics: Array<{
      metricName: string
      avgValue: number
      maxValue: number
      minValue: number
      trend: 'up' | 'down' | 'stable'
    }>
  }>(`/api/pms/operation-projects/${projectId}/metrics/statistics`)
}

export const getProjectMetricTrend = (
  projectId: number,
  metricName: string,
  params?: {
    startDate?: string
    endDate?: string
  }
) => {
  return request.get<Array<{
    metricDate: string
    metricValue: number
    unit?: string
  }>>(`/api/pms/operation-projects/${projectId}/metrics/${metricName}/trend`, { params })
}

export const getProjectMetrics = (
  projectId: number,
  params?: {
    metricName?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }
) => {
  return request.get<ProjectMetric[]>(
    `/api/pms/operation-projects/${projectId}/metrics`,
    { params }
  )
}

export const getProjectReviewReport = (id: number) => {
  return request.get<{
    projectId: number
    projectName: string
    summary: string
    achievements: string[]
    issues: string[]
    suggestions: string[]
    roi: number
    participationCount: number
    satisfactionRate: number
  }>(`/api/pms/operation-projects/${id}/review-report`)
}

export const getProjectTaskDetail = (projectId: number, taskId: number) => {
  return request.get<ProjectTask>(
    `/api/pms/operation-projects/${projectId}/tasks/${taskId}`
  )
}

export const getProjectTaskProgress = (projectId: number) => {
  return request.get<{
    totalTasks: number
    completedTasks: number
    progress: number
    estimatedCompletionDate: string
    tasksByPriority: {
      urgent: number
      high: number
      medium: number
      low: number
    }
  }>(`/api/pms/operation-projects/${projectId}/tasks/progress`)
}

export const getProjectTaskStatistics = (projectId: number) => {
  return request.get<{
    totalTasks: number
    pendingTasks: number
    inProgressTasks: number
    completedTasks: number
    blockedTasks: number
    completionRate: number
    overdueTasks: number
  }>(`/api/pms/operation-projects/${projectId}/tasks/statistics`)
}

export const updateProjectMetric = (
  projectId: number,
  metricId: number,
  data: Partial<ProjectMetric>
) => {
  return request.put<ProjectMetric>(
    `/api/pms/operation-projects/${projectId}/metrics/${metricId}`,
    data
  )
}
