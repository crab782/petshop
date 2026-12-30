import request from './request'
import type { MedicalRecord, Prescription, Examination, TreatmentOrder, Hospitalization, OperatingRoomSchedule } from './medical'

// ==================== 病历管理 ====================
export const getMerchantMedicalRecords = (params?: {
  departmentId?: number
  veterinarianId?: number
  status?: string
  keyword?: string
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
  }>('/api/merchant/medical/records', { params })
}

export const getMerchantMedicalRecordById = (id: number) => {
  return request.get<MedicalRecord>(`/api/merchant/medical/records/${id}`)
}

export const createMerchantMedicalRecord = (data: {
  petId: number
  departmentId: number
  chiefComplaint: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  weight?: number
}) => {
  return request.post<MedicalRecord>('/api/merchant/medical/records', data)
}

export const updateMerchantMedicalRecord = (id: number, data: {
  chiefComplaint?: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  physicalExamination?: string
  initialDiagnosis?: string
  treatmentPlan?: string
  advice?: string
  status?: string
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  weight?: number
}) => {
  return request.put<MedicalRecord>(`/api/merchant/medical/records/${id}`, data)
}

export const deleteMerchantMedicalRecord = (id: number) => {
  return request.delete(`/api/merchant/medical/records/${id}`)
}

