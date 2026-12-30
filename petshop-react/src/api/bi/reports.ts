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

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const batchGenerateReports = (params?: {
  reportIds?: number[]
  type?: 'daily' | 'weekly' | 'monthly'
  startDate?: string
  endDate?: string
}) => {
  return request.post<{
    batchId: string
    totalReports: number
    status: string
    message: string
  }>('/api/bi/reports/batch/generate', params)
}

export const createReportTemplate = (data: Partial<ReportTemplate>) => {
  return request.post<ReportTemplate>('/api/bi/reports/templates', data)
}

export const deleteReportInstance = (reportId: number, instanceId: number) => {
  return request.delete(`/api/bi/reports/${reportId}/instances/${instanceId}`)
}

export const deleteReportTemplate = (id: number) => {
  return request.delete(`/api/bi/reports/templates/${id}`)
}

export const downloadReport = (reportId: number, instanceId: number) => {
  return request.get<{
    downloadUrl: string
    fileName: string
    fileSize: number
    expiresAt: string
  }>(`/api/bi/reports/${reportId}/instances/${instanceId}/download`)
}

export const generateReport = (id: number, params?: {
  startDate?: string
  endDate?: string
  format?: 'pdf' | 'excel' | 'html'
  includeCharts?: boolean
  includeRawData?: boolean
}) => {
  return request.post<{
    instanceId: number
    status: string
    message: string
  }>(`/api/bi/reports/${id}/generate`, params)
}

export const getBatchGenerateStatus = (batchId: string) => {
  return request.get<{
    batchId: string
    status: 'pending' | 'processing' | 'completed' | 'failed'
    totalReports: number
    completedReports: number
    failedReports: number
    results: Array<{
      reportId: number
      reportName: string
      status: string
      instanceId?: number
      errorMessage?: string
    }>
    startedAt: string
    completedAt?: string
  }>(`/api/bi/reports/batch/${batchId}/status`)
}

export const getReportInstanceDetail = (reportId: number, instanceId: number) => {
  return request.get<ReportInstance>(`/api/bi/reports/${reportId}/instances/${instanceId}`)
}

export const getReportInstances = (reportId: number, params?: {
  status?: 'pending' | 'generating' | 'completed' | 'failed'
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: ReportInstance[]
  }>(`/api/bi/reports/${reportId}/instances`, { params })
}

export const getReportStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalReports: number
    publishedReports: number
    totalInstances: number
    completedInstances: number
    totalDownloads: number
    avgGenerationTime: number
    byCategory: Array<{
      category: string
      count: number
      downloads: number
    }>
    byType: Array<{
      type: string
      count: number
      downloads: number
    }>
    byDay: Array<{
      date: string
      generated: number
      downloaded: number
    }>
  }>('/api/bi/reports/statistics', { params })
}

export const getReportTemplateDetail = (id: number) => {
  return request.get<ReportTemplate>(`/api/bi/reports/templates/${id}`)
}

export const saveReportAsTemplate = (reportId: number, data: Partial<ReportTemplate>) => {
  return request.post<ReportTemplate>(`/api/bi/reports/${reportId}/save-as-template`, data)
}

export const toggleReportStatus = (id: number, status: 'published' | 'draft' | 'archived') => {
  return request.put<Report>(`/api/bi/reports/${id}/status`, { status })
}

export const updateReportFavorite = (id: number, isFavorite: boolean) => {
  return request.put(`/api/bi/reports/${id}/favorite`, { isFavorite })
}

export const updateReportTemplate = (id: number, data: Partial<ReportTemplate>) => {
  return request.put<ReportTemplate>(`/api/bi/reports/templates/${id}`, data)
}
