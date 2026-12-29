import request from './request'

export interface DocumentPreviewRequest {
  documentId: number
  documentType: string
  filePath: string
  originalFileName: string
  watermarkText?: string
  watermarkImageUrl?: string
  watermarkPosition?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'tile'
  watermarkOpacity?: number
  allowDownload?: boolean
  allowPrint?: boolean
  expireMinutes?: number
  generateThumbnail?: boolean
  thumbnailResolutions?: string[]
}

export interface DocumentPreviewResponse {
  previewId: number
  documentId: number
  originalFileName: string
  fileFormat: string
  fileSize: number
  previewUrl: string
  thumbnailUrl: string
  totalPages: number
  allowDownload: boolean
  allowPrint: boolean
  expiredAt: string
  previewToken: string
  thumbnails: ThumbnailInfo[]
  watermarkText?: string
}

export interface ThumbnailInfo {
  pageNumber: number
  thumbnailUrl: string
  resolution: string
  width: number
  height: number
}

export interface DocumentPreviewDTO {
  id: number
  documentId: number
  documentType: string
  originalFileName: string
  fileFormat: string
  fileSize: number
  previewUrl: string
  thumbnailUrl: string
  totalPages: number
  watermarkText: string
  allowDownload: boolean
  allowPrint: boolean
  convertStatus: string
  createdAt: string
  expiredAt: string
}

export interface DocumentSearchRequest {
  previewId?: number
  keyword: string
  startPage?: number
  endPage?: number
  caseSensitive?: boolean
  wholeWord?: boolean
}

export interface DocumentSearchResponse {
  keyword: string
  totalMatches: number
  searchTime: number
  matches: SearchMatch[]
}

export interface SearchMatch {
  pageNumber: number
  positionX: number
  positionY: number
  matchedText: string
  context: string
}

export interface DocumentPreviewRecord {
  id: number
  previewId: number
  documentId: number
  userId: number
  userType: string
  userName: string
  ipAddress: string
  deviceInfo: string
  browserInfo: string
  duration: number
  viewedPages: number
  downloaded: boolean
  printed: boolean
  previewTime: string
  createdAt: string
}

export interface DocumentThumbnail {
  id: number
  previewId: number
  documentId: number
  pageNumber: number
  thumbnailUrl: string
  resolution: string
  width: number
  height: number
  fileSize: number
  createdAt: string
}

export function createPreview(data: DocumentPreviewRequest): Promise<DocumentPreviewResponse> {
  return request.post('/api/document-preview/create', data)
}

export function getPreview(previewId: number, previewToken: string): Promise<DocumentPreviewResponse> {
  return request.get(`/api/document-preview/${previewId}`, {
    params: { previewToken }
  })
}

export function getPreviewInfo(previewId: number): Promise<DocumentPreviewDTO> {
  return request.get(`/api/document-preview/${previewId}/info`)
}

export function deletePreview(previewId: number): Promise<void> {
  return request.delete(`/api/document-preview/${previewId}`)
}

export function getThumbnails(previewId: number, resolution?: string): Promise<DocumentThumbnail[]> {
  return request.get(`/api/document-preview/${previewId}/thumbnails`, {
    params: { resolution }
  })
}

export function getThumbnail(previewId: number, pageNumber: number): Promise<DocumentThumbnail> {
  return request.get(`/api/document-preview/${previewId}/thumbnails/${pageNumber}`)
}

export function searchInDocument(previewId: number, data: DocumentSearchRequest): Promise<DocumentSearchResponse> {
  return request.post(`/api/document-preview/${previewId}/search`, data)
}

export function createPreviewRecord(
  previewId: number,
  userId: number,
  userType: string,
  userName: string
): Promise<DocumentPreviewRecord> {
  return request.post(`/api/document-preview/${previewId}/record`, null, {
    params: { userId, userType, userName }
  })
}

export function updatePreviewRecord(
  recordId: number,
  data: {
    duration?: number
    viewedPages?: number
    downloaded?: boolean
    printed?: boolean
  }
): Promise<void> {
  return request.put(`/api/document-preview/record/${recordId}`, null, {
    params: data
  })
}

export function getPreviewRecords(documentId: number): Promise<DocumentPreviewRecord[]> {
  return request.get(`/api/document-preview/records/${documentId}`)
}

export function getUserPreviewHistory(userId: number, userType: string): Promise<DocumentPreviewRecord[]> {
  return request.get('/api/document-preview/history', {
    params: { userId, userType }
  })
}

export function getPreviewByDocumentId(documentId: number, documentType: string): Promise<DocumentPreviewDTO> {
  return request.get(`/api/document-preview/by-document/${documentId}`, {
    params: { documentType }
  })
}

export function checkAccessPermission(documentId: number, userId: number, userType: string): Promise<boolean> {
  return request.post('/api/document-preview/check-permission', null, {
    params: { documentId, userId, userType }
  })
}

export function cleanExpiredPreviews(): Promise<void> {
  return request.post('/api/document-preview/clean-expired')
}
