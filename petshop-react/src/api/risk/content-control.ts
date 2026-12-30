import request from '../request'

export type ContentAuditRecord = any
export type ContentReport = any
export type SensitiveWord = any
export type AuditLog = any

const base = '/api/admin/risk/content'
const safe = async (p: Promise<any>, fallback: any) => {
  try {
    return await p
  } catch {
    return fallback
  }
}

export const getContentAuditList = (params?: any) => safe(request.get(`${base}/audit/list`, { params }), { list: [], total: 0 })
export const getContentAuditDetail = (id: number) => safe(request.get(`${base}/audit/${id}`), null)
export const auditContent = (id: number, data: any) => request.put(`${base}/audit/${id}/audit`, data)
export const batchAuditContent = (ids: number[], data: any) => request.put(`${base}/audit/batch/audit`, { ids, ...data })
export const getSensitiveWordList = (params?: any) => safe(request.get(`${base}/sensitive-word/list`, { params }), { list: [], total: 0 })
export const createSensitiveWord = (data: any) => request.post(`${base}/sensitive-word`, data)
export const updateSensitiveWord = (id: number, data: any) => request.put(`${base}/sensitive-word/${id}`, data)
export const deleteSensitiveWord = (id: number) => request.delete(`${base}/sensitive-word/${id}`)
export const batchDeleteSensitiveWords = (ids: number[]) => request.delete(`${base}/sensitive-word/batch`, { data: { ids } })
export const toggleSensitiveWord = (id: number, enabled: boolean) => request.put(`${base}/sensitive-word/${id}/toggle`, { enabled })
export const importSensitiveWords = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(`${base}/sensitive-word/import`, formData)
}
export const exportSensitiveWords = () => request.get(`${base}/sensitive-word/export`)
export const getContentReportList = (params?: any) => safe(request.get(`${base}/report/list`, { params }), { list: [], total: 0 })
export const getContentReportDetail = (id: number) => safe(request.get(`${base}/report/${id}`), null)
export const handleContentReport = (id: number, data: any) => request.put(`${base}/report/${id}/handle`, data)
export const batchHandleContentReports = (ids: number[], data: any) => request.put(`${base}/report/batch/handle`, { ids, ...data })
export const getAuditLogList = (params?: any) => safe(request.get(`${base}/audit-log/list`, { params }), { list: [], total: 0 })
export const getAuditLogDetail = (id: number) => safe(request.get(`${base}/audit-log/${id}`), null)
export const getContentAuditStatistics = (params?: any) => safe(request.get(`${base}/statistics`, { params }), {})

const emptyList = { list: [], total: 0 }
const emptyStats = {}
const listCall = (path: string, params?: any) => safe(request.get(`${base}/${path}`, { params }), emptyList)

export const contentControlApi = {
  getUserContentList: (params?: any) => listCall('user/list', params),
  getUserContentDetail: (id: number) => safe(request.get(`${base}/user/${id}`), null),
  auditUserContent: (id: number, data?: any) => request.put(`${base}/user/${id}/audit`, data),
  batchAuditUserContent: (ids: number[], data?: any) => request.put(`${base}/user/batch/audit`, { ids, ...data }),
  getUserContentStatistics: () => safe(request.get(`${base}/user/statistics`), emptyStats),
  getShopContentList: (params?: any) => listCall('shop/list', params),
  getShopContentDetail: (id: number) => safe(request.get(`${base}/shop/${id}`), null),
  auditShopContent: (id: number, data?: any) => request.put(`${base}/shop/${id}/audit`, data),
  getShopContentStatistics: () => safe(request.get(`${base}/shop/statistics`), emptyStats),
  getProductContentList: (params?: any) => listCall('product/list', params),
  getProductContentDetail: (id: number) => safe(request.get(`${base}/product/${id}`), null),
  auditProductContent: (id: number, data?: any) => request.put(`${base}/product/${id}/audit`, data),
  getProductContentStatistics: () => safe(request.get(`${base}/product/statistics`), emptyStats),
}
