import request from '../request'

export interface Report {
  id: number
  reportCode?: string
  reportName: string
  reportType?: string
  businessDomain?: string
  templateId?: number
  reportConfig?: string
  dataSourceConfig?: string
  metricCodes?: string
  dimensionCodes?: string
  filterConfig?: string
  chartConfig?: string
  refreshInterval?: number
  isPublic?: boolean
  isDefault?: boolean
  ownerType?: string
  ownerId?: number
  status?: string
  viewCount?: number
  description?: string
  createdBy?: number
  createdAt?: string
  updatedAt?: string
  sqlContent?: string
  paramsConfig?: string
  columnsConfig?: string
  remark?: string
  [key: string]: any
}

export interface ReportTemplate {
  id: number
  templateCode?: string
  templateName: string
  templateType?: string
  businessDomain?: string
  templateConfig?: string
  description?: string
  isBuiltin?: boolean
  isActive?: boolean
  usageCount?: number
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [key: string]: any
}

export const getReports = (params?: {
  current?: number
  size?: number
  reportType?: string
  businessDomain?: string
  keyword?: string
}) => request.get<PageResult<Report>>('/api/admin/bi/reports', { params })

export const getReportDetail = (id: number) =>
  request.get<Report>(`/api/admin/bi/reports/${id}`)

export const createReport = (data: Partial<Report>) =>
  request.post<Report>('/api/admin/bi/reports', data)

export const updateReport = (id: number, data: Partial<Report>) =>
  request.put<Report>(`/api/admin/bi/reports/${id}`, data)

export const deleteReport = (id: number) =>
  request.delete(`/api/admin/bi/reports/${id}`)

export const getReportTemplates = (params?: { templateType?: string }) =>
  request.get<ReportTemplate[]>('/api/admin/bi/reports/templates', { params })

export const getScheduledReports = () =>
  request.get<any[]>('/api/admin/bi/reports/scheduled')

export const scheduleReport = (id: number, cronExpression: string) =>
  request.post(`/api/admin/bi/reports/${id}/schedule`, undefined, { params: { cronExpression } })

export const exportReport = (id: number, format: 'excel' | 'pdf' | 'csv') =>
  request.get<Blob>(`/api/admin/bi/reports/${id}/export/${format}`, { responseType: 'blob' })

export const shareReport = (id: number, shareConfig: Record<string, any>) =>
  request.post<{ shareToken: string; shareUrl: string }>(`/api/admin/bi/reports/${id}/share`, shareConfig)
