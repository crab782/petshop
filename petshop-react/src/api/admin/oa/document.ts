import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 公文类型
 */
export type DocumentType = 'notice' | 'announcement' | 'policy' | 'report' | 'circular' | 'decision' | 'other'

/**
 * 公文状态
 */
export type DocumentStatus = 'draft' | 'pending' | 'published' | 'archived' | 'withdrawn'

/**
 * 公文密级
 */
export type DocumentSecretLevel = 'public' | 'internal' | 'confidential' | 'secret' | 'top_secret'

/**
 * 公文紧急程度
 */
export type DocumentPriority = 'normal' | 'urgent' | 'very_urgent'

/**
 * 公文信息
 */
export interface Document {
  id: number
  title: string
  type: DocumentType
  typeName: string
  secretLevel: DocumentSecretLevel
  secretLevelName: string
  priority: DocumentPriority
  priorityName: string
  status: DocumentStatus
  content: string
  publisherId: number
  publisherName: string
  publisherDepartment?: string
  readCount: number
  readScope?: number[]
  readScopeNames?: string[]
  tags?: string[]
  attachments?: DocumentAttachment[]
  createdAt: string
  publishedAt?: string
  archivedAt?: string
  expiryDate?: string
}

/**
 * 公文附件
 */
export interface DocumentAttachment {
  id: number
  name: string
  url: string
  size: number
  type: string
  uploadedAt: string
}

/**
 * 公文阅读记录
 */
export interface DocumentReadRecord {
  id: number
  documentId: number
  readerId: number
  readerName: string
  readerDepartment?: string
  readAt: string
  readDuration?: number
}

/**
 * 公文版本
 */
export interface DocumentVersion {
  id: number
  documentId: number
  version: number
  content: string
  modifierId: number
  modifierName: string
  modifiedAt: string
  changeLog?: string
}

// ==================== 查询参数类型 ====================

export interface DocumentQuery {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  secretLevel?: string
  priority?: string
  publisherId?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface ReadRecordQuery {
  page?: number
  pageSize?: number
  departmentId?: number
  startDate?: string
  endDate?: string
}

// ==================== 响应类型 ====================

export interface DocumentListResponse {
  total: number
  data: Document[]
  totalPages: number
  pageSize: number
  page: number
}

export interface ReadRecordListResponse {
  total: number
  data: DocumentReadRecord[]
  totalPages: number
  pageSize: number
  page: number
}

export interface DocumentStats {
  totalDocuments: number
  publishedDocuments: number
  pendingDocuments: number
  draftDocuments: number
  totalReads: number
  avgReadRate: number
  typeDistribution: {
    type: string
    typeName: string
    count: number
    percentage: number
  }[]
  departmentStats: {
    departmentId: number
    departmentName: string
    publishedCount: number
    readCount: number
  }[]
}

// ==================== 公文管理 API ====================

/**
 * 获取公文列表
 * @param params 查询参数
 * @returns 公文列表和分页信息
 */
export const getDocumentList = (params?: DocumentQuery) => {
  return request.get<DocumentListResponse>('/api/admin/oa/documents', { params })
}

export const getDocuments = (params?: DocumentQuery) => {
  return request.get<DocumentListResponse>('/api/admin/oa/documents', { params })
}

/**
 * 获取公文详情
 * @param id 公文 ID
 * @returns 公文详情
 */
export const getDocumentDetail = (id: number) => {
  return request.get<Document>(`/api/admin/oa/documents/${id}`)
}

/**
 * 创建公文
 * @param data 公文信息
 * @returns 创建后的公文
 */
export const createDocument = (data: {
  title: string
  type: string
  secretLevel?: string
  priority?: string
  content: string
  readScope?: number[]
  tags?: string[]
  attachments?: { name: string; url: string; size: number; type: string }[]
}) => {
  return request.post<Document>('/api/admin/oa/documents', data)
}

/**
 * 更新公文
 * @param id 公文 ID
 * @param data 公文信息
 * @returns 更新后的公文
 */
export const updateDocument = (id: number, data: Partial<Document>) => {
  return request.put<Document>(`/api/admin/oa/documents/${id}`, data)
}

/**
 * 删除公文
 * @param id 公文 ID
 */
export const deleteDocument = (id: number) => {
  return request.delete(`/api/admin/oa/documents/${id}`)
}

/**
 * 发布公文
 * @param id 公文 ID
 * @param data 发布信息
 */
export const publishDocument = (id: number, data?: {
  publishTime?: string
  notifyScope?: number[]
}) => {
  return request.post<Document>(`/api/admin/oa/documents/${id}/publish`, data)
}

/**
 * 撤回公文
 * @param id 公文 ID
 * @param reason 撤回原因
 */
export const withdrawDocument = (id: number, reason: string) => {
  return request.post(`/api/admin/oa/documents/${id}/withdraw`, { reason })
}

/**
 * 归档公文
 * @param id 公文 ID
 */
export const archiveDocument = (id: number) => {
  return request.post(`/api/admin/oa/documents/${id}/archive`)
}

/**
 * 阅读公文
 * @param id 公文 ID
 */
export const readDocument = (id: number) => {
  return request.post(`/api/admin/oa/documents/${id}/read`)
}

/**
 * 获取阅读记录
 * @param id 公文 ID
 * @param params 查询参数
 * @returns 阅读记录列表
 */
export const getReadRecords = (id: number, params?: ReadRecordQuery) => {
  return request.get<ReadRecordListResponse>(`/api/admin/oa/documents/${id}/reads`, { params })
}

/**
 * 获取阅读统计
 * @param id 公文 ID
 * @returns 阅读统计数据
 */
export const getReadStats = (id: number) => {
  return request.get<{
    totalReads: number
    readRate: number
    departmentReads: {
      departmentId: number
      departmentName: string
      totalMembers: number
      readMembers: number
      readRate: number
    }[]
  }>(`/api/admin/oa/documents/${id}/read-stats`)
}

/**
 * 获取公文版本历史
 * @param id 公文 ID
 * @returns 版本列表
 */
export const getDocumentVersions = (id: number) => {
  return request.get<DocumentVersion[]>(`/api/admin/oa/documents/${id}/versions`)
}

/**
 * 恢复公文版本
 * @param documentId 公文 ID
 * @param versionId 版本 ID
 */
export const restoreDocumentVersion = (documentId: number, versionId: number) => {
  return request.post(`/api/admin/oa/documents/${documentId}/versions/${versionId}/restore`)
}

/**
 * 获取公文统计
 * @returns 公文统计数据
 */
export const getDocumentStats = () => {
  return request.get<DocumentStats>('/api/admin/oa/documents/stats')
}

/**
 * 批量发布公文
 * @param ids 公文 ID 列表
 */
export const batchPublish = (ids: number[]) => {
  return request.post('/api/admin/oa/documents/batch-publish', { ids })
}

/**
 * 批量删除公文
 * @param ids 公文 ID 列表
 */
export const batchDelete = (ids: number[]) => {
  return request.post('/api/admin/oa/documents/batch-delete', { ids })
}

/**
 * 批量归档公文
 * @param ids 公文 ID 列表
 */
export const batchArchive = (ids: number[]) => {
  return request.post('/api/admin/oa/documents/batch-archive', { ids })
}

export const saveDocument = (id: number, data: Partial<Document>) => {
  return request.put<Document>(`/api/admin/oa/documents/${id}`, data)
}

export const uploadAttachment = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<DocumentAttachment>('/api/admin/oa/documents/attachments/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
