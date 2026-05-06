import { get, post } from '@/utils/request'

/**
 * 多维分析数据
 */
export interface MultiDimensionAnalysis {
  /** 维度列表 */
  dimensions: DimensionItem[]
  /** 指标列表 */
  metrics: MetricItem[]
  /** 数据列表 */
  dataList: Array<Record<string, any>>
  /** 总计 */
  totals: Record<string, any>
}

/**
 * 维度项
 */
export interface DimensionItem {
  /** 维度字段 */
  field: string
  /** 维度名称 */
  name: string
  /** 维度值 */
  value: any
}

/**
 * 指标项
 */
export interface MetricItem {
  /** 指标字段 */
  field: string
  /** 指标名称 */
  name: string
  /** 指标值 */
  value: number
  /** 同比 */
  mom?: number
  /** 环比 */
  qoq?: number
}

/**
 * 自定义报表
 */
export interface CustomReport {
  /** 报表 ID */
  id: string
  /** 报表名称 */
  name: string
  /** 报表描述 */
  description?: string
  /** 报表类型：table/chart */
  type: 'table' | 'chart'
  /** 数据源配置 */
  dataSource: ReportDataSource
  /** 列配置 */
  columns: ReportColumn[]
  /** 筛选条件 */
  filters: ReportFilter[]
  /** 排序配置 */
  sorts: ReportSort[]
  /** 图表配置 */
  chartConfig?: ReportChartConfig
  /** 创建人 ID */
  createdBy: string
  /** 创建人姓名 */
  creatorName: string
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

/**
 * 报表数据源配置
 */
export interface ReportDataSource {
  /** 数据源类型 */
  type: 'users' | 'orders' | 'products' | 'services' | 'merchants' | 'revenue'
  /** 查询字段 */
  fields: string[]
}

/**
 * 报表列配置
 */
export interface ReportColumn {
  /** 字段 */
  field: string
  /** 列名 */
  name: string
  /** 列宽 */
  width?: number
  /** 是否显示 */
  visible: boolean
  /** 格式化类型 */
  formatType?: 'number' | 'currency' | 'date' | 'percentage'
  /** 格式化配置 */
  formatConfig?: Record<string, any>
}

/**
 * 报表筛选条件
 */
export interface ReportFilter {
  /** 字段 */
  field: string
  /** 操作符 */
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'ge' | 'le' | 'in' | 'like'
  /** 值 */
  value: any
}

/**
 * 报表排序配置
 */
export interface ReportSort {
  /** 字段 */
  field: string
  /** 排序方向 */
  order: 'asc' | 'desc'
}

/**
 * 报表图表配置
 */
export interface ReportChartConfig {
  /** 图表类型 */
  chartType: 'bar' | 'line' | 'pie' | 'area' | 'scatter'
  /** X 轴字段 */
  xAxisField: string
  /** Y 轴字段 */
  yAxisFields: string[]
  /** 分组字段 */
  groupField?: string
}

/**
 * 仪表盘数据
 */
export interface DashboardData {
  /** 卡片指标 */
  cards: DashboardCard[]
  /** 图表数据 */
  charts: DashboardChart[]
  /** 表格数据 */
  tables: DashboardTable[]
}

/**
 * 仪表盘卡片
 */
export interface DashboardCard {
  /** 卡片 ID */
  id: string
  /** 卡片标题 */
  title: string
  /** 卡片值 */
  value: string | number
  /** 同比 */
  mom?: number
  /** 环比 */
  qoq?: number
  /** 图标 */
  icon?: string
  /** 颜色 */
  color?: string
}

/**
 * 仪表盘图表
 */
export interface DashboardChart {
  /** 图表 ID */
  id: string
  /** 图表标题 */
  title: string
  /** 图表类型 */
  chartType: 'bar' | 'line' | 'pie' | 'area'
  /** 图表数据 */
  data: any[]
}

/**
 * 仪表盘表格
 */
export interface DashboardTable {
  /** 表格 ID */
  id: string
  /** 表格标题 */
  title: string
  /** 列配置 */
  columns: Array<{ field: string; name: string }>
  /** 表格数据 */
  data: any[]
}

/**
 * 多维分析请求参数
 */
export interface MultiDimensionParams {
  /** 数据源类型 */
  dataSource: 'users' | 'orders' | 'products' | 'services' | 'merchants' | 'revenue'
  /** 维度字段列表 */
  dimensions: string[]
  /** 指标字段列表 */
  metrics: string[]
  /** 筛选条件 */
  filters?: ReportFilter[]
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
}

/**
 * 自定义报表列表请求参数
 */
export interface CustomReportListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 报表类型 */
  type?: 'table' | 'chart'
}

