import request from './request'
import { api } from './axios'

export interface Approval {
  id: number
  name: string
  type: 'leave' | 'expense' | 'purchase' | 'contract' | 'other'
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'withdrawn'
  applicantId: number
  applicantName: string
  content?: string
  attachments?: string[]
  createdAt: string
  updatedAt?: string
}

export interface ApprovalQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface ApprovalListResponse {
  list: Approval[]
  total: number
}

export interface Document {
  id: number
  title: string
  type: 'notice' | 'announcement' | 'policy' | 'report' | 'other'
  status: 'draft' | 'published' | 'archived'
  content?: string
  publisherId: number
  publisherName: string
  readCount: number
  publishedAt?: string
  createdAt: string
  updatedAt?: string
}

export interface DocumentQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  keyword?: string
}

export interface DocumentListResponse {
  list: Document[]
  total: number
}

export interface Meeting {
  id: number
  title: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  startTime: string
  endTime: string
  location?: string
  organizerId: number
  organizerName: string
  attendees?: string[]
  agenda?: string
  notes?: string
  createdAt: string
}

export interface MeetingQuery {
  page?: number
  pageSize?: number
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface MeetingListResponse {
  list: Meeting[]
  total: number
}

export interface OATask {
  id: number
  title: string
  description?: string
  status: 'todo' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  progress: number
  assigneeId: number
  assigneeName: string
  dueDate: string
  createdAt: string
  updatedAt?: string
}

export interface TaskQuery {
  page?: number
  pageSize?: number
  status?: string
  priority?: string
  assigneeId?: number
  keyword?: string
}

export interface OATaskListResponse {
  list: OATask[]
  total: number
}

export interface Material {
  id: number
  title: string
  category: 'document' | 'image' | 'video' | 'audio' | 'other'
  fileSize: number
  permission: 'public' | 'internal' | 'private'
  uploaderId: number
  uploaderName: string
  downloadCount: number
  filePath?: string
  createdAt: string
}

export interface MaterialQuery {
  page?: number
  pageSize?: number
  category?: string
  keyword?: string
}

export interface MaterialListResponse {
  list: Material[]
  total: number
}

export const getApprovals = (params: ApprovalQuery) => {
  return api.get<ApprovalListResponse>('/api/merchant/oa/approvals', { params })
}

export const getApprovalDetail = (id: number) => {
  return api.get<Approval>(`/api/merchant/oa/approvals/${id}`)
}

export const createApproval = (data: Omit<Approval, 'id' | 'createdAt'>) => {
  return api.post<Approval>('/api/merchant/oa/approvals', data)
}

export const withdrawApproval = (id: number) => {
  return api.post(`/api/merchant/oa/approvals/${id}/withdraw`)
}

export const getDocuments = (params: DocumentQuery) => {
  return api.get<DocumentListResponse>('/api/merchant/oa/documents', { params })
}

export const getDocumentDetail = (id: number) => {
  return api.get<Document>(`/api/merchant/oa/documents/${id}`)
}

export const createDocument = (data: Omit<Document, 'id' | 'createdAt' | 'readCount'>) => {
  return api.post<Document>('/api/merchant/oa/documents', data)
}

export const updateDocument = (id: number, data: Partial<Document>) => {
  return api.put<Document>(`/api/merchant/oa/documents/${id}`, data)
}

export const deleteDocument = (id: number) => {
  return api.delete(`/api/merchant/oa/documents/${id}`)
}

export const publishDocument = (id: number) => {
  return api.post<Document>(`/api/merchant/oa/documents/${id}/publish`)
}

export const getMeetings = (params: MeetingQuery) => {
  return api.get<MeetingListResponse>('/api/merchant/oa/meetings', { params })
}

export const getMeetingDetail = (id: number) => {
  return api.get<Meeting>(`/api/merchant/oa/meetings/${id}`)
}

export const createMeeting = (data: Omit<Meeting, 'id' | 'createdAt'>) => {
  return api.post<Meeting>('/api/merchant/oa/meetings', data)
}

export const updateMeeting = (id: number, data: Partial<Meeting>) => {
  return api.put<Meeting>(`/api/merchant/oa/meetings/${id}`, data)
}

export const cancelMeeting = (id: number) => {
  return api.post(`/api/merchant/oa/meetings/${id}/cancel`)
}

export const getMyTasks = (params: TaskQuery) => {
  return api.get<OATaskListResponse>('/api/merchant/oa/tasks/my', { params })
}

export const getTaskDetail = (id: number) => {
  return api.get<OATask>(`/api/merchant/oa/tasks/${id}`)
}

export const createTask = (data: Omit<OATask, 'id' | 'createdAt' | 'progress'>) => {
  return api.post<OATask>('/api/merchant/oa/tasks', data)
}

export const updateOATask = (id: number, data: Partial<OATask>) => {
  return api.put<OATask>(`/api/merchant/oa/tasks/${id}`, data)
}

export const cancelTask = (id: number) => {
  return api.post(`/api/merchant/oa/tasks/${id}/cancel`)
}

export const getMaterials = (params: MaterialQuery) => {
  return api.get<MaterialListResponse>('/api/merchant/oa/materials', { params })
}

export const getMaterialDetail = (id: number) => {
  return api.get<Material>(`/api/merchant/oa/materials/${id}`)
}

export const deleteMaterial = (id: number) => {
  return api.delete(`/api/merchant/oa/materials/${id}`)
}

export const updateMaterialPermission = (id: number, permission: string) => {
  return api.put<Material>(`/api/merchant/oa/materials/${id}/permission`, { permission })
}

export const downloadMaterial = (id: number) => {
  return api.post(`/api/merchant/oa/materials/${id}/download`)
}


/* Vue API 兼容补齐 */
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

export interface CreateApprovalData {
  type: string
  name: string
  reason: string
  attachments?: string[]
  nodes: { approverId: number }[]
}

export interface CreateApprovalProcessData {
  name: string
  code: string
  type: string
  description?: string
  nodes: ApprovalProcessNode[]
}

export interface CreateDocumentData {
  title: string
  type: string
  content: string
  readScope?: number[]
}

export interface CreateMeetingData {
  theme: string
  content?: string
  location: string
  startTime: string
  endTime: string
  participantIds: number[]
}

export interface CreateTaskData {
  title: string
  description?: string
  assigneeId: number
  priority: string
  dueDate: string
}

export interface DocumentReadRecord {
  id: number
  documentId: number
  readerId: number
  readerName: string
  readAt: string
}

export interface Staff {
  id: number
  name: string
  avatar?: string
  department?: string
  position?: string
}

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

export interface UploadMaterialData {
  title: string
  category: string
  file: File
  permission?: string
}

export const approveApproval = (id: number, approved: boolean, opinion?: string) => {
  return request.post<Approval>(`/api/merchant/oa/approvals/${id}/approve`, { approved, opinion })
}

export const completeTask = (id: number) => {
  return request.post<Task>(`/api/merchant/oa/tasks/${id}/complete`)
}

export const createApprovalProcess = (data: CreateApprovalProcessData) => {
  return request.post<ApprovalProcess>('/api/merchant/oa/approval/processes', data)
}

export const deleteApprovalProcess = (id: number) => {
  return request.delete(`/api/merchant/oa/approval/processes/${id}`)
}

export const getApprovalById = (id: number) => {
  return request.get<Approval>(`/api/merchant/oa/approvals/${id}`)
}

export const getApprovalProcessById = (id: number) => {
  return request.get<ApprovalProcess>(`/api/merchant/oa/approval/processes/${id}`)
}

export const getApprovalProcesses = (params?: ApprovalProcessQuery) => {
  return request.get<{ total: number; data: ApprovalProcess[]; page: number; pageSize: number; totalPages: number }>('/api/merchant/oa/approval/processes', { params })
}

export const getApprovalRecords = (approvalId: number) => {
  return request.get<ApprovalRecord[]>(`/api/merchant/oa/approvals/${approvalId}/records`)
}

export const getDocumentById = (id: number) => {
  return request.get<Document>(`/api/merchant/oa/documents/${id}`)
}

export const getDocumentReadRecords = (id: number) => {
  return request.get<DocumentReadRecord[]>(`/api/merchant/oa/documents/${id}/reads`)
}

export const getMaterialById = (id: number) => {
  return request.get<Material>(`/api/merchant/oa/materials/${id}`)
}

export const getMeetingById = (id: number) => {
  return request.get<Meeting>(`/api/merchant/oa/meetings/${id}`)
}

export const getStaffList = () => {
  return request.get<Staff[]>('/api/merchant/oa/staff')
}

export const getTaskById = (id: number) => {
  return request.get<Task>(`/api/merchant/oa/tasks/${id}`)
}

export const getTaskLogs = (taskId: number) => {
  return request.get<TaskLog[]>(`/api/merchant/oa/tasks/${taskId}/logs`)
}

export const getTasks = (query: TaskQuery) => {
  return request.get<TaskListResponse>('/api/merchant/oa/tasks', { params: query })
}

export const markDocumentAsRead = (id: number) => {
  return request.post(`/api/merchant/oa/documents/${id}/read`)
}

export const updateApprovalProcess = (id: number, data: Partial<ApprovalProcess>) => {
  return request.put<ApprovalProcess>(`/api/merchant/oa/approval/processes/${id}`, data)
}

export const updateMeetingSummary = (id: number, summary: string) => {
  return request.put<Meeting>(`/api/merchant/oa/meetings/${id}/summary`, { summary })
}

export const updateTask = (id: number, data: Partial<Task>) => {
  return request.put<Task>(`/api/merchant/oa/tasks/${id}`, data)
}

export const updateTaskProgress = (id: number, progress: number) => {
  return request.put<Task>(`/api/merchant/oa/tasks/${id}/progress`, { progress })
}

export const uploadMaterial = (data: FormData) => {
  return request.post<Material>('/api/merchant/oa/materials/upload', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export interface TaskListResponse {
  list: Task[]
  total: number
  page: number
  pageSize: number
}
