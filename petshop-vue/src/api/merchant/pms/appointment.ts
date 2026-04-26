import request from '@/utils/request'

/**
 * 预约状态枚举
 */
export type AppointmentStatus = 
  | 'pending'      // 待确认
  | 'confirmed'    // 已确认
  | 'checked_in'   // 排队中
  | 'in_service'   // 服务中
  | 'completed'    // 已完成
  | 'cancelled'    // 已取消

/**
 * 预约来源枚举
 */
export type AppointmentSource = 
  | 'online'       // 线上预约
  | 'offline'      // 到店预约
  | 'phone'        // 电话预约

/**
 * 预约接口类型
 */
export interface Appointment {
  id: number
  userId: number
  userName: string
  userPhone?: string
  petId: number
  petName: string
  serviceItemId: number
  serviceItemName: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  appointmentTime: string
  duration: number
  status: AppointmentStatus
  source: AppointmentSource
  totalPrice: number
  deposit?: number
  queueNumber?: number
  remark?: string
  cancelReason?: string
  createdAt: string
  updatedAt: string
}

/**
 * 预约列表查询参数
 */
export interface AppointmentListQuery {
  page?: number
  pageSize?: number
  status?: AppointmentStatus
  source?: AppointmentSource
  technicianId?: number
  serviceItemId?: number
  userId?: number
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 预约创建请求
 */
export interface AppointmentCreateRequest {
  userId?: number
  userName: string
  userPhone?: string
  petId?: number
  petName?: string
  serviceItemId: number
  technicianId?: number
  veterinarianId?: number
  appointmentTime: string
  duration: number
  source?: AppointmentSource
  totalPrice: number
  remark?: string
}

/**
 * 预约更新请求
 */
export interface AppointmentUpdateRequest {
  status?: AppointmentStatus
  technicianId?: number
  veterinarianId?: number
  appointmentTime?: string
  duration?: number
  remark?: string
  queueNumber?: number
  [key: string]: any
}

/**
 * 预约分配请求
 */
export interface AppointmentAllocateRequest {
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
}

/**
 * 预约提醒请求
 */
export interface AppointmentReminderRequest {
  type: string
  content: string
}

/**
 * 预约异常上报请求
 */
export interface AppointmentExceptionRequest {
  type: string
  description: string
}

/**
 * 日历视图数据
 */
export interface CalendarAppointment {
  id: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: AppointmentStatus
  technicianName?: string
}

/**
 * 预约统计数据
 */
export interface AppointmentStats {
  totalToday: number
  waitingCount: number
  inServiceCount: number
  completedCount: number
  cancelledCount: number
  totalRevenue: number
  weekGrowth?: number
  monthGrowth?: number
}

/**
 * 排队信息
 */
export interface QueueInfo {
  appointmentId: number
  queueNumber: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianName?: string
}

/**
 * 获取预约列表
 * @param params - 查询参数
 * @returns 预约列表
 */
export function getAppointmentList(params?: AppointmentListQuery) {
  return request<Appointment[]>('/merchant/pms/appointments', { params })
}

/**
 * 获取预约详情
 * @param id - 预约 ID
 * @returns 预约详情
 */
export function getAppointmentDetail(id: number) {
  return request<Appointment>(`/merchant/pms/appointments/${id}`)
}

/**
 * 创建预约
 * @param data - 预约创建数据
 * @returns 创建的预约
 */
export function createAppointment(data: AppointmentCreateRequest) {
  return request<Appointment>('/merchant/pms/appointments', {
    method: 'post',
    data
  })
}

/**
 * 更新预约
 * @param id - 预约 ID
 * @param data - 预约更新数据
 * @returns 更新后的预约
 */
export function updateAppointment(id: number, data: AppointmentUpdateRequest) {
  return request<Appointment>(`/merchant/pms/appointments/${id}`, {
    method: 'put',
    data
  })
}

/**
 * 取消预约
 * @param id - 预约 ID
 * @param reason - 取消原因
 * @returns 取消后的预约
 */
export function cancelAppointment(id: number, reason: string) {
  return request<Appointment>(`/merchant/pms/appointments/${id}`, {
    method: 'delete',
    data: { reason }
  })
}

/**
 * 确认预约
 * @param id - 预约 ID
 * @returns 确认后的预约
 */
export function confirmAppointment(id: number) {
  return request<Appointment>(`/merchant/pms/appointments/${id}/confirm`)
}

/**
 * 分配技师/兽医
 * @param id - 预约 ID
 * @param data - 分配数据
 * @returns 更新后的预约
 */
export function allocateTechnician(id: number, data: AppointmentAllocateRequest) {
  return request<Appointment>(`/merchant/pms/appointments/${id}/allocate`, {
    method: 'put',
    data
  })
}

/**
 * 获取预约排队列表
 * @returns 排队列表
 */
export function getAppointmentQueue() {
  return request<QueueInfo[]>('/merchant/pms/appointments/queue')
}

/**
 * 发送预约提醒
 * @param id - 预约 ID
 * @param data - 提醒数据
 * @returns 提醒记录
 */
export function sendReminder(id: number, data: AppointmentReminderRequest) {
  return request(`/merchant/pms/appointments/${id}/remind`, {
    method: 'put',
    data
  })
}

/**
 * 获取异常预约列表
 * @param status - 异常状态
 * @returns 异常列表
 */
export function getExceptions(status?: string) {
  return request('/merchant/pms/appointments/exceptions', {
    params: { status }
  })
}

/**
 * 上报预约异常
 * @param id - 预约 ID
 * @param data - 异常数据
 * @returns 异常记录
 */
export function reportException(id: number, data: AppointmentExceptionRequest) {
  return request(`/merchant/pms/appointments/${id}/exception`, {
    method: 'post',
    data
  })
}

/**
 * 获取日历视图数据
 * @param params - 查询参数
 * @returns 日历数据
 */
export function getCalendarData(params?: {
  startDate?: string
  endDate?: string
  technicianId?: number
  status?: string
}) {
  return request<CalendarAppointment[]>('/merchant/pms/appointments/calendar', { params })
}

/**
 * 获取预约统计
 * @param params - 查询参数
 * @returns 统计数据
 */
export function getAppointmentStats(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<AppointmentStats>('/merchant/pms/appointments/stats', { params })
}

/**
 * 叫号（更新预约状态为服务中）
 * @param id - 预约 ID
 * @returns 更新后的预约
 */
export function callNumber(id: number) {
  return updateAppointment(id, { status: 'in_service' })
}

/**
 * 完成服务（更新预约状态为已完成）
 * @param id - 预约 ID
 * @returns 更新后的预约
 */
export function completeService(id: number) {
  return updateAppointment(id, { status: 'completed' })
}

/**
 * 开始排队（更新预约状态为排队中）
 * @param id - 预约 ID
 * @returns 更新后的预约
 */
export function startQueue(id: number) {
  return updateAppointment(id, { status: 'checked_in' })
}
