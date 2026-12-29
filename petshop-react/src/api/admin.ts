import request from './request'
import { api } from './axios'

export interface DashboardData {
  userCount: number
  merchantCount: number
  orderCount: number
  serviceCount: number
}

export interface User {
  id: number
  username: string
  email?: string
  phone?: string
  role: string
  status: string
  createTime: string
}

export interface Merchant {
  id: number
  name: string
  description?: string
  address?: string
  phone?: string
  status: string
  rating?: number
  createTime: string
  licenseImage?: string
  contactPerson?: string
}

export interface AdminService {
  id: number
  name: string
  description?: string
  price: number
  merchantId: number
  merchantName: string
  category?: string
  status?: 'enabled' | 'disabled'
  duration?: number
  image?: string
  createdAt?: string
}

export interface Review {
  id: number
  serviceId: number
  serviceName: string
  merchantId: number
  merchantName: string
  userId: number
  userName: string
  rating: number
  comment: string
  status: 'pending' | 'approved' | 'violation'
  createdAt: string
  appointmentId?: number
  orderNo?: string
}

export interface AdminProduct {
  id: number
  name: string
  merchantId: number
  merchantName: string
  price: number
  stock: number
  sales: number
  status: 'active' | 'inactive'
  description?: string
  image?: string
  createTime: string
}

export interface RecentOrder {
  id: number
  orderNo: string
  serviceName: string
  totalPrice: number
  status: string
  createTime: string
}

export interface RecentAppointment {
  id: number
  serviceName: string
  merchantName: string
  appointmentTime: string
  status: string
}

export interface UserReview {
  id: number
  serviceName: string
  merchantName: string
  rating: number
  comment: string
  createdAt: string
}

export interface UserDetail extends User {
  recentOrders: RecentOrder[]
  recentAppointments: RecentAppointment[]
  reviews: UserReview[]
}

export const getAdminDashboard = () => {
  return api.get<DashboardData>('/api/admin/dashboard')
}

export const getAllUsers = () => {
  return api.get<User[]>('/api/admin/users')
}

export const updateUserStatus = (id: number, status: string) => {
  return api.put<User>(`/api/admin/users/${id}/status`, { status })
}

export const deleteUser = (id: number) => {
  return api.delete(`/api/admin/users/${id}`)
}

export const batchUpdateUserStatus = (ids: number[], status: string) => {
  return api.put('/api/admin/users/batch/status', { ids, status })
}

export const batchDeleteUsers = (ids: number[]) => {
  return api.delete('/api/admin/users/batch', { data: { ids } })
}

export const getUserDetailById = (id: number) => {
  return api.get<UserDetail>(`/api/admin/users/${id}`)
}

export const getAllMerchants = () => {
  return api.get<Merchant[]>('/api/admin/merchants')
}

export const updateMerchantStatus = (id: number, status: string) => {
  return api.put<Merchant>(`/api/admin/merchants/${id}/status`, { status })
}

export interface MerchantDetail extends Merchant {
  description?: string
  businessLicense?: string
  legalPerson?: string
  idCard?: string
  bankAccount?: string
  bankName?: string
  auditStatus?: string
  auditReason?: string
  services?: AdminService[]
  products?: AdminProduct[]
  orders?: RecentOrder[]
}

export const getMerchantDetailById = (id: number) => {
  return api.get<MerchantDetail>(`/api/admin/merchants/${id}`)
}

export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
}

export const getPendingMerchants = (params?: PaginationParams) => {
  return api.get<Merchant[]>('/api/admin/merchants/pending', { params })
}

export const auditMerchant = (id: number, status: string, reason?: string) => {
  return api.put<Merchant>(`/api/admin/merchants/${id}/audit`, { status, reason })
}

export const deleteMerchant = (id: number) => {
  return api.delete(`/api/admin/merchants/${id}`)
}

export const getAllServices = () => {
  return api.get<AdminService[]>('/api/admin/services')
}

export const updateServiceStatus = (id: number, status: string) => {
  return api.put<AdminService>(`/api/admin/services/${id}/status`, { status })
}

export const batchUpdateServiceStatus = (ids: number[], status: string) => {
  return api.put('/api/admin/services/batch/status', { ids, status })
}

export const batchDeleteServices = (ids: number[]) => {
  return api.delete('/api/admin/services/batch', { data: { ids } })
}

export const deleteService = (id: number) => {
  return api.delete(`/api/admin/services/${id}`)
}

export interface SystemConfig {
  websiteName: string
  websiteLogo: string
  contactPhone: string
  contactEmail: string
  copyright: string
  appointmentOpenTime: string
  minAdvanceHours: number
  maxAdvanceDays: number
  enableReview: boolean
  reviewCharLimit: number
}