export const exportMerchantMedicalRecords = (params?: {
  departmentId?: number
  veterinarianId?: number
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get('/api/merchant/medical/records/export', { params, responseType: 'blob' })
}

export const exportMerchantMedicalRecord = (id: number) => {
  return request.get(`/api/merchant/medical/records/${id}/export`, { responseType: 'blob' })
}

// ==================== 处方管理 ====================
export const getMerchantPrescriptions = (params?: {
  recordId?: number
  veterinarianId?: number
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Prescription[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/prescriptions', { params })
}

export const getMerchantPrescriptionById = (id: number) => {
  return request.get<Prescription>(`/api/merchant/medical/prescriptions/${id}`)
}

export const createMerchantPrescription = (data: {
  recordId: number
  items: Array<{
    drugId: number
    drugName: string
    drugSpec: string
    unit: string
    quantity: number
    unitPrice: number
    amount: number
    usage?: string
    frequency?: string
  }>
  usage: string
  frequency: string
  duration: number
  durationUnit: 'days' | 'weeks' | 'months'
  notes?: string
}) => {
  return request.post<Prescription>('/api/merchant/medical/prescriptions', data)
}

export const updateMerchantPrescription = (id: number, data: {
  items?: Array<{
    drugId: number
    drugName: string
    drugSpec: string
    unit: string
    quantity: number
    unitPrice: number
    amount: number
    usage?: string
    frequency?: string
  }>
  usage?: string
  frequency?: string
  duration?: number
  durationUnit?: 'days' | 'weeks' | 'months'
  notes?: string
  status?: string
}) => {
  return request.put<Prescription>(`/api/merchant/medical/prescriptions/${id}`, data)
}

export const deleteMerchantPrescription = (id: number) => {
  return request.delete(`/api/merchant/medical/prescriptions/${id}`)
}

export const dispenseMerchantPrescription = (id: number, dispensedBy: string) => {
  return request.put<Prescription>(`/api/merchant/medical/prescriptions/${id}/dispense`, { dispensedBy })
}

export const cancelMerchantPrescription = (id: number, reason: string) => {
  return request.put<Prescription>(`/api/merchant/medical/prescriptions/${id}/cancel`, { reason })
}

export const exportMerchantPrescription = (id: number) => {
  return request.get(`/api/merchant/medical/prescriptions/${id}/export`, { responseType: 'blob' })
}

// ==================== 检查管理 ====================
export const getMerchantExaminations = (params?: {
  recordId?: number
  examinationType?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Examination[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/examinations', { params })
}

export const getMerchantExaminationById = (id: number) => {
  return request.get<Examination>(`/api/merchant/medical/examinations/${id}`)
}

export const createMerchantExamination = (data: {
  recordId: number
  examinationType: string
  examinationName: string
  purpose?: string
  items: Array<{
    itemId: number
    itemName: string
    itemCode: string
    unit: string
    referenceRange?: string
    price: number
  }>
}) => {
  return request.post<Examination>('/api/merchant/medical/examinations', data)
}

export const updateMerchantExamination = (id: number, data: {
  results?: Array<{
    itemId: number
    itemName: string
    value: string
    unit: string
    referenceRange?: string
    flag?: 'high' | 'low' | 'normal'
    remark?: string
  }>
  conclusion?: string
  images?: string[]
  status?: string
}) => {
  return request.put<Examination>(`/api/merchant/medical/examinations/${id}`, data)
}

export const deleteMerchantExamination = (id: number) => {
  return request.delete(`/api/merchant/medical/examinations/${id}`)
}

export const completeMerchantExamination = (id: number, data: {
  results: Array<{
    itemId: number
    itemName: string
    value: string
    unit: string
    referenceRange?: string
    flag?: 'high' | 'low' | 'normal'
    remark?: string
  }>
  conclusion?: string
  images?: string[]
}) => {
  return request.put<Examination>(`/api/merchant/medical/examinations/${id}/complete`, data)
}

// ==================== 转诊管理 ====================
export interface Referral {
  id: number
  referralNo: string
  recordId: number
  petId: number
  petName: string
  petType: string
  petBreed?: string
  petAge?: number
  petGender?: string
  petOwner: string
  ownerPhone: string
  fromDepartmentId: number
  fromDepartmentName: string
  fromVeterinarianId: number
  fromVeterinarianName: string
  toDepartmentId?: number
  toDepartmentName?: string
  toVeterinarianId?: number
  toVeterinarianName?: string
  toHospitalName?: string
  referralReason: string
  currentDiagnosis: string
  currentTreatment: string
  referralPurpose: 'specialist' | 'advanced_equipment' | 'surgery' | 'hospitalization' | 'other'
  urgency: 'emergency' | 'urgent' | 'routine'
  status: 'pending' | 'accepted' | 'rejected' | 'completed'
  referralAt: string
  responseAt?: string
  responseRemark?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export const getMerchantReferrals = (params?: {
  recordId?: number
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Referral[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/referrals', { params })
}

export const getMerchantReferralById = (id: number) => {
  return request.get<Referral>(`/api/merchant/medical/referrals/${id}`)
}

export const createMerchantReferral = (data: {
  recordId: number
  toDepartmentId?: number
  toVeterinarianId?: number
  toHospitalName?: string
  referralReason: string
  currentDiagnosis: string
  currentTreatment: string
  referralPurpose: 'specialist' | 'advanced_equipment' | 'surgery' | 'hospitalization' | 'other'
  urgency: 'emergency' | 'urgent' | 'routine'
}) => {
  return request.post<Referral>('/api/merchant/medical/referrals', data)
}

export const acceptReferral = (id: number, remark?: string) => {
  return request.put<Referral>(`/api/merchant/medical/referrals/${id}/accept`, { remark })
}

export const rejectReferral = (id: number, reason: string) => {
  return request.put<Referral>(`/api/merchant/medical/referrals/${id}/reject`, { reason })
}

export const completeReferral = (id: number, data: {
  diagnosis: string
  treatment: string
  advice: string
}) => {
  return request.put<Referral>(`/api/merchant/medical/referrals/${id}/complete`, data)
}

// ==================== 治疗单管理 ====================
export const getMerchantTreatmentOrders = (params?: {
  recordId?: number
  treatmentType?: string
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: TreatmentOrder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/treatment-orders', { params })
}

export const getMerchantTreatmentOrderById = (id: number) => {
  return request.get<TreatmentOrder>(`/api/merchant/medical/treatment-orders/${id}`)
}

export const createMerchantTreatmentOrder = (data: {
  recordId: number
  treatmentType: string
  treatmentName: string
  items: Array<{
    itemId: number
    itemName: string
    itemSpec: string
    quantity: number
    unit: string
    dosage?: string
    method: string
    frequency: string
    price: number
  }>
  executionNotes?: string
}) => {
  return request.post<TreatmentOrder>('/api/merchant/medical/treatment-orders', data)
}

export const updateMerchantTreatmentOrder = (id: number, data: {
  items?: Array<{
    itemId: number
    itemName: string
    itemSpec: string
    quantity: number
    unit: string
    dosage?: string
    method: string
    frequency: string
    price: number
  }>
  executionNotes?: string
  status?: string
}) => {
  return request.put<TreatmentOrder>(`/api/merchant/medical/treatment-orders/${id}`, data)
}

export const deleteMerchantTreatmentOrder = (id: number) => {
  return request.delete(`/api/merchant/medical/treatment-orders/${id}`)
}

export const startMerchantTreatment = (id: number, executorId: number) => {
  return request.put<TreatmentOrder>(`/api/merchant/medical/treatment-orders/${id}/start`, { executorId })
}

export const completeMerchantTreatment = (id: number, executorId: number) => {
  return request.put<TreatmentOrder>(`/api/merchant/medical/treatment-orders/${id}/complete`, { executorId })
}

export const cancelMerchantTreatment = (id: number, reason: string) => {
  return request.put<TreatmentOrder>(`/api/merchant/medical/treatment-orders/${id}/cancel`, { reason })
}

// ==================== 住院管理 ====================
export const getMerchantHospitalizations = (params?: {
  departmentId?: number
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Hospitalization[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/hospitalizations', { params })
}

export const getMerchantHospitalizationById = (id: number) => {
  return request.get<Hospitalization>(`/api/merchant/medical/hospitalizations/${id}`)
}

export const createMerchantHospitalization = (data: {
  recordId: number
  wardNo: string
  bedNo: string
  admissionDiagnosis: string
  admissionCondition: string
  admissionWeight: number
  nursingLevel: 'special' | 'level_1' | 'level_2' | 'level_3'
  dietType: string
  expectedDischargeDate?: string
  deposit?: number
}) => {
  return request.post<Hospitalization>('/api/merchant/medical/hospitalizations', data)
}

export const updateMerchantHospitalization = (id: number, data: {
  admissionCondition?: string
  admissionWeight?: number
  nursingLevel?: string
  dietType?: string
  expectedDischargeDate?: string
}) => {
  return request.put<Hospitalization>(`/api/merchant/medical/hospitalizations/${id}`, data)
}

export const deleteMerchantHospitalization = (id: number) => {
  return request.delete(`/api/merchant/medical/hospitalizations/${id}`)
}

export const dischargeMerchantHospitalization = (id: number, data: {
  dischargeDiagnosis: string
  dischargeCondition: string
  dischargeWeight?: number
  dischargeAdvice?: string
}) => {
  return request.put<Hospitalization>(`/api/merchant/medical/hospitalizations/${id}/discharge`, data)
}

export const transferMerchantHospitalization = (id: number, data: {
  targetWardNo: string
  targetBedNo: string
  transferReason: string
}) => {
  return request.put<Hospitalization>(`/api/merchant/medical/hospitalizations/${id}/transfer`, data)
}

// ==================== 手术室排班管理 ====================
export const getMerchantOperatingRoomSchedules = (params?: {
  operatingRoomNo?: string
  scheduledDate?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: OperatingRoomSchedule[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/operating-room-schedules', { params })
}

export const getMerchantOperatingRoomScheduleById = (id: number) => {
  return request.get<OperatingRoomSchedule>(`/api/merchant/medical/operating-room-schedules/${id}`)
}

export const createMerchantOperatingRoomSchedule = (data: {
  operatingRoomNo: string
  surgeryName: string
  surgeryType: string
  veterinarianId: number
  scheduledDate: string
  scheduledStartTime: string
  scheduledEndTime: string
  recordId?: number
  petId?: number
  assistantIds?: number[]
  anesthesiologistId?: number
  nurseIds?: number[]
  preoperativeNotes?: string
}) => {
  return request.post<OperatingRoomSchedule>('/api/merchant/medical/operating-room-schedules', data)
}

export const updateMerchantOperatingRoomSchedule = (id: number, data: {
  surgeryName?: string
  surgeryType?: string
  veterinarianId?: number
  scheduledDate?: string
  scheduledStartTime?: string
  scheduledEndTime?: string
  assistantIds?: number[]
  anesthesiologistId?: number
  nurseIds?: number[]
  preoperativeNotes?: string
  status?: string
}) => {
  return request.put<OperatingRoomSchedule>(`/api/merchant/medical/operating-room-schedules/${id}`, data)
}

export const deleteMerchantOperatingRoomSchedule = (id: number) => {
  return request.delete(`/api/merchant/medical/operating-room-schedules/${id}`)
}

export const startMerchantSurgery = (id: number, data: {
  actualStartTime: string
  anesthesiaType?: string
}) => {
  return request.put<OperatingRoomSchedule>(`/api/merchant/medical/operating-room-schedules/${id}/start`, data)
}

export const completeMerchantSurgery = (id: number, data: {
  actualEndTime: string
  surgicalFindings?: string
  surgicalProcedure?: string
  postoperativeNotes?: string
}) => {
  return request.put<OperatingRoomSchedule>(`/api/merchant/medical/operating-room-schedules/${id}/complete`, data)
}

export const cancelMerchantSurgery = (id: number, reason: string) => {
  return request.put<OperatingRoomSchedule>(`/api/merchant/medical/operating-room-schedules/${id}/cancel`, { reason })
}

// ==================== 科室管理 ====================
export interface MerchantDepartment {
  id: number
  name: string
  description?: string
  veterinarianCount: number
  todayRecords: number
  totalRecords: number
  status: 'enabled' | 'disabled'
  createdAt: string
}

export const getMerchantDepartments = () => {
  return request.get<MerchantDepartment[]>('/api/merchant/medical/departments')
}

export const createMerchantDepartment = (data: {
  name: string
  description?: string
}) => {
  return request.post<MerchantDepartment>('/api/merchant/medical/departments', data)
}

export const updateMerchantDepartment = (id: number, data: {
  name?: string
  description?: string
  status?: string
}) => {
  return request.put<MerchantDepartment>(`/api/merchant/medical/departments/${id}`, data)
}

export const deleteMerchantDepartment = (id: number) => {
  return request.delete(`/api/merchant/medical/departments/${id}`)
}

// ==================== 医护人员管理 ====================
export interface Veterinarian {
  id: number
  name: string
  title: string
  qualification: string
  specialty?: string
  introduction?: string
  avatar?: string
  departmentId: number
  departmentName: string
  status: 'active' | 'inactive'
  todayRecords: number
  totalRecords: number
  avgRating: number
  createdAt: string
}

export const getMerchantVeterinarians = (params?: {
  departmentId?: number
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Veterinarian[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/merchant/medical/veterinarians', { params })
}

export const createMerchantVeterinarian = (data: {
  name: string
  title: string
  qualification: string
  specialty?: string
  introduction?: string
  avatar?: string
  departmentId: number
}) => {
  return request.post<Veterinarian>('/api/merchant/medical/veterinarians', data)
}

export const updateMerchantVeterinarian = (id: number, data: {
  name?: string
  title?: string
  qualification?: string
  specialty?: string
  introduction?: string
  avatar?: string
  departmentId?: number
  status?: string
}) => {
  return request.put<Veterinarian>(`/api/merchant/medical/veterinarians/${id}`, data)
}

export const deleteMerchantVeterinarian = (id: number) => {
  return request.delete(`/api/merchant/medical/veterinarians/${id}`)
}

// ==================== 医疗统计 ====================
export interface MerchantMedicalStats {
  totalRecords: number
  todayRecords: number
  totalPrescriptions: number
  totalExaminations: number
  totalTreatments: number
  totalHospitalizations: number
  totalSurgeries: number
  totalRevenue: number
  todayRevenue: number
  growthRate: number
}

export const getMerchantMedicalStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<MerchantMedicalStats>('/api/merchant/medical/stats', { params })
}

export interface MerchantMedicalRecordStats {
  date: string
  recordCount: number
  revenue: number
}

export const getMerchantMedicalRecordTrend = (params: {
  startDate: string
  endDate: string
  type: 'day' | 'week' | 'month'
}) => {
  return request.get<MerchantMedicalRecordStats[]>('/api/merchant/medical/stats/records-trend', { params })
}

export interface DepartmentStats {
  departmentId: number
  departmentName: string
  recordCount: number
  revenue: number
  prescriptionCount: number
  examinationCount: number
  treatmentCount: number
}

export const getMerchantDepartmentStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<DepartmentStats[]>('/api/merchant/medical/stats/departments', { params })
}

export interface VeterinarianStats {
  veterinarianId: number
  veterinarianName: string
  recordCount: number
  revenue: number
  prescriptionCount: number
  avgRating: number
}

export const getMerchantVeterinarianStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<VeterinarianStats[]>('/api/merchant/medical/stats/veterinarians', { params })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type { MedicalRecord }
export type MedicalRecordAttachment = any
