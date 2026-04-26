import request from './request'
import type { ServiceCategory, PetType, Department, HealthPackage } from './medical'

// ==================== 服务分类管理 ====================
export const getServiceCategoryList = (params?: {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: ServiceCategory[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/service-categories', { params })
}

export const getServiceCategoryTreeForAdmin = () => {
  return request.get<ServiceCategory[]>('/api/admin/medical/service-categories/tree')
}

export const createServiceCategoryForAdmin = (data: Omit<ServiceCategory, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<ServiceCategory>('/api/admin/medical/service-categories', data)
}

export const updateServiceCategoryForAdmin = (id: number, data: Partial<ServiceCategory>) => {
  return request.put<ServiceCategory>(`/api/admin/medical/service-categories/${id}`, data)
}

export const deleteServiceCategoryForAdmin = (id: number) => {
  return request.delete(`/api/admin/medical/service-categories/${id}`)
}

export const batchUpdateServiceCategoryStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put('/api/admin/medical/service-categories/batch/status', { ids, status })
}

export const batchDeleteServiceCategories = (ids: number[]) => {
  return request.delete('/api/admin/medical/service-categories/batch', { data: { ids } })
}

// ==================== 宠物类型管理 ====================
export const getPetTypeList = (params?: {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: PetType[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/pet-types', { params })
}

export const createPetTypeForAdmin = (data: Omit<PetType, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<PetType>('/api/admin/medical/pet-types', data)
}

export const updatePetTypeForAdmin = (id: number, data: Partial<PetType>) => {
  return request.put<PetType>(`/api/admin/medical/pet-types/${id}`, data)
}

export const deletePetTypeForAdmin = (id: number) => {
  return request.delete(`/api/admin/medical/pet-types/${id}`)
}

export const batchUpdatePetTypeStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put('/api/admin/medical/pet-types/batch/status', { ids, status })
}

export const batchDeletePetTypes = (ids: number[]) => {
  return request.delete('/api/admin/medical/pet-types/batch', { data: { ids } })
}

// ==================== 科室管理 ====================
export const getDepartmentList = (params?: {
  petTypeId?: number
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Department[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/departments', { params })
}

export const createDepartmentForAdmin = (data: Omit<Department, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<Department>('/api/admin/medical/departments', data)
}

export const updateDepartmentForAdmin = (id: number, data: Partial<Department>) => {
  return request.put<Department>(`/api/admin/medical/departments/${id}`, data)
}

export const deleteDepartmentForAdmin = (id: number) => {
  return request.delete(`/api/admin/medical/departments/${id}`)
}

export const batchUpdateDepartmentStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put('/api/admin/medical/departments/batch/status', { ids, status })
}

export const batchDeleteDepartments = (ids: number[]) => {
  return request.delete('/api/admin/medical/departments/batch', { data: { ids } })
}

// ==================== 医疗模板管理 ====================
export interface MedicalTemplate {
  id: number
  templateNo: string
  templateName: string
  templateType: 'examination' | 'treatment' | 'prescription' | 'diagnosis' | 'surgery'
  departmentId?: number
  departmentName?: string
  petTypeId?: number
  petTypeName?: string
  content: {
    items?: Array<{
      itemId: number
      itemName: string
      itemSpec?: string
      unit?: string
      dosage?: string
      method?: string
      frequency?: string
      price?: number
    }>
    diagnosis?: string
    treatmentPlan?: string
    advice?: string
  }
  usage: string
  frequency: string
  duration?: number
  durationUnit?: 'days' | 'weeks' | 'months'
  status: 'active' | 'inactive'
  useCount: number
  createdBy?: number
  creatorName?: string
  createdAt: string
  updatedAt: string
}

export const getMedicalTemplateList = (params?: {
  templateType?: string
  departmentId?: number
  petTypeId?: number
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: MedicalTemplate[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/templates', { params })
}

export const getMedicalTemplateById = (id: number) => {
  return request.get<MedicalTemplate>(`/api/admin/medical/templates/${id}`)
}

export const createMedicalTemplate = (data: Omit<MedicalTemplate, 'id' | 'useCount' | 'createdAt' | 'updatedAt'>) => {
  return request.post<MedicalTemplate>('/api/admin/medical/templates', data)
}

export const updateMedicalTemplate = (id: number, data: Partial<MedicalTemplate>) => {
  return request.put<MedicalTemplate>(`/api/admin/medical/templates/${id}`, data)
}

export const deleteMedicalTemplate = (id: number) => {
  return request.delete(`/api/admin/medical/templates/${id}`)
}

export const batchUpdateTemplateStatus = (ids: number[], status: 'active' | 'inactive') => {
  return request.put('/api/admin/medical/templates/batch/status', { ids, status })
}

export const batchDeleteTemplates = (ids: number[]) => {
  return request.delete('/api/admin/medical/templates/batch', { data: { ids } })
}

// ==================== 健康套餐管理 ====================
export const getHealthPackageList = (params?: {
  petTypeId?: number
  keyword?: string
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
  }>('/api/admin/medical/health-packages', { params })
}

export const getHealthPackageByIdForAdmin = (id: number) => {
  return request.get<HealthPackage>(`/api/admin/medical/health-packages/${id}`)
}

export const createHealthPackageForAdmin = (data: {
  name: string
  description?: string
  petTypeId?: number
  applicableAge?: string
  items: Array<{
    itemId: number
    itemName: string
    itemType: 'examination' | 'vaccination' | 'deworming' | 'checkup' | 'other'
    quantity: number
    unit: string
    description?: string
  }>
  originalPrice: number
  packagePrice: number
  duration: number
  durationUnit: 'days' | 'weeks' | 'months' | 'times'
  validPeriod: number
  validPeriodUnit: 'days' | 'months' | 'years'
  image?: string
}) => {
  return request.post<HealthPackage>('/api/admin/medical/health-packages', data)
}

export const updateHealthPackageForAdmin = (id: number, data: {
  name?: string
  description?: string
  petTypeId?: number
  applicableAge?: string
  items?: Array<{
    itemId: number
    itemName: string
    itemType: 'examination' | 'vaccination' | 'deworming' | 'checkup' | 'other'
    quantity: number
    unit: string
    description?: string
  }>
  originalPrice?: number
  packagePrice?: number
  duration?: number
  durationUnit?: string
  validPeriod?: number
  validPeriodUnit?: string
  image?: string
  status?: string
}) => {
  return request.put<HealthPackage>(`/api/admin/medical/health-packages/${id}`, data)
}

export const deleteHealthPackageForAdmin = (id: number) => {
  return request.delete(`/api/admin/medical/health-packages/${id}`)
}

export const batchUpdateHealthPackageStatus = (ids: number[], status: 'active' | 'inactive') => {
  return request.put('/api/admin/medical/health-packages/batch/status', { ids, status })
}

export const batchDeleteHealthPackages = (ids: number[]) => {
  return request.delete('/api/admin/medical/health-packages/batch', { data: { ids } })
}

// ==================== 药品管理 ====================
export interface Drug {
  id: number
  drugNo: string
  drugName: string
  drugSpec: string
  unit: string
  manufacturer: string
  approvalNumber: string
  category: 'antibiotic' | 'antiviral' | 'antiinflammatory' | 'analgesic' | 'vitamin' | 'other'
  prescription: boolean
  price: number
  stock: number
  minStock: number
  unit: string
  usage: string
  dosage: string
  contraindications?: string
  adverseReactions?: string
  storageCondition: string
  shelfLife: number
  shelfLifeUnit: 'months' | 'years'
  status: 'active' | 'inactive' | 'out_of_stock'
  createdAt: string
  updatedAt: string
}

export const getDrugList = (params?: {
  keyword?: string
  category?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: Drug[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/drugs', { params })
}

export const getDrugById = (id: number) => {
  return request.get<Drug>(`/api/admin/medical/drugs/${id}`)
}

export const createDrug = (data: Omit<Drug, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<Drug>('/api/admin/medical/drugs', data)
}

export const updateDrug = (id: number, data: Partial<Drug>) => {
  return request.put<Drug>(`/api/admin/medical/drugs/${id}`, data)
}

export const deleteDrug = (id: number) => {
  return request.delete(`/api/admin/medical/drugs/${id}`)
}

export const batchUpdateDrugStatus = (ids: number[], status: 'active' | 'inactive') => {
  return request.put('/api/admin/medical/drugs/batch/status', { ids, status })
}

export const batchDeleteDrugs = (ids: number[]) => {
  return request.delete('/api/admin/medical/drugs/batch', { data: { ids } })
}

// ==================== 检查项目管理 ====================
export interface ExaminationItem {
  id: number
  itemCode: string
  itemName: string
  itemType: 'blood_test' | 'urine_test' | 'x_ray' | 'ultrasound' | 'ecg' | 'other'
  description?: string
  unit: string
  referenceRange?: string
  price: number
  duration: number
  preparation?: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export const getExaminationItemList = (params?: {
  itemType?: string
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: ExaminationItem[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/examination-items', { params })
}

export const getExaminationItemById = (id: number) => {
  return request.get<ExaminationItem>(`/api/admin/medical/examination-items/${id}`)
}

export const createExaminationItem = (data: Omit<ExaminationItem, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<ExaminationItem>('/api/admin/medical/examination-items', data)
}

export const updateExaminationItem = (id: number, data: Partial<ExaminationItem>) => {
  return request.put<ExaminationItem>(`/api/admin/medical/examination-items/${id}`, data)
}

export const deleteExaminationItem = (id: number) => {
  return request.delete(`/api/admin/medical/examination-items/${id}`)
}

export const batchUpdateExaminationItemStatus = (ids: number[], status: 'active' | 'inactive') => {
  return request.put('/api/admin/medical/examination-items/batch/status', { ids, status })
}

export const batchDeleteExaminationItems = (ids: number[]) => {
  return request.delete('/api/admin/medical/examination-items/batch', { data: { ids } })
}

// ==================== 治疗项目管理 ====================
export interface TreatmentItem {
  id: number
  itemCode: string
  itemName: string
  treatmentType: 'injection' | 'infusion' | 'nebulization' | 'physiotherapy' | 'surgery' | 'other'
  description?: string
  unit: string
  price: number
  duration: number
  preparation?: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export const getTreatmentItemList = (params?: {
  treatmentType?: string
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    data: TreatmentItem[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/admin/medical/treatment-items', { params })
}

export const getTreatmentItemById = (id: number) => {
  return request.get<TreatmentItem>(`/api/admin/medical/treatment-items/${id}`)
}

export const createTreatmentItem = (data: Omit<TreatmentItem, 'id' | 'createdAt' | 'updatedAt'>) => {
  return request.post<TreatmentItem>('/api/admin/medical/treatment-items', data)
}

export const updateTreatmentItem = (id: number, data: Partial<TreatmentItem>) => {
  return request.put<TreatmentItem>(`/api/admin/medical/treatment-items/${id}`, data)
}

export const deleteTreatmentItem = (id: number) => {
  return request.delete(`/api/admin/medical/treatment-items/${id}`)
}

export const batchUpdateTreatmentItemStatus = (ids: number[], status: 'active' | 'inactive') => {
  return request.put('/api/admin/medical/treatment-items/batch/status', { ids, status })
}

export const batchDeleteTreatmentItems = (ids: number[]) => {
  return request.delete('/api/admin/medical/treatment-items/batch', { data: { ids } })
}

// ==================== 医疗统计 ====================
export interface MedicalStats {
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

export const getMedicalStats = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<MedicalStats>('/api/admin/medical/stats', { params })
}

export interface MedicalRecordStats {
  date: string
  recordCount: number
  revenue: number
}

export const getMedicalRecordTrend = (params: {
  startDate: string
  endDate: string
  type: 'day' | 'week' | 'month'
}) => {
  return request.get<MedicalRecordStats[]>('/api/admin/medical/stats/records-trend', { params })
}
