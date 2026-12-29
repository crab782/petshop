import request from '../request'

/**
 * 报告类型
 */
export interface Report {
  id: number
  name: string
  type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'
  category: 'revenue' | 'order' | 'user' | 'merchant' | 'product' | 'service' | 'comprehensive'
  description?: string
  status: 'draft' | 'published' | 'archived'
  schedule?: {
    enabled: boolean
    cron: string
    recipients: string[]
  }
  config?: Record<string, any>
  lastGeneratedAt?: string
  nextGenerateAt?: string
  createdAt: string
  updatedAt: string
  createdBy?: number
  createdByName?: string
}

/**
 * 报告实例类型
 */
export interface ReportInstance {
  id: number
  reportId: number
  reportName: string
  period: string
  startDate: string
  endDate: string
  status: 'pending' | 'generating' | 'completed' | 'failed'
  fileUrl?: string
  fileName?: string
  fileSize?: number
  generatedAt?: string
  expiresAt?: string
  downloadedCount: number
  errorMessage?: string
}

/**
 * 报告模板类型
 */
export interface ReportTemplate {
  id: number
  name: string
  type: string
  category: string
  description?: string
  sections: ReportSection[]
  charts: ChartConfig[]
  tables: TableConfig[]
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

/**
 * 报告章节类型
 */
export interface ReportSection {
  id: string
  title: string
  order: number
  type: 'text' | 'chart' | 'table' | 'summary'
  content?: string
  dataConfig?: Record<string, any>
  visible: boolean
}

/**
 * 图表配置类型
 */
export interface ChartConfig {
  id: string
  type: 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'radar'
  title: string
  dataConfig: Record<string, any>
  style?: Record<string, any>
  order: number
}

/**
 * 表格配置类型
 */
export interface TableConfig {
  id: string
  title: string
  columns: TableColumn[]
  dataConfig: Record<string, any>
  order: number
}

/**
 * 表格列配置类型
 */
export interface TableColumn {
  key: string
  label: string
  type?: 'text' | 'number' | 'currency' | 'percentage' | 'date'
  format?: string
  sortable?: boolean
  visible: boolean
}

/**
 * 获取报告列表
 * @param params - 查询参数
 * @returns 报告列表
 */
export const getReports = (params?: {
  type?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'
  category?: string
  status?: 'draft' | 'published' | 'archived'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: Report[]
  }>('/api/bi/reports', { params })
}

/**
 * 获取报告详情
 * @param id - 报告 ID
 * @returns 报告详情
 */
export const getReportDetail = (id: number) => {
  return request.get<Report>(`/api/bi/reports/${id}`)
}

/**
 * 创建报告
 * @param data - 报告信息
 * @returns 创建的报告
 */
export const createReport = (data: Partial<Report>) => {
  return request.post<Report>('/api/bi/reports', data)
}

/**
 * 更新报告
 * @param id - 报告 ID
 * @param data - 报告信息
 * @returns 更新后的报告
 */
export const updateReport = (id: number, data: Partial<Report>) => {
  return request.put<Report>(`/api/bi/reports/${id}`, data)
}

/**
 * 删除报告
 * @param id - 报告 ID
 * @returns 删除结果
 */
export const deleteReport = (id: number) => {
  return request.delete(`/api/bi/reports/${id}`)
}

/**
 * 发布/下架报告
 * @param id - 报告 ID
 * @param status - 状态
 * @returns 操作结果
 */
export const toggleReportStatus = (id: number, status: 'published' | 'draft' | 'archived') => {
  return request.put<Report>(`/api/bi/reports/${id}/status`, { status })
}

/**
 * 获取报告实例列表
 * @param reportId - 报告 ID
 * @param params - 查询参数
 * @returns 报告实例列表
 */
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

/**
 * 获取报告实例详情
 * @param reportId - 报告 ID
 * @param instanceId - 实例 ID
 * @returns 报告实例详情
 */
export const getReportInstanceDetail = (reportId: number, instanceId: number) => {
  return request.get<ReportInstance>(`/api/bi/reports/${reportId}/instances/${instanceId}`)
}

/**
 * 生成报告
 * @param id - 报告 ID
 * @param params - 生成参数
 * @returns 生成结果
 */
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

/**
 * 下载报告
 * @param reportId - 报告 ID
 * @param instanceId - 实例 ID
 * @returns 下载链接
 */
export const downloadReport = (reportId: number, instanceId: number) => {
  return request.get<{
    downloadUrl: string
    fileName: string
    fileSize: number
    expiresAt: string
  }>(`/api/bi/reports/${reportId}/instances/${instanceId}/download`)
}

/**
 * 删除报告实例
 * @param reportId - 报告 ID
 * @param instanceId - 实例 ID
 * @returns 删除结果
 */
export const deleteReportInstance = (reportId: number, instanceId: number) => {
  return request.delete(`/api/bi/reports/${reportId}/instances/${instanceId}`)
}

/**
 * 获取报告模板列表
 * @param params - 查询参数
 * @returns 报告模板列表
 */
export const getReportTemplates = (params?: {
  type?: string
  category?: string
}) => {
  return request.get<{
    total: number
    list: ReportTemplate[]
  }>('/api/bi/reports/templates', { params })
}

/**
 * 获取报告模板详情
 * @param id - 模板 ID
 * @returns 报告模板详情
 */
export const getReportTemplateDetail = (id: number) => {
  return request.get<ReportTemplate>(`/api/bi/reports/templates/${id}`)
}

/**
 * 创建报告模板
 * @param data - 报告模板信息
 * @returns 创建的报告模板
 */
export const createReportTemplate = (data: Partial<ReportTemplate>) => {
  return request.post<ReportTemplate>('/api/bi/reports/templates', data)
}

/**
 * 更新报告模板
 * @param id - 模板 ID
 * @param data - 报告模板信息
 * @returns 更新后的报告模板
 */
export const updateReportTemplate = (id: number, data: Partial<ReportTemplate>) => {
  return request.put<ReportTemplate>(`/api/bi/reports/templates/${id}`, data)
}

/**
 * 删除报告模板
 * @param id - 模板 ID
 * @returns 删除结果
 */
export const deleteReportTemplate = (id: number) => {
  return request.delete(`/api/bi/reports/templates/${id}`)
}

/**
 * 获取报告统计
 * @param params - 查询参数
 * @returns 报告统计数据
 */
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

/**
 * 批量生成报告
 * @param params - 批量生成参数
 * @returns 批量生成结果
 */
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

/**
 * 获取批量生成状态
 * @param batchId - 批量 ID
 * @returns 批量生成状态
 */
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

/**
 * 保存报表为模板
 * @param reportId - 报表 ID
 * @param data - 模板信息
 * @returns 创建的模板
 */
export const saveReportAsTemplate = (reportId: number, data: Partial<ReportTemplate>) => {
  return request.post<ReportTemplate>(`/api/bi/reports/${reportId}/save-as-template`, data)
}

/**
 * 更新报表收藏状态
 * @param id - 报表 ID
 * @param isFavorite - 是否收藏
 * @returns 操作结果
 */
export const updateReportFavorite = (id: number, isFavorite: boolean) => {
  return request.put(`/api/bi/reports/${id}/favorite`, { isFavorite })
}


/* Vue API 兼容补齐 */
export type ReportConfig = any
