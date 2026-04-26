import request from './request'

// ==================== 服务分类接口 ====================
export interface ServiceCategory {
  id: number
  name: string
  code?: string
  icon?: string
  description?: string
  parentId: number
  sort: number
  status: 'enabled' | 'disabled'
  children?: ServiceCategory[]
  createdAt: string
  updatedAt: string
}

export interface ServiceCategoryQuery {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
}

export interface ServiceCategoryCreate {
  name: string
  code?: string
  icon?: string
  description?: string
  parentId: number
  sort: number
  status: 'enabled' | 'disabled'
}

export interface ServiceCategoryUpdate {
  name?: string
  code?: string
  icon?: string
  description?: string
  parentId?: number
  sort?: number
  status?: 'enabled' | 'disabled'
}

// 服务分类API
export const getServiceCategoryList = (params?: ServiceCategoryQuery) => {
  return request.get<ServiceCategory[]>('/api/admin/service-categories', { params })
}

export const getServiceCategoryTree = (status?: string) => {
  return request.get<ServiceCategory[]>('/api/admin/service-categories/tree', { params: { status } })
}

export const getServiceCategoryDetail = (id: number) => {
  return request.get<ServiceCategory>(`/api/admin/service-categories/${id}`)
}

export const createServiceCategory = (data: ServiceCategoryCreate) => {
  return request.post<ServiceCategory>('/api/admin/service-categories', data)
}

export const updateServiceCategory = (id: number, data: ServiceCategoryUpdate) => {
  return request.put<ServiceCategory>(`/api/admin/service-categories/${id}`, data)
}

export const deleteServiceCategory = (id: number) => {
  return request.delete(`/api/admin/service-categories/${id}`)
}

export const toggleServiceCategoryStatus = (id: number) => {
  return request.put<ServiceCategory>(`/api/admin/service-categories/${id}/status`)
}

export const batchDeleteServiceCategories = (ids: number[]) => {
  return request.delete('/api/admin/service-categories/batch', { data: { ids } })
}

export const batchEnableServiceCategories = (ids: number[]) => {
  return request.put('/api/admin/service-categories/batch/enable', { ids })
}

export const batchDisableServiceCategories = (ids: number[]) => {
  return request.put('/api/admin/service-categories/batch/disable', { ids })
}

