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

export interface DocumentListParams {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface DocumentCreateData {
  title: string
  type: string
  secretLevel?: string
  priority?: string
  content: string
  readScope?: number[]
  tags?: string[]
  attachments?: { name: string; url: string; size: number; type: string }[]
}

export interface DocumentUpdateData {
  title?: string
  type?: string
  secretLevel?: string
  priority?: string
  content?: string
  readScope?: number[]
  tags?: string[]
  status?: DocumentStatus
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
export const getDocumentList = (params?: DocumentListParams) => {
  return request.get<DocumentListResponse>('/api/merchant/oa/documents', { params })
}

/**
 * 获取公文详情
 * @param id 公文 ID
 * @returns 公文详情
 */
export const getDocumentDetail = (id: number) => {
  return request.get<Document>(`/api/merchant/oa/documents/${id}`)
}

/**
 * 创建公文
 * @param data 公文信息
 * @returns 创建后的公文
 */
export const createDocument = (data: DocumentCreateData) => {
  return request.post<Document>('/api/merchant/oa/documents', data)
}

/**
 * 更新公文
 * @param id 公文 ID
 * @param data 公文信息
 * @returns 更新后的公文
 */
export const updateDocument = (id: number, data: DocumentUpdateData) => {
  return request.put<Document>(`/api/merchant/oa/documents/${id}`, data)
}

/**
 * 删除公文
 * @param id 公文 ID
 * @returns 操作结果
 */
export const deleteDocument = (id: number) => {
  return request.delete(`/api/merchant/oa/documents/${id}`)
}

/**
 * 发布公文
 * @param id 公文 ID
 * @returns 操作结果
 */
export const publishDocument = (id: number) => {
  return request.post(`/api/merchant/oa/documents/${id}/publish`)
}

/**
 * 归档公文
 * @param id 公文 ID
 * @returns 操作结果
 */
export const archiveDocument = (id: number) => {
  return request.post(`/api/merchant/oa/documents/${id}/archive`)
}

/**
 * 撤回公文
 * @param id 公文 ID
 * @returns 操作结果
 */
export const withdrawDocument = (id: number) => {
  return request.post(`/api/merchant/oa/documents/${id}/withdraw`)
}

/**
 * 阅读公文
 * @param id 公文 ID
 * @returns 操作结果
 */
export const readDocument = (id: number) => {
  return request.post(`/api/merchant/oa/documents/${id}/read`)
}

/**
 * 获取我的公文列表
 * @param params 查询参数
 * @returns 公文列表
 */
export const getMyDocuments = (params?: DocumentListParams) => {
  return request.get<DocumentListResponse>('/api/merchant/oa/documents/my', { params })
}

/**
 * 获取我发布的公文列表
 * @param params 查询参数
 * @returns 公文列表
 */
export const getPublishedDocuments = (params?: DocumentListParams) => {
  return request.get<DocumentListResponse>('/api/merchant/oa/documents/published', { params })
}

/**
 * 获取公文阅读记录
 * @param id 公文 ID
 * @param params 查询参数
 * @returns 阅读记录列表
 */
export const getDocumentReadRecords = (id: number, params?: ReadRecordQuery) => {
  return request.get<ReadRecordListResponse>(`/api/merchant/oa/documents/${id}/read-records`, { params })
}

/**
 * 获取公文版本历史
 * @param id 公文 ID
 * @returns 版本历史列表
 */
export const getDocumentVersions = (id: number) => {
  return request.get<DocumentVersion[]>(`/api/merchant/oa/documents/${id}/versions`)
}

/**
 * 下载公文附件
 * @param attachmentId 附件 ID
 * @returns Blob 数据
 */
export const downloadDocumentAttachment = (attachmentId: number) => {
  return request.get(`/api/merchant/oa/document-attachments/${attachmentId}/download`, {
    responseType: 'blob'
  })
}


/* Vue API 兼容补齐 */
export type CreateDocumentData = any

export type Staff = any
