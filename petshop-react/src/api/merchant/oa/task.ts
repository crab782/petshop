import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 任务优先级
 */
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

/**
 * 任务状态
 */
export type TaskStatus = 'todo' | 'in_progress' | 'pending_review' | 'completed' | 'cancelled' | 'paused'

/**
 * 任务类型
 */
export type TaskType = 'daily' | 'project' | 'temporary' | 'meeting' | 'document' | 'other'

/**
 * 任务信息
 */
export interface Task {
  id: number
  title: string
  description?: string
  type: TaskType
  typeName: string
  priority: TaskPriority
  priorityName: string
  status: TaskStatus
  statusName: string
  creatorId: number
  creatorName: string
  creatorDepartment?: string
  assigneeId: number
  assigneeName: string
  assigneeDepartment?: string
  reviewerId?: number
  reviewerName?: string
  parentId?: number
  parentTitle?: string
  subTasks?: Task[]
  progress: number
  startDate?: string
  dueDate: string
  completedAt?: string
  estimatedHours?: number
  actualHours?: number
  tags?: string[]
  attachments?: TaskAttachment[]
  createdAt: string
  updatedAt: string
}

/**
 * 任务附件
 */
export interface TaskAttachment {
  id: number
  name: string
  url: string
  size: number
  type: string
  uploadedAt: string
}

/**
 * 任务日志
 */
export interface TaskLog {
  id: number
  taskId: number
  operatorId: number
  operatorName: string
  action: 'create' | 'update' | 'assign' | 'progress' | 'complete' | 'cancel' | 'pause' | 'resume'
  actionName: string
  content?: string
  oldValue?: string
  newValue?: string
  createdAt: string
}

/**
 * 任务评论
 */
export interface TaskComment {
  id: number
  taskId: number
  authorId: number
  authorName: string
  authorDepartment?: string
  content: string
  parentId?: number
  replies?: TaskComment[]
  attachments?: TaskAttachment[]
  createdAt: string
  updatedAt?: string
}

/**
 * 任务统计
 */
export interface TaskStats {
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  todoTasks: number
  overdueTasks: number
  completionRate: number
  onTimeRate: number
  avgCompletionHours: number
  priorityDistribution: {
    priority: string
    priorityName: string
    count: number
    percentage: number
  }[]
  statusDistribution: {
    status: string
    statusName: string
    count: number
    percentage: number
  }[]
  typeDistribution: {
    type: string
    typeName: string
    count: number
    percentage: number
  }[]
  departmentStats: {
    departmentId: number
    departmentName: string
    totalTasks: number
    completedTasks: number
    completionRate: number
  }[]
  memberStats: {
    memberId: number
    memberName: string
    totalTasks: number
    completedTasks: number
    inProgressTasks: number
    completionRate: number
  }[]
}

/**
 * 任务概览
 */
export interface TaskOverview {
  myTasks: {
    total: number
    todo: number
    inProgress: number
    pendingReview: number
    overdue: number
  }
  createdTasks: {
    total: number
    completed: number
    inProgress: number
  }
  reviewedTasks: {
    total: number
    pending: number
    approved: number
    rejected: number
  }
}

// ==================== 查询参数类型 ====================

export interface TaskQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  priority?: string
  assigneeId?: number
  creatorId?: number
  reviewerId?: number
  departmentId?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface TaskLogQuery {
  page?: number
  pageSize?: number
  action?: string
  startDate?: string
  endDate?: string
}

export interface TaskCommentQuery {
  page?: number
  pageSize?: number
}

export interface TaskListParams {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  priority?: string
  assigneeId?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface TaskCreateData {
  title: string
  description?: string
  type: string
  priority: string
  assigneeId: number
  reviewerId?: number
  startDate?: string
  dueDate: string
  estimatedHours?: number
  tags?: string[]
  attachments?: { name: string; url: string; size: number; type: string }[]
}

export interface TaskUpdateData {
  title?: string
  description?: string
  type?: string
  priority?: string
  status?: TaskStatus
  assigneeId?: number
  reviewerId?: number
  startDate?: string
  dueDate?: string
  estimatedHours?: number
  progress?: number
  tags?: string[]
}

export interface TaskProgressData {
  progress: number
  comment?: string
}

// ==================== 响应类型 ====================

export interface TaskListResponse {
  total: number
  data: Task[]
  totalPages: number
  pageSize: number
  page: number
}

export interface TaskLogListResponse {
  total: number
  data: TaskLog[]
  totalPages: number
  pageSize: number
  page: number
}

export interface TaskCommentListResponse {
  total: number
  data: TaskComment[]
  totalPages: number
  pageSize: number
  page: number
}

// ==================== 任务管理 API ====================

/**
 * 创建任务
 * @param data 任务信息
 * @returns 创建后的任务
 */
export const createTask = (data: TaskCreateData) => {
  return request.post<Task>('/api/merchant/oa/tasks', data)
}

/**
 * 获取任务列表
 * @param params 查询参数
 * @returns 任务列表和分页信息
 */
export const getTaskList = (params?: TaskListParams) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks', { params })
}

/**
 * 获取任务详情
 * @param id 任务 ID
 * @returns 任务详情
 */
export const getTaskDetail = (id: number) => {
  return request.get<Task>(`/api/merchant/oa/tasks/${id}`)
}

