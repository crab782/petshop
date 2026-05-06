import { get, post } from '@/utils/request'

/**
 * 工作流定义
 */
export interface WorkflowDefinition {
  /** 工作流 ID */
  id: string
  /** 工作流名称 */
  name: string
  /** 工作流编码 */
  code: string
  /** 工作流描述 */
  description?: string
  /** 工作流版本 */
  version: number
  /** 工作流状态：draft/active/suspended */
  status: 'draft' | 'active' | 'suspended'
  /** 流程定义数据（JSON） */
  definitionData: string
  /** 创建人 ID */
  createdBy: string
  /** 创建人姓名 */
  creatorName: string
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

/**
 * 工作流节点定义
 */
export interface WorkflowNode {
  /** 节点 ID */
  id: string
  /** 节点名称 */
  name: string
  /** 节点类型：start/end/task/approval/condition/parallel */
  type: 'start' | 'end' | 'task' | 'approval' | 'condition' | 'parallel'
  /** 节点配置 */
  config?: Record<string, any>
  /** 前置节点 ID 列表 */
  previousNodes: string[]
  /** 后置节点 ID 列表 */
  nextNodes: string[]
}

/**
 * 工作流实例
 */
export interface WorkflowInstance {
  /** 实例 ID */
  id: string
  /** 工作流定义 ID */
  workflowId: string
  /** 工作流名称 */
  workflowName: string
  /** 实例标题 */
  title: string
  /** 业务数据 */
  businessData?: Record<string, any>
  /** 当前节点 ID */
  currentNodeId?: string
  /** 当前节点名称 */
  currentnodeName?: string
  /** 实例状态：running/completed/terminated/cancelled */
  status: 'running' | 'completed' | 'terminated' | 'cancelled'
  /** 发起人 ID */
  startedBy: string
  /** 发起人姓名 */
  starterName: string
  /** 开始时间 */
  startedAt: string
  /** 结束时间 */
  endedAt?: string
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

/**
 * 工作流任务
 */
export interface WorkflowTask {
  /** 任务 ID */
  id: string
  /** 任务标题 */
  title: string
  /** 任务描述 */
  description?: string
  /** 工作流实例 ID */
  instanceId: string
  /** 工作流 ID */
  workflowId: string
  /** 工作流名称 */
  workflowName: string
  /** 节点 ID */
  nodeId: string
  /** 节点名称 */
  nodeName: string
  /** 任务状态：pending/processing/completed/overdue */
  status: 'pending' | 'processing' | 'completed' | 'overdue'
  /** 处理人 ID */
  assigneeId?: string
  /** 处理人姓名 */
  assigneeName?: string
  /** 候选人 ID 列表 */
  candidateIds: string[]
  /** 任务数据 */
  taskData?: Record<string, any>
  /** 截止时间 */
  dueAt?: string
  /** 完成时间 */
  completedAt?: string
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

/**
 * 工作流列表请求参数
 */
export interface WorkflowListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 状态筛选 */
  status?: 'draft' | 'active' | 'suspended'
  /** 名称搜索 */
  keyword?: string
}

/**
 * 工作流列表响应
 */
export interface WorkflowListResponse {
  /** 工作流列表 */
  list: WorkflowDefinition[]
  /** 总数 */
  total: number
}

/**
 * 流程实例列表请求参数
 */
export interface WorkflowInstanceListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 工作流 ID */
  workflowId?: string
  /** 状态筛选 */
  status?: 'running' | 'completed' | 'terminated' | 'cancelled'
  /** 发起人 ID */
  startedBy?: string
  /** 开始时间 */
  startDate?: string
  /** 结束时间 */
  endDate?: string
}

/**
 * 流程实例列表响应
 */
export interface WorkflowInstanceListResponse {
  /** 实例列表 */
  list: WorkflowInstance[]
  /** 总数 */
  total: number
}

/**
 * 任务列表请求参数
 */
export interface WorkflowTaskListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 工作流 ID */
  workflowId?: string
  /** 实例 ID */
  instanceId?: string
  /** 处理人 ID */
  assigneeId?: string
  /** 状态筛选 */
  status?: 'pending' | 'processing' | 'completed' | 'overdue'
  /** 节点 ID */
  nodeId?: string
}

/**
 * 任务列表响应
 */
