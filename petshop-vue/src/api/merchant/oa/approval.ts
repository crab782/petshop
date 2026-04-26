import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 审批流程类型
 */
export type ApprovalProcessType = 'leave' | 'expense' | 'purchase' | 'contract' | 'overtime' | 'trip' | 'other'

/**
 * 审批流程定义
 */
export interface ApprovalProcess {
  id: number
  name: string
  code: string
  type: ApprovalProcessType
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
  attachments?: string[]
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

export interface ApprovalListParams {
  page?: number
  pageSize?: number
  status?: string
  processType?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface ApprovalCreateData {
  processId: number
  reason: string
  content: string
  attachments?: string[]
}

export interface ApprovalActionData {
  opinion?: string
  attachments?: string[]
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

export interface ApprovalDetailResponse {
  instance: ApprovalInstance
  records: ApprovalRecord[]
  nodes: ApprovalNode[]
}

// ==================== 审批流程 API ====================

/**
 * 获取可用审批流程列表
 * @param params 查询参数
 * @returns 审批流程列表
 */
export const getProcessList = (params?: ProcessQuery) => {
  return request.get<ProcessListResponse>('/api/merchant/oa/approval-processes', { params })
}

/**
 * 获取审批流程详情
 * @param id 流程 ID
 * @returns 流程详情
 */
export const getProcessDetail = (id: number) => {
  return request.get<ApprovalProcess>(`/api/merchant/oa/approval-processes/${id}`)
}

// ==================== 审批实例 API ====================

/**
 * 创建审批申请
 * @param data 申请信息
 * @returns 创建后的审批实例
 */
export const createApproval = (data: ApprovalCreateData) => {
  return request.post<ApprovalInstance>('/api/merchant/oa/approvals', data)
}

/**
 * 获取审批列表
 * @param params 查询参数
 * @returns 审批列表和分页信息
 */
export const getApprovalList = (params?: ApprovalListParams) => {
  return request.get<InstanceListResponse>('/api/merchant/oa/approvals', { params })
}

/**
 * 获取审批详情
 * @param id 审批 ID
 * @returns 审批详情
 */
export const getApprovalDetail = (id: number) => {
  return request.get<ApprovalDetailResponse>(`/api/merchant/oa/approvals/${id}`)
}

/**
 * 获取我的审批列表
 * @param params 查询参数
 * @returns 审批列表
 */
export const getMyApprovals = (params?: ApprovalListParams) => {
  return request.get<InstanceListResponse>('/api/merchant/oa/approvals/my', { params })
}

/**
 * 获取待我审批的列表
 * @param params 查询参数
 * @returns 待办审批列表
 */
export const getPendingApprovals = (params?: TodoQuery) => {
  return request.get<TodoListResponse>('/api/merchant/oa/approvals/pending', { params })
}

/**
 * 获取我待办的审批
 * @param params 查询参数
 * @returns 待办审批列表
 */
export const getMyTodos = (params?: TodoQuery) => {
  return request.get<TodoListResponse>('/api/merchant/oa/approvals/my-todos', { params })
}

/**
 * 获取我已办的审批
 * @param params 查询参数
 * @returns 已办审批列表
 */
export const getMyDones = (params?: DoneQuery) => {
  return request.get<DoneListResponse>('/api/merchant/oa/approvals/my-dones', { params })
}

/**
 * 审批通过
 * @param id 审批 ID
 * @param data 审批意见
 * @returns 操作结果
 */
export const approve = (id: number, data?: ApprovalActionData) => {
  return request.post(`/api/merchant/oa/approvals/${id}/approve`, data)
}

/**
 * 审批拒绝
 * @param id 审批 ID
 * @param data 拒绝原因
 * @returns 操作结果
 */
export const reject = (id: number, data?: ApprovalActionData) => {
  return request.post(`/api/merchant/oa/approvals/${id}/reject`, data)
}

/**
 * 撤回审批
 * @param id 审批 ID
 * @returns 操作结果
 */
export const withdraw = (id: number) => {
  return request.post(`/api/merchant/oa/approvals/${id}/withdraw`)
}

/**
 * 取消审批
 * @param id 审批 ID
 * @returns 操作结果
 */
export const cancelApproval = (id: number) => {
  return request.delete(`/api/merchant/oa/approvals/${id}`)
}

/**
 * 获取审批操作记录
 * @param id 审批 ID
 * @returns 操作记录列表
 */
export const getApprovalRecords = (id: number) => {
  return request.get<ApprovalRecord[]>(`/api/merchant/oa/approvals/${id}/records`)
}