export const getSystemConfig = () => {
  return api.get<SystemConfig>('/api/admin/system/config')
}

export const updateSystemConfig = (data: SystemConfig) => {
  return api.put<SystemConfig>('/api/admin/system/config', data)
}

export const batchUpdateProductStatus = (ids: number[], status: string) => {
  return api.put('/api/admin/products/batch/status', { ids, status })
}

export const batchDeleteProducts = (ids: number[]) => {
  return api.delete('/api/admin/products/batch', { data: { ids } })
}

export const getAllReviews = () => {
  return api.get<Review[]>('/api/admin/reviews')
}

export const deleteReview = (id: number) => {
  return api.delete(`/api/admin/reviews/${id}`)
}

export const getAllProducts = () => {
  return api.get<AdminProduct[]>('/api/admin/products')
}

export const getAdminProducts = (params?: PaginationParams) => {
  return api.get<AdminProduct[]>('/api/admin/products', { params })
}

export const updateProductStatus = (id: number, status: string) => {
  return api.put<AdminProduct>(`/api/admin/products/${id}/status`, { status })
}

export const deleteProduct = (id: number) => {
  return api.delete(`/api/admin/products/${id}`)
}

export interface Shop {
  id: number
  name: string
  applicant?: string
  applicantPhone?: string
  address?: string
  description?: string
  createTime: string
  licenseImage?: string
}

export const getPendingShops = (params?: PaginationParams) => {
  return api.get<Shop[]>('/api/admin/shops/pending', { params })
}

export const auditShop = (id: number, status: string, reason?: string) => {
  return api.put<Shop>(`/api/admin/shops/${id}/audit`, { status, reason })
}

export interface OperationLog {
  id: number
  operator: string
  operationType: string
  description: string
  ipAddress: string
  operationTime: string
}

export const getOperationLogs = (params?: any) => {
  return api.get<OperationLog[]>('/api/admin/operation-logs', { params })
}

export const deleteLog = (id: number) => {
  return api.delete(`/api/admin/operation-logs/${id}`)
}

export const clearLogs = () => {
  return api.delete('/api/admin/operation-logs')
}

export interface Role {
  id: number
  name: string
  description?: string
  permissions?: number[]
  permissionCount?: number
}

export const getRoles = () => {
  return api.get<Role[]>('/api/admin/roles')
}

export const addRole = (data: Partial<Role>) => {
  return api.post<Role>('/api/admin/roles', data)
}

export const updateRole = (id: number, data: Partial<Role>) => {
  return api.put<Role>(`/api/admin/roles/${id}`, data)
}

export const deleteRole = (id: number) => {
  return api.delete(`/api/admin/roles/${id}`)
}

export interface Permission {
  id: number
  name: string
  code?: string
  children?: Permission[]
}

export const getPermissions = () => {
  return api.get<Permission[]>('/api/admin/permissions')
}

export interface Activity {
  id: number
  name: string
  type: string
  description?: string
  startTime: string
  endTime: string
  status: 'pending' | 'active' | 'ended' | 'disabled'
  createTime?: string
}

export const getActivities = (params?: any) => {
  return api.get<Activity[]>('/api/admin/activities', { params })
}

export const addActivity = (data: Partial<Activity>) => {
  return api.post<Activity>('/api/admin/activities', data)
}

export const updateActivity = (id: number, data: Partial<Activity>) => {
  return api.put<Activity>(`/api/admin/activities/${id}`, data)
}

export const deleteActivity = (id: number) => {
  return api.delete(`/api/admin/activities/${id}`)
}

export const toggleActivityStatus = (id: number, status: string) => {
  return api.put<Activity>(`/api/admin/activities/${id}/status`, { status })
}

export interface AdminTask {
  id: number
  name: string
  type: string
  description?: string
  cronExpression?: string
  executeTime?: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  result?: string
  createdAt: string
  updatedAt: string
}

export const getTasks = (params?: any) => {
  return api.get<AdminTask[]>('/api/admin/tasks', { params })
}

export const addTask = (data: Partial<AdminTask>) => {
  return api.post<AdminTask>('/api/admin/tasks', data)
}

export const updateAdminTask = (id: number, data: Partial<AdminTask>) => {
  return api.put<AdminTask>(`/api/admin/tasks/${id}`, data)
}

export const deleteTask = (id: number) => {
  return api.delete(`/api/admin/tasks/${id}`)
}

export const executeTask = (id: number) => {
  return api.post<AdminTask>(`/api/admin/tasks/${id}/execute`)
}

export const getReviewsForAudit = () => {
  return api.get<Review[]>('/api/admin/reviews/pending')
}

