import {
  getOperationProjects,
  getProjectStatisticsSummary as getOperationProjectStatisticsSummary,
  getProjectStatisticsDetail as getOperationProjectStatisticsDetail,
} from './operation-project'

export const getProjectMonitors = (params?: any) => {
  return getOperationProjects(params)
}

export const getProjectMonitorSummary = (params?: any) => {
  return getOperationProjectStatisticsSummary(params)
}

export const getProjectMonitorDetail = (id: number) => {
  return getOperationProjectStatisticsDetail(id)
}

export const getProjectStatistics = (params?: any) => {
  return getOperationProjects(params)
}

export const getProjectStatisticsSummary = (params?: any) => {
  return getOperationProjectStatisticsSummary(params)
}

export const getProjectStatisticsDetail = (id: number) => {
  return getOperationProjectStatisticsDetail(id)
}
