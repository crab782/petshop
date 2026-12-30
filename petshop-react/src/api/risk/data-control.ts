import request from '../request'

export type DataAccessRecord = any
export type DataAnomaly = any
export type DataExportAudit = any
export type DataComplianceCheck = any

const base = '/api/admin/risk/data'
const safeList = async (p: Promise<any>) => {
  try {
    const res: any = await p
    return res ?? { list: [], total: 0 }
  } catch {
    return { list: [], total: 0 }
  }
}
const safeStats = async (p: Promise<any>) => {
  try {
    return (await p) || {}
  } catch {
    return {}
  }
}
const toParams = (params: any = {}) => {
  const { pageSize, ...rest } = params
  return { ...rest, size: rest.size ?? pageSize }
}

export const getDataAccessRecords = (params?: any) => safeList(request.get(`${base}/access-record/list`, { params: toParams(params) }))
export const getDataAccessRecordDetail = (id: number) => request.get(`${base}/access-record/${id}`)
export const getDataAnomalyList = (params?: any) => safeList(request.get(`${base}/anomaly/list`, { params: toParams(params) }))
export const getDataAnomalyDetail = (id: number) => request.get(`${base}/anomaly/${id}`)
export const handleDataAnomaly = (id: number, data: any) => request.put(`${base}/anomaly/${id}/handle`, data)
export const batchHandleDataAnomalies = (ids: number[], data: any) => request.put(`${base}/anomaly/batch/handle`, { ids, ...data })
export const getDataExportAuditList = (params?: any) => safeList(request.get(`${base}/export-audit/list`, { params: toParams(params) }))
export const getDataExportAuditDetail = (id: number) => request.get(`${base}/export-audit/${id}`)
export const approveDataExport = (id: number, data: any) => request.put(`${base}/export-audit/${id}/approve`, data)
export const getDataComplianceCheckList = (params?: any) => safeList(request.get(`${base}/compliance-check/list`, { params: toParams(params) }))
export const getDataComplianceCheckDetail = (id: number) => request.get(`${base}/compliance-check/${id}`)
export const executeDataComplianceCheck = (checkType: string, target: string) => request.post(`${base}/compliance-check/execute`, { checkType, target })
export const batchExecuteDataComplianceChecks = (checkTypes: string[]) => request.post(`${base}/compliance-check/batch/execute`, { checkTypes })
export const updateDataComplianceCheckStatus = (id: number, status: 'pending' | 'completed') => request.put(`${base}/compliance-check/${id}/status`, { status })
export const getDataAccessStatistics = (params?: any) => safeStats(request.get(`${base}/access-statistics`, { params }))
export const getDataAnomalyStatistics = (params?: any) => safeStats(request.get(`${base}/anomaly-statistics`, { params }))
export const getDataComplianceStatistics = (params?: any) => safeStats(request.get(`${base}/compliance-statistics`, { params }))
export const exportDataExportAudits = (params?: any) => request.get(`${base}/export-audit/export`, { params })