export interface WorkflowTaskListResponse {
  /** 任务列表 */
  list: WorkflowTask[]
  /** 总数 */
  total: number
}

/**
 * 任务统计数据
 */
export interface TaskStatistics {
  /** 待办任务数 */
  pendingCount: number
  /** 处理中任务数 */
  processingCount: number
  /** 已完成任务数 */
  completedCount: number
  /** 逾期任务数 */
  overdueCount: number
  /** 总任务数 */
  totalCount: number
}

/**
 * 获取工作流列表
 */
export function getWorkflowList(params?: WorkflowListParams) {
  return get<WorkflowListResponse>('/api/admin/workflow/definitions', params)
}

/**
 * 获取工作流详情
 */
export function getWorkflowDetail(id: string) {
  return get<WorkflowDefinition>(`/api/admin/workflow/definitions/${id}`)
}

/**
 * 创建工作流
 */
export function createWorkflow(data: {
  name: string
  code: string
  description?: string
  definitionData: string
}) {
  return post<WorkflowDefinition>('/api/admin/workflow/definitions', data)
}

/**
 * 更新工作流
 */
export function updateWorkflow(
  id: string,
  data: {
    name?: string
    description?: string
    definitionData?: string
  }
) {
  return post<WorkflowDefinition>(`/api/admin/workflow/definitions/${id}`, data)
}

/**
 * 删除工作流
 */
export function deleteWorkflow(id: string) {
  return post(`/api/admin/workflow/definitions/${id}/delete`)
}

/**
 * 发布工作流
 */
export function publishWorkflow(id: string) {
  return post(`/api/admin/workflow/definitions/${id}/publish`)
}

/**
 * 暂停工作流
 */
export function suspendWorkflow(id: string) {
  return post(`/api/admin/workflow/definitions/${id}/suspend`)
}

/**
 * 恢复工作流
 */
export function resumeWorkflow(id: string) {
  return post(`/api/admin/workflow/definitions/${id}/resume`)
}

/**
 * 获取流程实例列表
 */
export function getWorkflowInstances(params?: WorkflowInstanceListParams) {
  return get<WorkflowInstanceListResponse>('/api/admin/workflow/instances', params)
}

/**
 * 获取流程实例详情
 */
export function getWorkflowInstanceDetail(id: string) {
  return get<WorkflowInstance>(`/api/admin/workflow/instances/${id}`)
}

/**
 * 启动流程实例
 */
export function startWorkflowInstance(data: {
  workflowId: string
  title: string
  businessData?: Record<string, any>
}) {
  return post<WorkflowInstance>('/api/admin/workflow/instances/start', data)
}

/**
 * 终止流程实例
 */
export function terminateWorkflowInstance(id: string, reason?: string) {
  return post(`/api/admin/workflow/instances/${id}/terminate`, { reason })
}

/**
 * 取消流程实例
 */
export function cancelWorkflowInstance(id: string, reason?: string) {
  return post(`/api/admin/workflow/instances/${id}/cancel`, { reason })
}

/**
 * 获取任务列表
 */
export function getWorkflowTasks(params?: WorkflowTaskListParams) {
  return get<WorkflowTaskListResponse>('/api/admin/workflow/tasks', params)
}

/**
 * 获取任务详情
 */
export function getTaskDetail(id: string) {
  return get<WorkflowTask>(`/api/admin/workflow/tasks/${id}`)
}

/**
 * 领取任务
 */
export function claimTask(id: string) {
  return post(`/api/admin/workflow/tasks/${id}/claim`)
}

/**
 * 完成任务
 */
export function completeTask(
  id: string,
  data: {
    taskData?: Record<string, any>
    comment?: string
    nextNodeId?: string
  }
) {
  return post(`/api/admin/workflow/tasks/${id}/complete`, data)
}

/**
 * 退回任务
 */
export function rollbackTask(
  id: string,
  data: {
    targetNodeId: string
    comment?: string
  }
) {
  return post(`/api/admin/workflow/tasks/${id}/rollback`, data)
}

/**
 * 转办任务
 */
export function delegateTask(
  id: string,
  data: {
    targetUserId: string
    comment?: string
  }
) {
  return post(`/api/admin/workflow/tasks/${id}/delegate`, data)
}

/**
 * 获取任务统计
 */
export function getTaskStatistics() {
  return get<TaskStatistics>('/api/admin/workflow/tasks/statistics')
}
