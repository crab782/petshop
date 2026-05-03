import request from './request'

// ==================== 流程审批相关类型和接口 ====================

export interface Approval {
  id: number
  name: string
  type: 'leave' | 'expense' | 'purchase' | 'contract' | 'other'
  typeName: string
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'withdrawn'
  applicantId: number
  applicantName: string
  reason: string
  attachments?: string[]
  currentNodeId: number
  createdAt: string
  updatedAt: string
}

export interface ApprovalNode {
  id: number
  nodeId: number
  nodeName: string
  approverId: number
  approverName: string
  status: 'pending' | 'approved' | 'rejected'
  opinion?: string
  operatedAt?: string
}

export interface ApprovalRecord {
  id: number
  approvalId: number
  nodeId: number
  nodeName: string
  operatorId: number
  operatorName: string
  action: 'approve' | 'reject' | 'withdraw'
  opinion?: string
  operatedAt: string
}

export interface ApprovalQuery {
  page: number
  pageSize: number
  type?: string
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface ApprovalListResponse {
  list: Approval[]
  total: number
  page: number
  pageSize: number
}

export interface CreateApprovalData {
  type: string
  name: string
  reason: string
  attachments?: string[]
  nodes: { approverId: number }[]
}

export const getApprovals = (query: ApprovalQuery) => {
  return request.get<ApprovalListResponse>('/api/merchant/oa/approvals', { params: query })
}

export const getApprovalById = (id: number) => {
  return request.get<Approval>(`/api/merchant/oa/approvals/${id}`)
}

export const createApproval = (data: CreateApprovalData) => {
  return request.post<Approval>('/api/merchant/oa/approvals', data)
}

export const approveApproval = (id: number, approved: boolean, opinion?: string) => {
  return request.post<Approval>(`/api/merchant/oa/approvals/${id}/approve`, { approved, opinion })
}

export const withdrawApproval = (id: number) => {
  return request.post<Approval>(`/api/merchant/oa/approvals/${id}/withdraw`)
}

export const getApprovalRecords = (approvalId: number) => {
  return request.get<ApprovalRecord[]>(`/api/merchant/oa/approvals/${approvalId}/records`)
}

// ==================== 公文管理相关类型和接口 ====================

export interface Document {
  id: number
  title: string
  type: 'notice' | 'announcement' | 'policy' | 'report' | 'other'
  typeName: string
  status: 'draft' | 'published' | 'archived'
  content: string
  publisherId: number
  publisherName: string
  readCount: number
  readScope?: number[]
  createdAt: string
  publishedAt?: string
}

export interface DocumentReadRecord {
  id: number
  documentId: number
  readerId: number
  readerName: string
  readAt: string
}

export interface DocumentQuery {
  page: number
  pageSize: number
  type?: string
  status?: string
  keyword?: string
}

export interface DocumentListResponse {
  list: Document[]
  total: number
  page: number
  pageSize: number
}

export interface CreateDocumentData {
  title: string
  type: string
  content: string
  readScope?: number[]
}

export const getDocuments = (query: DocumentQuery) => {
  return request.get<DocumentListResponse>('/api/merchant/oa/documents', { params: query })
}

export const getDocumentById = (id: number) => {
  return request.get<Document>(`/api/merchant/oa/documents/${id}`)
}

export const createDocument = (data: CreateDocumentData) => {
  return request.post<Document>('/api/merchant/oa/documents', data)
}

export const updateDocument = (id: number, data: Partial<Document>) => {
  return request.put<Document>(`/api/merchant/oa/documents/${id}`, data)
}

export const deleteDocument = (id: number) => {
  return request.delete(`/api/merchant/oa/documents/${id}`)
}

export const publishDocument = (id: number) => {
  return request.post<Document>(`/api/merchant/oa/documents/${id}/publish`)
}

export const markDocumentAsRead = (id: number) => {
  return request.post(`/api/merchant/oa/documents/${id}/read`)
}

export const getDocumentReadRecords = (id: number) => {
  return request.get<DocumentReadRecord[]>(`/api/merchant/oa/documents/${id}/reads`)
}

// ==================== 会议管理相关类型和接口 ====================

export interface Meeting {
  id: number
  theme: string
  content?: string
  location: string
  startTime: string
  endTime: string
  organizerId: number
  organizerName: string
  participantIds: number[]
  participantNames: string[]
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  summary?: string
  createdAt: string
}

export interface MeetingQuery {
  page: number
  pageSize: number
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface MeetingListResponse {
  list: Meeting[]
  total: number
  page: number
  pageSize: number
}

export interface CreateMeetingData {
  theme: string
  content?: string
  location: string
  startTime: string
  endTime: string
  participantIds: number[]
}

export const getMeetings = (query: MeetingQuery) => {
  return request.get<MeetingListResponse>('/api/merchant/oa/meetings', { params: query })
}

export const getMeetingById = (id: number) => {
  return request.get<Meeting>(`/api/merchant/oa/meetings/${id}`)
}

export const createMeeting = (data: CreateMeetingData) => {
  return request.post<Meeting>('/api/merchant/oa/meetings', data)
}

export const updateMeeting = (id: number, data: Partial<Meeting>) => {
  return request.put<Meeting>(`/api/merchant/oa/meetings/${id}`, data)
}

export const cancelMeeting = (id: number) => {
  return request.post<Meeting>(`/api/merchant/oa/meetings/${id}/cancel`)
}

export const updateMeetingSummary = (id: number, summary: string) => {
  return request.put<Meeting>(`/api/merchant/oa/meetings/${id}/summary`, { summary })
}

// ==================== 任务管理相关类型和接口 ====================

export interface Task {
  id: number
  title: string
  description?: string
  assigneeId: number
  assigneeName: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  priorityName: string
  status: 'todo' | 'in_progress' | 'completed' | 'cancelled'
  statusName: string
  dueDate: string
  progress: number
  creatorId: number
  creatorName: string
  createdAt: string
  completedAt?: string
}

export interface TaskLog {
  id: number
  taskId: number
  operatorId: number
  operatorName: string
  action: string
  content?: string
  createdAt: string
}

export interface TaskQuery {
  page: number
  pageSize: number
  status?: string
  priority?: string
  assigneeId?: number
  keyword?: string
}

export interface TaskListResponse {
  list: Task[]
  total: number
  page: number
  pageSize: number
}

export interface CreateTaskData {
  title: string
  description?: string
  assigneeId: number
  priority: string
  dueDate: string
}

export const getTasks = (query: TaskQuery) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks', { params: query })
}

export const getTaskById = (id: number) => {
  return request.get<Task>(`/api/merchant/oa/tasks/${id}`)
}

export const createTask = (data: CreateTaskData) => {
  return request.post<Task>('/api/merchant/oa/tasks', data)
}

export const updateTask = (id: number, data: Partial<Task>) => {
  return request.put<Task>(`/api/merchant/oa/tasks/${id}`, data)
}

export const updateTaskProgress = (id: number, progress: number) => {
  return request.put<Task>(`/api/merchant/oa/tasks/${id}/progress`, { progress })
}

export const completeTask = (id: number) => {
  return request.post<Task>(`/api/merchant/oa/tasks/${id}/complete`)
}

export const cancelTask = (id: number) => {
  return request.post<Task>(`/api/merchant/oa/tasks/${id}/cancel`)
}

export const getTaskLogs = (taskId: number) => {
  return request.get<TaskLog[]>(`/api/merchant/oa/tasks/${taskId}/logs`)
}

// ==================== 资料管理相关类型和接口 ====================

export interface Material {
  id: number
  title: string
  category: 'document' | 'image' | 'video' | 'audio' | 'other'
  categoryName: string
  fileSize: number
  fileName: string
  fileUrl: string
  uploaderId: number
  uploaderName: string
  downloadCount: number
  permission: 'public' | 'private' | 'internal'
  createdAt: string
}

export interface MaterialQuery {
  page: number
  pageSize: number
  category?: string
  keyword?: string
}

export interface MaterialListResponse {
  list: Material[]
  total: number
  page: number
  pageSize: number
}

export interface UploadMaterialData {
  title: string
  category: string
  file: File
  permission?: string
}

export const getMaterials = (query: MaterialQuery) => {
  return request.get<MaterialListResponse>('/api/merchant/oa/materials', { params: query })
}

export const getMaterialById = (id: number) => {
  return request.get<Material>(`/api/merchant/oa/materials/${id}`)
}

export const uploadMaterial = (data: FormData) => {
  return request.post<Material>('/api/merchant/oa/materials/upload', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const deleteMaterial = (id: number) => {
  return request.delete(`/api/merchant/oa/materials/${id}`)
}

export const downloadMaterial = (id: number) => {
  return request.post(`/api/merchant/oa/materials/${id}/download`)
}

export const updateMaterialPermission = (id: number, permission: string) => {
  return request.put<Material>(`/api/merchant/oa/materials/${id}/permission`, { permission })
}

// ==================== 通用接口 ====================

export interface Staff {
  id: number
  name: string
  avatar?: string
  department?: string
  position?: string
}

export const getStaffList = () => {
  return request.get<Staff[]>('/api/merchant/oa/staff')
}

// ==================== 审批流程管理 ====================

export interface ApprovalProcess {
  id: number
  name: string
  code: string
  type: string
  typeName: string
  description?: string
  status: 'active' | 'inactive'
  nodes: ApprovalProcessNode[]
  createdAt: string
  updatedAt: string
}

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

export interface ApprovalProcessQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  keyword?: string
}

export interface CreateApprovalProcessData {
  name: string
  code: string
  type: string
  description?: string
  nodes: ApprovalProcessNode[]
}

export const getApprovalProcesses = (params?: ApprovalProcessQuery) => {
  return request.get<{ total: number; data: ApprovalProcess[]; page: number; pageSize: number; totalPages: number }>('/api/merchant/oa/approval/processes', { params })
}

export const getApprovalProcessById = (id: number) => {
  return request.get<ApprovalProcess>(`/api/merchant/oa/approval/processes/${id}`)
}

export const createApprovalProcess = (data: CreateApprovalProcessData) => {
  return request.post<ApprovalProcess>('/api/merchant/oa/approval/processes', data)
}

export const updateApprovalProcess = (id: number, data: Partial<ApprovalProcess>) => {
  return request.put<ApprovalProcess>(`/api/merchant/oa/approval/processes/${id}`, data)
}

export const deleteApprovalProcess = (id: number) => {
  return request.delete(`/api/merchant/oa/approval/processes/${id}`)
}