export const approveReview = (id: number) => {
  return api.put<Review>(`/api/admin/reviews/${id}/approve`)
}

export const markReviewViolation = (id: number) => {
  return api.put<Review>(`/api/admin/reviews/${id}/violation`)
}

export interface ServiceCategory {
  id: number
  name: string
  icon?: string
  parentId?: number
  parentName?: string
  sort: number
  status: 'enabled' | 'disabled'
  createdAt?: string
  children?: ServiceCategory[]
}

export const getAllServiceCategories = () => {
  return api.get<ServiceCategory[]>('/api/admin/service-categories')
}

export const addServiceCategory = (data: Partial<ServiceCategory>) => {
  return api.post<ServiceCategory>('/api/admin/service-categories', data)
}

export const updateServiceCategory = (id: number, data: Partial<ServiceCategory>) => {
  return api.put<ServiceCategory>(`/api/admin/service-categories/${id}`, data)
}

export const deleteServiceCategory = (id: number) => {
  return api.delete(`/api/admin/service-categories/${id}`)
}

export const updateServiceCategoryStatus = (id: number, status: string) => {
  return api.put<ServiceCategory>(`/api/admin/service-categories/${id}/status`, { status })
}

export interface PetType {
  id: number
  name: string
  icon?: string
  category: 'cat' | 'dog' | 'exotic'
  description?: string
  status: 'enabled' | 'disabled'
  createdAt?: string
}

export const getAllPetTypes = () => {
  return api.get<PetType[]>('/api/admin/pet-types')
}

export const addPetType = (data: Partial<PetType>) => {
  return api.post<PetType>('/api/admin/pet-types', data)
}

export const updatePetType = (id: number, data: Partial<PetType>) => {
  return api.put<PetType>(`/api/admin/pet-types/${id}`, data)
}

export const deletePetType = (id: number) => {
  return api.delete(`/api/admin/pet-types/${id}`)
}

export const updatePetTypeStatus = (id: number, status: string) => {
  return api.put<PetType>(`/api/admin/pet-types/${id}/status`, { status })
}

export interface Department {
  id: number
  name: string
  petType: 'cat' | 'dog' | 'exotic' | 'all'
  icon?: string
  description?: string
  status: 'enabled' | 'disabled'
  createdAt?: string
}

export const getAllDepartments = () => {
  return api.get<Department[]>('/api/admin/departments')
}

export const addDepartment = (data: Partial<Department>) => {
  return api.post<Department>('/api/admin/departments', data)
}

export const updateDepartment = (id: number, data: Partial<Department>) => {
  return api.put<Department>(`/api/admin/departments/${id}`, data)
}

export const deleteDepartment = (id: number) => {
  return api.delete(`/api/admin/departments/${id}`)
}

export const updateDepartmentStatus = (id: number, status: string) => {
  return api.put<Department>(`/api/admin/departments/${id}/status`, { status })
}

export interface Category {
  id: number
  name: string
  code?: string
  icon?: string
  parentId?: number
  parentName?: string
  level: number
  sortOrder: number
  description?: string
  enabled: boolean
  specialRules?: string
  metadata?: string
  createdAt?: string
  children?: Category[]
}

export const getAllCategories = (params?: any) => {
  return api.get<Category[]>('/api/admin/categories', { params })
}

export const getAdminCategoryTree = (params?: any) => {
  return api.get<Category[]>('/api/admin/categories/tree', { params })
}

export const createCategory = (data: Partial<Category>) => {
  return api.post<Category>('/api/admin/categories', data)
}

export const updateAdminCategory = (id: number, data: Partial<Category>) => {
  return api.put<Category>(`/api/admin/categories/${id}`, data)
}

export const deleteAdminCategory = (id: number) => {
  return api.delete(`/api/admin/categories/${id}`)
}

export const toggleCategory = (id: number) => {
  return api.put<Category>(`/api/admin/categories/${id}/toggle`)
}

export interface TradeMode {
  id: number
  name: string
  code?: string
  type: 'service' | 'product' | 'appointment'
  description?: string
  workflow?: string
  sortOrder: number
  enabled: boolean
  createdAt?: string
}

export const getAllTradeModes = () => {
  return api.get<TradeMode[]>('/api/admin/trade-modes')
}

export const createTradeMode = (data: Partial<TradeMode>) => {
  return api.post<TradeMode>('/api/admin/trade-modes', data)
}

export const updateTradeMode = (id: number, data: Partial<TradeMode>) => {
  return api.put<TradeMode>(`/api/admin/trade-modes/${id}`, data)
}

export const deleteTradeMode = (id: number) => {
  return api.delete(`/api/admin/trade-modes/${id}`)
}