/**
 * 自定义报表列表响应
 */
export interface CustomReportListResponse {
  /** 报表列表 */
  list: CustomReport[]
  /** 总数 */
  total: number
}

/**
 * 报表数据请求参数
 */
export interface ReportDataParams {
  /** 报表 ID */
  reportId: string
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 筛选条件 */
  filters?: ReportFilter[]
}

/**
 * 报表数据响应
 */
export interface ReportDataResponse {
  /** 列配置 */
  columns: ReportColumn[]
  /** 数据列表 */
  data: Array<Record<string, any>>
  /** 总计 */
  totals?: Record<string, any>
}

/**
 * 获取多维分析数据
 */
export function getMultiDimensionAnalysis(params: MultiDimensionParams) {
  return post<MultiDimensionAnalysis>('/api/admin/bi/analysis/multi-dimension', params)
}

/**
 * 获取自定义报表列表
 */
export function getCustomReportList(params?: CustomReportListParams) {
  return get<CustomReportListResponse>('/api/admin/bi/reports', params)
}

/**
 * 获取自定义报表详情
 */
export function getCustomReportDetail(id: string) {
  return get<CustomReport>(`/api/admin/bi/reports/${id}`)
}

/**
 * 创建自定义报表
 */
export function createCustomReport(data: {
  name: string
  description?: string
  type: 'table' | 'chart'
  dataSource: ReportDataSource
  columns: ReportColumn[]
  filters: ReportFilter[]
  sorts: ReportSort[]
  chartConfig?: ReportChartConfig
}) {
  return post<CustomReport>('/api/admin/bi/reports', data)
}

/**
 * 更新自定义报表
 */
export function updateCustomReport(
  id: string,
  data: {
    name?: string
    description?: string
    dataSource?: ReportDataSource
    columns?: ReportColumn[]
    filters?: ReportFilter[]
    sorts?: ReportSort[]
    chartConfig?: ReportChartConfig
  }
) {
  return post<CustomReport>(`/api/admin/bi/reports/${id}`, data)
}

/**
 * 删除自定义报表
 */
export function deleteCustomReport(id: string) {
  return post(`/api/admin/bi/reports/${id}/delete`)
}

/**
 * 获取报表数据
 */
export function getReportData(params: ReportDataParams) {
  return post<ReportDataResponse>('/api/admin/bi/reports/data', params)
}

/**
 * 导出报表
 */
export function exportReport(params: {
  reportId?: string
  dataSource?: string
  format: 'excel' | 'csv' | 'pdf'
  startDate?: string
  endDate?: string
}) {
  return post<string>('/api/admin/bi/reports/export', params)
}

/**
 * 定时推送报表
 */
export function scheduleReport(data: {
  reportId?: string
  name: string
  cronExpression: string
  recipients: string[]
  format: 'excel' | 'csv' | 'pdf'
}) {
  return post('/api/admin/bi/reports/schedule', data)
}

/**
 * 获取仪表盘数据
 */
export function getDashboardData(params?: {
  dashboardId?: string
  startDate?: string
  endDate?: string
}) {
  return get<DashboardData>('/api/admin/bi/dashboard', params)
}

/**
 * 获取可用维度列表
 */
export function getAvailableDimensions(dataSource: string) {
  return get<string[]>(`/api/admin/bi/dimensions/${dataSource}`)
}

/**
 * 获取可用指标列表
 */
export function getAvailableMetrics(dataSource: string) {
  return get<string[]>(`/api/admin/bi/metrics/${dataSource}`)
}
