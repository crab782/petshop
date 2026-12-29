import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 审批流程定义
 */
export interface ApprovalProcess {
  id: number
  name: string
  code: string
  type: 'leave' | 'expense' | 'purchase' | 'contract' | 'overtime' | 'trip' | 'other'
  typeName: string
  description?: string
  status: 'active' | 'inactive'
  nodes: ApprovalProcessNode[]
  createdAt: string
  updatedAt: string
}

/**
 * 审批流程节点
 */
export interface ApprovalProcessNode {
  id?: number
  nodeId: number
  name: string
  type: 'start' | 'approver' | 'cc' | 'end'
  approverType?: 'user' | 'role' | 'department' | 'manager'
  approverIds?: number[]
  approverNames?: string[]
  roleId?: number
  roleName?: string
  departmentId?: number
  departmentName?: string
  sort: number
  allowSelfApprove?: boolean
  serial?: boolean
}

/**
 * 审批实例
 */
export interface ApprovalInstance {
  id: number
  processId: number
  processName: string
  processCode: string
  applicantId: number
  applicantName: string
  applicantDepartment?: string
  reason: string
  content: string
  attachments?: string[]
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'withdrawn' | 'cancelled'
  currentNodeId: number
  currentNodes?: ApprovalNode[]
  createdAt: string
  updatedAt: string
  finishedAt?: string
}

/**
 * 审批节点实例
 */
export interface ApprovalNode {
  id: number
  instanceId: number
  nodeId: number
  nodeName: string
  approverId: number
  approverName: string
  approverType: string
  status: 'pending' | 'approved' | 'rejected' | 'skipped'
  opinion?: string
  operatedAt?: string
  sort: number
}

/**
 * 审批操作记录
 */
export interface ApprovalRecord {
  id: number
  instanceId: number
  nodeId: number
  nodeName: string
  operatorId: number
  operatorName: string
  action: 'approve' | 'reject' | 'withdraw' | 'assign'
  opinion?: string
  attachments?: string[]
  operatedAt: string
}

/**
 * 待办审批项
 */
export interface ApprovalTodo {
  id: number
  instanceId: number
  processName: string
  applicantName: string
  applicantDepartment?: string
  reason: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  deadline?: string
  createdAt: string
  daysElapsed: number
}

/**
 * 已办审批项
 */
export interface ApprovalDone {
  id: number
  instanceId: number
  processName: string
  applicantName: string
  action: 'approve' | 'reject'
  opinion?: string
  operatedAt: string
}

// ==================== 查询参数类型 ====================

export interface ProcessQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  keyword?: string
}

