import request from '../request'

const toList = (res: any) => (Array.isArray(res) ? res : res?.list ?? res?.data ?? [])

export interface AppointmentOverview {
  totalAppointments?: number
  pendingCount?: number
  confirmedCount?: number
  inProgressCount?: number
  completedCount?: number
  cancelledCount?: number
  exceptionCount?: number
  totalRevenue?: number
  avgRating?: number
  completionRate?: number
  cancellationRate?: number
  satisfactionRate?: number
  todayAppointments?: number
  weekAppointments?: number
  monthAppointments?: number
  [key: string]: any
}

export interface AppointmentException {
  id: number
  appointmentId?: number
  exceptionType?: string
  merchantId?: number
  merchantName?: string
  userName?: string
  description?: string
  severity?: string
  status?: string
  handleResult?: string
  handleNote?: string
  handledAt?: string
  createTime?: string
  [key: string]: any
}

export interface ResourceSchedule {
  id: number
  merchantId?: number
  merchantName?: string
  resourceType?: string
  resourceId?: number
  resourceName?: string
  scheduleDate?: string
  startTime?: string
  endTime?: string
  capacity?: number
  usedCapacity?: number
  status?: string
  [key: string]: any
}

// ==================== 预约概览 / 监控 ====================
export const getAppointmentOverview = (params?: any) => {
  return request.get<AppointmentOverview>('/api/admin/pms/appointment/overview', { params })
}

export const getAppointmentStatistics = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/statistics', { params })
}

export const getAppointmentTrend = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/monitor/trend', { params })
}

export const getAppointmentMonitors = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/monitor/realtime', { params })
}

export const getRealtimeAppointments = () => {
  return request.get<any>('/api/admin/pms/appointment/monitor/realtime')
}

export const getAppointmentRates = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/monitor/rates', { params })
}

export const getAppointmentPeakHours = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/monitor/trend', { params })
}

export const getAppointmentExperienceAnalysis = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/statistics', { params })
}

export const getAppointmentWaitTimeAnalysis = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/statistics', { params })
}

export const getAppointmentSatisfactionAnalysis = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/statistics', { params })
}

// ==================== 预约异常 ====================
export const getAppointmentExceptions = (params?: any) => {
  return request.get<any>('/api/admin/pms/appointment/exceptions', { params })
}

export const getAppointmentExceptionDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/appointment/exceptions/${id}`)
}

export const handleAppointmentException = (id: number, data: any) => {
  return request.post(`/api/admin/pms/appointment/exceptions/${id}/handle`, data)
}

export const updateAppointmentException = (id: number, data: any) => {
  return handleAppointmentException(id, data)
}

export const getAppointmentExceptionStatistics = async (params?: any) => {
  const res: any = await getAppointmentExceptions({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return {
    totalExceptions: list.length,
    pendingExceptions: list.filter((item: any) => item.status === 'pending').length,
    processingExceptions: list.filter((item: any) => item.status === 'processing').length,
    resolvedExceptions: list.filter((item: any) => item.status === 'resolved' || item.status === 'closed').length,
  }
}

export const getTimeoutUnconfirmedAppointments = async (params?: any) => {
  const res: any = await getAppointmentExceptions({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return list.filter(
    (item: any) => item.exceptionType === 'timeout' || item.exceptionType === 'timeout_unconfirmed' || item.type === 'timeout'
  )
}

export const getResourceConflictAppointments = async (params?: any) => {
  const res: any = await getAppointmentExceptions({ page: 1, pageSize: 1000, ...params })
  const list = toList(res)
  return list.filter(
    (item: any) => item.exceptionType === 'resource_conflict' || item.exceptionType === 'conflict' || item.type === 'conflict'
  )
}

// ==================== 资源排班 ====================
export const getResourceSchedules = (params?: any) => {
  return request.get<any>('/api/admin/pms/resources/schedules', { params })
}

export const getResourceScheduleDetail = async (id: number) => {
  const res: any = await getResourceSchedules({ page: 1, pageSize: 1000 })
  const list = toList(res)
  return list.find((item: any) => Number(item.id) === Number(id)) || {}
}

export const createResourceSchedule = (data: any) => {
  return request.post<any>('/api/admin/pms/resources/schedules', data)
}

export const updateResourceSchedule = (id: number, data: any) => {
  return request.put<any>(`/api/admin/pms/resources/schedules/${id}`, data)
}

export const deleteResourceSchedule = (id: number) => {
  return request.delete(`/api/admin/pms/resources/schedules/${id}`)
}

export const batchCreateResourceSchedules = async (items: any[]) => {
  const results = []
  for (const item of items) {
    results.push(await createResourceSchedule(item))
  }
  return results
}

export const getResourceAvailability = (params?: any) => {
  return request.get<any>('/api/admin/pms/resources/available', { params })
}

export const getResourceUsageStatistics = (params?: any) => {
  return request.get<any>('/api/admin/pms/resources/utilization', { params })
}

export const checkResourceConflict = async (data: any) => {
  try {
    const res: any = await getResourceSchedules({
      merchantId: data?.merchantId,
      resourceType: data?.resourceType,
      scheduleDate: data?.scheduleDate,
    })
    const list = toList(res)
    const targetDate = data?.scheduleDate
    const start = data?.startTime
    const end = data?.endTime
    const conflicts = list.filter((item: any) => {
      if (data?.id && Number(item.id) === Number(data.id)) return false
      if (targetDate && item.scheduleDate && item.scheduleDate !== targetDate) return false
      if (data?.resourceType && item.resourceType && item.resourceType !== data.resourceType) return false
      if (start && end && item.startTime && item.endTime) {
        return start < item.endTime && end > item.startTime
      }
      return true
    })
    return { hasConflict: conflicts.length > 0, conflicts }
  } catch (error) {
    return { hasConflict: false, conflicts: [] }
  }
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const deleteAppointmentException = (id: number) => {
  return request.delete(`/api/pms/appointment-exceptions/${id}`)
}
