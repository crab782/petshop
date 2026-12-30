import request from '../request'

export type SecurityEvent = any
export type LoginRecord = any
export type AttackDetection = any
export type Vulnerability = any

const base = '/api/admin/risk/security'
const toParams = (params: any = {}) => {
  const { pageSize, ...rest } = params
  return { ...rest, size: rest.size ?? pageSize }
}
const safeList = async (p: Promise<any>) => {
  try {
    const res: any = await p
    return res ?? { list: [], total: 0 }
  } catch {
    return { list: [], total: 0 }
  }
}
const safeObj = async (p: Promise<any>) => {
  try {
    return (await p) || {}
  } catch {
    return {}
  }
}

export const getSecurityEventList = (params?: any) => safeList(request.get(`${base}/event/list`, { params: toParams(params) }))
export const getSecurityEventDetail = (id: number) => request.get(`${base}/event/${id}`)
export const handleSecurityEvent = (id: number, data: any) =>
  request.post(`${base}/event/handle`, null, { params: { id, handleType: data?.handleType || 'handle', handleRemark: data?.handleRemark || data?.remark } })
export const batchHandleSecurityEvents = (ids: number[], data: any) =>
  request.post(`${base}/event/batch-handle`, ids, { params: { handleType: data?.handleType || 'handle', handleRemark: data?.handleRemark || data?.remark } })
export const getLoginRecordList = (params?: any) => safeList(request.get(`${base}/login-log/list`, { params: toParams(params) }))
export const getAbnormalLoginRecords = (params?: any) => safeList(request.get(`${base}/login-log/abnormal-list`, { params: toParams(params) }))
export const getLoginRecordDetail = async (id: number) => {
  const res: any = await getLoginRecordList({ page: 1, size: 1000 })
  const all = Array.isArray(res) ? res : res?.list ?? res?.records ?? res?.data ?? []
  return all.find((i: any) => String(i.id) === String(id)) || null
}
export const getAttackDetectionList = (params?: any) => safeList(request.get(`${base}/attack/list`, { params: toParams(params) }))
export const getAttackDetectionDetail = (id: number) => request.get(`${base}/attack/${id}`)
export const addIpBlacklist = (ipAddress: string, reason: string, duration?: number) =>
  request.post(`${base}/attack/block-ip`, null, { params: { ipAddress, blockDuration: duration ?? 60, reason } })
export const removeIpBlacklist = (ipAddress: string) => request.post(`${base}/attack/block-ip`, null, { params: { ipAddress, blockDuration: 0, reason: 'unblock' } })
export const getVulnerabilityList = (params?: any) => safeList(request.get(`${base}/vulnerability/list`, { params: toParams(params) }))
export const getVulnerabilityDetail = (id: number) => request.get(`${base}/vulnerability/${id}`)
export const createVulnerability = (data: any) => request.post(`${base}/vulnerability`, data)
export const updateVulnerability = (id: number, data: any) => request.post(`${base}/vulnerability/fix`, null, { params: { id, fixStatus: data?.fixStatus || 'fixed', fixRemark: data?.fixRemark } })
export const updateVulnerabilityStatus = (id: number, status: string, fixPlan?: string) =>
  request.post(`${base}/vulnerability/fix`, null, { params: { id, fixStatus: status, fixRemark: fixPlan } })
export const verifyVulnerabilityFix = (id: number, data: any) =>
  request.post(`${base}/vulnerability/fix`, null, { params: { id, fixStatus: data?.fixStatus || 'verified', fixRemark: data?.fixRemark } })
export const executeVulnerabilityScan = (scanType = 'full', scanScope = 'all') =>
  request.post(`${base}/vulnerability/scan`, null, { params: { scanType, scanScope } })
export const getSecurityStatistics = (params?: any) => safeObj(request.get(`${base}/statistics`, { params }))
export const getSecurityEventStatistics = (params?: any) => getSecurityStatistics(params)
export const getAttackDetectionStatistics = (params?: any) => getSecurityStatistics(params)
export const getVulnerabilityStatistics = (params?: any) => getSecurityStatistics(params)
export const exportSecurityReport = (params?: any) => request.get(`${base}/statistics`, { params })
