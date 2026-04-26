import request from '../request'

/**
 * 预约概览统计类型
 */
export interface AppointmentOverview {
  totalToday: number
  totalWeek: number
  totalMonth: number
  completedToday: number
  completedWeek: number
  completedMonth: number
  cancelledToday: number
  cancelledWeek: number
  cancelledMonth: number
  pendingToday: number
  pendingWeek: number
  pendingMonth: number
  completionRate: number
  cancellationRate: number
  avgResponseTime: number
  revenueToday: number
  revenueWeek: number
  revenueMonth: number
}

/**
 * 预约趋势数据类型
 */
export interface AppointmentTrend {
  date: string
  total: number
  completed: number
  cancelled: number
  pending: number
  revenue: number
}

/**
 * 预约异常类型
 */
export interface AppointmentException {
  id: number
  appointmentId: number
  orderNo?: string
  serviceName?: string
  merchantName?: string
  userName?: string
  exceptionType: string
  description?: string
  status: 'pending' | 'handling' | 'resolved' | 'ignored'
  handlerId?: number
  handlerName?: string
  handleResult?: string
  createdAt: string
  updatedAt: string
}

/**
 * 预约异常处理请求参数
 */
export interface ExceptionHandleRequest {
  status: 'handling' | 'resolved' | 'ignored'
  handleResult?: string
}

/**
 * 资源排班类型
 */
export interface ResourceSchedule {
  id: number
  merchantId: number
  merchantName?: string
  resourceType: 'staff' | 'vet' | 'room' | 'equipment'
  resourceName?: string
  resourceId: number
  scheduleDate: string
  startTime: string
  endTime: string
  status: 'available' | 'booked' | 'unavailable'
  createdAt?: string
  updatedAt?: string
}

/**
 * 资源排班请求参数
 */
export interface ResourceScheduleRequest {
  merchantId: number
  resourceType: 'staff' | 'vet' | 'room' | 'equipment'
  resourceId: number
  scheduleDate: string
  startTime: string
  endTime: string
  status?: 'available' | 'booked' | 'unavailable'
}

/**
 * 资源排班更新请求参数
 */
export interface ResourceScheduleUpdateRequest {
  status?: 'available' | 'booked' | 'unavailable'
  startTime?: string
  endTime?: string
}

/**
 * 预约监控数据类型
 */
export interface AppointmentMonitor {
  merchantId: number
  merchantName: string
  totalAppointments: number
  completedAppointments: number
  cancelledAppointments: number
  pendingAppointments: number
  completionRate: number
  cancellationRate: number
  avgResponseTime: number
  avgRating: number
}

/**
 * 预约体验分析类型
 */
export interface AppointmentExperienceAnalysis {
  avgWaitTime: number
  avgServiceTime: number
  satisfactionRate: number
  complaintRate: number
  repeatBookingRate: number
  peakHours: Array<{
    hour: number
    count: number
  }>
}

/**
 * ==================== 预约概览统计接口 ====================
 */

/**
 * 获取预约概览统计
 * @param params - 查询参数
 * @returns 预约概览统计数据
 */
export const getAppointmentOverview = (params?: {
  startDate?: string
  endDate?: string
  merchantId?: number
}) => {
  return request.get<AppointmentOverview>('/api/pms/appointments/overview', { params })
}

/**
 * 获取预约趋势数据
 * @param params - 查询参数
 * @returns 预约趋势数据
 */
export const getAppointmentTrend = (params?: {
  startDate?: string
  endDate?: string
  merchantId?: number
  timeUnit?: 'day' | 'week' | 'month'
}) => {
  return request.get<AppointmentTrend[]>('/api/pms/appointments/trend', { params })
}

/**
 * 获取预约监控列表
 * @param params - 查询参数
 * @returns 预约监控列表
 */
