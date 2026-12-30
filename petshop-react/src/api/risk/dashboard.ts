import request from '../request'

export type RiskDashboardData = any
export type PendingRiskItem = any

const base = '/api/admin/risk/dashboard'

export const getRiskOverview = (params?: any) => request.get(`${base}/overview`, { params })
export const getRiskTrend = (params?: any) => request.get(`${base}/trend`, { params })
export const getRiskDistribution = (params?: any) => request.get(`${base}/distribution`, { params })
export const getPendingRisks = (params?: any) => request.get(`${base}/pending-list`, { params })
export const getRiskHandleEfficiency = (params?: any) => request.get(`${base}/handle-efficiency`, { params })
export const getWarningStatistics = (params?: any) => request.get(`${base}/warning-stats`, { params })
export const getRiskTopSources = (params?: any) => request.get(`${base}/top-sources`, { params })
export const getRealtimeActivities = () => request.get(`${base}/realtime-activities`)
export const getTransactionStats = (params?: any) => request.get(`${base}/transaction-stats`, { params })
export const getContentStats = (params?: any) => request.get(`${base}/content-stats`, { params })
export const getQualificationStats = (params?: any) => request.get(`${base}/qualification-stats`, { params })
export const getDataStats = (params?: any) => request.get(`${base}/data-stats`, { params })
export const getSecurityStats = (params?: any) => request.get(`${base}/security-stats`, { params })

export const getRiskDashboardData = async (params?: any): Promise<RiskDashboardData> => {
  const calls = [
    getRiskOverview(params),
    getRiskTrend(params),
    getRiskDistribution(params),
    getPendingRisks(params),
    getRiskHandleEfficiency(params),
    getWarningStatistics(params),
    getRealtimeActivities(),
  ]
  const [overview, trend, distribution, pending, efficiency, warning, activities] = await Promise.all(
    calls.map((p) => p.catch(() => null))
  )
  return {
    overview: overview || {},
    trend: trend || [],
    distribution: distribution || {},
    pending: pending || [],
    efficiency: efficiency || {},
    warning: warning || {},
    activities: activities || [],
  }
}

export const getHighRiskUsers = async () => []
export const getHighRiskMerchants = async () => []
export const getRuleHitStatistics = () => request.get(`${base}/warning-stats`).catch(() => ({}))
export const refreshRiskDashboard = () => getRiskDashboardData()
export const getRealTimeRiskData = () => getRealtimeActivities().catch(() => ({ activities: [] }))
export const exportRiskDashboard = async (params?: any) => request.get(`${base}/overview`, { params })