/**
 * 更新任务
 * @param id 任务 ID
 * @param data 任务信息
 * @returns 更新后的任务
 */
export const updateTask = (id: number, data: TaskUpdateData) => {
  return request.put<Task>(`/api/merchant/oa/tasks/${id}`, data)
}

/**
 * 删除任务
 * @param id 任务 ID
 * @returns 操作结果
 */
export const deleteTask = (id: number) => {
  return request.delete(`/api/merchant/oa/tasks/${id}`)
}

/**
 * 取消任务
 * @param id 任务 ID
 * @returns 操作结果
 */
export const cancelTask = (id: number) => {
  return request.post(`/api/merchant/oa/tasks/${id}/cancel`)
}

/**
 * 完成任务
 * @param id 任务 ID
 * @returns 操作结果
 */
export const completeTask = (id: number) => {
  return request.post(`/api/merchant/oa/tasks/${id}/complete`)
}

/**
 * 暂停任务
 * @param id 任务 ID
 * @returns 操作结果
 */
export const pauseTask = (id: number) => {
  return request.post(`/api/merchant/oa/tasks/${id}/pause`)
}

/**
 * 恢复任务
 * @param id 任务 ID
 * @returns 操作结果
 */
export const resumeTask = (id: number) => {
  return request.post(`/api/merchant/oa/tasks/${id}/resume`)
}

/**
 * 更新任务进度
 * @param id 任务 ID
 * @param data 进度信息
 * @returns 操作结果
 */
export const updateTaskProgress = (id: number, data: TaskProgressData) => {
  return request.post(`/api/merchant/oa/tasks/${id}/progress`, data)
}

/**
 * 获取我的任务列表
 * @param params 查询参数
 * @returns 任务列表
 */
export const getMyTasks = (params?: TaskListParams) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks/my', { params })
}

/**
 * 获取我创建的任务列表
 * @param params 查询参数
 * @returns 任务列表
 */
export const getCreatedTasks = (params?: TaskListParams) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks/created', { params })
}

/**
 * 获取我分配的任务列表
 * @param params 查询参数
 * @returns 任务列表
 */
export const getAssignedTasks = (params?: TaskListParams) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks/assigned', { params })
}

/**
 * 获取待我审核的任务列表
 * @param params 查询参数
 * @returns 任务列表
 */
export const getPendingReviewTasks = (params?: TaskListParams) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks/pending-review', { params })
}

/**
 * 获取即将到期的任务
 * @param days 提前多少天
 * @returns 任务列表
 */
export const getExpiringTasks = (days: number = 3) => {
  return request.get<Task[]>('/api/merchant/oa/tasks/expiring', {
    params: { days }
  })
}

/**
 * 获取逾期的任务
 * @param params 查询参数
 * @returns 任务列表
 */
export const getOverdueTasks = (params?: TaskListParams) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks/overdue', { params })
}

// ==================== 任务评论 API ====================

/**
 * 添加任务评论
 * @param taskId 任务 ID
 * @param data 评论内容
 * @returns 创建后的评论
 */
export const addTaskComment = (taskId: number, data: { content: string; attachments?: string[] }) => {
  return request.post<TaskComment>(`/api/merchant/oa/tasks/${taskId}/comments`, data)
}

/**
 * 获取任务评论列表
 * @param taskId 任务 ID
 * @param params 查询参数
 * @returns 评论列表
 */
export const getTaskComments = (taskId: number, params?: TaskCommentQuery) => {
  return request.get<TaskCommentListResponse>(`/api/merchant/oa/tasks/${taskId}/comments`, { params })
}

/**
 * 更新任务评论
 * @param taskId 任务 ID
 * @param commentId 评论 ID
 * @param data 评论内容
 * @returns 更新后的评论
 */
export const updateTaskComment = (taskId: number, commentId: number, data: { content: string }) => {
  return request.put(`/api/merchant/oa/tasks/${taskId}/comments/${commentId}`, data)
}

/**
 * 删除任务评论
 * @param taskId 任务 ID
 * @param commentId 评论 ID
 * @returns 操作结果
 */
export const deleteTaskComment = (taskId: number, commentId: number) => {
  return request.delete(`/api/merchant/oa/tasks/${taskId}/comments/${commentId}`)
}

// ==================== 任务日志 API ====================

/**
 * 获取任务日志列表
 * @param taskId 任务 ID
 * @param params 查询参数
 * @returns 日志列表
 */
export const getTaskLogs = (taskId: number, params?: TaskLogQuery) => {
  return request.get<TaskLogListResponse>(`/api/merchant/oa/tasks/${taskId}/logs`, { params })
}

// ==================== 任务统计 API ====================

/**
 * 获取任务统计概览
 * @returns 统计概览数据
 */
export const getTaskOverview = () => {
  return request.get<TaskOverview>('/api/merchant/oa/tasks/overview')
}

/**
 * 获取任务统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getTaskStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<TaskStats>('/api/merchant/oa/tasks/stats', { params })
}

/**
 * 获取部门任务统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getDepartmentTaskStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<TaskStats>('/api/merchant/oa/tasks/stats/departments', { params })
}

/**
 * 获取成员任务统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getMemberTaskStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<TaskStats>('/api/merchant/oa/tasks/stats/members', { params })
}
