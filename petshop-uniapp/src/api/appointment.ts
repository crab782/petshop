import { get, post, put } from '@/utils/request'

/**
 * 预约信息
 */
export interface Appointment {
  id?: number
  userId?: number
  serviceId: number
  serviceName?: string
  merchantId: number
  merchantName?: string
  petId: number
  petName?: string
  appointmentTime: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes?: string
  totalPrice?: number
  createTime?: string
  updateTime?: string
}

/**
 * 预约列表响应
 */
export interface AppointmentListResponse {
  total: number
  data: Appointment[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 预约详情
 */
export interface AppointmentDetail extends Appointment {
  servicePrice: number
  serviceDuration: number
  merchantPhone?: string
  merchantAddress?: string
  petType?: string
}

/**
 * 预约统计
 */
export interface AppointmentStats {
  total: number
  pending: number
  confirmed: number
  completed: number
  cancelled: number
}

/**
 * 获取预约列表
 * @param params 查询参数
 * @returns 预约列表
 */
export const getList = (params?: {
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return get<AppointmentListResponse>('/api/user/appointments', params)
}

/**
 * 获取预约详情
 * @param id 预约 ID
 * @returns 预约详情
 */
export const getDetail = (id: number) => {
  return get<AppointmentDetail>(`/api/user/appointments/${id}`)
}

/**
 * 创建预约
 * @param data 预约信息
 * @returns 创建的预约信息
 */
export const create = (data: {
  serviceId: number
  petId: number
  appointmentTime: string
  notes?: string
}) => {
  return post<Appointment>('/api/user/appointments', data)
}

/**
 * 取消预约
 * @param id 预约 ID
 */
export const cancel = (id: number) => {
  return put(`/api/user/appointments/${id}/cancel`)
}

/**
 * 确认预约
 * @param id 预约 ID
 */
export const confirm = (id: number) => {
  return put(`/api/user/appointments/${id}/confirm`)
}

/**
 * 获取预约统计
 * @returns 预约统计信息
 */
export const getStats = () => {
  return get<AppointmentStats>('/api/user/appointments/stats')
}

export default {
  getList,
  getDetail,
  create,
  cancel,
  confirm,
  getStats
}
