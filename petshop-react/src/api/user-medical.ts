import request from './request'
import type { MedicalRecord } from './medical'

export interface UserMedicineRecordPage {
  total: number
  data: MedicalRecord[]
  totalPages: number
  pageSize: number
  page: number
}

export interface UserMembershipLevel {
  id: number
  name: string
  discountRate: number | string
  benefits?: string
  price?: number | string
  durationDays?: number
  status?: string
}

export interface UserMembership {
  id: number
  userId: number
  levelId: number
  startDate?: string
  endDate?: string
  status?: string
  level?: UserMembershipLevel | null
}

export interface UserHealthPackage {
  id: number
  name: string
  description?: string
  price?: number | string
  durationDays?: number
  servicesIncluded?: string
  petTypeId?: number
  status?: string
}

export interface UserReminder {
  id: number
  userId?: number
  petId: number
  reminderType: string
  reminderDate: string
  message?: string
  status?: string
  createdAt?: string
  updatedAt?: string
}

// ==================== 病历查看 ====================

export const getUserMedicalRecords = (params?: {
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<UserMedicineRecordPage>('/api/user/medical-records', { params })
}

export const getUserMedicalRecordById = (id: number) => {
  return request.get<MedicalRecord>(`/api/user/medical-records/${id}`)
}

export const getUserMedicalRecordsByPet = (petId: number, params?: { page?: number; pageSize?: number }) => {
  return request.get<UserMedicineRecordPage>(`/api/user/medical-records/by-pet/${petId}`, { params })
}

// ==================== 会员管理 ====================

export const getUserMembership = () => {
  return request.get<UserMembership | null>('/api/user/membership')
}

export const getUserMembershipLevels = () => {
  return request.get<UserMembershipLevel[]>('/api/user/membership/levels')
}

export const purchaseMembership = (data: { levelId: number }) => {
  return request.post<UserMembership>('/api/user/membership/purchase', data)
}

export const getMembershipDiscount = () => {
  return request.get<{ discountRate: number; isMember: boolean }>('/api/user/membership/discount')
}

// ==================== 健康套餐 ====================

export const getUserHealthPackages = () => {
  return request.get<UserHealthPackage[]>('/api/user/health-packages')
}

export const getUserHealthPackageById = (id: number) => {
  return request.get<UserHealthPackage>(`/api/user/health-packages/${id}`)
}

export const purchaseUserHealthPackage = (data: { packageId: number; petId: number }) => {
  return request.post<Record<string, unknown>>('/api/user/health-packages/purchase', data)
}

export const getMyHealthPackages = (params?: { petId?: number }) => {
  return request.get<Record<string, unknown>[]>('/api/user/health-packages/my', { params })
}

// ==================== 提醒 ====================

export const getUserReminders = (params?: {
  reminderType?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  size?: number
}) => {
  return request.get<{
    data: UserReminder[]
    total: number
    page: number
    size: number
    totalPages: number
  }>('/api/user/reminders', { params })
}

export const createUserReminder = (data: {
  petId: number
  reminderType: string
  reminderDate: string
  message?: string
}) => {
  return request.post<UserReminder>('/api/user/reminders', data)
}

export const markUserReminderAsSent = (id: number) => {
  return request.put<UserReminder>(`/api/user/reminders/${id}/mark-sent`)
}

export const deleteUserReminder = (id: number) => {
  return request.delete(`/api/user/reminders/${id}`)
}

export const getPendingUserReminders = () => {
  return request.get<UserReminder[]>('/api/user/reminders/pending')
}

export const getUserRemindersByPet = (petId: number) => {
  return request.get<UserReminder[]>(`/api/user/reminders/by-pet/${petId}`)
}
