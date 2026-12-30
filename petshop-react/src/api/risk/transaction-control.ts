import request from '../request'

export type TransactionRisk = any
export type BrushOrderRecord = any
export type MaliciousOrderRecord = any
export type TradeWarningConfig = any
export type TradeWarningRecord = any
export type TransactionRiskStatistics = any

const base = '/api/admin/risk/transactions'
const toParams = (params: any = {}) => {
  const { pageSize, ...rest } = params
  return { ...rest, size: rest.size ?? pageSize }
}

export const getTransactionRiskList = (params?: any) => request.get(`${base}/list`, { params: toParams(params) })
export const getTransactionRiskDetail = (id: number) => request.get(`${base}/${id}`)
export const handleTransactionRisk = (id: number, data: any) =>
  request.post(`${base}/handle`, { id, handleType: data?.handleType || data?.action || 'mark_normal', handleResult: data?.handleResult || data?.result, handleRemark: data?.handleRemark || data?.remark })
export const getBrushOrderList = (params?: any) => request.get(`${base}/brush-list`, { params: toParams(params) })
export const confirmBrushOrder = (id: number) =>
  request.post(`${base}/handle`, { id, handleType: 'confirm_brush', handleResult: '确认刷单' })
export const rejectBrushOrder = (id: number, reason: string) =>
  request.post(`${base}/handle`, { id, handleType: 'ignore', handleResult: '忽略', handleRemark: reason })
export const getMaliciousOrderList = (params?: any) => request.get(`${base}/malicious-list`, { params: toParams(params) })
export const confirmMaliciousOrder = (id: number, data: any) =>
  request.post(`${base}/handle`, { id, handleType: 'confirm_malicious', handleResult: data?.result || '确认恶意下单', handleRemark: data?.remark })
export const rejectMaliciousOrder = (id: number, reason: string) =>
  request.post(`${base}/handle`, { id, handleType: 'ignore', handleResult: '忽略', handleRemark: reason })
export const getTradeWarningRecords = (params?: any) => request.get(`${base}/warning-list`, { params: toParams(params) })
export const handleWarningRecord = (id: number, data: any) =>
  request.post(`${base}/handle`, { id, handleType: 'handle_warning', handleResult: data?.result, handleRemark: data?.remark })
export const getTransactionRiskStatistics = (params?: any) => request.get(`${base}/statistics`, { params })
export const markWarningRecordAsRead = (id: number) => handleWarningRecord(id, { result: '已读' })
export const getTradeWarningConfigs = async () => []
export const createTradeWarningConfig = async (data: any) => data
export const updateTradeWarningConfig = async (id: number, data: any) => data
export const deleteTradeWarningConfig = async () => true
export const toggleTradeWarningConfig = async (id: number, enabled: boolean) => ({ id, enabled })
