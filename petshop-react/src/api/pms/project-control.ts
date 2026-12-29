/**
 * 平台端 PMS 运营项目监控与统计接口。
 * 后端暂无对应接口时返回空数据，保证页面可以正常渲染。
 */

export interface ProjectMonitor {
  id: number
  projectName: string
  merchantName: string
  status: string
  health: string
  uptime: number
  responseTime: number
  lastCheckTime: string
  monitorUrl?: string
  checkInterval?: number
  metrics?: Record<string, any>
  alerts?: Array<{ id: number; message?: string; [key: string]: any }>
  [key: string]: any
}

export interface ProjectMonitorSummary {
  totalProjects: number
  healthyCount: number
  warningCount: number
  criticalCount: number
  avgUptime: number
}

export interface ProjectStatistics {
  id: number
  projectName: string
  merchantName: string
  revenue: number
  orderCount: number
  completionRate: number
  status: string
  statisticsTime: string
  period: string
  yearOverYear: number
  details?: string
  [key: string]: any
}

export interface ProjectStatisticsSummary {
  totalProjects: number
  totalRevenue: number
  totalOrders: number
  avgCompletionRate: number
  growthRate: number
}

export async function getProjectMonitors(params?: any) {
  return { code: 200, data: [] as ProjectMonitor[], params }
}

export async function getProjectMonitorDetail(id: number) {
  return { code: 200, data: null as ProjectMonitor | null, id }
}

export async function getProjectMonitorSummary(params?: any) {
  return {
    code: 200,
    data: {
      totalProjects: 0,
      healthyCount: 0,
      warningCount: 0,
      criticalCount: 0,
      avgUptime: 0
    } as ProjectMonitorSummary,
    params
  }
}

export async function getProjectStatistics(params?: any) {
  return { code: 200, data: [] as ProjectStatistics[], params }
}

export async function getProjectStatisticsDetail(id: number) {
  return { code: 200, data: null as ProjectStatistics | null, id }
}

export async function getProjectStatisticsSummary(params?: any) {
  return {
    code: 200,
    data: {
      totalProjects: 0,
      totalRevenue: 0,
      totalOrders: 0,
      avgCompletionRate: 0,
      growthRate: 0
    } as ProjectStatisticsSummary,
    params
  }
}
