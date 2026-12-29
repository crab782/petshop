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
 * 获取任务列表
 * @param params 查询参数
 * @returns 任务列表和分页信息
 */
export const getTaskList = (params?: TaskQuery) => {
  return request.get<TaskListResponse>('/api/admin/oa/tasks', { params })
}

/**
 * 获取任务详情
 * @param id 任务 ID
 * @returns 任务详情
 */
export const getTaskDetail = (id: number) => {
  return request.get<Task>(`/api/admin/oa/tasks/${id}`)
}

/**
 * 创建任务
 * @param data 任务信息
 * @returns 创建后的任务
 */
export const createTask = (data: {
  title: string
  description?: string
  type?: string
  priority: string
  assigneeId: number
  dueDate: string
  startDate?: string
  estimatedHours?: number
  tags?: string[]
  attachments?: { name: string; url: string; size: number; type: string }[]
}) => {
  return request.post<Task>('/api/admin/oa/tasks', data)
}

/**
 * 更新任务
 * @param id 任务 ID
 * @param data 任务信息
 * @returns 更新后的任务
 */
export const updateTask = (id: number, data: Partial<Task>) => {
  return request.put<Task>(`/api/admin/oa/tasks/${id}`, data)
}

/**
 * 删除任务
 * @param id 任务 ID
 */
export const deleteTask = (id: number) => {
  return request.delete(`/api/admin/oa/tasks/${id}`)
}

/**
 * 分配任务
 * @param id 任务 ID
 * @param assigneeId 执行人 ID
 */
export const assignTask = (id: number, assigneeId: number) => {
  return request.put(`/api/admin/oa/tasks/${id}/assign`, { assigneeId })
}

/**
 * 更新任务进度
 * @param id 任务 ID
 * @param progress 进度 (0-100)
 */
export const updateProgress = (id: number, progress: number) => {
  return request.put<Task>(`/api/admin/oa/tasks/${id}/progress`, { progress })
}

/**
 * 完成任务
 * @param id 任务 ID
 * @param data 完成信息
 */
export const completeTask = (id: number, data?: {
  actualHours?: number
  summary?: string
}) => {
  return request.post<Task>(`/api/admin/oa/tasks/${id}/complete`, data)
}

/**
 * 暂停任务
 * @param id 任务 ID
 * @param reason 暂停原因
 */
export const pauseTask = (id: number, reason: string) => {
  return request.post(`/api/admin/oa/tasks/${id}/pause`, { reason })
}

/**
 * 恢复任务
 * @param id 任务 ID
 */
export const resumeTask = (id: number) => {
  return request.post(`/api/admin/oa/tasks/${id}/resume`)
}

/**
 * 取消任务
 * @param id 任务 ID
 * @param reason 取消原因
 */
export const cancelTask = (id: number, reason: string) => {
  return request.post(`/api/admin/oa/tasks/${id}/cancel`, { reason })
}

/**
 * 提交审核
 * @param id 任务 ID
 * @param reviewerId 审核人 ID
 */
export const submitForReview = (id: number, reviewerId: number) => {
  return request.post(`/api/admin/oa/tasks/${id}/review`, { reviewerId })
}

/**
 * 审核任务
 * @param id 任务 ID
 * @param approved 是否通过
 * @param opinion 审核意见
 */
export const reviewTask = (id: number, approved: boolean, opinion?: string) => {
  return request.post(`/api/admin/oa/tasks/${id}/review-result`, { approved, opinion })
}

// ==================== 我的任务 API ====================

/**
 * 获取我的任务列表
 * @param params 查询参数
 * @returns 任务列表和分页信息
 */
export const getMyTasks = (params?: TaskQuery) => {
  return request.get<TaskListResponse>('/api/admin/oa/tasks/my', { params })
}

/**
 * 获取我创建的任务
 * @param params 查询参数
 * @returns 任务列表和分页信息
 */
export const getCreatedTasks = (params?: TaskQuery) => {
  return request.get<TaskListResponse>('/api/admin/oa/tasks/created', { params })
}

/**
 * 获取待我审核的任务
 * @param params 查询参数
 * @returns 任务列表和分页信息
 */
export const getTasksToReview = (params?: TaskQuery) => {
  return request.get<TaskListResponse>('/api/admin/oa/tasks/to-review', { params })
}

/**
 * 获取任务概览
 * @returns 任务概览数据
 */
export const getTaskOverview = () => {
  return request.get<TaskOverview>('/api/admin/oa/tasks/overview')
}

// ==================== 任务日志 API ====================

/**
 * 获取任务日志
 * @param taskId 任务 ID
 * @param params 查询参数
 * @returns 任务日志列表
 */
export const getTaskLogs = (taskId: number, params?: TaskLogQuery) => {
  return request.get<TaskLogListResponse>(`/api/admin/oa/tasks/${taskId}/logs`, { params })
}

// ==================== 任务评论 API ====================

/**
 * 获取任务评论
 * @param taskId 任务 ID
 * @param params 查询参数
 * @returns 评论列表
 */
export const getTaskComments = (taskId: number, params?: TaskCommentQuery) => {
  return request.get<TaskCommentListResponse>(`/api/admin/oa/tasks/${taskId}/comments`, { params })
}

/**
 * 添加评论
 * @param taskId 任务 ID
 * @param content 评论内容
 * @param parentId 父评论 ID
 */
export const addComment = (taskId: number, content: string, parentId?: number) => {
  return request.post<TaskComment>(`/api/admin/oa/tasks/${taskId}/comments`, { content, parentId })
}

/**
 * 更新评论
 * @param taskId 任务 ID
 * @param commentId 评论 ID
 * @param content 评论内容
 */
export const updateComment = (taskId: number, commentId: number, content: string) => {
  return request.put(`/api/admin/oa/tasks/${taskId}/comments/${commentId}`, { content })
}

/**
 * 删除评论
 * @param taskId 任务 ID
 * @param commentId 评论 ID
 */
export const deleteComment = (taskId: number, commentId: number) => {
  return request.delete(`/api/admin/oa/tasks/${taskId}/comments/${commentId}`)
}

// ==================== 任务统计 API ====================

/**
 * 获取任务统计
 * @returns 任务统计数据
 */
export const getTaskStats = () => {
  return request.get<TaskStats>('/api/admin/oa/tasks/stats')
}

/**
 * 获取部门任务统计
 * @param departmentId 部门 ID
 * @returns 任务统计数据
 */
export const getDepartmentStats = (departmentId: number) => {
  return request.get<TaskStats>(`/api/admin/oa/tasks/stats/department/${departmentId}`)
}

/**
 * 获取成员任务统计
 * @param memberId 成员 ID
 * @returns 任务统计数据
 */
export const getMemberStats = (memberId: number) => {
  return request.get<TaskStats>(`/api/admin/oa/tasks/stats/member/${memberId}`)
}

/**
 * 批量分配任务
 * @param taskIds 任务 ID 列表
 * @param assigneeId 执行人 ID
 */
export const batchAssign = (taskIds: number[], assigneeId: number) => {
  return request.post('/api/admin/oa/tasks/batch-assign', { taskIds, assigneeId })
}

/**
 * 批量完成任务
 * @param taskIds 任务 ID 列表
 */
export const batchComplete = (taskIds: number[]) => {
  return request.post('/api/admin/oa/tasks/batch-complete', { taskIds })
}

export const getMyTask = (taskId: number) => {
  return request.get<Task>(`/api/admin/oa/tasks/my/${taskId}`)
}
