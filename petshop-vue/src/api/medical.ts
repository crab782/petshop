import request from './request'

// ==================== 服务分类 ====================
export interface ServiceCategory {
  id: number
  name: string
  icon?: string
  description?: string
  sort: number
  status: 'enabled' | 'disabled'
  parentId?: number
  children?: ServiceCategory[]
  createdAt?: string
  updatedAt?: string
}

export const getServiceCategories = () => {
  return request.get<ServiceCategory[]>('/api/medical/service-categories')
}

export const getServiceCategoryTree = () => {
  return request.get<ServiceCategory[]>('/api/medical/service-categories/tree')
}

export const createServiceCategory = (data: Omit<ServiceCategory, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<ServiceCategory>('/api/medical/service-categories', data)
}

export const updateServiceCategory = (id: number, data: Partial<ServiceCategory>) => {
  return request.put<ServiceCategory>(`/api/medical/service-categories/${id}`, data)
}

export const deleteServiceCategory = (id: number) => {
  return request.delete(`/api/medical/service-categories/${id}`)
}

// ==================== 宠物类型 ====================
export interface PetType {
  id: number
  name: string
  icon?: string
  description?: string
  sort: number
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
}

export const getPetTypes = () => {
  return request.get<PetType[]>('/api/medical/pet-types')
}

export const createPetType = (data: Omit<PetType, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<PetType>('/api/medical/pet-types', data)
}

export const updatePetType = (id: number, data: Partial<PetType>) => {
  return request.put<PetType>(`/api/medical/pet-types/${id}`, data)
}

export const deletePetType = (id: number) => {
  return request.delete(`/api/medical/pet-types/${id}`)
}

// ==================== 科室 ====================
export interface Department {
  id: number
  name: string
  petTypeId?: number
  petTypeName?: string
  description?: string
  sort: number
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
}

export const getDepartments = () => {
  return request.get<Department[]>('/api/medical/departments')
}

export const getDepartmentsByPetType = (petTypeId: number) => {
  return request.get<Department[]>(`/api/medical/departments/pet-type/${petTypeId}`)
}

export const createDepartment = (data: Omit<Department, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<Department>('/api/medical/departments', data)
}

export const updateDepartment = (id: number, data: Partial<Department>) => {
  return request.put<Department>(`/api/medical/departments/${id}`, data)
}

export const deleteDepartment = (id: number) => {
  return request.delete(`/api/medical/departments/${id}`)
}

// ==================== 病历 ====================
export interface MedicalRecord {
  id: number
  recordNo: string
  petId: number
  petName: string
  petType: string
  petBreed?: string
  petAge?: number
  petGender?: string
  petOwner: string
  ownerPhone: string
  departmentId: number
  departmentName: string
  veterinarianId: number
  veterinarianName: string
  chiefComplaint: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  physicalExamination?: string
  initialDiagnosis?: string
  treatmentPlan?: string
  advice?: string
  status: 'in_treatment' | 'discharged' | 'hospitalized' | 'referred' | 'completed'
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  weight?: number
  attachments?: MedicalRecordAttachment[]
  prescriptions?: Prescription[]
  examinations?: Examination[]
  treatmentOrders?: TreatmentOrder[]
  hospitalization?: Hospitalization
  createdAt: string
  updatedAt: string
}

export interface MedicalRecordAttachment {
  id: number
  recordId: number
  fileName: string
  fileType: string
  fileSize: number
  fileUrl: string
  uploadedAt: string
}

export const getMedicalRecords = (params?: {
  petId?: number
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
  }>('/api/medical/records', { params })
}

export const getMedicalRecordById = (id: number) => {
  return request.get<MedicalRecord>(`/api/medical/records/${id}`)
}

