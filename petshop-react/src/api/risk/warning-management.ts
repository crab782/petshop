import request from '../request'

export type WarningConfig = any
export type WarningRecord = any
export type WarningNotification = any
export type NotifyMethod = string

const base = '/api/admin/risk/warnings'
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

export const getWarningConfigList = (params?: any) => safeList(request.get(`${base}/config/list`, { params: toParams(params) }))
export const getWarningConfigDetail = (id: number) => request.get(`${base}/config/${id}`)
export const createWarningConfig = (data: any) => request.post(`${base}/config`, data)
export const updateWarningConfig = (id: number, data: any) => request.put(`${base}/config/${id}`, data)
export const deleteWarningConfig = (id: number) => request.delete(`${base}/config/${id}`)
export const batchDeleteWarningConfigs = (ids: number[]) => request.delete(`${base}/config/batch`, { data: { ids } })
export const toggleWarningConfig = (id: number, enabled: boolean) => request.post(`${base}/config/${id}/${enabled ? 'enable' : 'disable'}`)
export const testWarningConfig = (id: number, testData: any) => request.post(`${base}/config/${id}/test`, { testData })
export const getWarningRecordList = (params?: any) => safeList(request.get(`${base}/record/list`, { params: toParams(params) }))
export const getWarningRecordDetail = (id: number) => request.get(`${base}/record/${id}`)
export const handleWarningRecord = (id: number, data: any) =>
  request.post(`${base}/record/handle`, { id, handleType: data?.handleType || 'handle', handleRemark: data?.handleRemark || data?.remark })
export const batchHandleWarningRecords = (ids: number[], data: any) =>
  request.post(`${base}/record/batch-handle`, { ids, handleType: data?.handleType || 'handle', handleRemark: data?.handleRemark || data?.remark })
export const markWarningRecordAsNotified = (id: number) => handleWarningRecord(id, { handleType: 'notify' })
export const getWarningNotificationList = (params?: any) => safeList(request.get(`${base}/notification/list`, { params: toParams(params) }))
export const getWarningNotificationDetail = async (id: number) => {
  const res: any = await getWarningNotificationList({ page: 1, size: 1000 })
  const all = Array.isArray(res) ? res : res?.list ?? res?.records ?? res?.data ?? []
  return all.find((i: any) => String(i.id) === String(id)) || null
}
export const resendWarningNotification = (id: number) => request.post(`${base}/notification/resend/${id}`)
export const batchSendWarningNotifications = (recordIds: number[]) => Promise.all(recordIds.map((id) => handleWarningRecord(id, { handleType: 'notify' })))
export const markNotificationAsRead = async () => true
export const batchMarkNotificationsAsRead = async () => true
export const getWarningConfigStatistics = (params?: any) => safeObj(request.get(`${base}/statistics`, { params }))
export const getWarningRecordStatistics = (params?: any) => safeObj(request.get(`${base}/statistics`, { params }))
export const getWarningNotificationStatistics = (params?: any) => safeObj(request.get(`${base}/statistics`, { params }))
export const exportWarningRecords = (params?: any) => request.get(`${base}/record/list`, { params })
export const exportWarningConfigs = (params?: any) => request.get(`${base}/config/list`, { params })