export interface InstanceQuery {
  page?: number
  pageSize?: number
  processId?: number
  applicantId?: number
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface TodoQuery {
  page?: number
  pageSize?: number
  processType?: string
  keyword?: string
  priority?: string
}

export interface DoneQuery {
  page?: number
  pageSize?: number
  processType?: string
  keyword?: string
  action?: string
  startDate?: string
  endDate?: string
}

// ==================== 响应类型 ====================

export interface ProcessListResponse {
  total: number
  data: ApprovalProcess[]
  totalPages: number
  pageSize: number
  page: number
}

export interface InstanceListResponse {
  total: number
  data: ApprovalInstance[]
  totalPages: number
  pageSize: number
  page: number
}

export interface TodoListResponse {
  total: number
  data: ApprovalTodo[]
  totalPages: number
  pageSize: number
  page: number
}

export interface DoneListResponse {
  total: number
  data: ApprovalDone[]
  totalPages: number
  pageSize: number
  page: number
}

// ==================== 流程管理 API ====================

/**
 * 获取流程列表
 * @param params 查询参数
 * @returns 流程列表和分页信息
 */
export const getProcessList = (params?: ProcessQuery) => {
  return request.get<ProcessListResponse>('/api/admin/oa/approval/processes', { params })
}

/**
 * 获取流程详情
 * @param id 流程 ID
 * @returns 流程详情
 */
export const getProcessDetail = (id: number) => {
  return request.get<ApprovalProcess>(`/api/admin/oa/approval/processes/${id}`)
}

/**
 * 创建流程
 * @param data 流程信息
 * @returns 创建后的流程
 */
export const createProcess = (data: {
  name: string
  code: string
  type: string
  description?: string
  nodes: ApprovalProcessNode[]
}) => {
  return request.post<ApprovalProcess>('/api/admin/oa/approval/processes', data)
}

/**
 * 更新流程
 * @param id 流程 ID
 * @param data 流程信息
 * @returns 更新后的流程
 */
export const updateProcess = (id: number, data: Partial<ApprovalProcess>) => {
  return request.put<ApprovalProcess>(`/api/admin/oa/approval/processes/${id}`, data)
}

/**
 * 删除流程
 * @param id 流程 ID
 */
export const deleteProcess = (id: number) => {
  return request.delete(`/api/admin/oa/approval/processes/${id}`)
}

/**
 * 启用/禁用流程
 * @param id 流程 ID
 * @param status 状态
 */
export const updateProcessStatus = (id: number, status: 'active' | 'inactive') => {
  return request.put(`/api/admin/oa/approval/processes/${id}/status`, { status })
}

// ==================== 实例管理 API ====================

/**
 * 获取实例列表
 * @param params 查询参数
 * @returns 实例列表和分页信息
 */
export const getInstanceList = (params?: InstanceQuery) => {
  return request.get<InstanceListResponse>('/api/admin/oa/approval/instances', { params })
}

/**
 * 获取实例详情
 * @param id 实例 ID
 * @returns 实例详情
 */
export const getInstanceDetail = (id: number) => {
  return request.get<ApprovalInstance>(`/api/admin/oa/approval/instances/${id}`)
}

/**
 * 创建实例
 * @param data 实例信息
 * @returns 创建后的实例
 */
export const createInstance = (data: {
  processId: number
  reason: string
  content: string
  attachments?: string[]
}) => {
  return request.post<ApprovalInstance>('/api/admin/oa/approval/instances', data)
}

/**
 * 撤回实例
 * @param id 实例 ID
 */
export const withdrawInstance = (id: number) => {
  return request.post(`/api/admin/oa/approval/instances/${id}/withdraw`)
}

/**
 * 取消实例
 * @param id 实例 ID
 */
export const cancelInstance = (id: number) => {
  return request.post(`/api/admin/oa/approval/instances/${id}/cancel`)
}

/**
 * 获取实例审批记录
 * @param instanceId 实例 ID
 * @returns 审批记录列表
 */
export const getInstanceRecords = (instanceId: number) => {
  return request.get<ApprovalRecord[]>(`/api/admin/oa/approval/instances/${instanceId}/records`)
}

// ==================== 审批操作 API ====================

/**
 * 审批通过
 * @param instanceId 实例 ID
 * @param nodeId 节点 ID
 * @param data 审批意见
 */
export const approve = (instanceId: number, nodeId: number, data: {
  opinion?: string
  attachments?: string[]
}) => {
  return request.post(`/api/admin/oa/approval/instances/${instanceId}/nodes/${nodeId}/approve`, data)
}

/**
 * 审批拒绝
 * @param instanceId 实例 ID
 * @param nodeId 节点 ID
 * @param data 拒绝意见
 */
export const reject = (instanceId: number, nodeId: number, data: {
  opinion: string
}) => {
  return request.post(`/api/admin/oa/approval/instances/${instanceId}/nodes/${nodeId}/reject`, data)
}

/**
 * 转交审批
 * @param instanceId 实例 ID
 * @param nodeId 节点 ID
 * @param data 转交信息
 */
export const assignApproval = (instanceId: number, nodeId: number, data: {
  assigneeId: number
  reason?: string
}) => {
  return request.post(`/api/admin/oa/approval/instances/${instanceId}/nodes/${nodeId}/assign`, data)
}

// ==================== 待办已办 API ====================

/**
 * 获取待办审批列表
 * @param params 查询参数
 * @returns 待办审批列表和分页信息
 */
export const getTodoList = (params?: TodoQuery) => {
  return request.get<TodoListResponse>('/api/admin/oa/approval/todos', { params })
}

/**
 * 获取已办审批列表
 * @param params 查询参数
 * @returns 已办审批列表和分页信息
 */
export const getDoneList = (params?: DoneQuery) => {
  return request.get<DoneListResponse>('/api/admin/oa/approval/dones', { params })
}

/**
 * 获取待办数量
 * @returns 待办数量
 */
export const getTodoCount = () => {
  return request.get<number>('/api/admin/oa/approval/todos/count')
}
