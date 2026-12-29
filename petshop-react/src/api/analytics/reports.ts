import request from '../request'

export interface ReportConfig {
  id: number
  reportName: string
  reportCode: string
  reportType: string
  businessDomain: string
  description: string
  dimensions: DimensionConfig[]
  metrics: MetricConfig[]
  filters: FilterConfig[]
  chartType: string
  chartConfig: Record<string, unknown>
  dataSource: string
  sqlTemplate: string
  cacheEnabled: boolean
  cacheTtl: number
  refreshInterval: number
  isPublic: boolean
  isBuiltin: boolean
  status: string
  sortOrder: number
}

export interface DimensionConfig {
  fieldName: string
  fieldLabel: string
  dataType: string
  formatPattern: string
  isRequired: boolean
  sortOrder: number
}

export interface MetricConfig {
  fieldName: string
  fieldLabel: string
  aggregationType: string
  formatPattern: string
  sortOrder: number
}

export interface FilterConfig {
  fieldName: string
  operator: string
  value: unknown
  valueType: string
}

export interface ReportData {
  reportId: number
  reportName: string
  generatedAt: string
  headers: string[]
  rows: Record<string, unknown>[]
  totalRows: number
  summary: Record<string, unknown>
  chartData: unknown
}

export function getReportConfigs(reportType?: string, businessDomain?: string) {
  return request.get<ReportConfig[]>('/api/analytics/reports', {
    params: { reportType, businessDomain }
  })
}

export function getReportConfig(id: number) {
  return request.get<ReportConfig>(`/api/analytics/reports/${id}`)
}

export function createReportConfig(data: Partial<ReportConfig>) {
  return request.post<ReportConfig>('/api/analytics/reports', data)
}

export function updateReportConfig(id: number, data: Partial<ReportConfig>) {
  return request.put<ReportConfig>(`/api/analytics/reports/${id}`, data)
}

export function deleteReportConfig(id: number) {
  return request.delete(`/api/analytics/reports/${id}`)
}

export function generateReport(id: number, params?: Record<string, unknown>) {
  return request.post<ReportData>(`/api/analytics/reports/${id}/generate`, params)
}

export function generateCustomReport(config: Partial<ReportConfig>, params?: Record<string, unknown>) {
  return request.post<ReportData>('/api/analytics/reports/custom/generate', config, { params })
}

export function exportReportToExcel(id: number, params?: Record<string, unknown>) {
  return request.get(`/api/analytics/reports/${id}/export/excel`, {
    params,
    responseType: 'blob'
  })
}

export function exportReportToPdf(id: number, params?: Record<string, unknown>) {
  return request.get(`/api/analytics/reports/${id}/export/pdf`, {
    params,
    responseType: 'blob'
  })
}

export function exportReportToCsv(id: number, params?: Record<string, unknown>) {
  return request.get(`/api/analytics/reports/${id}/export/csv`, {
    params,
    responseType: 'blob'
  })
}

export function exportDataToExcel(data: Record<string, unknown>[], headers: string[], fileName?: string) {
  return request.post('/api/analytics/reports/export/excel', { data, headers, fileName }, {
    responseType: 'blob'
  })
}

export function exportDataToPdf(data: Record<string, unknown>[], headers: string[], title?: string) {
  return request.post('/api/analytics/reports/export/pdf', { data, headers, title }, {
    responseType: 'blob'
  })
}

export function exportDataToCsv(data: Record<string, unknown>[], headers: string[], fileName?: string) {
  return request.post('/api/analytics/reports/export/csv', { data, headers, fileName }, {
    responseType: 'blob'
  })
}

export function scheduleReport(id: number, cronExpression: string) {
  return request.post(`/api/analytics/reports/${id}/schedule`, null, {
    params: { cronExpression }
  })
}

export function cancelSchedule(id: number) {
  return request.delete(`/api/analytics/reports/${id}/schedule`)
}

export function downloadFile(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
