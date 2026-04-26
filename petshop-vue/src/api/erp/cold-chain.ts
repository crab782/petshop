import request from '../request'

/**
 * 冷链监控信息接口
 */
export interface ColdChainMonitor {
  id: number
  orderNo: string
  vehicleId: string
  vehicleType?: string
  currentTemp: number
  targetTemp: number
  tempRange: {
    min: number
    max: number
  }
  humidity?: number
  location?: string
  latitude?: number
  longitude?: number
  status: 'normal' | 'warning' | 'abnormal'
  driverName?: string
  driverPhone?: string
  departureTime?: string
  expectedArrivalTime?: string
  actualArrivalTime?: string
  alarmCount: number
  lastUpdateTime: string
  createTime: string
}

/**
 * 冷链报警信息接口
 */
export interface ColdChainAlarm {
  id: number
  monitorId: number
  orderNo: string
  vehicleId: string
  alarmType: 'temperature_high' | 'temperature_low' | 'humidity_high' | 'humidity_low' | 'device_offline'
  alarmLevel: 'info' | 'warning' | 'critical'
  currentValue: number
  thresholdValue: number
  location?: string
  handled: boolean
  handlerId?: number
  handlerName?: string
  handleTime?: string
  handleNote?: string
  createTime: string
}

/**
 * 冷链监控列表查询参数
 */
export interface ColdChainMonitorListParams {
  page?: number
  pageSize?: number
  keyword?: string
  orderNo?: string
  vehicleId?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取冷链监控列表
 */
export function getColdChainMonitorList(params: ColdChainMonitorListParams) {
  return request({
    url: '/api/admin/erp/cold-chain/list',
    method: 'get',
    params
  })
}

/**
 * 获取冷链监控详情
 */
export function getColdChainMonitorDetail(id: number) {
  return request({
    url: `/api/admin/erp/cold-chain/${id}`,
    method: 'get'
  })
}

/**
 * 获取实时监控数据
 */
export function getRealtimeMonitor(id: number) {
  return request({
    url: `/api/admin/erp/cold-chain/${id}/realtime`,
    method: 'get'
  })
}

/**
 * 获取报警列表
 */
export function getAlarmList(params: {
  page?: number
  pageSize?: number
  monitorId?: number
  orderNo?: string
  alarmType?: string
  alarmLevel?: string
  handled?: boolean
  startTime?: string
  endTime?: string
}) {
  return request({
    url: '/api/admin/erp/cold-chain/alarm/list',
    method: 'get',
    params
  })
}

/**
 * 处理报警
 */
export function handleAlarm(id: number, note: string) {
  return request({
    url: `/api/admin/erp/cold-chain/alarm/${id}/handle`,
    method: 'put',
    data: { note }
  })
}

/**
 * 批量处理报警
 */
export function batchHandleAlarms(ids: number[], note: string) {
  return request({
    url: '/api/admin/erp/cold-chain/alarm/batch/handle',
    method: 'put',
    data: { ids, note }
  })
}

/**
 * 获取报警统计
 */
export function getAlarmStats() {
  return request({
    url: '/api/admin/erp/cold-chain/alarm/stats',
    method: 'get'
  })
}

/**
 * 获取未处理报警数量
 */
export function getUnhandledAlarmCount() {
  return request({
    url: '/api/admin/erp/cold-chain/alarm/unhandled/count',
    method: 'get'
  })
}

/**
 * 导出冷链监控数据
 */
export function exportColdChainData(params: ColdChainMonitorListParams) {
  return request({
    url: '/api/admin/erp/cold-chain/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
