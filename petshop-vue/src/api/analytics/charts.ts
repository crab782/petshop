import request from '../request'

export interface ChartData {
  chartCode: string
  chartType: string
  title: string
  chartConfig: Record<string, unknown>
  data: unknown
  dataTime: string
  cacheTtl: number
}

export interface Dashboard {
  id: number
  dashboardName: string
  dashboardCode: string
  dashboardType: string
  description: string
  layoutConfig: LayoutConfig
  chartConfigs: ChartConfig[]
  filterConfig: Record<string, unknown>
  refreshInterval: number
  autoRefresh: boolean
  isPublic: boolean
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface LayoutConfig {
  cols: number
  rows: number
  gap: number
}

export interface ChartConfig {
  chartCode: string
  position: Position
  customConfig: Record<string, unknown>
}

export interface Position {
  x: number
  y: number
  w: number
  h: number
}

export function getChartData(chartCode: string, params?: Record<string, unknown>) {
  return request.get<ChartData>(`/api/analytics/charts/${chartCode}`, { params })
}

export function getChartDatas(chartCodes: string[], params?: Record<string, unknown>) {
  return request.post<ChartData[]>('/api/analytics/charts/batch', chartCodes, { params })
}

export function getDashboards(dashboardType?: string) {
  return request.get<Dashboard[]>('/api/analytics/charts/dashboards', {
    params: { dashboardType }
  })
}

export function getDashboard(dashboardCode: string) {
  return request.get<Dashboard>(`/api/analytics/charts/dashboards/${dashboardCode}`)
}

export function getDashboardById(id: number) {
  return request.get<Dashboard>(`/api/analytics/charts/dashboards/${id}/detail`)
}

export function createDashboard(data: Partial<Dashboard>) {
  return request.post<Dashboard>('/api/analytics/charts/dashboards', data)
}

export function updateDashboard(id: number, data: Partial<Dashboard>) {
  return request.put<Dashboard>(`/api/analytics/charts/dashboards/${id}`, data)
}

export function deleteDashboard(id: number) {
  return request.delete(`/api/analytics/charts/dashboards/${id}`)
}

export function getDashboardChartData(dashboardCode: string, params?: Record<string, unknown>) {
  return request.get<ChartData[]>(`/api/analytics/charts/dashboards/${dashboardCode}/data`, { params })
}

export function refreshChartCache(chartCode: string) {
  return request.post(`/api/analytics/charts/cache/${chartCode}/refresh`)
}

export function clearChartCache(chartCode: string) {
  return request.delete(`/api/analytics/charts/cache/${chartCode}`)
}