export const getAppointmentMonitors = (params?: {
  merchantId?: number
  status?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<AppointmentMonitor[]>('/api/pms/appointments/monitors', { params })
}

/**
 * 获取实时预约数据
 * @returns 实时预约数据
 */
export const getRealtimeAppointments = () => {
  return request.get<{
    pendingCount: number
    confirmedCount: number
    completedTodayCount: number
    cancelledTodayCount: number
    currentWaitCount: number
  }>('/api/pms/appointments/realtime')
}

/**
 * ==================== 预约异常处理接口 ====================
 */

/**
 * 获取预约异常列表
 * @param params - 查询参数
 * @returns 预约异常列表
 */
export const getAppointmentExceptions = (params?: {
  exceptionType?: string
  status?: string
  merchantId?: number
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<AppointmentException[]>('/api/pms/appointment-exceptions', { params })
}

/**
 * 获取预约异常详情
 * @param id - 异常 ID
 * @returns 预约异常详情
 */
export const getAppointmentExceptionDetail = (id: number) => {
  return request.get<AppointmentException>(`/api/pms/appointment-exceptions/${id}`)
}

/**
 * 处理预约异常
 * @param id - 异常 ID
 * @param data - 异常处理请求参数
 * @returns 处理后的预约异常
 */
export const handleAppointmentException = (id: number, data: ExceptionHandleRequest) => {
  return request.put<AppointmentException>(
    `/api/pms/appointment-exceptions/${id}/handle`,
    data
  )
}

/**
 * 更新预约异常
 * @param id - 异常 ID
 * @param data - 预约异常更新参数
 * @returns 更新后的预约异常
 */
export const updateAppointmentException = (
  id: number,
  data: Partial<AppointmentException>
) => {
  return request.put<AppointmentException>(`/api/pms/appointment-exceptions/${id}`, data)
}

/**
 * 删除预约异常
 * @param id - 异常 ID
 * @returns 删除结果
 */
export const deleteAppointmentException = (id: number) => {
  return request.delete(`/api/pms/appointment-exceptions/${id}`)
}

/**
 * 获取预约异常统计
 * @param params - 查询参数
 * @returns 预约异常统计数据
 */
export const getAppointmentExceptionStatistics = (params?: {
  startDate?: string
  endDate?: string
  merchantId?: number
}) => {
  return request.get<{
    totalCount: number
    pendingCount: number
    handlingCount: number
    resolvedCount: number
    ignoredCount: number
    avgHandleTime: number
    byType: Array<{
      type: string
      count: number
    }>
  }>('/api/pms/appointment-exceptions/statistics', { params })
}

/**
 * 获取超时未确认预约列表
 * @param params - 查询参数
 * @returns 超时未确认预约列表
 */
export const getTimeoutUnconfirmedAppointments = (params?: {
  timeoutMinutes?: number
  merchantId?: number
  page?: number
  pageSize?: number
}) => {
  return request.get<AppointmentException[]>('/api/pms/appointment-exceptions/timeout-unconfirmed', {
    params
  })
}

/**
 * 获取资源冲突预约列表
 * @param params - 查询参数
 * @returns 资源冲突预约列表
 */
export const getResourceConflictAppointments = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<AppointmentException[]>('/api/pms/appointment-exceptions/resource-conflict', {
    params
  })
}

/**
 * ==================== 资源排班接口 ====================
 */

/**
 * 获取资源排班列表
 * @param params - 查询参数
 * @returns 资源排班列表
 */
export const getResourceSchedules = (params?: {
  merchantId?: number
  resourceType?: string
  resourceId?: number
  startDate?: string
  endDate?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<ResourceSchedule[]>('/api/pms/resource-schedules', { params })
}

/**
 * 获取资源排班详情
 * @param id - 排班 ID
 * @returns 资源排班详情
 */
export const getResourceScheduleDetail = (id: number) => {
  return request.get<ResourceSchedule>(`/api/pms/resource-schedules/${id}`)
}

/**
 * 创建资源排班
 * @param data - 资源排班请求参数
 * @returns 创建的资源排班
 */
export const createResourceSchedule = (data: ResourceScheduleRequest) => {
  return request.post<ResourceSchedule>('/api/pms/resource-schedules', data)
}

/**
 * 更新资源排班
 * @param id - 排班 ID
 * @param data - 资源排班更新请求参数
 * @returns 更新后的资源排班
 */
export const updateResourceSchedule = (id: number, data: ResourceScheduleUpdateRequest) => {
  return request.put<ResourceSchedule>(`/api/pms/resource-schedules/${id}`, data)
}

/**
 * 删除资源排班
 * @param id - 排班 ID
 * @returns 删除结果
 */
export const deleteResourceSchedule = (id: number) => {
  return request.delete(`/api/pms/resource-schedules/${id}`)
}

/**
 * 批量创建资源排班
 * @param data - 资源排班请求参数数组
 * @returns 批量创建结果
 */
export const batchCreateResourceSchedules = (data: ResourceScheduleRequest[]) => {
  return request.post<{ createdCount: number }>('/api/pms/resource-schedules/batch', data)
}

/**
 * 获取资源可用性
 * @param merchantId - 商家 ID
 * @param resourceType - 资源类型
 * @param date - 日期
 * @returns 资源可用性列表
 */
export const getResourceAvailability = (
  merchantId: number,
  resourceType: string,
  date: string
) => {
  return request.get<ResourceSchedule[]>(
    `/api/pms/resource-schedules/availability/${merchantId}/${resourceType}`,
    { params: { date } }
  )
}

/**
 * 获取资源使用统计
 * @param params - 查询参数
 * @returns 资源使用统计数据
 */
export const getResourceUsageStatistics = (params?: {
  merchantId?: number
  resourceType?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalSchedules: number
    availableSchedules: number
    bookedSchedules: number
    unavailableSchedules: number
    usageRate: number
    byResourceType: Array<{
      resourceType: string
      total: number
      booked: number
      usageRate: number
    }>
  }>('/api/pms/resource-schedules/statistics', { params })
}

/**
 * 获取资源冲突检测
 * @param merchantId - 商家 ID
 * @param resourceType - 资源类型
 * @param resourceId - 资源 ID
 * @param date - 日期
 * @param startTime - 开始时间
 * @param endTime - 结束时间
 * @returns 冲突检测结果
 */
export const checkResourceConflict = (
  merchantId: number,
  resourceType: string,
  resourceId: number,
  date: string,
  startTime: string,
  endTime: string
) => {
  return request.get<{ hasConflict: boolean; conflicts: ResourceSchedule[] }>(
    `/api/pms/resource-schedules/conflict-check`,
    {
      params: {
        merchantId,
        resourceType,
        resourceId,
        date,
        startTime,
        endTime
      }
    }
  )
}

/**
 * ==================== 预约体验优化接口 ====================
 */

/**
 * 获取预约体验分析
 * @param params - 查询参数
 * @returns 预约体验分析数据
 */
export const getAppointmentExperienceAnalysis = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<AppointmentExperienceAnalysis>(
    '/api/pms/appointments/experience-analysis',
    { params }
  )
}

/**
 * 获取预约等待时间分析
 * @param params - 查询参数
 * @returns 预约等待时间分析数据
 */
export const getAppointmentWaitTimeAnalysis = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    avgWaitTime: number
    maxWaitTime: number
    minWaitTime: number
    byHour: Array<{
      hour: number
      avgWaitTime: number
      count: number
    }>
  }>('/api/pms/appointments/wait-time-analysis', { params })
}

/**
 * 获取预约满意度分析
 * @param params - 查询参数
 * @returns 预约满意度分析数据
 */
export const getAppointmentSatisfactionAnalysis = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    avgSatisfaction: number
    satisfactionDistribution: Array<{
      rating: number
      count: number
      percentage: number
    }>
    complaintCount: number
    praiseCount: number
  }>('/api/pms/appointments/satisfaction-analysis', { params })
}

/**
 * 获取预约高峰时段
 * @param params - 查询参数
 * @returns 预约高峰时段数据
 */
export const getAppointmentPeakHours = (params?: {
  merchantId?: number
  startDate?: string
  endDate?: string
}) => {
  return request.get<Array<{
    hour: number
    count: number
    avgDuration: number
    completionRate: number
  }>>('/api/pms/appointments/peak-hours', { params })
}
