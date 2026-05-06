import { get, post, put, del } from '@/utils/request'

/**
 * 提醒信息
 */
export interface Reminder {
  id?: number
  userId?: number
  petId: number
  petName?: string
  reminderType: 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'other'
  reminderTitle: string
  reminderContent?: string
  reminderTime: string
  status: 'pending' | 'reminded' | 'completed' | 'cancelled'
  repeatType: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
  isCompleted?: boolean
  completedTime?: string
  createTime?: string
  updateTime?: string
}

/**
 * 提醒列表响应
 */
export interface ReminderListResponse {
  total: number
  data: Reminder[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 宠物信息
 */
export interface Pet {
  id: number
  name: string
  avatar?: string
  type?: string
  breed?: string
  age?: number
  weight?: number
}

/**
 * 获取用户提醒列表
 * @param params 查询参数
 * @returns 提醒列表
 */
export const getUserReminders = (params?: {
  petId?: number
  reminderType?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return get<ReminderListResponse>('/api/user/reminders', params)
}

/**
 * 获取提醒详情
 * @param id 提醒 ID
 * @returns 提醒详情
 */
export const getReminderDetail = (id: number) => {
  return get<Reminder>(`/api/user/reminders/${id}`)
}

/**
 * 获取用户宠物列表
 * @returns 宠物列表
 */
export const getUserPets = () => {
  return get<Pet[]>('/api/user/pets')
}

/**
 * 创建提醒
 * @param data 提醒信息
 * @returns 创建的提醒
 */
export const createReminder = (data: {
  userId: number
  petId: number
  reminderType: string
  reminderTitle: string
  reminderContent?: string
  reminderTime: string
  repeatType: string
}) => {
  return post<Reminder>('/api/user/reminders', data)
}

/**
 * 更新提醒
 * @param id 提醒 ID
 * @param data 更新数据
 * @returns 更新后的提醒
 */
export const updateReminder = (id: number, data: Partial<Reminder>) => {
  return put<Reminder>(`/api/user/reminders/${id}`, data)
}

/**
 * 删除提醒
 * @param id 提醒 ID
 */
export const deleteReminder = (id: number) => {
  return del(`/api/user/reminders/${id}`)
}

/**
 * 标记提醒为已完成
 * @param id 提醒 ID
 * @param status 状态
 */
export const updateReminderStatus = (id: number, status: string) => {
  return put(`/api/user/reminders/${id}/status`, { status })
}

export default {
  getUserReminders,
  getReminderDetail,
  getUserPets,
  createReminder,
  updateReminder,
  deleteReminder,
  updateReminderStatus
}