export const createMedicalRecord = (data: {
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
  return request.post<MedicalRecord>('/api/medical/records', data)
}

export const updateMedicalRecord = (id: number, data: {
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
  return request.put<MedicalRecord>(`/api/medical/records/${id}`, data)
}

export const deleteMedicalRecord = (id: number) => {
  return request.delete(`/api/medical/records/${id}`)
}

export const getMedicalRecordSoapNotes = (id: number) => {
  return request.get<{
    subjective: string
    objective: string
    assessment: string
    plan: string
  }>(`/api/medical/records/${id}/soap-notes`)
}

export const getMedicalRecordAttachments = (id: number) => {
  return request.get<MedicalRecordAttachment[]>(`/api/medical/records/${id}/attachments`)
}

export const uploadMedicalRecordAttachment = (id: number, file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<MedicalRecordAttachment>(`/api/medical/records/${id}/attachments`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const deleteMedicalRecordAttachment = (recordId: number, attachmentId: number) => {
  return request.delete(`/api/medical/records/${recordId}/attachments/${attachmentId}`)
}

// ==================== 处方 ====================
export interface Prescription {
  id: number
  prescriptionNo: string
  recordId: number
  petId: number
  petName: string
  veterinarianId: number
  veterinarianName: string
  items: PrescriptionItem[]
  totalAmount: number
  usage: string
  frequency: string
  duration: number
  durationUnit: 'days' | 'weeks' | 'months'
  notes?: string
  status: 'pending' | 'dispensed' | 'cancelled'
  dispensedAt?: string
  dispensedBy?: string
  createdAt: string
  updatedAt: string
}

export interface PrescriptionItem {
  id?: number
  prescriptionId?: number
  drugId: number
  drugName: string
  drugSpec: string
  unit: string
  quantity: number
  unitPrice: number
  amount: number
  usage?: string
  frequency?: string
}

export const getPrescriptions = (params?: {
  recordId?: number
  petId?: number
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
  }>('/api/medical/prescriptions', { params })
}

export const getPrescriptionById = (id: number) => {
  return request.get<Prescription>(`/api/medical/prescriptions/${id}`)
}

export const createPrescription = (data: {
  recordId: number
  items: Omit<PrescriptionItem, 'id' | 'prescriptionId'>[]
  usage: string
  frequency: string
  duration: number
  durationUnit: 'days' | 'weeks' | 'months'
  notes?: string
}) => {
  return request.post<Prescription>('/api/medical/prescriptions', data)
}

export const updatePrescription = (id: number, data: {
  items?: Omit<PrescriptionItem, 'id' | 'prescriptionId'>[]
  usage?: string
  frequency?: string
  duration?: number
  durationUnit?: 'days' | 'weeks' | 'months'
  notes?: string
  status?: string
}) => {
  return request.put<Prescription>(`/api/medical/prescriptions/${id}`, data)
}

export const deletePrescription = (id: number) => {
  return request.delete(`/api/medical/prescriptions/${id}`)
}

export const dispensePrescription = (id: number, dispensedBy: string) => {
  return request.put<Prescription>(`/api/medical/prescriptions/${id}/dispense`, { dispensedBy })
}

export const cancelPrescription = (id: number, reason: string) => {
  return request.put<Prescription>(`/api/medical/prescriptions/${id}/cancel`, { reason })
}

// ==================== 检查 ====================
export interface Examination {
  id: number
  examinationNo: string
  recordId: number
  petId: number
  petName: string
  examinationType: 'blood_test' | 'urine_test' | 'x_ray' | 'ultrasound' | 'ecg' | 'other'
  examinationName: string
  purpose?: string
  items: ExaminationItem[]
  results?: ExaminationResult[]
  conclusion?: string
  images?: string[]
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  technicianId?: number
  technicianName?: string
  reportedAt?: string
  createdAt: string
  updatedAt: string
}

export interface ExaminationItem {
  id?: number
  examinationId?: number
  itemId: number
  itemName: string
  itemCode: string
  unit: string
  referenceRange?: string
  price: number
}

export interface ExaminationResult {
  id?: number
  resultId?: number
  itemId: number
  itemName: string
  value: string
  unit: string
  referenceRange?: string
  flag?: 'high' | 'low' | 'normal'
  remark?: string
}

export const getExaminations = (params?: {
  recordId?: number
  petId?: number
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
  }>('/api/medical/examinations', { params })
}

export const getExaminationById = (id: number) => {
  return request.get<Examination>(`/api/medical/examinations/${id}`)
}

export const createExamination = (data: {
  recordId: number
  examinationType: string
  examinationName: string
  purpose?: string
  items: Omit<ExaminationItem, 'id' | 'examinationId'>[]
}) => {
  return request.post<Examination>('/api/medical/examinations', data)
}

export const updateExamination = (id: number, data: {
  results?: Omit<ExaminationResult, 'id' | 'resultId'>[]
  conclusion?: string
  images?: string[]
  status?: string
}) => {
  return request.put<Examination>(`/api/medical/examinations/${id}`, data)
}

export const deleteExamination = (id: number) => {
  return request.delete(`/api/medical/examinations/${id}`)
}

export const completeExamination = (id: number, data: {
  results: Omit<ExaminationResult, 'id' | 'resultId'>[]
  conclusion?: string
  images?: string[]
}) => {
  return request.put<Examination>(`/api/medical/examinations/${id}/complete`, data)
}

// ==================== 治疗单 ====================
export interface TreatmentOrder {
  id: number
  orderNo: string
  recordId: number
  petId: number
  petName: string
  treatmentType: 'injection' | 'infusion' | 'nebulization' | 'physiotherapy' | 'surgery' | 'other'
  treatmentName: string
  items: TreatmentOrderItem[]
  executionNotes?: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  executorId?: number
  executorName?: string
  executedAt?: string
  createdAt: string
  updatedAt: string
}

export interface TreatmentOrderItem {
  id?: number
  orderId?: number
  itemId: number
  itemName: string
  itemSpec: string
  quantity: number
  unit: string
  dosage?: string
  method: string
  frequency: string
  price: number
}

export const getTreatmentOrders = (params?: {
  recordId?: number
  petId?: number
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
  }>('/api/medical/treatment-orders', { params })
}

export const getTreatmentOrderById = (id: number) => {
  return request.get<TreatmentOrder>(`/api/medical/treatment-orders/${id}`)
}

export const createTreatmentOrder = (data: {
  recordId: number
  treatmentType: string
  treatmentName: string
  items: Omit<TreatmentOrderItem, 'id' | 'orderId'>[]
  executionNotes?: string
}) => {
  return request.post<TreatmentOrder>('/api/medical/treatment-orders', data)
}

export const updateTreatmentOrder = (id: number, data: {
  items?: Omit<TreatmentOrderItem, 'id' | 'orderId'>[]
  executionNotes?: string
  status?: string
}) => {
  return request.put<TreatmentOrder>(`/api/medical/treatment-orders/${id}`, data)
}

export const deleteTreatmentOrder = (id: number) => {
  return request.delete(`/api/medical/treatment-orders/${id}`)
}

export const startTreatment = (id: number, executorId: number) => {
  return request.put<TreatmentOrder>(`/api/medical/treatment-orders/${id}/start`, { executorId })
}

export const completeTreatment = (id: number, executorId: number) => {
  return request.put<TreatmentOrder>(`/api/medical/treatment-orders/${id}/complete`, { executorId })
}

export const cancelTreatment = (id: number, reason: string) => {
  return request.put<TreatmentOrder>(`/api/medical/treatment-orders/${id}/cancel`, { reason })
}

// ==================== 住院 ====================
export interface Hospitalization {
  id: number
  admissionNo: string
  recordId: number
  petId: number
  petName: string
  petType: string
  petBreed?: string
  petAge?: number
  petGender?: string
  petOwner: string
  ownerPhone: string
  departmentId: number
  departmentName: string
  veterinarianId: number
  veterinarianName: string
  wardNo: string
  wardName: string
  bedNo: string
  admissionDiagnosis: string
  admissionCondition: string
  admissionWeight: number
  admissionTemperature?: number
  admissionHeartRate?: number
  admissionRespiratoryRate?: number
  nursingLevel: 'special' | 'level_1' | 'level_2' | 'level_3'
  dietType: string
  status: 'hospitalized' | 'discharged' | 'transferred' | 'deceased'
  dischargeDiagnosis?: string
  dischargeCondition?: string
  dischargeWeight?: number
  dischargeAdvice?: string
  expectedDischargeDate?: string
  actualDischargeDate?: string
  hospitalizationDays?: number
  totalCost?: number
  deposit?: number
  balance?: number
  createdAt: string
  updatedAt: string
}

export const getHospitalizations = (params?: {
  recordId?: number
  petId?: number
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
  }>('/api/medical/hospitalizations', { params })
}

export const getHospitalizationById = (id: number) => {
  return request.get<Hospitalization>(`/api/medical/hospitalizations/${id}`)
}

export const createHospitalization = (data: {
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
  return request.post<Hospitalization>('/api/medical/hospitalizations', data)
}

export const updateHospitalization = (id: number, data: {
  admissionCondition?: string
  admissionWeight?: number
  nursingLevel?: string
  dietType?: string
  expectedDischargeDate?: string
}) => {
  return request.put<Hospitalization>(`/api/medical/hospitalizations/${id}`, data)
}

export const deleteHospitalization = (id: number) => {
  return request.delete(`/api/medical/hospitalizations/${id}`)
}

export const dischargeHospitalization = (id: number, data: {
  dischargeDiagnosis: string
  dischargeCondition: string
  dischargeWeight?: number
  dischargeAdvice?: string
}) => {
  return request.put<Hospitalization>(`/api/medical/hospitalizations/${id}/discharge`, data)
}

export const transferHospitalization = (id: number, data: {
  targetWardNo: string
  targetBedNo: string
  transferReason: string
}) => {
  return request.put<Hospitalization>(`/api/medical/hospitalizations/${id}/transfer`, data)
}

// ==================== 手术室排班 ====================
export interface OperatingRoomSchedule {
  id: number
  scheduleNo: string
  operatingRoomNo: string
  operatingRoomName: string
  recordId?: number
  petId?: number
  petName?: string
  surgeryName: string
  surgeryType: string
  veterinarianId: number
  veterinarianName: string
  assistantIds?: number[]
  assistantNames?: string[]
  anesthesiologistId?: number
  anesthesiologistName?: string
  nurseIds?: number[]
  nurseNames?: string[]
  scheduledDate: string
  scheduledStartTime: string
  scheduledEndTime: string
  actualStartTime?: string
  actualEndTime?: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'emergency'
  anesthesiaType?: string
  preoperativeNotes?: string
  postoperativeNotes?: string
  surgicalFindings?: string
  surgicalProcedure?: string
  createdAt: string
  updatedAt: string
}

export const getOperatingRoomSchedules = (params?: {
  operatingRoomNo?: string
  veterinarianId?: number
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
  }>('/api/medical/operating-room-schedules', { params })
}

export const getOperatingRoomScheduleById = (id: number) => {
  return request.get<OperatingRoomSchedule>(`/api/medical/operating-room-schedules/${id}`)
}

export const createOperatingRoomSchedule = (data: {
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
  return request.post<OperatingRoomSchedule>('/api/medical/operating-room-schedules', data)
}

export const updateOperatingRoomSchedule = (id: number, data: {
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
  return request.put<OperatingRoomSchedule>(`/api/medical/operating-room-schedules/${id}`, data)
}

export const deleteOperatingRoomSchedule = (id: number) => {
  return request.delete(`/api/medical/operating-room-schedules/${id}`)
}

export const startSurgery = (id: number, data: {
  actualStartTime: string
  anesthesiaType?: string
}) => {
  return request.put<OperatingRoomSchedule>(`/api/medical/operating-room-schedules/${id}/start`, data)
}

export const completeSurgery = (id: number, data: {
  actualEndTime: string
  surgicalFindings?: string
  surgicalProcedure?: string
  postoperativeNotes?: string
}) => {
  return request.put<OperatingRoomSchedule>(`/api/medical/operating-room-schedules/${id}/complete`, data)
}

export const cancelSurgery = (id: number, reason: string) => {
  return request.put<OperatingRoomSchedule>(`/api/medical/operating-room-schedules/${id}/cancel`, { reason })
}

// ==================== 会员 ====================
export interface Membership {
  id: number
  membershipNo: string
  userId: number
  userName: string
  userPhone: string
  petIds?: number[]
  petNames?: string[]
  membershipType: 'basic' | 'silver' | 'gold' | 'platinum' | 'diamond'
  level: number
  points: number
  totalConsumption: number
  visitCount: number
  discountRate: number
  benefits: string[]
  status: 'active' | 'expired' | 'frozen' | 'cancelled'
  validFrom: string
  validTo: string
  expiredAt?: string
  createdAt: string
  updatedAt: string
}

export const getMemberships = (params?: {
  userId?: number
  membershipType?: string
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
  }>('/api/medical/memberships', { params })
}

export const getMembershipById = (id: number) => {
  return request.get<Membership>(`/api/medical/memberships/${id}`)
}

export const createMembership = (data: {
  userId: number
  membershipType: 'basic' | 'silver' | 'gold' | 'platinum' | 'diamond'
  validFrom: string
  validTo: string
}) => {
  return request.post<Membership>('/api/medical/memberships', data)
}

export const updateMembership = (id: number, data: {
  membershipType?: string
  points?: number
  status?: string
  validTo?: string
}) => {
  return request.put<Membership>(`/api/medical/memberships/${id}`, data)
}

export const deleteMembership = (id: number) => {
  return request.delete(`/api/medical/memberships/${id}`)
}

export const addMembershipPoints = (id: number, points: number, reason: string) => {
  return request.put<Membership>(`/api/medical/memberships/${id}/points/add`, { points, reason })
}

export const deductMembershipPoints = (id: number, points: number, reason: string) => {
  return request.put<Membership>(`/api/medical/memberships/${id}/points/deduct`, { points, reason })
}

export const upgradeMembership = (id: number, membershipType: string) => {
  return request.put<Membership>(`/api/medical/memberships/${id}/upgrade`, { membershipType })
}

export const renewMembership = (id: number, validTo: string) => {
  return request.put<Membership>(`/api/medical/memberships/${id}/renew`, { validTo })
}

export const freezeMembership = (id: number, reason: string) => {
  return request.put<Membership>(`/api/medical/memberships/${id}/freeze`, { reason })
}

export const unfreezeMembership = (id: number) => {
  return request.put<Membership>(`/api/medical/memberships/${id}/unfreeze`)
}

// ==================== 健康套餐 ====================
export interface HealthPackage {
  id: number
  packageNo: string
  name: string
  description?: string
  petTypeId?: number
  petTypeName?: string
  applicableAge?: string
  items: HealthPackageItem[]
  originalPrice: number
  packagePrice: number
  duration: number
  durationUnit: 'days' | 'weeks' | 'months' | 'times'
  validPeriod: number
  validPeriodUnit: 'days' | 'months' | 'years'
  status: 'active' | 'inactive'
  salesCount: number
  image?: string
  createdAt: string
  updatedAt: string
}

export interface HealthPackageItem {
  id?: number
  packageId?: number
  itemId: number
  itemName: string
  itemType: 'examination' | 'vaccination' | 'deworming' | 'checkup' | 'other'
  quantity: number
  unit: string
  description?: string
}

export const getHealthPackages = (params?: {
  petTypeId?: number
  status?: string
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
  }>('/api/medical/health-packages', { params })
}

export const getHealthPackageById = (id: number) => {
  return request.get<HealthPackage>(`/api/medical/health-packages/${id}`)
}

export const createHealthPackage = (data: {
  name: string
  description?: string
  petTypeId?: number
  applicableAge?: string
  items: Omit<HealthPackageItem, 'id' | 'packageId'>[]
  originalPrice: number
  packagePrice: number
  duration: number
  durationUnit: 'days' | 'weeks' | 'months' | 'times'
  validPeriod: number
  validPeriodUnit: 'days' | 'months' | 'years'
  image?: string
}) => {
  return request.post<HealthPackage>('/api/medical/health-packages', data)
}

export const updateHealthPackage = (id: number, data: {
  name?: string
  description?: string
  petTypeId?: number
  applicableAge?: string
  items?: Omit<HealthPackageItem, 'id' | 'packageId'>[]
  originalPrice?: number
  packagePrice?: number
  duration?: number
  durationUnit?: string
  validPeriod?: number
  validPeriodUnit?: string
  image?: string
  status?: string
}) => {
  return request.put<HealthPackage>(`/api/medical/health-packages/${id}`, data)
}

export const deleteHealthPackage = (id: number) => {
  return request.delete(`/api/medical/health-packages/${id}`)
}

export const purchaseHealthPackage = (userId: number, packageId: number) => {
  return request.post(`/api/medical/health-packages/${packageId}/purchase`, { userId })
}

// ==================== 提醒 ====================
export interface Reminder {
  id: number
  reminderNo: string
  userId: number
  userName: string
  userPhone: string
  petId?: number
  petName?: string
  reminderType: 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'revisit' | 'other'
  reminderTitle: string
  reminderContent: string
  reminderTime: string
  status: 'pending' | 'sent' | 'completed' | 'cancelled'
  repeatType: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
  repeatCount?: number
  sentAt?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export const getReminders = (params?: {
  userId?: number
  petId?: number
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
  }>('/api/medical/reminders', { params })
}

export const getReminderById = (id: number) => {
  return request.get<Reminder>(`/api/medical/reminders/${id}`)
}

export const createReminder = (data: {
  userId: number
  petId?: number
  reminderType: string
  reminderTitle: string
  reminderContent: string
  reminderTime: string
  repeatType?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
  repeatCount?: number
}) => {
  return request.post<Reminder>('/api/medical/reminders', data)
}

export const updateReminder = (id: number, data: {
  reminderTitle?: string
  reminderContent?: string
  reminderTime?: string
  repeatType?: string
  repeatCount?: number
  status?: string
}) => {
  return request.put<Reminder>(`/api/medical/reminders/${id}`, data)
}

export const deleteReminder = (id: number) => {
  return request.delete(`/api/medical/reminders/${id}`)
}

export const sendReminder = (id: number) => {
  return request.put<Reminder>(`/api/medical/reminders/${id}/send`)
}

export const completeReminder = (id: number) => {
  return request.put<Reminder>(`/api/medical/reminders/${id}/complete`)
}

export const cancelReminder = (id: number, reason: string) => {
  return request.put<Reminder>(`/api/medical/reminders/${id}/cancel`, { reason })
}

// ==================== 保险 ====================
export interface Insurance {
  id: number
  insuranceNo: string
  userId: number
  userName: string
  userPhone: string
  petId: number
  petName: string
  petType: string
  petBreed?: string
  petAge: number
  petGender?: string
  insuranceType: 'basic' | 'standard' | 'premium' | 'comprehensive'
  insuranceName: string
  coverage: string[]
  sumInsured: number
  deductible: number
  reimbursementRate: number
  premium: number
  paymentFrequency: 'monthly' | 'quarterly' | 'yearly' | 'one_time'
  status: 'pending' | 'active' | 'expired' | 'cancelled' | 'claiming'
  waitingPeriod: number
  waitingPeriodUnit: 'days' | 'months'
  validFrom: string
  validTo: string
  expiredAt?: string
  claims?: InsuranceClaim[]
  createdAt: string
  updatedAt: string
}

export interface InsuranceClaim {
  id?: number
  insuranceId?: number
  claimNo: string
  claimDate: string
  claimAmount: number
  approvedAmount?: number
  claimReason: string
  diagnosis?: string
  treatmentCost?: number
  documents?: string[]
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'paid'
  reviewedAt?: string
  reviewedBy?: string
  reviewRemark?: string
  paidAt?: string
}

export const getInsurances = (params?: {
  userId?: number
  petId?: number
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
  }>('/api/medical/insurances', { params })
}

export const getInsuranceById = (id: number) => {
  return request.get<Insurance>(`/api/medical/insurances/${id}`)
}

export const createInsurance = (data: {
  userId: number
  petId: number
  insuranceType: string
  paymentFrequency: 'monthly' | 'quarterly' | 'yearly' | 'one_time'
}) => {
  return request.post<Insurance>('/api/medical/insurances', data)
}

export const updateInsurance = (id: number, data: {
  insuranceType?: string
  status?: string
  validTo?: string
}) => {
  return request.put<Insurance>(`/api/medical/insurances/${id}`, data)
}

export const deleteInsurance = (id: number) => {
  return request.delete(`/api/medical/insurances/${id}`)
}

export const renewInsurance = (id: number, validTo: string) => {
  return request.put<Insurance>(`/api/medical/insurances/${id}/renew`, { validTo })
}

export const cancelInsurance = (id: number, reason: string) => {
  return request.put<Insurance>(`/api/medical/insurances/${id}/cancel`, { reason })
}

export const submitInsuranceClaim = (insuranceId: number, data: {
  claimReason: string
  diagnosis?: string
  treatmentCost?: number
  documents: string[]
}) => {
  return request.post<InsuranceClaim>(`/api/medical/insurances/${insuranceId}/claims`, data)
}

export const getInsuranceClaims = (insuranceId: number) => {
  return request.get<InsuranceClaim[]>(`/api/medical/insurances/${insuranceId}/claims`)
}

export const approveInsuranceClaim = (insuranceId: number, claimId: number, approvedAmount: number, reviewRemark?: string) => {
  return request.put<InsuranceClaim>(`/api/medical/insurances/${insuranceId}/claims/${claimId}/approve`, {
    approvedAmount,
    reviewRemark
  })
}

export const rejectInsuranceClaim = (insuranceId: number, claimId: number, reviewRemark: string) => {
  return request.put<InsuranceClaim>(`/api/medical/insurances/${insuranceId}/claims/${claimId}/reject`, { reviewRemark })
}

export const payInsuranceClaim = (insuranceId: number, claimId: number) => {
  return request.put<InsuranceClaim>(`/api/medical/insurances/${insuranceId}/claims/${claimId}/pay`)
}

// ==================== 用户相关接口 ====================
export interface Pet {
  id: number
  name: string
  type: string
  breed?: string
  age?: number
  gender?: string
  avatar?: string
}

export const getUserMedicalRecords = (params?: {
  petId?: number
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: MedicalRecord[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/medical/user/records', { params })
}

export const getUserPets = () => {
  return request.get<Pet[]>('/api/medical/user/pets')
}

// ==================== 用户医疗记录详情 ====================
export const getUserMedicalRecordDetail = (id: number) => {
  return request.get<MedicalRecord>(`/api/medical/user/records/${id}`)
}

// ==================== 会员等级 ====================
export interface MembershipLevel {
  id: number
  name: string
  minPoints: number
  maxPoints: number
  discount: number
  benefits: string[]
  icon?: string
  color?: string
}

export const getMembershipLevels = () => {
  return request.get<MembershipLevel[]>('/api/medical/membership-levels')
}

// ==================== 用户健康套餐 ====================
export const getUserHealthPackages = (params?: {
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: HealthPackage[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/medical/user/health-packages', { params })
}

// ==================== 用户提醒 ====================
export const getUserReminders = (params?: {
  petId?: number
  reminderType?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Reminder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/medical/user/reminders', { params })
}

// ==================== 用户保险 ====================
export const getUserInsurances = (params?: {
  petId?: number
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
  }>('/api/medical/user/insurances', { params })
}

// ==================== 申请 ====================
export interface Application {
  id?: number
  applicationNo?: string
  type?: string
  status?: 'pending' | 'approved' | 'rejected'
  petName?: string
  petType?: string
  petAge?: number
  petGender?: string
  petBreed?: string
  adopterName?: string
  adopterPhone?: string
  adopterAddress?: string
  reason?: string
  experience?: string
  remarks?: string
  createdAt?: string
  updatedAt?: string
}

export const submitApplication = (data: Omit<Application, 'id' | 'applicationNo' | 'status' | 'createdAt' | 'updatedAt'>) => {
  return request.post<Application>('/api/adoption/applications', data)
}
