import request from '../request'

export type Qualification = any
export type QualificationExpiryReminder = any
export type FakeQualification = any
export type QualificationStatistics = any

const base = '/api/admin/risk/qualification'
const toParams = (params: any = {}) => {
  const { pageSize, ...rest } = params
  return { ...rest, size: rest.size ?? pageSize }
}
const listResult = async (p: Promise<any>) => {
  try {
    const res: any = await p
    return res ?? { list: [], total: 0 }
  } catch {
    return { list: [], total: 0 }
  }
}
const stats = async (p: Promise<any>) => {
  try {
    return (await p) || {}
  } catch {
    return {}
  }
}

export const getQualificationAuditList = (params?: any) => listResult(request.get(`${base}/audit-list`, { params: toParams(params) }))
export const getQualificationDetail = (id: number) => request.get(`${base}/${id}`)
export const auditQualification = (id: number, data: any) =>
  request.post(`${base}/audit`, { id, auditStatus: data?.auditStatus || data?.status || data?.action, auditRemark: data?.auditRemark || data?.remark })
export const batchAuditQualifications = (ids: number[], data: any) =>
  request.post(`${base}/batch-audit`, { ids, auditStatus: data?.auditStatus || data?.status, auditRemark: data?.auditRemark || data?.remark })
export const getQualificationExpiryReminders = (params?: any) =>
  listResult(request.get(`${base}/expiring-list`, { params: toParams(params) }))
export const getExpiredQualifications = (params?: any) =>
  listResult(request.get(`${base}/expired-list`, { params: toParams(params) }))
export const sendExpiryReminderNotification = (id: number) => request.post(`${base}/send-expire-notice`, { ids: [id] })
export const batchSendExpiryReminderNotifications = (ids: number[]) => request.post(`${base}/send-expire-notice`, { ids })
export const createQualificationExpiryReminder = async (data: any) => data
export const updateQualificationExpiryReminder = async (id: number, data: any) => data
export const deleteQualificationExpiryReminder = async () => true
export const getFakeQualificationList = (params?: any) => listResult(request.get(`${base}/fake-list`, { params: toParams(params) }))
export const getFakeQualificationDetail = (id: number) => request.get(`${base}/${id}`)
export const confirmFakeQualification = (id: number, data: any) => request.post(`${base}/mark-fake`, { id, ...data })
export const rejectFakeQualification = (id: number, reason: string) => request.post(`${base}/cancel-fake`, { id, reason })
export const getQualificationStatistics = (params?: any) => stats(request.get(`${base}/statistics`, { params }))
export const getExpiringQualifications = (days = 30) => listResult(request.get(`${base}/expiring-list`, { params: { days } }))
export const exportQualifications = (params?: any) => request.get(`${base}/audit-list`, { params })
export const exportQualificationList = async (params?: any) => {
  const res: any = await getQualificationAuditList({ ...params, page: 1, size: 1000 })
  return Array.isArray(res) ? res : res?.list ?? res?.records ?? res?.data ?? []
}

const detailCall = (id: number) => request.get(`${base}/${id}`)
export const qualificationControlApi = {
  getShopQualificationList: (params?: any) => getQualificationAuditList(params),
  getQualificationDetail: detailCall,
  auditQualification: (id: number, data?: any) => auditQualification(id, data),
  verifyQualification: (id: number) => auditQualification(id, { auditStatus: 'approved' }),
  getQualificationStatistics: () => getQualificationStatistics(),
  getExpiringQualifications: (params?: any) => getQualificationExpiryReminders(params),
  getExpiryStatistics: () => stats(request.get(`${base}/statistics`)),
  sendReminder: (id: number) => sendExpiryReminderNotification(id),
  sendAllReminders: () => request.post(`${base}/send-expire-notice`, {}),
  batchSendReminder: (ids: number[]) => batchSendExpiryReminderNotifications(ids),
  initiateExtend: (id: number) => request.post(`${base}/send-expire-notice`, { ids: [id] }),
  batchInitiateExtend: (ids: number[]) => request.post(`${base}/send-expire-notice`, { ids }),
  getFakeQualifications: (params?: any) => getFakeQualificationList(params),
  getFakeQualificationDetail,
  getFakeDetectionStatistics: () => stats(request.get(`${base}/statistics`)),
  excludeSuspect: (id: number, data?: any) => rejectFakeQualification(id, data?.reason || ''),
  warnShop: (id: number) => request.post(`${base}/mark-fake`, { id }),
  punishShop: (id: number) => request.post(`${base}/mark-fake`, { id }),
}