export const toggleTradeMode = (id: number) => {
  return api.put<TradeMode>(`/api/admin/trade-modes/${id}/toggle`)
}

export interface DeliveryMethod {
  id: number
  name: string
  code?: string
  type: 'pickup' | 'delivery' | 'shipping' | 'virtual'
  description?: string
  buyerInstructions?: string
  sellerInstructions?: string
  fee?: number
  freeThreshold?: number
  sortOrder: number
  enabled: boolean
  createdAt?: string
}

export const getAllDeliveryMethods = () => {
  return api.get<DeliveryMethod[]>('/api/admin/delivery-methods')
}

export const createDeliveryMethod = (data: Partial<DeliveryMethod>) => {
  return api.post<DeliveryMethod>('/api/admin/delivery-methods', data)
}

export const updateDeliveryMethod = (id: number, data: Partial<DeliveryMethod>) => {
  return api.put<DeliveryMethod>(`/api/admin/delivery-methods/${id}`, data)
}

export const deleteDeliveryMethod = (id: number) => {
  return api.delete(`/api/admin/delivery-methods/${id}`)
}

export const toggleDeliveryMethod = (id: number) => {
  return api.put<DeliveryMethod>(`/api/admin/delivery-methods/${id}/toggle`)
}


/* Vue API 兼容补齐 */
export const getProducts = (params?: PaginationParams) => {
  return request.get<Product[]>('/api/admin/products', { params })
}

export const updateTask = (id: number, data: Partial<Task>) => {
  return request.put<Task>(`/api/admin/tasks/${id}`, data)
}

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
export interface Product {
  id: number
  name: string
  merchantId: number
  merchantName: string
  price: number
  stock: number
  sales: number
  status: 'active' | 'inactive'
  description?: string
  image?: string
  createTime: string
}
// Pet Type Config interfaces and APIs
export interface PetTypeConfig {
  id: number
  name: string
  code?: string
  icon?: string
  category: 'cat' | 'dog' | 'exotic' | 'bird' | 'aquatic' | 'other'
  description?: string
  specialRequirements?: string
  sortOrder: number
  enabled: boolean
  createdAt?: string
}
export const getAllProductsForAdmin = () => {
  return request.get<Product[]>('/api/admin/products')
}
export const batchUpdateServiceCategoryStatus = (ids: number[], status: string) => {
  return request.put('/api/admin/service-categories/batch/status', { ids, status })
}
export const batchDeleteServiceCategories = (ids: number[]) => {
  return request.delete('/api/admin/service-categories/batch', { data: { ids } })
}
export const batchUpdatePetTypeStatus = (ids: number[], status: string) => {
  return request.put('/api/admin/pet-types/batch/status', { ids, status })
}
export const batchDeletePetTypes = (ids: number[]) => {
  return request.delete('/api/admin/pet-types/batch', { data: { ids } })
}
export const batchUpdateDepartmentStatus = (ids: number[], status: string) => {
  return request.put('/api/admin/departments/batch/status', { ids, status })
}
export const batchDeleteDepartments = (ids: number[]) => {
  return request.delete('/api/admin/departments/batch', { data: { ids } })
}
export const getCategoryTree = (params?: any) => {
  return request.get<Category[]>('/api/admin/categories/tree', { params })
}
export const updateCategory = (id: number, data: Partial<Category>) => {
  return request.put<Category>(`/api/admin/categories/${id}`, data)
}
export const deleteCategory = (id: number) => {
  return request.delete(`/api/admin/categories/${id}`)
}
export const updateCategorySort = (items: Array<{ id: number; sortOrder: number }>) => {
  return request.put('/api/admin/categories/batch/sort', items)
}
export const updateCategoryRules = (id: number, specialRules: string) => {
  return request.put<Category>(`/api/admin/categories/${id}/rules`, { specialRules })
}
export const getAllPetTypeConfigs = () => {
  return request.get<PetTypeConfig[]>('/api/admin/pet-types')
}
export const createPetTypeConfig = (data: Partial<PetTypeConfig>) => {
  return request.post<PetTypeConfig>('/api/admin/pet-types', data)
}
export const updatePetTypeConfig = (id: number, data: Partial<PetTypeConfig>) => {
  return request.put<PetTypeConfig>(`/api/admin/pet-types/${id}`, data)
}
export const deletePetTypeConfig = (id: number) => {
  return request.delete(`/api/admin/pet-types/${id}`)
}
export const togglePetTypeConfig = (id: number) => {
  return request.put<PetTypeConfig>(`/api/admin/pet-types/${id}/toggle`)
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export interface Task {
  id: number
  name: string
  type: string
  description?: string
  cronExpression?: string
  executeTime?: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  result?: string
  createdAt: string
  updatedAt: string
}