// ==================== 宠物类型接口 ====================
export interface PetType {
  id: number
  name: string
  icon?: string
  category: 'cat' | 'dog' | 'exotic'
  description?: string
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

export interface PetTypeQuery {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  status?: string
}

export interface PetTypeCreate {
  name: string
  icon?: string
  category: 'cat' | 'dog' | 'exotic'
  description?: string
  status: 'enabled' | 'disabled'
}

export interface PetTypeUpdate {
  name?: string
  icon?: string
  category?: 'cat' | 'dog' | 'exotic'
  description?: string
  status?: 'enabled' | 'disabled'
}

// 宠物类型API
export const getPetTypeList = (params?: PetTypeQuery) => {
  return request.get<PetType[]>('/api/admin/pet-types', { params })
}

export const getPetTypeDetail = (id: number) => {
  return request.get<PetType>(`/api/admin/pet-types/${id}`)
}

export const createPetType = (data: PetTypeCreate) => {
  return request.post<PetType>('/api/admin/pet-types', data)
}

export const updatePetType = (id: number, data: PetTypeUpdate) => {
  return request.put<PetType>(`/api/admin/pet-types/${id}`, data)
}

export const deletePetType = (id: number) => {
  return request.delete(`/api/admin/pet-types/${id}`)
}

export const togglePetTypeStatus = (id: number) => {
  return request.put<PetType>(`/api/admin/pet-types/${id}/status`)
}

export const batchDeletePetTypes = (ids: number[]) => {
  return request.delete('/api/admin/pet-types/batch', { data: { ids } })
}

export const batchEnablePetTypes = (ids: number[]) => {
  return request.put('/api/admin/pet-types/batch/enable', { ids })
}

export const batchDisablePetTypes = (ids: number[]) => {
  return request.put('/api/admin/pet-types/batch/disable', { ids })
}

// ==================== 科室接口 ====================
export interface Department {
  id: number
  name: string
  petType?: string
  description?: string
  icon?: string
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

export interface DepartmentQuery {
  page?: number
  pageSize?: number
  keyword?: string
  petType?: string
  status?: string
}

export interface DepartmentCreate {
  name: string
  petType?: string
  description?: string
  icon?: string
  status: 'enabled' | 'disabled'
}

export interface DepartmentUpdate {
  name?: string
  petType?: string
  description?: string
  icon?: string
  status?: 'enabled' | 'disabled'
}

// 科室API
export const getDepartmentList = (params?: DepartmentQuery) => {
  return request.get<Department[]>('/api/admin/departments', { params })
}

export const getDepartmentDetail = (id: number) => {
  return request.get<Department>(`/api/admin/departments/${id}`)
}

export const createDepartment = (data: DepartmentCreate) => {
  return request.post<Department>('/api/admin/departments', data)
}

export const updateDepartment = (id: number, data: DepartmentUpdate) => {
  return request.put<Department>(`/api/admin/departments/${id}`, data)
}

export const deleteDepartment = (id: number) => {
  return request.delete(`/api/admin/departments/${id}`)
}

export const toggleDepartmentStatus = (id: number) => {
  return request.put<Department>(`/api/admin/departments/${id}/status`)
}

export const batchDeleteDepartments = (ids: number[]) => {
  return request.delete('/api/admin/departments/batch', { data: { ids } })
}

export const batchEnableDepartments = (ids: number[]) => {
  return request.put('/api/admin/departments/batch/enable', { ids })
}

export const batchDisableDepartments = (ids: number[]) => {
  return request.put('/api/admin/departments/batch/disable', { ids })
}

export const getDepartmentsByPetType = (petType: string) => {
  return request.get<Department[]>('/api/admin/departments/by-pet-type', { params: { petType } })
}

// ==================== 病历模板接口 ====================
export interface MedicalRecordTemplate {
  id: number
  name: string
  departmentId: number
  departmentName: string
  content: string
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

export interface MedicalRecordTemplateQuery {
  page?: number
  pageSize?: number
  keyword?: string
  departmentId?: number
  status?: string
}

export interface MedicalRecordTemplateCreate {
  name: string
  departmentId: number
  content: string
  status: 'enabled' | 'disabled'
}

export interface MedicalRecordTemplateUpdate {
  name?: string
  departmentId?: number
  content?: string
  status?: 'enabled' | 'disabled'
}

// 病历模板API
export const getMedicalRecordTemplateList = (params?: MedicalRecordTemplateQuery) => {
  return request.get<MedicalRecordTemplate[]>('/api/admin/medical-record-templates', { params })
}

export const createMedicalRecordTemplate = (data: MedicalRecordTemplateCreate) => {
  return request.post<MedicalRecordTemplate>('/api/admin/medical-record-templates', data)
}

export const updateMedicalRecordTemplate = (id: number, data: MedicalRecordTemplateUpdate) => {
  return request.put<MedicalRecordTemplate>(`/api/admin/medical-record-templates/${id}`, data)
}

export const deleteMedicalRecordTemplate = (id: number) => {
  return request.delete(`/api/admin/medical-record-templates/${id}`)
}

// ==================== 健康套餐接口 ====================
export interface HealthPackage {
  id: number
  name: string
  description?: string
  price: number
  originalPrice?: number
  content: string
  validDays: number
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

export interface HealthPackageQuery {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
}

export interface HealthPackageCreate {
  name: string
  description?: string
  price: number
  originalPrice?: number
  content: string
  validDays: number
  status: 'enabled' | 'disabled'
}

export interface HealthPackageUpdate {
  name?: string
  description?: string
  price?: number
  originalPrice?: number
  content?: string
  validDays?: number
  status?: 'enabled' | 'disabled'
}

// 健康套餐API
export const getHealthPackageList = (params?: HealthPackageQuery) => {
  return request.get<HealthPackage[]>('/api/admin/health-packages', { params })
}

export const createHealthPackage = (data: HealthPackageCreate) => {
  return request.post<HealthPackage>('/api/admin/health-packages', data)
}

export const updateHealthPackage = (id: number, data: HealthPackageUpdate) => {
  return request.put<HealthPackage>(`/api/admin/health-packages/${id}`, data)
}

export const deleteHealthPackage = (id: number) => {
  return request.delete(`/api/admin/health-packages/${id}`)
}

// ==================== 商家端API ====================

// 病历相关接口
export interface MedicalRecord {
  id: number
  petId: number
  petName: string
  merchantId: number
  departmentId: number
  departmentName: string
  diagnosis: string
  symptoms: string
  treatment: string
  doctorName: string
  visitDate: string
  followUpDate?: string
  status: 'pending' | 'completed' | 'cancelled'
  attachments?: MedicalRecordAttachment[]
  createdAt: string
  updatedAt: string
}

export interface MedicalRecordAttachment {
  id: number
  recordId: number
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  createdAt: string
}

export interface MedicalRecordQuery {
  page?: number
  pageSize?: number
  keyword?: string
  petId?: number
  departmentId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface MedicalRecordCreate {
  petId: number
  departmentId: number
  diagnosis: string
  symptoms: string
  treatment: string
  doctorName: string
  visitDate: string
  followUpDate?: string
  status?: 'pending' | 'completed' | 'cancelled'
}

export const getMerchantMedicalRecords = (params?: MedicalRecordQuery) => {
  return request.get<MedicalRecord[]>('/api/merchant/medical-records', { params })
}

export const getMerchantMedicalRecordDetail = (id: number) => {
  return request.get<MedicalRecord>(`/api/merchant/medical-records/${id}`)
}

export const createMerchantMedicalRecord = (data: MedicalRecordCreate) => {
  return request.post<MedicalRecord>('/api/merchant/medical-records', data)
}

export const updateMerchantMedicalRecord = (id: number, data: Partial<MedicalRecord>) => {
  return request.put<MedicalRecord>(`/api/merchant/medical-records/${id}`, data)
}

export const deleteMerchantMedicalRecord = (id: number) => {
  return request.delete(`/api/merchant/medical-records/${id}`)
}

export const uploadMedicalRecordAttachment = (recordId: number, formData: FormData) => {
  return request.post<MedicalRecordAttachment>(`/api/merchant/medical-records/${recordId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const deleteMedicalRecordAttachment = (recordId: number, attachmentId: number) => {
  return request.delete(`/api/merchant/medical-records/${recordId}/attachments/${attachmentId}`)
}

// 处方相关接口
export interface Prescription {
  id: number
  recordId: number
  petName: string
  doctorName: string
  diagnosis: string
  items: PrescriptionItem[]
  totalAmount: number
  status: 'pending' | 'dispensed' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface PrescriptionItem {
  id: number
  prescriptionId: number
  medicineName: string
  specification: string
  dosage: string
  frequency: string
  duration: number
  quantity: number
  unitPrice: number
  totalAmount: number
}

export interface PrescriptionQuery {
  page?: number
  pageSize?: number
  keyword?: string
  recordId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface PrescriptionCreate {
  recordId: number
  diagnosis: string
  items: Omit<PrescriptionItem, 'id' | 'prescriptionId' | 'totalAmount'>[]
  notes?: string
  status?: 'pending' | 'dispensed' | 'completed' | 'cancelled'
}

export const getMerchantPrescriptions = (params?: PrescriptionQuery) => {
  return request.get<Prescription[]>('/api/merchant/prescriptions', { params })
}

export const getMerchantPrescriptionDetail = (id: number) => {
  return request.get<Prescription>(`/api/merchant/prescriptions/${id}`)
}

export const createMerchantPrescription = (data: PrescriptionCreate) => {
  return request.post<Prescription>('/api/merchant/prescriptions', data)
}

export const updateMerchantPrescription = (id: number, data: Partial<Prescription>) => {
  return request.put<Prescription>(`/api/merchant/prescriptions/${id}`, data)
}

export const deleteMerchantPrescription = (id: number) => {
  return request.delete(`/api/merchant/prescriptions/${id}`)
}

export const updatePrescriptionStatus = (id: number, status: string) => {
  return request.put<Prescription>(`/api/merchant/prescriptions/${id}/status`, { status })
}

// 检查相关接口
export interface Examination {
  id: number
  recordId: number
  petName: string
  examinationType: string
  examinationName: string
  examinationDate: string
  result: string
  reportUrl?: string
  doctorName: string
  status: 'pending' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface ExaminationQuery {
  page?: number
  pageSize?: number
  keyword?: string
  recordId?: number
  examinationType?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface ExaminationCreate {
  recordId: number
  examinationType: string
  examinationName: string
  examinationDate: string
  result?: string
  reportUrl?: string
  doctorName: string
  status?: 'pending' | 'completed' | 'cancelled'
  notes?: string
}

export const getMerchantExaminations = (params?: ExaminationQuery) => {
  return request.get<Examination[]>('/api/merchant/examinations', { params })
}

export const getMerchantExaminationDetail = (id: number) => {
  return request.get<Examination>(`/api/merchant/examinations/${id}`)
}

export const createMerchantExamination = (data: ExaminationCreate) => {
  return request.post<Examination>('/api/merchant/examinations', data)
}

export const updateMerchantExamination = (id: number, data: Partial<Examination>) => {
  return request.put<Examination>(`/api/merchant/examinations/${id}`, data)
}

export const deleteMerchantExamination = (id: number) => {
  return request.delete(`/api/merchant/examinations/${id}`)
}

export const updateExaminationStatus = (id: number, status: string) => {
  return request.put<Examination>(`/api/merchant/examinations/${id}/status`, { status })
}

// 转诊相关接口
export interface Referral {
  id: number
  recordId: number
  petName: string
  sourceMerchantId: number
  sourceMerchantName: string
  targetMerchantId: number
  targetMerchantName: string
  referralReason: string
  referralDate: string
  status: 'pending' | 'accepted' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface ReferralQuery {
  page?: number
  pageSize?: number
  keyword?: string
  recordId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface ReferralCreate {
  recordId: number
  targetMerchantId: number
  referralReason: string
  referralDate: string
  notes?: string
}

export const getMerchantReferrals = (params?: ReferralQuery) => {
  return request.get<Referral[]>('/api/merchant/referrals', { params })
}

export const getMerchantReferralDetail = (id: number) => {
  return request.get<Referral>(`/api/merchant/referrals/${id}`)
}

export const createMerchantReferral = (data: ReferralCreate) => {
  return request.post<Referral>('/api/merchant/referrals', data)
}

export const updateMerchantReferral = (id: number, data: Partial<Referral>) => {
  return request.put<Referral>(`/api/merchant/referrals/${id}`, data)
}

export const deleteMerchantReferral = (id: number) => {
  return request.delete(`/api/merchant/referrals/${id}`)
}

export const updateReferralStatus = (id: number, status: string) => {
  return request.put<Referral>(`/api/merchant/referrals/${id}/status`, { status })
}

// 治疗单相关接口
export interface TreatmentOrder {
  id: number
  recordId: number
  petName: string
  treatmentName: string
  treatmentContent: string
  doctorName: string
  treatmentDate: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface TreatmentOrderQuery {
  page?: number
  pageSize?: number
  keyword?: string
  recordId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface TreatmentOrderCreate {
  recordId: number
  treatmentName: string
  treatmentContent: string
  doctorName: string
  treatmentDate: string
  notes?: string
}

export const getMerchantTreatmentOrders = (params?: TreatmentOrderQuery) => {
  return request.get<TreatmentOrder[]>('/api/merchant/treatment-orders', { params })
}

export const getMerchantTreatmentOrderDetail = (id: number) => {
  return request.get<TreatmentOrder>(`/api/merchant/treatment-orders/${id}`)
}

export const createMerchantTreatmentOrder = (data: TreatmentOrderCreate) => {
  return request.post<TreatmentOrder>('/api/merchant/treatment-orders', data)
}

export const updateMerchantTreatmentOrder = (id: number, data: Partial<TreatmentOrder>) => {
  return request.put<TreatmentOrder>(`/api/merchant/treatment-orders/${id}`, data)
}

export const deleteMerchantTreatmentOrder = (id: number) => {
  return request.delete(`/api/merchant/treatment-orders/${id}`)
}

export const updateTreatmentOrderStatus = (id: number, status: string) => {
  return request.put<TreatmentOrder>(`/api/merchant/treatment-orders/${id}/status`, { status })
}

// 住院相关接口
export interface Hospitalization {
  id: number
  recordId: number
  petName: string
  roomNumber: string
  admissionDate: string
  dischargeDate?: string
  diagnosis: string
  treatmentPlan: string
  doctorName: string
  dailyFee: number
  status: 'admitted' | 'discharged' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface HospitalizationQuery {
  page?: number
  pageSize?: number
  keyword?: string
  recordId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface HospitalizationCreate {
  recordId: number
  roomNumber: string
  admissionDate: string
  dischargeDate?: string
  diagnosis: string
  treatmentPlan: string
  doctorName: string
  dailyFee: number
  notes?: string
}

export const getMerchantHospitalizations = (params?: HospitalizationQuery) => {
  return request.get<Hospitalization[]>('/api/merchant/hospitalizations', { params })
}

export const getMerchantHospitalizationDetail = (id: number) => {
  return request.get<Hospitalization>(`/api/merchant/hospitalizations/${id}`)
}

export const createMerchantHospitalization = (data: HospitalizationCreate) => {
  return request.post<Hospitalization>('/api/merchant/hospitalizations', data)
}

export const updateMerchantHospitalization = (id: number, data: Partial<Hospitalization>) => {
  return request.put<Hospitalization>(`/api/merchant/hospitalizations/${id}`, data)
}

export const deleteMerchantHospitalization = (id: number) => {
  return request.delete(`/api/merchant/hospitalizations/${id}`)
}

export const updateHospitalizationStatus = (id: number, status: string) => {
  return request.put<Hospitalization>(`/api/merchant/hospitalizations/${id}/status`, { status })
}

// 手术室排期相关接口
export interface OperatingRoomSchedule {
  id: number
  recordId: number
  petName: string
  roomName: string
  surgeryName: string
  surgeryDate: string
  startTime: string
  endTime?: string
  surgeonName: string
  assistantNames?: string[]
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface OperatingRoomScheduleQuery {
  page?: number
  pageSize?: number
  keyword?: string
  recordId?: number
  roomName?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface OperatingRoomScheduleCreate {
  recordId: number
  roomName: string
  surgeryName: string
  surgeryDate: string
  startTime: string
  endTime?: string
  surgeonName: string
  assistantNames?: string[]
  notes?: string
}

export const getMerchantOperatingRoomSchedules = (params?: OperatingRoomScheduleQuery) => {
  return request.get<OperatingRoomSchedule[]>('/api/merchant/operating-room-schedules', { params })
}

export const getMerchantOperatingRoomScheduleDetail = (id: number) => {
  return request.get<OperatingRoomSchedule>(`/api/merchant/operating-room-schedules/${id}`)
}

export const createMerchantOperatingRoomSchedule = (data: OperatingRoomScheduleCreate) => {
  return request.post<OperatingRoomSchedule>('/api/merchant/operating-room-schedules', data)
}

export const updateMerchantOperatingRoomSchedule = (id: number, data: Partial<OperatingRoomSchedule>) => {
  return request.put<OperatingRoomSchedule>(`/api/merchant/operating-room-schedules/${id}`, data)
}

export const deleteMerchantOperatingRoomSchedule = (id: number) => {
  return request.delete(`/api/merchant/operating-room-schedules/${id}`)
}

export const updateOperatingRoomScheduleStatus = (id: number, status: string) => {
  return request.put<OperatingRoomSchedule>(`/api/merchant/operating-room-schedules/${id}/status`, { status })
}

// ==================== 用户端API ====================

// 宠物类型和科室API（用户端）
export const getUserPetTypes = () => {
  return request.get<PetType[]>('/api/user/pet-types')
}

export const getUserPetTypeDetail = (id: number) => {
  return request.get<PetType>(`/api/user/pet-types/${id}`)
}

export const getUserDepartments = () => {
  return request.get<Department[]>('/api/user/departments')
}

export const getUserDepartmentsByPetType = (petType: string) => {
  return request.get<Department[]>('/api/user/departments/by-pet-type', { params: { petType } })
}

export const getUserDepartmentDetail = (id: number) => {
  return request.get<Department>(`/api/user/departments/${id}`)
}

// 用户端病历查看接口
export const getUserMedicalRecords = (params?: MedicalRecordQuery) => {
  return request.get<MedicalRecord[]>('/api/user/medical-records', { params })
}

export const getUserMedicalRecordDetail = (id: number) => {
  return request.get<MedicalRecord>(`/api/user/medical-records/${id}`)
}

// 会员等级接口
export interface MembershipLevel {
  id: number
  name: string
  description?: string
  discount: number
  minPoints: number
  benefits: string[]
  icon?: string
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

export const getMembershipLevels = () => {
  return request.get<MembershipLevel[]>('/api/user/membership-levels')
}

export const getMembershipLevelDetail = (id: number) => {
  return request.get<MembershipLevel>(`/api/user/membership-levels/${id}`)
}

// 提醒接口
export interface Reminder {
  id: number
  userId: number
  petId: number
  petName: string
  reminderType: 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'other'
  title: string
  content?: string
  reminderDate: string
  reminderTime: string
  status: 'pending' | 'reminded' | 'completed' | 'cancelled'
  isRecurring: boolean
  recurringPattern?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  createdAt: string
  updatedAt: string
}

export interface ReminderQuery {
  page?: number
  pageSize?: number
  keyword?: string
  petId?: number
  reminderType?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface ReminderCreate {
  petId: number
  reminderType: 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'other'
  title: string
  content?: string
  reminderDate: string
  reminderTime: string
  isRecurring: boolean
  recurringPattern?: 'daily' | 'weekly' | 'monthly' | 'yearly'
}

export const getUserReminders = (params?: ReminderQuery) => {
  return request.get<Reminder[]>('/api/user/reminders', { params })
}

export const getUserReminderDetail = (id: number) => {
  return request.get<Reminder>(`/api/user/reminders/${id}`)
}

export const createReminder = (data: ReminderCreate) => {
  return request.post<Reminder>('/api/user/reminders', data)
}

export const updateReminder = (id: number, data: Partial<Reminder>) => {
  return request.put<Reminder>(`/api/user/reminders/${id}`, data)
}

export const deleteReminder = (id: number) => {
  return request.delete(`/api/user/reminders/${id}`)
}

export const updateReminderStatus = (id: number, status: string) => {
  return request.put<Reminder>(`/api/user/reminders/${id}/status`, { status })
}

// 保险接口
export interface Insurance {
  id: number
  name: string
  description?: string
  coverage: string[]
  premium: number
  deductible: number
  maxCoverage: number
  validDays: number
  petType?: string
  ageLimitMin: number
  ageLimitMax: number
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

export interface InsuranceQuery {
  page?: number
  pageSize?: number
  keyword?: string
  petType?: string
  status?: string
}

export const getUserInsurances = (params?: InsuranceQuery) => {
  return request.get<Insurance[]>('/api/user/insurances', { params })
}

export const getUserInsuranceDetail = (id: number) => {
  return request.get<Insurance>(`/api/user/insurances/${id}`)
}

// 用户端健康套餐
export const getUserHealthPackages = (params?: HealthPackageQuery) => {
  return request.get<HealthPackage[]>('/api/user/health-packages', { params })
}

export const getUserHealthPackageDetail = (id: number) => {
  return request.get<HealthPackage>(`/api/user/health-packages/${id}`)
}
