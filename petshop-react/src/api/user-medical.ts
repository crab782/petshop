import request from './request'
import type { MedicalRecord, Membership, HealthPackage, Reminder, Insurance, Prescription, Examination, TreatmentOrder } from './medical'

// ==================== 病历查看 ====================
export const getUserMedicalRecords = (params?: {
  petId?: number
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: MedicalRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/records', { params })
}

export const getUserMedicalRecordById = (id: number) => {
  return request.get<MedicalRecord>(`/api/user/medical/records/${id}`)
}

export const getUserMedicalRecordPrescriptions = (recordId: number) => {
  return request.get<Prescription[]>(`/api/user/medical/records/${recordId}/prescriptions`)
}

export const getUserMedicalRecordExaminations = (recordId: number) => {
  return request.get<Examination[]>(`/api/user/medical/records/${recordId}/examinations`)
}

export const getUserMedicalRecordTreatmentOrders = (recordId: number) => {
  return request.get<TreatmentOrder[]>(`/api/user/medical/records/${recordId}/treatment-orders`)
}

// ==================== 会员管理 ====================
export const getUserMemberships = (params?: {
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Membership[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/memberships', { params })
}

export const getUserMembershipById = (id: number) => {
  return request.get<Membership>(`/api/user/medical/memberships/${id}`)
}

export const getUserActiveMembership = () => {
  return request.get<Membership | null>('/api/user/medical/memberships/active')
}

export const purchaseMembership = (data: {
  membershipType: 'basic' | 'silver' | 'gold' | 'platinum' | 'diamond'
  validMonths: number
}) => {
  return request.post<Membership>('/api/user/medical/memberships/purchase', data)
}

export const renewUserMembership = (id: number, validMonths: number) => {
  return request.put<Membership>(`/api/user/medical/memberships/${id}/renew`, { validMonths })
}

export const getUserMembershipBenefits = () => {
  return request.get<{
    membershipType: string
    benefits: string[]
    discountRate: number
    pointsMultiplier: number
  }>('/api/user/medical/memberships/benefits')
}

export const getUserMembershipPoints = () => {
  return request.get<{
    membershipId: number
    points: number
    totalEarned: number
    totalUsed: number
  }>('/api/user/medical/memberships/points')
}

export const getUserMembershipPointsHistory = (params?: {
  type?: 'earned' | 'used'
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Array<{
      id: number
      membershipId: number
      type: 'earned' | 'used'
      points: number
      reason: string
      relatedType?: string
      relatedId?: number
      createdAt: string
    }>
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/memberships/points/history', { params })
}

export const useMembershipPoints = (data: {
  membershipId: number
  points: number
  reason: string
}) => {
  return request.put<Membership>('/api/user/medical/memberships/points/use', data)
}

// ==================== 健康套餐管理 ====================
export const getUserHealthPackages = (params?: {
  petTypeId?: number
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: HealthPackage[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/health-packages', { params })
}

export const getUserHealthPackageById = (id: number) => {
  return request.get<HealthPackage>(`/api/user/medical/health-packages/${id}`)
}

export const getUserPurchasedHealthPackages = (params?: {
  status?: 'active' | 'used' | 'expired'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Array<{
      id: number
      packageId: number
      packageName: string
      packageImage?: string
      petId: number
      petName: string
      status: 'active' | 'used' | 'expired'
      purchasedAt: string
      validFrom: string
      validTo: string
      usedAt?: string
      remainingTimes?: number
      totalTimes?: number
      usedRecords?: Array<{
        id: number
        usedAt: string
        itemName: string
        veterinarianName?: string
        remark?: string
      }>
    }>
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/health-packages/purchased', { params })
}

export const purchaseUserHealthPackage = (data: {
  packageId: number
  petId: number
}) => {
  return request.post('/api/user/medical/health-packages/purchase', data)
}

export const useHealthPackageItem = (data: {
  purchasedPackageId: number
  itemId: number
  appointmentTime?: string
  remark?: string
}) => {
  return request.post('/api/user/medical/health-packages/use-item', data)
}

export const getHealthPackageUsageRecords = (purchasedPackageId: number) => {
  return request.get<Array<{
    id: number
    itemId: number
    itemName: string
    itemType: string
    usedAt: string
    usedBy?: string
    veterinarianName?: string
    remark?: string
    status: 'completed' | 'cancelled'
  }>>('/api/user/medical/health-packages/usage-records', { params: { purchasedPackageId } })
}

// ==================== 提醒管理 ====================
export const getUserReminders = (params?: {
  reminderType?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Reminder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/reminders', { params })
}

export const getUserReminderById = (id: number) => {
  return request.get<Reminder>(`/api/user/medical/reminders/${id}`)
}

export const getUserPendingReminders = () => {
  return request.get<Reminder[]>('/api/user/medical/reminders/pending')
}

export const createUserReminder = (data: {
  petId?: number
  reminderType: 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'revisit' | 'other'
  reminderTitle: string
  reminderContent: string
  reminderTime: string
  repeatType?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
  repeatCount?: number
}) => {
  return request.post<Reminder>('/api/user/medical/reminders', data)
}

export const updateUserReminder = (id: number, data: {
  reminderTitle?: string
  reminderContent?: string
  reminderTime?: string
  repeatType?: string
  repeatCount?: number
}) => {
  return request.put<Reminder>(`/api/user/medical/reminders/${id}`, data)
}

export const deleteUserReminder = (id: number) => {
  return request.delete(`/api/user/medical/reminders/${id}`)
}

export const snoozeReminder = (id: number, minutes: number) => {
  return request.put<Reminder>(`/api/user/medical/reminders/${id}/snooze`, { minutes })
}

export const dismissReminder = (id: number) => {
  return request.put<Reminder>(`/api/user/medical/reminders/${id}/dismiss`)
}

export const completeUserReminder = (id: number, remark?: string) => {
  return request.put<Reminder>(`/api/user/medical/reminders/${id}/complete`, { remark })
}

export const cancelUserReminder = (id: number, reason: string) => {
  return request.put<Reminder>(`/api/user/medical/reminders/${id}/cancel`, { reason })
}

export const getReminderTemplates = (reminderType?: string) => {
  return request.get<Array<{
    id: number
    reminderType: string
    title: string
    content: string
    defaultRepeatType: string
    defaultRepeatCount?: number
  }>>('/api/user/medical/reminders/templates', { params: { reminderType } })
}

// ==================== 保险管理 ====================
export const getUserInsurances = (params?: {
  insuranceType?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Insurance[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/insurances', { params })
}

export const getUserInsuranceById = (id: number) => {
  return request.get<Insurance>(`/api/user/medical/insurances/${id}`)
}

export const getUserActiveInsurances = () => {
  return request.get<Insurance[]>('/api/user/medical/insurances/active')
}

export const getUserExpiredInsurances = () => {
  return request.get<Insurance[]>('/api/user/medical/insurances/expired')
}

export const purchaseUserInsurance = (data: {
  petId: number
  insuranceType: 'basic' | 'standard' | 'premium' | 'comprehensive'
  paymentFrequency: 'monthly' | 'quarterly' | 'yearly' | 'one_time'
}) => {
  return request.post<Insurance>('/api/user/medical/insurances/purchase', data)
}

export const renewUserInsurance = (id: number, paymentFrequency: 'monthly' | 'quarterly' | 'yearly' | 'one_time') => {
  return request.put<Insurance>(`/api/user/medical/insurances/${id}/renew`, { paymentFrequency })
}

export const cancelUserInsurance = (id: number, reason: string) => {
  return request.put<Insurance>(`/api/user/medical/insurances/${id}/cancel`, { reason })
}

export const getUserInsuranceClaims = (insuranceId: number) => {
  return request.get<Array<{
    id: number
    claimNo: string
    claimDate: string
    claimAmount: number
    approvedAmount?: number
    status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'paid'
    reviewedAt?: string
    paidAt?: string
  }>>(`/api/user/medical/insurances/${insuranceId}/claims`)
}

export const submitUserInsuranceClaim = (insuranceId: number, data: {
  claimReason: string
  diagnosis?: string
  treatmentCost?: number
  documents: string[]
}) => {
  return request.post(`/api/user/medical/insurances/${insuranceId}/claims`, data)
}

export const getUserInsuranceProducts = () => {
  return request.get<Array<{
    insuranceType: string
    insuranceName: string
    description: string
    coverage: string[]
    sumInsured: number
    deductible: number
    reimbursementRate: number
    premium: number
    waitingPeriod: number
    waitingPeriodUnit: 'days' | 'months'
    exclusions: string[]
  }>>('/api/user/medical/insurances/products')
}

export const calculateInsurancePremium = (data: {
  petId: number
  insuranceType: string
  paymentFrequency: 'monthly' | 'quarterly' | 'yearly' | 'one_time'
}) => {
  return request.post<{
    basePremium: number
    ageFactor: number
    breedFactor: number
    discount: number
    finalPremium: number
    paymentFrequency: string
  }>('/api/user/medical/insurances/calculate-premium', data)
}

// ==================== 宠物健康管理 ====================
export interface PetHealthRecord {
  id: number
  petId: number
  petName: string
  type: string
  breed?: string
  age: number
  gender: string
  weight: number
  weightHistory: Array<{
    date: string
    weight: number
  }>
  vaccinationRecords: Array<{
    id: number
    vaccineName: string
    vaccinatedAt: string
    nextDueDate?: string
    veterinarianName?: string
    hospitalName?: string
  }>
  dewormingRecords: Array<{
    id: number
    dewormerName: string
    dewormedAt: string
    nextDueDate?: string
    type: 'internal' | 'external' | 'both'
  }>
  medicalHistory: Array<{
    id: number
    date: string
    diagnosis: string
    treatment: string
    hospitalName: string
  }>
  allergies?: string[]
  chronicConditions?: string[]
  lastCheckupDate?: string
  nextCheckupDate?: string
}

export const getPetHealthRecord = (petId: number) => {
  return request.get<PetHealthRecord>(`/api/user/medical/pets/${petId}/health-record`)
}

export const updatePetHealthInfo = (petId: number, data: {
  weight?: number
  allergies?: string[]
  chronicConditions?: string[]
}) => {
  return request.put<PetHealthRecord>(`/api/user/medical/pets/${petId}/health-info`, data)
}

export const addPetVaccinationRecord = (petId: number, data: {
  vaccineName: string
  vaccinatedAt: string
  nextDueDate?: string
  veterinarianName?: string
  hospitalName?: string
}) => {
  return request.post(`/api/user/medical/pets/${petId}/vaccinations`, data)
}

export const addPetDewormingRecord = (petId: number, data: {
  dewormerName: string
  dewormedAt: string
  nextDueDate?: string
  type: 'internal' | 'external' | 'both'
}) => {
  return request.post(`/api/user/medical/pets/${petId}/deworming`, data)
}

export const getPetGrowthChart = (petId: number, params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<Array<{
    date: string
    weight: number
    age: number
  }>>(`/api/user/medical/pets/${petId}/growth-chart`, { params })
}

// ==================== 健康资讯 ====================
export interface HealthArticle {
  id: number
  title: string
  category: string
  summary: string
  content: string
  coverImage?: string
  author?: string
  readCount: number
  publishedAt: string
  tags?: string[]
}

export const getHealthArticles = (params?: {
  category?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: HealthArticle[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/health-articles', { params })
}

export const getHealthArticleById = (id: number) => {
  return request.get<HealthArticle>(`/api/user/medical/health-articles/${id}`)
}

export const getFeaturedHealthArticles = (limit?: number) => {
  return request.get<HealthArticle[]>('/api/user/medical/health-articles/featured', { params: { limit } })
}

export const getRelatedHealthArticles = (articleId: number, limit?: number) => {
  return request.get<HealthArticle[]>(`/api/user/medical/health-articles/${articleId}/related`, { params: { limit } })
}

export const incrementArticleReadCount = (articleId: number) => {
  return request.post(`/api/user/medical/health-articles/${articleId}/read`)
}

// ==================== 在线咨询 ====================
export interface Consultation {
  id: number
  consultationNo: string
  petId: number
  petName: string
  petType: string
  petAge: number
  petGender: string
  symptom: string
  description: string
  images?: string[]
  veterinarianId?: number
  veterinarianName?: string
  veterinarianAvatar?: string
  status: 'pending' | 'accepted' | 'replied' | 'completed' | 'cancelled'
  response?: string
  respondedAt?: string
  createdAt: string
  updatedAt: string
}

export const getUserConsultations = (params?: {
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Consultation[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/consultations', { params })
}

export const getUserConsultationById = (id: number) => {
  return request.get<Consultation>(`/api/user/medical/consultations/${id}`)
}

export const createConsultation = (data: {
  petId: number
  symptom: string
  description: string
  images?: string[]
  veterinarianId?: number
}) => {
  return request.post<Consultation>('/api/user/medical/consultations', data)
}

export const cancelConsultation = (id: number, reason: string) => {
  return request.put<Consultation>(`/api/user/medical/consultations/${id}/cancel`, { reason })
}

export const getAvailableVeterinarians = (params?: {
  departmentId?: number
  specialty?: string
}) => {
  return request.get<Array<{
    id: number
    name: string
    title: string
    specialty?: string
    introduction?: string
    avatar?: string
    isAvailable: boolean
    consultationFee: number
    avgRating: number
    totalConsultations: number
  }>>('/api/user/medical/veterinarians/available', { params })
}

// ==================== 体检预约 ====================
export interface CheckupAppointment {
  id: number
  appointmentNo: string
  petId: number
  petName: string
  petType: string
  petAge: number
  packageId?: number
  packageName?: string
  checkupType: 'routine' | 'pre_surgery' | 'senior' | 'custom'
  items: Array<{
    itemId: number
    itemName: string
    itemType: string
    price: number
  }>
  scheduledDate: string
  scheduledTime: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  veterinarianId?: number
  veterinarianName?: string
  notes?: string
  totalPrice: number
  createdAt: string
  updatedAt: string
}

export const getUserCheckupAppointments = (params?: {
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: CheckupAppointment[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/medical/checkup-appointments', { params })
}

export const getUserCheckupAppointmentById = (id: number) => {
  return request.get<CheckupAppointment>(`/api/user/medical/checkup-appointments/${id}`)
}

export const createCheckupAppointment = (data: {
  petId: number
  packageId?: number
  checkupType: 'routine' | 'pre_surgery' | 'senior' | 'custom'
  itemIds?: number[]
  scheduledDate: string
  scheduledTime: string
  notes?: string
}) => {
  return request.post<CheckupAppointment>('/api/user/medical/checkup-appointments', data)
}

export const cancelCheckupAppointment = (id: number, reason: string) => {
  return request.put<CheckupAppointment>(`/api/user/medical/checkup-appointments/${id}/cancel`, { reason })
}

export const getCheckupAvailableSlots = (date: string) => {
  return request.get<Array<{
    time: string
    available: boolean
  }>>('/api/user/medical/checkup-appointments/available-slots', { params: { date } })
}

export const getCheckupPackages = () => {
  return request.get<Array<{
    id: number
    name: string
    description: string
    items: Array<{
      itemId: number
      itemName: string
      itemType: string
    }>
    originalPrice: number
    packagePrice: number
    duration: number
    applicablePetTypes?: string[]
    applicableAge?: string
  }>>('/api/user/medical/checkup-packages')
}

// ==================== 医疗统计 ====================
export interface UserMedicalStats {
  totalRecords: number
  totalPrescriptions: number
  totalExaminations: number
  totalTreatments: number
  totalCost: number
  thisYearCost: number
  lastVisitDate?: string
  nextReminderDate?: string
  activeMemberships: number
  activeInsurances: number
}

export const getUserMedicalStats = () => {
  return request.get<UserMedicalStats>('/api/user/medical/stats')
}

export interface UserCostStats {
  date: string
  cost: number
  type: 'prescription' | 'examination' | 'treatment' | 'other'
}

export const getUserCostTrend = (params: {
  startDate: string
  endDate: string
  type: 'day' | 'week' | 'month'
}) => {
  return request.get<UserCostStats[]>('/api/user/medical/stats/cost-trend', { params })
}
