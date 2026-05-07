import { api } from './index'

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
  return api.put(`/api/merchant/oa/approvals/${id}/withdraw`)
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
  return api.put<Document>(`/api/merchant/oa/documents/${id}/publish`)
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
  return api.put(`/api/merchant/oa/meetings/${id}/cancel`)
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
  return api.put(`/api/merchant/oa/tasks/${id}/cancel`)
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
  return api.get(`/api/merchant/oa/materials/${id}/download`, { responseType: 'blob' })
}
