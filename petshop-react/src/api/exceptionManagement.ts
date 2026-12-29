import { api } from './axios'

export type ExceptionType = 'system' | 'business' | 'data' | 'security' | 'performance' | 'other'
export type ExceptionStatus = 'pending' | 'processing' | 'resolved' | 'ignored' | 'escalated'
export type ExceptionLevel = 'critical' | 'major' | 'minor' | 'warning' | 'info'

export interface ExceptionRecord {
  id: number
  type: ExceptionType
  level: ExceptionLevel
  status: ExceptionStatus
  title: string
  description: string
  module: string
  errorCode?: string
  stackTrace?: string
  requestId?: string
  userId?: number
  userName?: string
  merchantId?: number
  merchantName?: string
  orderId?: number
  orderNo?: string
  ipAddress?: string
  userAgent?: string
  metadata?: string
  occurredAt: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  resolvedBy?: number
  resolvedByName?: string
  assignedTo?: number
  assignedToName?: string
  assignedAt?: string
}

export interface ExceptionHandlingRecord {
  id: number
  exceptionId: number
  handlerId: number
  handlerName: string
  action: 'assign' | 'process' | 'resolve' | 'ignore' | 'escalate' | 'comment'
  comment?: string
  attachments?: string[]
  handledAt: string
  createdAt: string
}

export interface ExceptionQueryParams {
  pageNum?: number
  pageSize?: number
  type?: string
  level?: string
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface ExceptionHandleParams {
  action: 'assign' | 'process' | 'resolve' | 'ignore' | 'escalate'
  comment?: string
  assignedTo?: number
  attachments?: string[]
}

export function getExceptionList(params: ExceptionQueryParams) {
  return api.get<ExceptionRecord[]>('/api/admin/exceptions', { params })
}

export function getExceptionDetail(id: number): Promise<ExceptionRecord> {
  return api.get<ExceptionRecord>(`/api/admin/exceptions/${id}`)
}

export function handleException(id: number, data: ExceptionHandleParams) {
  return api.post<ExceptionRecord>(`/api/admin/exceptions/${id}/handle`, data)
}

export function getExceptionHandlingHistory(exceptionId: number): Promise<ExceptionHandlingRecord[]> {
  return api.get<ExceptionHandlingRecord[]>(`/api/admin/exceptions/${exceptionId}/history`)
}
