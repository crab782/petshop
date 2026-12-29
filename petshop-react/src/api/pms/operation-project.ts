import request from '../request'

/**
 * 运营项目类型
 */
export interface OperationProject {
  id: number
  projectName: string
  projectType: 'promotion' | 'activity' | 'cooperation'
  description?: string
  startDate: string
  endDate: string
  budget?: number
  targetAudience?: string
  expectedResult?: string
  actualResult?: string
  status: 'planning' | 'ongoing' | 'completed' | 'cancelled'
  managerId?: number
  managerName?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 运营项目请求参数
 */
export interface OperationProjectRequest {
  projectName: string
  projectType: 'promotion' | 'activity' | 'cooperation'
  description?: string
  startDate: string
  endDate: string
  budget?: number
  targetAudience?: string
  expectedResult?: string
  managerId?: number
}

/**
 * 运营项目更新请求参数
 */
export interface OperationProjectUpdateRequest {
  projectName?: string
  description?: string
  actualResult?: string
  status?: 'planning' | 'ongoing' | 'completed' | 'cancelled'
}

/**
 * 项目任务类型
 */
export interface ProjectTask {
  id: number
  projectId: number
  projectName?: string
  taskName: string
  description?: string
  assigneeId?: number
  assigneeName?: string
  dueDate?: string
  status: 'pending' | 'in_progress' | 'completed' | 'blocked'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  completedAt?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * 项目任务请求参数
 */
export interface ProjectTaskRequest {
  taskName: string
  description?: string
  assigneeId?: number
  dueDate?: string
  priority?: 'low' | 'medium' | 'high' | 'urgent'
}

/**
 * 项目任务更新请求参数
 */
export interface ProjectTaskUpdateRequest {
  taskName?: string
  description?: string
  assigneeId?: number
  dueDate?: string
  status?: 'pending' | 'in_progress' | 'completed' | 'blocked'
  priority?: 'low' | 'medium' | 'high' | 'urgent'
}

/**
 * 项目指标类型
 */
export interface ProjectMetric {
  id: number
  projectId: number
  projectName?: string
  metricDate: string
  metricName: string
  metricValue: number
  unit?: string
  createdAt?: string
}

/**
 * 项目指标请求参数
 */
export interface ProjectMetricRequest {
  metricName: string
  metricValue: number
  unit?: string
  metricDate?: string
}

/**
 * 项目统计类型
 */
export interface ProjectStatistics {
  totalProjects: number
  planningProjects: number
  ongoingProjects: number
  completedProjects: number
  cancelledProjects: number
  totalBudget: number
  totalTasks: number
  completedTasks: number
  taskCompletionRate: number
}

/**
 * 项目效果分析类型
 */
export interface ProjectEffectiveness {
  projectId: number
  projectName: string
  participationCount: number
  conversionRate: number
  revenue: number
  cost: number
  roi: number
  satisfactionRate: number
}

/**
 * ==================== 运营项目 CRUD 接口 ====================
 */

/**
 * 获取运营项目列表
 * @param params - 查询参数
 * @returns 运营项目列表
 */
export const getOperationProjects = (params?: {
  projectType?: string
  status?: string
  managerId?: number
  startDate?: string
  endDate?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<OperationProject[]>('/api/pms/operation-projects', { params })
}

/**
 * 获取运营项目详情
 * @param id - 项目 ID
 * @returns 运营项目详情
 */
export const getOperationProjectDetail = (id: number) => {
  return request.get<OperationProject>(`/api/pms/operation-projects/${id}`)
}

/**
 * 创建运营项目
 * @param data - 运营项目请求参数
 * @returns 创建的运营项目
 */
export const createOperationProject = (data: OperationProjectRequest) => {
  return request.post<OperationProject>('/api/pms/operation-projects', data)
}

/**
 * 更新运营项目
 * @param id - 项目 ID
 * @param data - 运营项目更新请求参数
 * @returns 更新后的运营项目
 */
export const updateOperationProject = (id: number, data: OperationProjectUpdateRequest) => {
  return request.put<OperationProject>(`/api/pms/operation-projects/${id}`, data)
}

/**
 * 删除运营项目
 * @param id - 项目 ID
 * @returns 删除结果
 */
export const deleteOperationProject = (id: number) => {
  return request.delete(`/api/pms/operation-projects/${id}`)
}

/**
 * 批量删除运营项目
 * @param ids - 项目 ID 数组
 * @returns 批量删除结果
 */
export const batchDeleteOperationProjects = (ids: number[]) => {
  return request.delete<{ deletedCount: number }>('/api/pms/operation-projects/batch', {
    data: { ids }
  })
}

/**
 * 更新运营项目状态
 * @param id - 项目 ID
 * @param status - 项目状态
 * @returns 更新后的运营项目
 */
export const updateOperationProjectStatus = (
  id: number,
  status: 'planning' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<OperationProject>(`/api/pms/operation-projects/${id}/status`, { status })
}

/**
 * 批量更新运营项目状态
 * @param ids - 项目 ID 数组
 * @param status - 项目状态
 * @returns 批量更新结果
 */
export const batchUpdateOperationProjectStatus = (
  ids: number[],
  status: 'planning' | 'ongoing' | 'completed' | 'cancelled'
) => {
  return request.put<{ updatedCount: number }>('/api/pms/operation-projects/batch/status', {
    ids,
    status
  })
}

/**
 * 获取运营项目统计
 * @param params - 查询参数
 * @returns 运营项目统计数据
 */
export const getOperationProjectStatistics = (params?: {
  startDate?: string
  endDate?: string
  projectType?: string
}) => {
  return request.get<ProjectStatistics>('/api/pms/operation-projects/statistics', { params })
}

/**
 * 获取项目效果分析
 * @param id - 项目 ID
 * @returns 项目效果分析数据
 */
export const getProjectEffectiveness = (id: number) => {
  return request.get<ProjectEffectiveness>(`/api/pms/operation-projects/${id}/effectiveness`)
}

/**
 * 获取所有项目效果分析
 * @param params - 查询参数
 * @returns 项目效果分析列表
 */
export const getAllProjectEffectiveness = (params?: {
  startDate?: string
  endDate?: string
  projectType?: string
}) => {
  return request.get<ProjectEffectiveness[]>('/api/pms/operation-projects/effectiveness', {
    params
  })
}

/**
 * 获取项目复盘报告
 * @param id - 项目 ID
 * @returns 项目复盘报告
 */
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

/**
 * ==================== 项目任务管理接口 ====================
 */

/**
 * 获取项目任务列表
 * @param projectId - 项目 ID
 * @param params - 查询参数
 * @returns 项目任务列表
 */
export const getProjectTasks = (
  projectId: number,
  params?: {
    status?: string
    priority?: string
    assigneeId?: number
    keyword?: string
    page?: number
    pageSize?: number
  }
) => {
  return request.get<ProjectTask[]>(`/api/pms/operation-projects/${projectId}/tasks`, { params })
}

/**
 * 获取项目任务详情
 * @param projectId - 项目 ID
 * @param taskId - 任务 ID
 * @returns 项目任务详情
 */
export const getProjectTaskDetail = (projectId: number, taskId: number) => {
  return request.get<ProjectTask>(
    `/api/pms/operation-projects/${projectId}/tasks/${taskId}`
  )
}

/**
 * 创建项目任务
 * @param projectId - 项目 ID
 * @param data - 项目任务请求参数
 * @returns 创建的项目任务
 */
export const createProjectTask = (projectId: number, data: ProjectTaskRequest) => {
  return request.post<ProjectTask>(
    `/api/pms/operation-projects/${projectId}/tasks`,
    data
  )
}

/**
 * 更新项目任务
 * @param projectId - 项目 ID
 * @param taskId - 任务 ID
 * @param data - 项目任务更新请求参数
 * @returns 更新后的项目任务
 */
export const updateProjectTask = (
  projectId: number,
  taskId: number,
  data: ProjectTaskUpdateRequest
) => {
  return request.put<ProjectTask>(
    `/api/pms/operation-projects/${projectId}/tasks/${taskId}`,
    data
  )
}

/**
 * 删除项目任务
 * @param projectId - 项目 ID
 * @param taskId - 任务 ID
 * @returns 删除结果
 */
export const deleteProjectTask = (projectId: number, taskId: number) => {
  return request.delete(`/api/pms/operation-projects/${projectId}/tasks/${taskId}`)
}

/**
 * 批量删除项目任务
 * @param projectId - 项目 ID
 * @param taskIds - 任务 ID 数组
 * @returns 批量删除结果
 */
export const batchDeleteProjectTasks = (projectId: number, taskIds: number[]) => {
  return request.delete<{ deletedCount: number }>(
    `/api/pms/operation-projects/${projectId}/tasks/batch`,
    { data: { taskIds } }
  )
}

/**
 * 更新项目任务状态
 * @param projectId - 项目 ID
 * @param taskId - 任务 ID
 * @param status - 任务状态
 * @returns 更新后的项目任务
 */
export const updateProjectTaskStatus = (
  projectId: number,
  taskId: number,
  status: 'pending' | 'in_progress' | 'completed' | 'blocked'
) => {
  return request.put<ProjectTask>(
    `/api/pms/operation-projects/${projectId}/tasks/${taskId}/status`,
    { status }
  )
}

/**
 * 批量更新项目任务状态
 * @param projectId - 项目 ID
 * @param taskIds - 任务 ID 数组
 * @param status - 任务状态
 * @returns 批量更新结果
 */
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

/**
 * 获取项目任务统计
 * @param projectId - 项目 ID
 * @returns 项目任务统计数据
 */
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

/**
 * 获取项目任务进度
 * @param projectId - 项目 ID
 * @returns 项目任务进度数据
 */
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

/**
 * 获取成员任务列表
 * @param assigneeId - 成员 ID
 * @param params - 查询参数
 * @returns 成员任务列表
 */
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

/**
 * 获取成员任务统计
 * @param assigneeId - 成员 ID
 * @returns 成员任务统计数据
 */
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

/**
 * ==================== 项目指标统计接口 ====================
 */

/**
 * 获取项目指标列表
 * @param projectId - 项目 ID
 * @param params - 查询参数
 * @returns 项目指标列表
 */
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

/**
 * 获取项目指标详情
 * @param projectId - 项目 ID
 * @param metricId - 指标 ID
 * @returns 项目指标详情
 */
export const getProjectMetricDetail = (projectId: number, metricId: number) => {
  return request.get<ProjectMetric>(
    `/api/pms/operation-projects/${projectId}/metrics/${metricId}`
  )
}

/**
 * 创建项目指标
 * @param projectId - 项目 ID
 * @param data - 项目指标请求参数
 * @returns 创建的项目指标
 */
export const createProjectMetric = (projectId: number, data: ProjectMetricRequest) => {
  return request.post<ProjectMetric>(
    `/api/pms/operation-projects/${projectId}/metrics`,
    data
  )
}

/**
 * 更新项目指标
 * @param projectId - 项目 ID
 * @param metricId - 指标 ID
 * @param data - 项目指标更新参数
 * @returns 更新后的项目指标
 */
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

/**
 * 删除项目指标
 * @param projectId - 项目 ID
 * @param metricId - 指标 ID
 * @returns 删除结果
 */
export const deleteProjectMetric = (projectId: number, metricId: number) => {
  return request.delete(`/api/pms/operation-projects/${projectId}/metrics/${metricId}`)
}

/**
 * 获取项目指标趋势
 * @param projectId - 项目 ID
 * @param metricName - 指标名称
 * @param params - 查询参数
 * @returns 项目指标趋势数据
 */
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

/**
 * 获取项目指标统计
 * @param projectId - 项目 ID
 * @returns 项目指标统计数据
 */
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

/**
 * 批量创建项目指标
 * @param projectId - 项目 ID
 * @param data - 项目指标请求参数数组
 * @returns 批量创建结果
 */
export const batchCreateProjectMetrics = (
  projectId: number,
  data: ProjectMetricRequest[]
) => {
  return request.post<{ createdCount: number }>(
    `/api/pms/operation-projects/${projectId}/metrics/batch`,
    data
  )
}

/**
 * 获取项目指标对比
 * @param projectId - 项目 ID
 * @param params - 查询参数
 * @returns 项目指标对比数据
 */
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
