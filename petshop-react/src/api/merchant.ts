import request from './request'
import { api } from './axios'

export interface MerchantService {
  id: number
  name: string
  description?: string
  price: number
  duration?: number
  category?: string
  image?: string
  status?: 'enabled' | 'disabled'
  createdAt?: string
  serviceType?: 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'
  maxCapacity?: number
  availableCapacity?: number
  distance?: number
  requirements?: string
  equipment?: string
  basePrice?: number
  memberPrice?: number
  timePeriodPrices?: TimePeriodPrice[]
  bookingRules?: BookingRules
  advanceBookingHours?: number
  cancellationPolicy?: 'free' | 'partial' | 'non_refundable'
  cancellationFeeRate?: number
}

export interface TimePeriodPrice {
  period: 'weekday' | 'weekend' | 'holiday'
  startTime: string
  endTime: string
  priceMultiplier: number
  description?: string
}

export interface BookingRules {
  minAdvanceHours: number
  maxAdvanceDays: number
  minDuration?: number
  maxAppointmentsPerSlot?: number
  allowSameDayBooking: boolean
  restDays?: number[]
}

export interface Order {
  id: number
  userId: number
  userName: string
  serviceId: number
  serviceName: string
  merchantId: number
  appointmentTime: string
  status: string
  notes?: string
  totalPrice: number
}

export interface MerchantServiceOrder {
  id: number
  userId: number
  userName: string
  serviceId: number
  serviceName: string
  merchantId: number
  appointmentTime: string
  status: string
  notes?: string
  totalPrice: number
}

export interface MerchantProduct {
  id: number
  name: string
  description?: string
  price: number
  stock: number
  lowStockThreshold?: number
  merchantId: number
  image?: string
  category?: string
  categoryId?: number
  status: 'enabled' | 'disabled'
  createdAt?: string
  updatedAt?: string
  type?: 'live_pet' | 'pet_supplies'
  petType?: string
  petTypeId?: number
  petBreed?: string
  petGender?: 'male' | 'female'
  birthDate?: string
  vaccinationRecords?: string
  dewormingRecords?: string
  quarantineCertificate?: string
  chipNumber?: string
  parentInfo?: string
  deliveryMethod?: 'logistics' | 'pickup'
  deliveryMethods?: string
  neutered?: boolean
  bloodlineGrade?: string
  appearanceDescription?: string
  actualPhotos?: string
  shortVideoUrl?: string
  detailedDescription?: string
  weight?: number
  coatColor?: string
  coatPattern?: string
  tradeMode?: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  specialAttributes?: string
  expiryDate?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  purchaseLimit?: number
  restrictedRegions?: string
  sizeOptions?: string
  customFields?: string
  secondHandCondition?: string
  auctionConfig?: string
  crowdfundingConfig?: string
}

export interface MerchantCategory {
  id: number
  name: string
  parentId?: number
  icon?: string
  description?: string
  sort: number
  status: 'enabled' | 'disabled'
  productCount?: number
  children?: MerchantCategory[]
  createdAt?: string
}

export interface MerchantPetType {
  id: number
  name: string
  icon?: string
  sort?: number
  status?: 'enabled' | 'disabled'
  createdAt?: string
}

export interface MerchantAppointment {
  id: number
  userId: number
  userName: string
  serviceId: number
  serviceName: string
  merchantId: number
  petName: string
  appointmentTime: string
  status: 'pending_payment' | 'paid' | 'checked_in' | 'in_service' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
  totalPrice: number
  queueNumber?: number
}

export interface MerchantReviewType {
  id: number
  userId: number
  userName: string
  userAvatar?: string
  serviceId: number
  serviceName: string
  orderId: number
  rating: number
  content: string
  reviewTime: string
  replyStatus: 'replied' | 'pending'
  replyContent?: string
  replyTime?: string
}

export interface ReviewQuery {
  page: number
  pageSize: number
  rating?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface ReviewListResponse {
  list: MerchantReviewType[]
  total: number
  page: number
  pageSize: number
  ratingDistribution: {
    five: number
    four: number
    three: number
    two: number
    one: number
  }
}

export const getMerchantReviews = (query?: ReviewQuery) => {
  const params = {
    page: query?.page || 0,
    size: query?.pageSize || 10,
    sortBy: 'createdAt',
    sortDir: 'desc',
    rating: query?.rating,
    keyword: query?.keyword
  }
  return api.get<any>('/api/merchant/reviews', { params })
}

export const replyReview = (id: number, replyContent: string) => {
  return api.put<MerchantReviewType>(`/api/merchant/reviews/${id}/reply`, { reply: replyContent })
}

export const deleteMerchantReview = (id: number) => {
  return api.delete(`/api/merchant/reviews/${id}`)
}

export interface MerchantProfileInfo {
  id?: number
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  logo?: string
  description?: string
  status?: 'pending' | 'approved' | 'rejected'
  createdAt?: string
}

export const getMerchantInfo = () => {
  return api.get<MerchantProfileInfo>('/api/merchant/info')
}

export const updateMerchantInfo = (data: Partial<MerchantProfileInfo>) => {
  return api.put<MerchantProfileInfo>('/api/merchant/info', data)
}

export const getMerchantServices = () => {
  return api.get<MerchantService[]>('/api/merchant/services')
}

export const addService = (data: Omit<MerchantService, 'id'>) => {
  return api.post<MerchantService>('/api/merchant/services', data)
}

export const updateService = (id: number, data: Partial<MerchantService>) => {
  return api.put<MerchantService>(`/api/merchant/services/${id}`, data)
}

export const deleteService = (id: number) => {
  return api.delete(`/api/merchant/services/${id}`)
}

export const getMerchantServiceById = (id: number) => {
  return api.get<MerchantService>(`/api/merchant/services/${id}`)
}

export const getMerchantServiceOrders = () => {
  return api.get<MerchantServiceOrder[]>('/api/merchant/appointments')
}

export const updateServiceOrderStatus = (id: number, status: string, rejectReason?: string) => {
  return api.put<MerchantServiceOrder>(`/api/merchant/appointments/${id}/status`, { status, rejectReason })
}

export const getMerchantProducts = () => {
  return api.get<MerchantProduct[]>('/api/merchant/products')
}

export const addProduct = (data: Omit<MerchantProduct, 'id'>) => {
  return api.post<MerchantProduct>('/api/merchant/products', data)
}

export const updateProduct = (id: number, data: Partial<MerchantProduct>) => {
  return api.put<MerchantProduct>(`/api/merchant/products/${id}`, data)
}

export const deleteProduct = (id: number) => {
  return api.delete(`/api/merchant/products/${id}`)
}

export const getMerchantProductById = (id: number) => {
  return api.get<MerchantProduct>(`/api/merchant/products/${id}`)
}

export const getCategories = () => {
  return api.get<MerchantCategory[]>('/api/merchant/categories/tree')
}

export const getPetTypes = () => {
  return api.get<MerchantPetType[]>('/api/pet-types')
}

export const addCategory = (data: Omit<MerchantCategory, 'id' | 'productCount' | 'createdAt'>) => {
  return api.post<MerchantCategory>('/api/merchant/categories', data)
}

export const updateCategory = (id: number, data: Partial<MerchantCategory>) => {
  return api.put<MerchantCategory>(`/api/merchant/categories/${id}`, data)
}

export const deleteCategory = (id: number) => {
  return api.delete(`/api/merchant/categories/${id}`)
}

export const getMerchantAppointments = () => {
  return api.get<MerchantAppointment[]>('/api/merchant/appointments')
}

export const updateAppointmentStatus = (id: number, status: string, rejectReason?: string) => {
  return api.put<MerchantAppointment>(`/api/merchant/appointments/${id}/status`, { status, rejectReason })
}

export interface OrderItem {
  productId: number
  productName: string
  price: number
  quantity: number
  subtotal: number
  image?: string
}

export interface OrderAddress {
  province: string
  city: string
  district: string
  detailAddress: string
}

export interface MerchantProductOrder {
  id: number
  orderNo: string
  userId: number
  userName: string
  customerName: string
  customerPhone: string
  productId: number
  productName: string
  quantity: number
  totalPrice: number
  status: string
  address?: OrderAddress | string
  phone?: string
  receiverName?: string
  createTime: string
  payTime?: string
  shipTime?: string
  completeTime?: string
  trackingNumber?: string
  logisticsCompany?: string
  orderType?: 'live_pet' | 'regular'
  category?: string
  tradeMode?: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  deliveryMethod?: 'logistics' | 'pickup' | 'express'
  breedName?: string
  prescriptionStatus?: 'pending' | 'approved' | 'rejected'
  prescriptionImage?: string
  verificationCode?: string
  verificationStatus?: 'pending' | 'verified' | 'cancelled'
  customInfo?: string
  adoptionInfo?: string
  adoptionStatus?: 'pending' | 'approved' | 'rejected'
  specialAttributes?: string[]
  expiryDate?: string
  isNearExpiry?: boolean
  coldChain?: boolean
  auctionConfig?: string
  auctionCurrentPrice?: number
  auctionBidCount?: number
  crowdfundingConfig?: string
  crowdfundingCurrentAmount?: number
  crowdfundingTargetAmount?: number
  items?: OrderItem[]
  petGender?: 'male' | 'female'
  petBirthDate?: string
  petWeight?: number
  actualPhotos?: string[]
  petVideo?: string
  healthRecords?: { title?: string; content: string }[]
  specialNotes?: string
}

export const getMerchantProductOrders = () => {
  return api.get<MerchantProductOrder[]>('/api/merchant/product-orders')
}

export const updateProductOrderStatus = (id: number, status: string) => {
  return api.put<MerchantProductOrder>(`/api/merchant/product-orders/${id}/status`, { status })
}

export const updateProductOrderLogistics = (id: number, logisticsCompany: string, trackingNumber: string) => {
  return api.put<MerchantProductOrder>(`/api/merchant/product-orders/${id}/logistics`, {
    logisticsCompany,
    trackingNumber
  })
}

export interface RevenueStats {
  totalRevenue: number
  orderCount: number
  avgOrderValue: number
  lastPeriodRevenue: number
  growthRate: number
  serviceRevenue: number
  productRevenue: number
  serviceOrderCount: number
  productOrderCount: number
  orderList: RevenueOrderItem[]
  topServices: TopServiceItem[]
  topProducts: TopProductItem[]
}

export interface RevenueOrderItem {
  id: number
  date: string
  serviceAmount: number
  productAmount: number
  totalAmount: number
}

export interface TopServiceItem {
  id: number
  name: string
  orderCount: number
  revenue: number
}

export interface TopProductItem {
  id: number
  name: string
  orderCount: number
  revenue: number
}

export interface RevenueQuery {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

export const getMerchantRevenueStats = (query: RevenueQuery) => {
  let startDate = query.startDate
  let endDate = query.endDate

  if (!startDate || !endDate) {
    const now = new Date()
    switch (query.type) {
      case 'today':
        startDate = now.toISOString().split('T')[0]
        endDate = now.toISOString().split('T')[0]
        break
      case 'week':
        const weekStart = new Date(now)
        weekStart.setDate(now.getDate() - now.getDay())
        startDate = weekStart.toISOString().split('T')[0]
        endDate = now.toISOString().split('T')[0]
        break
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        startDate = monthStart.toISOString().split('T')[0]
        endDate = now.toISOString().split('T')[0]
        break
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1)
        startDate = yearStart.toISOString().split('T')[0]
        endDate = now.toISOString().split('T')[0]
        break
    }
  }

  return api.get<RevenueStats>('/api/merchant/revenue-stats', { params: { startDate, endDate } })
}

export interface MerchantAppointmentStats {
  totalCount: number
  pendingCount: number
  completedCount: number
  cancelledCount: number
  growthRate?: number
  trendData: { date: string; count: number }[]
  sourceData: { name: string; value: number }[]
  hotServices: { name: string; count: number }[]
  dailyStats?: Record<string, { completedCount: number; cancelledCount: number; totalRevenue: number }>
  hourData?: { hour: number; count: number }[]
}

export const getMerchantAppointmentStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate
  let actualEndDate = endDate

  if (!startDate || !endDate) {
    const now = new Date()
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0]
        actualEndDate = now.toISOString().split('T')[0]
        break
      case 'week':
        const weekStart = new Date(now)
        weekStart.setDate(now.getDate() - now.getDay())
        actualStartDate = weekStart.toISOString().split('T')[0]
        actualEndDate = now.toISOString().split('T')[0]
        break
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        actualStartDate = monthStart.toISOString().split('T')[0]
        actualEndDate = now.toISOString().split('T')[0]
        break
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1)
        actualStartDate = yearStart.toISOString().split('T')[0]
        actualEndDate = now.toISOString().split('T')[0]
        break
    }
  }

  return api.get<MerchantAppointmentStats>('/api/merchant/appointment-stats', { params: { startDate: actualStartDate, endDate: actualEndDate } })
}

export interface MerchantSettings {
  businessDays: number[]
  startTime: string
  endTime: string
  legalHolidayRest: boolean
  customRestDays: string[]
  maxAppointments: number
  advanceBookingHours: number
  isOpen: boolean
  notificationSettings: {
    appointmentReminder: boolean
    orderReminder: boolean
    reviewReminder: boolean
    notifyViaSms: boolean
    notifyViaEmail: boolean
  }
}

export const getMerchantSettings = () => {
  return api.get<MerchantSettings>('/api/merchant/settings')
}

export const updateMerchantSettings = (data: MerchantSettings) => {
  return api.put<MerchantSettings>('/api/merchant/settings', data)
}

export interface ChangePasswordData {
  oldPassword: string
  newPassword: string
}

export const changePassword = (data: ChangePasswordData) => {
  return api.post('/api/merchant/change-password', data)
}

export interface BindPhoneData {
  phone: string
  verifyCode: string
}

export const bindPhone = (data: BindPhoneData) => {
  return api.post('/api/merchant/bind-phone', data)
}

export interface BindEmailData {
  email: string
  verifyCode: string
}

export const bindEmail = (data: BindEmailData) => {
  return api.post('/api/merchant/bind-email', data)
}

export const sendVerifyCode = (type: 'phone' | 'email', target: string) => {
  return api.post('/api/merchant/send-verify-code', { type, target })
}

export interface DashboardStats {
  todayOrders: number
  pendingAppointments: number
  todayRevenue: number
  avgRating: number
  orderGrowth: number
  revenueGrowth: number
  ratingCount: number
}

export interface MerchantRecentOrder {
  id: number
  customerName: string
  serviceName: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  appointmentTime: string
  totalPrice: number
}

export interface RecentReview {
  id: number
  userName: string
  userAvatar?: string
  rating: number
  content: string
  serviceName: string
  reviewTime: string
}

export const getMerchantDashboard = () => {
  return api.get<DashboardStats>('/api/merchant/dashboard')
}

export const getRecentOrders = (limit: number = 5) => {
  return api.get<MerchantRecentOrder[]>('/api/merchant/appointments/recent', { params: { limit } })
}

export const getRecentReviews = (limit: number = 5) => {
  return api.get<RecentReview[]>('/api/merchant/reviews/recent', { params: { limit } })
}

export interface ReviewStatistics {
  averageRating: number
  totalCount: number
  ratingDistribution: {
    five: number
    four: number
    three: number
    two: number
    one: number
  }
  repliedCount: number
  pendingCount: number
  replyRate: number
  avgResponseTime: number
}

export const getReviewStatistics = () => {
  return api.get<ReviewStatistics>('/api/merchant/reviews/statistics')
}

export const toggleShopStatus = () => {
  return api.post<{ isOpen: boolean }>('/api/merchant/settings/toggle-status')
}

export interface QueueItem {
  id: number
  queueNumber: number
  customerName?: string
  petName: string
  appointmentTime: string
  checkInTime: string
  checkInType: 'early' | 'normal' | 'late'
  status: 'waiting' | 'called' | 'serving' | 'completed' | 'skipped'
}

export interface QueueResponse {
  queue: QueueItem[]
  totalWaiting: number
  completedToday: number
  avgWaitTime: number
}

export const getWaitingQueue = (merchantId: number) => {
  return api.get<QueueResponse>('/api/merchant/queue', { params: { merchantId } })
}

export const callNext = (merchantId: number) => {
  return api.post<QueueItem>('/api/merchant/queue/call-next', null, { params: { merchantId } })
}

export const completeService = (queueId: number, merchantId: number) => {
  return api.post<QueueItem>(`/api/merchant/queue/${queueId}/complete`, null, { params: { merchantId } })
}

export const skipCustomer = (queueId: number, merchantId: number, reason?: string) => {
  return api.post<QueueItem>(`/api/merchant/queue/${queueId}/skip`, null, { params: { merchantId, reason } })
}

export interface MerchantShopInfo {
  id?: number
  name: string
  description?: string
  logo?: string
  contactPerson: string
  phone: string
  email: string
  address: string
  latitude?: number | null
  longitude?: number | null
  businessHours?: ShopBusinessHours
  createdAt?: string
  updatedAt?: string
}

export interface ShopBusinessHours {
  businessDays: number[]
  startTime: string
  endTime: string
  breakStartTime: string | null
  breakEndTime: string | null
  holidayHours: boolean | null
}

export const getMerchantShopInfo = () => {
  return api.get<MerchantShopInfo>('/api/merchant/shop/info')
}

export const updateMerchantShopInfo = (data: Partial<MerchantShopInfo>) => {
  return api.put<MerchantShopInfo>('/api/merchant/shop/info', data)
}

export interface MerchantShopStatus {
  isOpen: boolean
  status: 'open' | 'closed' | 'paused'
  statusDescription?: string
  lastStatusChange: string
}

export const getMerchantShopStatus = () => {
  return api.get<MerchantShopStatus>('/api/merchant/shop/status')
}

export const updateMerchantShopStatus = (data: Partial<MerchantShopStatus>) => {
  return api.put<MerchantShopStatus>('/api/merchant/shop/status', data)
}

export interface Promotion {
  id: number
  name: string
  description?: string
  type: 'discount' | 'coupon' | 'package' | 'membership' | 'referral'
  scope: 'all' | 'service' | 'product' | 'category'
  applicableIds?: number[]
  discountType: 'percentage' | 'fixed_amount' | 'buy_x_get_y' | 'bundle'
  discountValue: number
  minPurchaseAmount: number
  maxDiscountAmount?: number
  usageLimit?: number
  usedCount: number
  userLimit?: number
  userUsageLimit?: number
  startDate: string
  endDate: string
  status: 'draft' | 'active' | 'paused' | 'expired' | 'disabled'
  terms?: string
  image?: string
  createdBy?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface PromotionQuery extends MerchantPaginationParams {
  keyword?: string
  type?: 'discount' | 'coupon' | 'package' | 'membership' | 'referral'
  status?: 'all' | 'draft' | 'active' | 'paused' | 'expired' | 'disabled'
  startDate?: string
  endDate?: string
}

export interface MerchantPaginationParams {
  page: number
  pageSize: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}

export interface PromotionListResponse {
  list: Promotion[]
  total: number
  page: number
  pageSize: number
}

export const getPromotions = (params: PromotionQuery) => {
  return api.get<PromotionListResponse>('/api/merchant/promotions', { params })
}

export const getPromotionDetail = (id: number) => {
  return api.get<Promotion>(`/api/merchant/promotions/${id}`)
}

export const createPromotion = (data: Omit<Promotion, 'id' | 'usedCount' | 'createdAt' | 'updatedAt'>) => {
  return api.post<Promotion>('/api/merchant/promotions', data)
}

export const updatePromotion = (id: number, data: Partial<Promotion>) => {
  return api.put<Promotion>(`/api/merchant/promotions/${id}`, data)
}

export const deletePromotion = (id: number) => {
  return api.delete(`/api/merchant/promotions/${id}`)
}

export const updatePromotionStatus = (id: number, status: 'active' | 'paused' | 'disabled') => {
  return api.put<Promotion>(`/api/merchant/promotions/${id}/status`, { status })
}

export interface MerchantServiceCategory {
  id: number
  name: string
  code?: string
  icon?: string
  description?: string
  parentId?: number
  sort?: number
  status: 'enabled' | 'disabled'
  children?: MerchantServiceCategory[]
  createdAt?: string
  updatedAt?: string
}

export const getAllServiceCategories = () => {
  return api.get<MerchantServiceCategory[]>('/api/merchant/service-categories')
}

export const getServiceCategories = () => {
  return api.get<MerchantServiceCategory[]>('/api/merchant/service-categories/tree')
}

export const createServiceCategory = (data: Omit<MerchantServiceCategory, 'id' | 'createdAt' | 'updatedAt'>) => {
  return api.post<MerchantServiceCategory>('/api/merchant/service-categories', data)
}

export const updateServiceCategory = (id: number, data: Partial<MerchantServiceCategory>) => {
  return api.put<MerchantServiceCategory>(`/api/merchant/service-categories/${id}`, data)
}

export const deleteServiceCategory = (id: number) => {
  return api.delete(`/api/merchant/service-categories/${id}`)
}

export interface OrderStats {
  totalOrders: number
  pendingOrders: number
  completedOrders: number
  cancelledOrders: number
  totalRevenue: number
}

export interface OrderQuery {
  page?: number
  pageSize?: number
  status?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export const getMerchantOrders = () => {
  return api.get<Order[]>('/api/merchant/appointments')
}

export const getMerchantOrderDetail = (id: number) => {
  return api.get<MerchantProductOrder>(`/api/merchant/product-orders/${id}`)
}

export const shipOrder = (id: number, logisticsCompany: string, trackingNumber: string) => {
  return api.put<MerchantProductOrder>(`/api/merchant/product-orders/${id}/logistics`, {
    logisticsCompany,
    trackingNumber
  })
}

export const getOrderStats = () => {
  return api.get<OrderStats>('/api/merchant/order-stats')
}

export type Appointment = MerchantAppointment
export type AppointmentStats = MerchantAppointmentStats
export type Product = MerchantProduct
export type MerchantOrder = MerchantProductOrder
export type Category = MerchantCategory
export type PetType = MerchantPetType
export type ServiceCategory = MerchantServiceCategory
export type RecentOrder = MerchantRecentOrder
export const getProductById = getMerchantProductById
export const getServiceById = getMerchantServiceById

// ==================== 商品管理分页与批量操作（对齐 Vue src/api/merchant.ts） ====================

export interface ProductQuery {
  page: number
  pageSize: number
  name?: string
  categoryId?: number
  petTypeId?: number
  tradeMode?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  minPrice?: number
  maxPrice?: number
  stockStatus?: 'all' | 'in_stock' | 'out_of_stock'
  status?: 'all' | 'enabled' | 'disabled'
  type?: 'all' | 'live_pet' | 'pet_supplies'
}

export interface ProductListResponse {
  content: MerchantProduct[]
  totalElements: number
  totalPages?: number
  size?: number
  number?: number
}

export const getMerchantProductsPaged = (query: Partial<ProductQuery> & Record<string, unknown>) => {
  return api.get<ProductListResponse>('/api/merchant/products/paged', { params: query })
}

export const updateProductStatus = (id: number, status: 'enabled' | 'disabled') => {
  return api.put<MerchantProduct>(`/api/merchant/products/${id}/status`, { status })
}

export const batchUpdateProductStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return api.put<MerchantProduct[]>('/api/merchant/products/batch/status', { ids, status })
}

export const batchDeleteProducts = (ids: number[]) => {
  return api.delete('/api/merchant/products/batch', { data: { ids } })
}


/* Vue API 兼容补齐 */
export const addStaff = (...args: any[]) => request.post('/api/staff', args[0])

export const batchDeleteService = (...args: any[]) => request.get('/api/elete-service', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const batchDeleteServices = (ids: number[]) => {
  return request.delete('/api/merchant/services/batch', { data: { ids } })
}

export const batchDeleteStaff = (...args: any[]) => request.get('/api/elete-staff', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const batchUpdateServiceStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put<MerchantService[]>('/api/merchant/services/batch/status', { ids, status })
}

export const createAnnouncement = (...args: any[]) => request.post('/api/announcement', args[0])

export function createMarketingPromotion(data: any) {
  return request({ url: '/api/merchant/crm/marketing/promotions', method: 'post', data })
}

export const createServicePricing = (...args: any[]) => request.post('/api/service-pricing', args[0])

export const deleteAnnouncement = (...args: any[]) => request.delete('/api/announcement', args[0])

export function deleteMarketingPromotion(id: number) {
  return request({ url: `/api/merchant/crm/marketing/promotions/${id}`, method: 'delete' })
}

export const deleteReview = (id: number) => {
  return request.delete(`/api/merchant/reviews/${id}`)
}

export const deleteServicePricing = (...args: any[]) => request.delete('/api/service-pricing', args[0])

export const deleteStaff = (...args: any[]) => request.delete('/api/staff', args[0])

export const exportAppointmentStats = (timeRange: string, startDate?: string, endDate?: string) => {
  // 根据 timeRange 计算日期范围
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
    }
  }

  return request.get<Blob>('/api/merchant/appointment-stats/export', {
    params: { startDate: actualStartDate, endDate: actualEndDate },
    responseType: 'blob'
  })
}

export const exportRevenueStats = (query: RevenueQuery) => {
  // 根据 query 计算日期范围
  let startDate = query.startDate;
  let endDate = query.endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (query.type) {
      case 'today':
        startDate = now.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      case 'week':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        startDate = weekStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = monthStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      case 'year':
        const yearStart = new Date(now.getFullYear(), 0, 1);
        startDate = yearStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
    }
  }

  return request.get<Blob>('/api/merchant/revenue-stats/export', {
    params: { startDate, endDate },
    responseType: 'blob'
  })
}

export const generateSkuCombinations = (specs: any[]) => {
  return request.post('/api/merchant/product-specs/generate-sku-combinations', specs)
}

export const getAnnouncementList = (...args: any[]) => request.get('/api/announcement-list', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export function getMarketingPromotionList(params?: any) {
  return request({ url: '/api/merchant/crm/marketing/promotions', method: 'get', params })
    .then((data: any) => ({ data: { records: data?.records ?? data?.list ?? [], total: data?.total ?? 0 } }))
}

export const getMerchantQualifications = () => {
  return request.get<MerchantQualification[]>('/api/merchant/shop/qualifications')
}

export const getPricingSettings = () => {
  return request.get<PricingSettings>('/api/merchant/settings/pricing')
}

export const getProductSkus = (productId: number) => {
  return request.get<ProductSku[]>(`/api/merchant/product-specs/products/${productId}/skus`)
}

export const getProductSpecs = () => {
  return request.get<ProductSpec[]>('/api/merchant/product-specs')
}

export const getPromotionList = (...args: any[]) => request.get('/api/promotion-list', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export function getPromotionStats() {
  return request({ url: '/api/merchant/crm/marketing/promotions/stats', method: 'get' })
    .then((data: any) => ({ totalPromotions: data?.totalPromotions ?? 0, activePromotions: data?.activePromotions ?? 0, totalUsed: data?.totalUsed ?? 0, totalRevenue: data?.totalRevenue ?? 0 }))
}

export const getRuleSettings = () => {
  return request.get<RuleSettings>('/api/merchant/settings/rules')
}

export const getServiceList = (...args: any[]) => request.get('/api/service-list', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getServicePricingList = (...args: any[]) => request.get('/api/service-pricing-list', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getSpecValues = (specId: number) => {
  return request.get<ProductSpecValue[]>(`/api/merchant/product-specs/${specId}/values`)
}

export const getStaffById = (...args: any[]) => request.get('/api/staff-by-id', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getStaffList = (...args: any[]) => request.get('/api/staff-list', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const saveProductSkus = (productId: number, skus: ProductSku[]) => {
  return request.post(`/api/merchant/product-specs/products/${productId}/skus`, skus)
}

export const toggleServiceStatus = (...args: any[]) => request.get('/api/toggle-service-status', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const updateAnnouncement = (...args: any[]) => request.put('/api/announcement', args[0])

export function updateMarketingPromotion(id: number, data: any) {
  return request({ url: `/api/merchant/crm/marketing/promotions/${id}`, method: 'put', data })
}

export const updateMerchantQualifications = (id: number, data: Partial<MerchantQualification>) => {
  return request.put<MerchantQualification>(`/api/merchant/shop/qualifications/${id}`, data)
}

export const updateOrderStatus = (id: number, status: string, rejectReason?: string) => {
  return request.put<Order>(`/api/merchant/appointments/${id}/status`, { status, rejectReason })
}

export const updatePricingSettings = (data: PricingSettings) => {
  return request.put<PricingSettings>('/api/merchant/settings/pricing', data)
}

export const updateRuleSettings = (data: RuleSettings) => {
  return request.put<RuleSettings>('/api/merchant/settings/rules', data)
}

export const updateServiceBookingRules = (id: number, rules: {
  advanceBookingHours?: number
  cancellationPolicy?: 'free' | 'partial' | 'non_refundable'
  cancellationFeeRate?: number
  bookingRules?: BookingRules
}) => {
  return request.put<MerchantService>(`/api/merchant/services/${id}/booking-rules`, rules)
}

export const updateServicePricing = (id: number, pricing: {
  basePrice?: number
  memberPrice?: number
  timePeriodPrices?: TimePeriodPrice[]
}) => {
  return request.put<MerchantService>(`/api/merchant/services/${id}/pricing`, pricing)
}

export const updateStaff = (...args: any[]) => request.put('/api/staff', args[0])

export const updateStaffStatus = (...args: any[]) => request.put('/api/staff-status', args[0])

export const uploadQualificationImage = (data: FormData) => {
  return request.post<{ id: number; imageUrl: string }>('/api/merchant/shop/qualifications/upload', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
export interface InventoryQuery extends PaginationParams {
  warehouseId?: number
  productId?: number
  productName?: string
  category?: string
  status?: 'all' | 'normal' | 'warning' | 'shortage' | 'overstock'
  minStock?: number
  maxStock?: number
}
export interface Inventory {
  id: number
  productId: number
  productName: string
  productImage?: string
  category?: string
  spec?: string
  currentStock: number
  availableStock: number
  lockedStock: number
  damagedStock: number
  minStock: number
  maxStock: number
  unit: string
  unitCost: number
  totalValue: number
  warehouseId: number
  warehouseName: string
  shelfId?: number
  location?: string
  status: 'normal' | 'warning' | 'shortage' | 'overstock'
  lastCheckDate?: string
  createdAt: string
  updatedAt: string
}
export interface InventoryUpdateData {
  id: number
  currentStock?: number
  minStock?: number
  maxStock?: number
  damagedStock?: number
  remarks?: string
}
export interface PaginationParams {
  page: number
  pageSize: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}
export interface InventoryWarning {
  productId: number
  productName: string
  productImage?: string
  spec?: string
  category?: string
  currentStock: number
  minStock: number
  maxStock: number
  warningType: 'shortage' | 'overstock' | 'expiry'
  warningLevel: 'low' | 'medium' | 'high'
  unit: string
  warehouseId: number
  warehouseName: string
  expiryDate?: string
  daysToExpiry?: number
  lastInDate?: string
  lastOutDate?: string
  createdAt: string
}
export interface InventoryCheckCreateData {
  warehouseId: number
  checkType: 'regular' | 'spot' | 'cycle' | 'annual'
  checkDate: string
  items?: number[]
  remarks?: string
}
export interface InventoryCheck {
  id: number
  checkNumber: string
  warehouseId: number
  warehouseName: string
  checkDate: string
  checkType: 'regular' | 'spot' | 'cycle' | 'annual'
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  items: InventoryCheckItem[]
  totalItems: number
  checkedItems: number
  discrepancyCount: number
  checkedBy?: number
  checkedByName?: string
  checkedAt?: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  remarks?: string
  createdAt: string
}
export interface InventoryTransfer {
  id: number
  transferNumber: string
  fromWarehouseId: number
  fromWarehouseName: string
  toWarehouseId: number
  toWarehouseName: string
  transferDate: string
  expectedDate: string
  actualDate?: string
  status: 'pending' | 'approved' | 'in_transit' | 'completed' | 'cancelled'
  items: InventoryTransferItem[]
  totalItems: number
  totalValue: number
  reason: string
  appliedBy?: number
  appliedByName?: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  shippedBy?: number
  shippedAt?: string
  receivedBy?: number
  receivedAt?: string
  remarks?: string
  createdAt: string
}
export interface InventoryTransferCreateData {
  fromWarehouseId: number
  toWarehouseId: number
  transferDate: string
  expectedDate: string
  reason: string
  items: {
    productId: number
    quantity: number
    batchNumber?: string
  }[]
  remarks?: string
}
export interface InventoryLedgerParams extends PaginationParams {
  productId?: number
  productName?: string
  warehouseId?: number
  recordType?: string
  startDate?: string
  endDate?: string
}
export interface InventoryRecord {
  id: number
  recordNumber: string
  productId: number
  productName: string
  productImage?: string
  spec?: string
  warehouseId: number
  warehouseName: string
  recordType: 'in' | 'out' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'check' | 'damage' | 'return'
  quantity: number
  beforeStock: number
  afterStock: number
  unit: string
  unitCost: number
  totalValue: number
  relatedOrderId?: number
  relatedOrderNumber?: string
  relatedTransferId?: number
  relatedTransferNumber?: string
  relatedCheckId?: number
  relatedCheckNumber?: string
  batchNumber?: string
  expiryDate?: string
  operatorId: number
  operatorName: string
  operationTime: string
  reason?: string
  remarks?: string
  createdAt: string
}
export interface InventoryReport {
  summary: {
    totalProducts: number
    totalStock: number
    totalValue: number
    warningCount: number
    shortageCount: number
    overstockCount: number
    expiryCount: number
  }
  warehouseStats: {
    warehouseId: number
    warehouseName: string
    productCount: number
    totalStock: number
    totalValue: number
  }[]
  categoryStats: {
    category: string
    productCount: number
    totalStock: number
    totalValue: number
  }[]
  trendData: {
    date: string
    stockIn: number
    stockOut: number
    stockInValue: number
    stockOutValue: number
  }[]
}
export interface SupplierQuery extends PaginationParams {
  keyword?: string
  type?: 'product' | 'service' | 'material'
  level?: 'a' | 'b' | 'c'
  status?: 'all' | 'active' | 'inactive' | 'blacklisted'
}
export interface Supplier {
  id: number
  name: string
  code: string
  contactPerson: string
  phone: string
  email: string
  address: string
  type: 'product' | 'service' | 'material'
  level: 'a' | 'b' | 'c'
  status: 'active' | 'inactive' | 'blacklisted'
  creditRating: 'aaa' | 'aa' | 'a' | 'b' | 'c'
  paymentTerms: string
  deliveryLeadTime: number
  minOrderAmount: number
  totalOrders: number
  totalAmount: number
  avgDeliveryTime: number
  onTimeDeliveryRate: number
  qualityScore: number
  serviceScore: number
  lastOrderDate?: string
  createdAt: string
  updatedAt: string
}
export interface SupplierCreateData {
  name: string
  code: string
  contactPerson: string
  phone: string
  email: string
  address: string
  type: 'product' | 'service' | 'material'
  level?: 'a' | 'b' | 'c'
  paymentTerms?: string
  deliveryLeadTime?: number
  minOrderAmount?: number
  remarks?: string
}
export interface SupplierUpdateData extends Partial<SupplierCreateData> {
  id: number
  status?: 'active' | 'inactive' | 'blacklisted'
}
export interface PurchaseOrderQuery extends PaginationParams {
  orderNumber?: string
  supplierId?: number
  status?: 'all' | 'draft' | 'pending' | 'approved' | 'ordered' | 'partial' | 'completed' | 'cancelled'
  startDate?: string
  endDate?: string
}
export interface PurchaseOrder {
  id: number
  orderNumber: string
  supplierId: number
  supplierName: string
  orderDate: string
  expectedDate: string
  actualDate?: string
  status: 'draft' | 'pending' | 'approved' | 'ordered' | 'partial' | 'completed' | 'cancelled'
  items: PurchaseOrderItem[]
  totalItems: number
  totalAmount: number
  paidAmount: number
  paymentStatus: 'unpaid' | 'partial' | 'paid'
  warehouseId: number
  warehouseName: string
  purchaserId: number
  purchaserName: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  orderedBy?: number
  orderedAt?: string
  paymentMethod?: string
  paymentDate?: string
  invoiceRequired: boolean
  invoiceStatus: 'not_required' | 'pending' | 'received'
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface PurchaseOrderCreateData {
  supplierId: number
  orderDate: string
  expectedDate: string
  warehouseId: number
  paymentMethod?: string
  invoiceRequired?: boolean
  items: {
    productId: number
    quantity: number
    unitPrice: number
    expectedDate?: string
  }[]
  remarks?: string
}
export interface PurchasePlanQuery extends PaginationParams {
  planNumber?: string
  planType?: 'regular' | 'urgent' | 'seasonal'
  status?: 'all' | 'draft' | 'pending' | 'approved' | 'in_progress' | 'completed' | 'cancelled'
  startDate?: string
  endDate?: string
}
export interface PurchasePlan {
  id: number
  planNumber: string
  planType: 'regular' | 'urgent' | 'seasonal'
  startDate: string
  endDate: string
  status: 'draft' | 'pending' | 'approved' | 'in_progress' | 'completed' | 'cancelled'
  totalBudget: number
  actualCost: number
  items: PurchasePlanItem[]
  totalItems: number
  createdBy: number
  createdByName: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface PurchaseCheckQuery extends PaginationParams {
  checkNumber?: string
  orderId?: number
  status?: 'all' | 'pending' | 'in_progress' | 'completed' | 'rejected'
  startDate?: string
  endDate?: string
}
export interface PurchaseCheck {
  id: number
  checkNumber: string
  orderId: number
  orderNumber: string
  supplierId: number
  supplierName: string
  checkDate: string
  checkType: 'incoming' | 'quality' | 'quantity'
  status: 'pending' | 'in_progress' | 'completed' | 'rejected'
  items: PurchaseCheckItem[]
  totalItems: number
  qualifiedItems: number
  unqualifiedItems: number
  checkResult: 'pass' | 'conditional_pass' | 'fail'
  checkerId: number
  checkerName: string
  checkedAt?: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  remarks?: string
  rejectionReason?: string
  createdAt: string
}
export interface PurchaseReport {
  summary: {
    totalOrders: number
    totalAmount: number
    completedOrders: number
    pendingOrders: number
    avgDeliveryTime: number
    onTimeDeliveryRate: number
  }
  supplierStats: {
    supplierId: number
    supplierName: string
    orderCount: number
    totalAmount: number
    avgDeliveryTime: number
    qualityScore: number
  }[]
  categoryStats: {
    category: string
    orderCount: number
    totalAmount: number
  }[]
  trendData: {
    date: string
    orderCount: number
    orderAmount: number
    receivedCount: number
  }[]
}
export interface SalesQuery extends PaginationParams {
  productId?: number
  productName?: string
  categoryId?: number
  category?: string
  startDate?: string
  endDate?: string
  minAmount?: number
  maxAmount?: number
}
export interface SalesStatistics {
  summary: {
    totalSales: number
    totalRevenue: number
    totalOrders: number
    avgOrderValue: number
    totalCustomers: number
    newCustomers: number
    returnRate: number
  }
  productStats: {
    productId: number
    productName: string
    category?: string
    salesCount: number
    salesRevenue: number
    returnCount: number
    returnRate: number
  }[]
  categoryStats: {
    category: string
    salesCount: number
    salesRevenue: number
    returnCount: number
  }[]
  trendData: {
    date: string
    salesCount: number
    salesRevenue: number
    orderCount: number
  }[]
}
export interface SalesAnalysisQuery {
  period: 'day' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
  comparePreviousPeriod?: boolean
}
export interface SalesAnalysis {
  period: string
  startDate: string
  endDate: string
  overallAnalysis: {
    salesTrend: 'increasing' | 'decreasing' | 'stable'
    growthRate: number
    targetCompletionRate: number
    yearOverYearGrowth: number
    monthOverMonthGrowth: number
  }
  productAnalysis: {
    topProducts: {
      productId: number
      productName: string
      salesCount: number
      salesRevenue: number
      growthRate: number
    }[]
    slowMovingProducts: {
      productId: number
      productName: string
      stockCount: number
      lastSaleDate?: string
      daysWithoutSale: number
    }[]
  }
  customerAnalysis: {
    totalCustomers: number
    activeCustomers: number
    newCustomers: number
    returningCustomers: number
    avgCustomerValue: number
    topCustomers: {
      customerId: number
      customerName: string
      totalOrders: number
      totalAmount: number
      avgOrderValue: number
    }[]
  }
  timeAnalysis: {
    peakHours: number[]
    peakDays: number[]
    peakMonths: number[]
    lowSeasonMonths: number[]
  }
}
export interface SalesRankingQuery {
  period: 'day' | 'week' | 'month' | 'year'
  startDate?: string
  endDate?: string
  category?: string
  topN?: number
}
export interface SalesRanking {
  period: string
  rankings: {
    byRevenue: {
      rank: number
      productId: number
      productName: string
      category?: string
      revenue: number
      salesCount: number
      growthRate: number
    }[]
    bySalesCount: {
      rank: number
      productId: number
      productName: string
      category?: string
      salesCount: number
      revenue: number
      growthRate: number
    }[]
    byProfit: {
      rank: number
      productId: number
      productName: string
      category?: string
      profit: number
      profitMargin: number
      revenue: number
    }[]
    byGrowth: {
      rank: number
      productId: number
      productName: string
      category?: string
      currentSales: number
      previousSales: number
      growthRate: number
    }[]
  }
}
export interface SalesDiscountQuery extends PaginationParams {
  keyword?: string
  discountType?: 'percentage' | 'fixed_amount' | 'buy_x_get_y' | 'bundle'
  status?: 'all' | 'draft' | 'active' | 'expired' | 'disabled'
  startDate?: string
  endDate?: string
}
export interface SalesDiscount {
  id: number
  discountNumber: string
  discountType: 'percentage' | 'fixed_amount' | 'buy_x_get_y' | 'bundle'
  name: string
  description?: string
  scope: 'all' | 'category' | 'product'
  applicableCategories?: number[]
  applicableProducts?: number[]
  discountValue: number
  minPurchaseAmount: number
  maxDiscountAmount?: number
  usageLimit?: number
  usedCount: number
  startDate: string
  endDate: string
  status: 'draft' | 'active' | 'expired' | 'disabled'
  terms?: string
  createdBy: number
  createdByName: string
  createdAt: string
  updatedAt: string
}
export interface SalesExceptionQuery extends PaginationParams {
  exceptionType?: 'return' | 'refund' | 'complaint' | 'abnormal_order' | 'price_error'
  status?: 'all' | 'pending' | 'processing' | 'resolved' | 'closed'
  startDate?: string
  endDate?: string
}
export interface SalesException {
  id: number
  exceptionType: 'return' | 'refund' | 'complaint' | 'abnormal_order' | 'price_error'
  relatedOrderId: number
  relatedOrderNumber: string
  productId: number
  productName: string
  customerId: number
  customerName: string
  exceptionDate: string
  status: 'pending' | 'processing' | 'resolved' | 'closed'
  description: string
  evidence?: string[]
  handlerId?: number
  handlerName?: string
  solution?: string
  resolvedAt?: string
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface SalesLedger {
  id: number
  recordNumber: string
  recordType: 'sale' | 'return' | 'refund' | 'adjustment'
  orderId: number
  orderNumber: string
  productId: number
  productName: string
  category?: string
  quantity: number
  unitPrice: number
  totalAmount: number
  costPrice: number
  profit: number
  profitMargin: number
  customerId: number
  customerName: string
  orderDate: string
  paymentStatus: 'unpaid' | 'partial' | 'paid'
  paymentDate?: string
  refundAmount?: number
  refundReason?: string
  refundDate?: string
  remarks?: string
  createdAt: string
}
export interface WarehouseQuery extends PaginationParams {
  keyword?: string
  type?: 'main' | 'branch' | 'temporary' | 'cold_storage'
  status?: 'all' | 'active' | 'inactive'
}
export interface Warehouse {
  id: number
  name: string
  code: string
  type: 'main' | 'branch' | 'temporary' | 'cold_storage'
  status: 'active' | 'inactive'
  managerId: number
  managerName: string
  phone: string
  email: string
  address: string
  area: number
  temperature?: {
    min: number
    max: number
    current: number
  }
  humidity?: {
    min: number
    max: number
    current: number
  }
  capacity: number
  usedCapacity: number
  utilizationRate: number
  shelfCount: number
  locationCount: number
  productCount: number
  inventoryValue: number
  operatingHours: {
    startTime: string
    endTime: string
  }
  facilities: string[]
  createdAt: string
  updatedAt: string
}
export interface WarehouseShelfQuery extends PaginationParams {
  warehouseId?: number
  zone?: string
  status?: 'all' | 'available' | 'occupied' | 'maintenance'
}
export interface WarehouseShelf {
  id: number
  shelfNumber: string
  warehouseId: number
  warehouseName: string
  zone: string
  row: number
  column: number
  level: number
  type: 'standard' | 'heavy' | 'light' | 'cold_storage'
  status: 'available' | 'occupied' | 'maintenance'
  dimensions: {
    length: number
    width: number
    height: number
  }
  maxWeight: number
  currentWeight: number
  locationCount: number
  occupiedLocations: number
  utilizationRate: number
  createdAt: string
  updatedAt: string
}
export interface WarehouseLocation {
  id: number
  locationCode: string
  warehouseId: number
  warehouseName: string
  shelfId: number
  shelfNumber: string
  zone: string
  row: number
  column: number
  level: number
  status: 'available' | 'occupied' | 'reserved' | 'maintenance'
  productId?: number
  productName?: string
  batchNumber?: string
  quantity?: number
  maxQuantity: number
  createdAt: string
  updatedAt: string
}
export interface WarehouseStaff {
  id: number
  employeeId: string
  name: string
  warehouseId: number
  warehouseName: string
  position: 'manager' | 'supervisor' | 'forklift_driver' | 'picker' | 'packer' | 'checker'
  status: 'active' | 'inactive' | 'on_leave'
  phone: string
  email: string
  certifications: string[]
  shiftType: 'morning' | 'afternoon' | 'night' | 'rotating'
  hireDate: string
  performance: {
    accuracy: number
    efficiency: number
    attendance: number
  }
  createdAt: string
  updatedAt: string
}
export interface ColdChainQuery {
  warehouseId: number
  startDate?: string
  endDate?: string
  dataType?: 'temperature' | 'humidity' | 'alarm' | 'equipment'
}
export interface ColdChainData {
  warehouseId: number
  warehouseName: string
  temperatureRecords: {
    timestamp: string
    temperature: number
    humidity: number
    status: 'normal' | 'warning' | 'alarm'
    location?: string
  }[]
  alarmRecords: {
    id: number
    alarmType: 'temperature_high' | 'temperature_low' | 'humidity_high' | 'humidity_low' | 'power_failure'
    alarmTime: string
    resolvedTime?: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    description: string
    handler?: string
    status: 'pending' | 'handled' | 'resolved'
  }[]
  equipmentStatus: {
    equipmentId: string
    equipmentName: string
    type: 'refrigerator' | 'freezer' | 'ac' | 'dehumidifier' | 'monitor'
    status: 'running' | 'stopped' | 'maintenance' | 'fault'
    lastMaintenanceDate?: string
    nextMaintenanceDate?: string
  }[]
  summary: {
    avgTemperature: number
    avgHumidity: number
    alarmCount: number
    equipmentFaultCount: number
    complianceRate: number
  }
}
export interface FinanceReconciliationQuery extends PaginationParams {
  reconciliationNumber?: string
  reconciliationType?: 'daily' | 'weekly' | 'monthly' | 'special'
  status?: 'all' | 'pending' | 'in_progress' | 'completed' | 'discrepancy' | 'adjusted'
  startDate?: string
  endDate?: string
}
export interface FinanceReconciliation {
  id: number
  reconciliationNumber: string
  reconciliationType: 'daily' | 'weekly' | 'monthly' | 'special'
  period: string
  startDate: string
  endDate: string
  status: 'pending' | 'in_progress' | 'completed' | 'discrepancy' | 'adjusted'
  systemAmount: number
  actualAmount: number
  discrepancy: number
  discrepancyReason?: string
  adjustmentAmount: number
  items: ReconciliationItem[]
  totalItems: number
  checkedBy?: number
  checkedByName?: string
  checkedAt?: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface FinanceCostQuery extends PaginationParams {
  costNumber?: string
  costType?: 'purchase' | 'logistics' | 'labor' | 'rent' | 'utilities' | 'marketing' | 'maintenance' | 'other'
  category?: 'fixed' | 'variable' | 'direct' | 'indirect'
  paymentStatus?: 'all' | 'unpaid' | 'partial' | 'paid'
  startDate?: string
  endDate?: string
}
export interface FinanceCost {
  id: number
  costNumber: string
  costType: 'purchase' | 'logistics' | 'labor' | 'rent' | 'utilities' | 'marketing' | 'maintenance' | 'other'
  category: 'fixed' | 'variable' | 'direct' | 'indirect'
  title: string
  description?: string
  amount: number
  taxAmount: number
  totalAmount: number
  paymentMethod: 'bank_transfer' | 'cash' | 'credit_card' | 'wechat' | 'alipay'
  paymentStatus: 'unpaid' | 'partial' | 'paid'
  paymentDate?: string
  invoiceRequired: boolean
  invoiceStatus: 'not_required' | 'pending' | 'received'
  invoiceNumber?: string
  relatedOrderId?: number
  relatedOrderNumber?: string
  relatedSupplierId?: number
  relatedSupplierName?: string
  department?: string
  projectId?: number
  projectName?: string
  applicantId: number
  applicantName: string
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  paidBy?: number
  paidAt?: string
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface FinanceProfitAnalysis {
  period: string
  startDate: string
  endDate: string
  overallProfit: {
    totalRevenue: number
    totalCost: number
    grossProfit: number
    grossMargin: number
    operatingExpenses: number
    operatingProfit: number
    operatingMargin: number
    netProfit: number
    netMargin: number
  }
  revenueBreakdown: {
    serviceRevenue: number
    servicePercentage: number
    productRevenue: number
    productPercentage: number
    otherRevenue: number
    otherPercentage: number
  }
  costBreakdown: {
    purchaseCost: number
    purchasePercentage: number
    laborCost: number
    laborPercentage: number
    logisticsCost: number
    logisticsPercentage: number
    rentCost: number
    rentPercentage: number
    marketingCost: number
    marketingPercentage: number
    otherCost: number
    otherPercentage: number
  }
  trendData: {
    date: string
    revenue: number
    cost: number
    profit: number
    margin: number
  }[]
  productProfitability: {
    productId: number
    productName: string
    revenue: number
    cost: number
    profit: number
    margin: number
    salesCount: number
  }[]
}
export interface FinanceExpenseQuery extends PaginationParams {
  expenseNumber?: string
  expenseType?: 'travel' | 'entertainment' | 'office' | 'training' | 'software' | 'other'
  status?: 'all' | 'draft' | 'submitted' | 'approved' | 'rejected' | 'paid'
  employeeId?: number
  startDate?: string
  endDate?: string
}
export interface FinanceExpense {
  id: number
  expenseNumber: string
  expenseType: 'travel' | 'entertainment' | 'office' | 'training' | 'software' | 'other'
  title: string
  description?: string
  amount: number
  expenseDate: string
  department?: string
  employeeId: number
  employeeName: string
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'paid'
  paymentMethod: 'reimbursement' | 'direct_payment'
  paymentStatus: 'unpaid' | 'paid'
  paymentDate?: string
  invoiceRequired: boolean
  invoiceImages?: string[]
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  rejectedBy?: number
  rejectedByName?: string
  rejectedAt?: string
  rejectionReason?: string
  paidBy?: number
  paidAt?: string
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface FinanceReportQuery {
  reportType: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
  startDate?: string
  endDate?: string
}
export interface FinanceReport {
  reportType: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
  period: string
  startDate: string
  endDate: string
  incomeStatement: {
    revenue: number
    costOfGoodsSold: number
    grossProfit: number
    operatingExpenses: {
      salaries: number
      rent: number
      utilities: number
      marketing: number
      depreciation: number
      other: number
    }
    operatingProfit: number
    otherIncome: number
    otherExpenses: number
    profitBeforeTax: number
    tax: number
    netProfit: number
  }
  cashFlowStatement: {
    operatingActivities: {
      cashInflow: number
      cashOutflow: number
      netCashFlow: number
    }
    investingActivities: {
      cashInflow: number
      cashOutflow: number
      netCashFlow: number
    }
    financingActivities: {
      cashInflow: number
      cashOutflow: number
      netCashFlow: number
    }
    netIncrease: number
    beginningCash: number
    endingCash: number
  }
  balanceSheet: {
    assets: {
      currentAssets: {
        cash: number
        accountsReceivable: number
        inventory: number
        other: number
      }
      nonCurrentAssets: {
        fixedAssets: number
        intangibleAssets: number
        other: number
      }
      totalAssets: number
    }
    liabilities: {
      currentLiabilities: {
        accountsPayable: number
        shortTermDebt: number
        other: number
      }
      nonCurrentLiabilities: {
        longTermDebt: number
        other: number
      }
      totalLiabilities: number
    }
    equity: {
      paidInCapital: number
      retainedEarnings: number
      other: number
      totalEquity: number
    }
    totalLiabilitiesAndEquity: number
  }
  keyMetrics: {
    currentRatio: number
    quickRatio: number
    debtToEquityRatio: number
    grossMargin: number
    netMargin: number
    roe: number
    roa: number
    inventoryTurnover: number
    receivablesTurnover: number
  }
}
export interface InvoiceQuery extends PaginationParams {
  invoiceNumber?: string
  invoiceType?: 'special_vat' | 'normal_vat' | 'normal' | 'electronic'
  invoiceStatus?: 'all' | 'not_invoiced' | 'invoicing' | 'invoiced' | 'cancelled'
  startDate?: string
  endDate?: string
}
export interface Invoice {
  id: number
  invoiceNumber: string
  invoiceType: 'special_vat' | 'normal_vat' | 'normal' | 'electronic'
  title: string
  taxId: string
  address?: string
  phone?: string
  bankName?: string
  bankAccount?: string
  amount: number
  taxAmount: number
  totalAmount: number
  invoiceStatus: 'not_invoiced' | 'invoicing' | 'invoiced' | 'cancelled'
  invoiceDate?: string
  invoiceImages?: string[]
  relatedOrderId?: number
  relatedOrderNumber?: string
  customerId: number
  customerName: string
  requestedBy: number
  requestedByName: string
  requestedAt: string
  handledBy?: number
  handledByName?: string
  handledAt?: string
  mailed: boolean
  trackingNumber?: string
  mailedAt?: string
  receivedAt?: string
  remarks?: string
  createdAt: string
  updatedAt: string
}
export interface MerchantAnnouncementQuery extends PaginationParams {
  keyword?: string
  type?: 'notice' | 'promotion' | 'system' | 'emergency'
  status?: 'all' | 'draft' | 'published' | 'archived'
  startDate?: string
  endDate?: string
}
export interface MerchantAnnouncementListResponse {
  list: MerchantAnnouncement[]
  total: number
  page: number
  pageSize: number
}
// 店铺公告
export interface MerchantAnnouncement {
  id: number
  title: string
  content: string
  type: 'notice' | 'promotion' | 'system' | 'emergency'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  scope: 'all' | 'customers' | 'members' | 'staff'
  status: 'draft' | 'published' | 'archived'
  publishTime?: string
  expireTime?: string
  viewCount: number
  image?: string
  attachments?: string[]
  createdBy?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}
// 消息推送设置
export interface MessagePushSettings {
  appointmentReminders: {
    enabled: boolean
    remindBeforeMinutes: number[]
    viaSms: boolean
    viaWechat: boolean
    viaPhone: boolean
  }
  orderNotifications: {
    enabled: boolean
    newOrder: boolean
    orderStatusChange: boolean
    paymentReceived: boolean
    viaSms: boolean
    viaWechat: boolean
  }
  promotionNotifications: {
    enabled: boolean
    newPromotion: boolean
    expiringPromotion: boolean
    viaSms: boolean
    viaWechat: boolean
  }
  reviewNotifications: {
    enabled: boolean
    newReview: boolean
    lowRatingAlert: boolean
    lowRatingThreshold: number
    viaSms: boolean
    viaWechat: boolean
  }
  quietHours: {
    enabled: boolean
    startTime: string
    endTime: string
  }
}
// 评价管理
export interface ReviewManagementStats {
  totalReviews: number
  averageRating: number
  ratingDistribution: {
    five: number
    four: number
    three: number
    two: number
    one: number
  }
  pendingReplies: number
  repliedRate: number
  recentTrend: {
    date: string
    rating: number
    count: number
  }[]
}
export interface Review {
  id: number
  userId: number
  userName: string
  userAvatar?: string
  serviceId: number
  serviceName: string
  orderId: number
  rating: number
  content: string
  reviewTime: string
  replyStatus: 'replied' | 'pending'
  replyContent?: string
  replyTime?: string
}
export interface ProductSpecValue {
  id: number
  specId: number
  value: string
  code?: string
  image?: string
  sortOrder: number
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}
export interface ProductSpecTemplate {
  id: number
  merchantId: number
  name: string
  description?: string
  categoryIds?: number[]
  specs: any[]
  usageCount?: number
  isCommon?: boolean
  createdAt?: string
  updatedAt?: string
}
export const batchOnShelfServices = (ids: number[]) => {
  return request.put('/api/merchant/services/batch/on-shelf', { ids })
}
export const batchOffShelfServices = (ids: number[]) => {
  return request.put('/api/merchant/services/batch/off-shelf', { ids })
}
export const updateCategoryStatus = (id: number, status: 'enabled' | 'disabled') => {
  return request.put<Category>(`/api/merchant/categories/${id}/status`, { status })
}
export const batchUpdateCategoryStatus = (ids: number[], status: 'enabled' | 'disabled') => {
  return request.put<Category[]>('/api/merchant/categories/batch/status', { ids, status })
}
export const batchDeleteCategories = (ids: number[]) => {
  return request.delete('/api/merchant/categories/batch', { data: { ids } })
}
export const getReviewManagementStats = () => {
  return request.get<ReviewStatistics>('/api/admin/operations/merchant-stats/reviews')
}
export const getMerchantReviewStats = () => {
  return request.get<ReviewStatistics>('/api/merchant/reviews/statistics')
}
export const getInventoryList = (params: InventoryQuery) => {
  return request.get<Inventory[]>('/api/merchant/erp/inventory', { params })
}
export const getInventoryDetail = (id: number) => {
  return request.get<Inventory>(`/api/merchant/erp/inventory/${id}`)
}
export const updateInventory = (data: InventoryUpdateData) => {
  return request.put<Inventory>('/api/merchant/erp/inventory/update', data)
}
export const getInventoryWarningList = (params: PaginationParams) => {
  return request.get<InventoryWarning[]>('/api/merchant/erp/inventory/warnings', { params })
}
export const createInventoryCheck = (data: InventoryCheckCreateData) => {
  return request.post<InventoryCheck>('/api/merchant/erp/inventory/check', data)
}
export const getInventoryTransferList = (params: PaginationParams & { status?: string }) => {
  return request.get<InventoryTransfer[]>('/api/merchant/erp/inventory/transfers', { params })
}
export const createInventoryTransfer = (data: InventoryTransferCreateData) => {
  return request.post<InventoryTransfer>('/api/merchant/erp/inventory/transfer', data)
}
export const getInRecordList = (params: InventoryLedgerParams) => {
  return request.get<InventoryRecord[]>('/api/merchant/erp/inventory/records/in', { params })
}
export const getOutRecordList = (params: InventoryLedgerParams) => {
  return request.get<InventoryRecord[]>('/api/merchant/erp/inventory/records/out', { params })
}
export const getInventoryLedger = (params: InventoryLedgerParams) => {
  return request.get<InventoryRecord[]>('/api/merchant/erp/inventory/ledger', { params })
}
export const getInventoryReport = (params: { startDate?: string; endDate?: string; warehouseId?: number }) => {
  return request.get<InventoryReport>('/api/merchant/erp/inventory/report', { params })
}
export const getSupplierList = (params: SupplierQuery) => {
  return request.get<Supplier[]>('/api/merchant/erp/suppliers', { params })
}
export const getSupplierDetail = (id: number) => {
  return request.get<Supplier>(`/api/merchant/erp/suppliers/${id}`)
}
export const createSupplier = (data: SupplierCreateData) => {
  return request.post<Supplier>('/api/merchant/erp/suppliers', data)
}
export const updateSupplier = (data: SupplierUpdateData) => {
  return request.put<Supplier>('/api/merchant/erp/suppliers/update', data)
}
export const getPurchaseOrderList = (params: PurchaseOrderQuery) => {
  return request.get<PurchaseOrder[]>('/api/merchant/erp/purchase/orders', { params })
}
export const createPurchaseOrder = (data: PurchaseOrderCreateData) => {
  return request.post<PurchaseOrder>('/api/merchant/erp/purchase/orders', data)
}
export const getPurchasePlanList = (params: PurchasePlanQuery) => {
  return request.get<PurchasePlan[]>('/api/merchant/erp/purchase/plans', { params })
}
export const getPurchaseCheckList = (params: PurchaseCheckQuery) => {
  return request.get<PurchaseCheck[]>('/api/merchant/erp/purchase/checks', { params })
}
export const getPurchaseReport = (params: { startDate?: string; endDate?: string; supplierId?: number }) => {
  return request.get<PurchaseReport>('/api/merchant/erp/purchase/report', { params })
}
export const getSalesStatistics = (params: SalesQuery) => {
  return request.get<SalesStatistics>('/api/merchant/erp/sales/statistics', { params })
}
export const getSalesAnalysis = (params: SalesAnalysisQuery) => {
  return request.get<SalesAnalysis>('/api/merchant/erp/sales/analysis', { params })
}
export const getSalesRanking = (params: SalesRankingQuery) => {
  return request.get<SalesRanking>('/api/merchant/erp/sales/ranking', { params })
}
export const getSalesDiscountList = (params: SalesDiscountQuery) => {
  return request.get<SalesDiscount[]>('/api/merchant/erp/sales/discounts', { params })
}
export const getSalesExceptionList = (params: SalesExceptionQuery) => {
  return request.get<SalesException[]>('/api/merchant/erp/sales/exceptions', { params })
}
export const getSalesLedger = (params: SalesQuery & { recordType?: string }) => {
  return request.get<SalesLedger[]>('/api/merchant/erp/sales/ledger', { params })
}
export const getWarehouseList = (params: WarehouseQuery) => {
  return request.get<Warehouse[]>('/api/merchant/erp/warehouses', { params })
}
export const getWarehouseDetail = (id: number) => {
  return request.get<Warehouse>(`/api/merchant/erp/warehouses/${id}`)
}
export const getWarehouseShelfList = (params: WarehouseShelfQuery) => {
  return request.get<WarehouseShelf[]>('/api/merchant/erp/warehouses/shelves', { params })
}
export const getWarehouseLocation = (productId: number) => {
  return request.get<WarehouseLocation[]>(`/api/merchant/erp/warehouses/locations?productId=${productId}`)
}
export const getWarehouseStaffList = (params: PaginationParams & { warehouseId?: number; position?: string }) => {
  return request.get<WarehouseStaff[]>('/api/merchant/erp/warehouses/staff', { params })
}
export const getColdChainData = (params: ColdChainQuery) => {
  return request.get<ColdChainData>('/api/merchant/erp/warehouses/cold-chain', { params })
}
export const getReconciliationList = (params: FinanceReconciliationQuery) => {
  return request.get<FinanceReconciliation[]>('/api/merchant/erp/finance/reconciliations', { params })
}
export const getCostList = (params: FinanceCostQuery) => {
  return request.get<FinanceCost[]>('/api/merchant/erp/finance/costs', { params })
}
export const getProfitAnalysis = (params: { period?: string; startDate?: string; endDate?: string }) => {
  return request.get<FinanceProfitAnalysis>('/api/merchant/erp/finance/profit-analysis', { params })
}
export const getExpenseList = (params: FinanceExpenseQuery) => {
  return request.get<FinanceExpense[]>('/api/merchant/erp/finance/expenses', { params })
}
export const getFinanceReports = (params: FinanceReportQuery) => {
  return request.get<FinanceReport>('/api/merchant/erp/finance/reports', { params })
}
export const getInvoiceList = (params: InvoiceQuery) => {
  return request.get<Invoice[]>('/api/merchant/erp/finance/invoices', { params })
}
export const batchUpdatePrices = (data: {
  type: 'service' | 'product'
  ids: number[]
  priceAdjustmentType: 'increase' | 'decrease' | 'fixed'
  adjustmentValue: number
}) => {
  return request.post('/api/merchant/settings/pricing/batch-update', data)
}
export const getMerchantAnnouncements = (params: MerchantAnnouncementQuery) => {
  return request.get<MerchantAnnouncementListResponse>('/api/merchant/announcements', { params })
}
export const getMerchantAnnouncementDetail = (id: number) => {
  return request.get<MerchantAnnouncement>(`/api/merchant/announcements/${id}`)
}
export const createMerchantAnnouncement = (data: Omit<MerchantAnnouncement, 'id' | 'viewCount' | 'createdAt' | 'updatedAt'>) => {
  return request.post<MerchantAnnouncement>('/api/merchant/announcements', data)
}
export const updateMerchantAnnouncement = (id: number, data: Partial<MerchantAnnouncement>) => {
  return request.put<MerchantAnnouncement>(`/api/merchant/announcements/${id}`, data)
}
export const deleteMerchantAnnouncement = (id: number) => {
  return request.delete(`/api/merchant/announcements/${id}`)
}
export const publishAnnouncement = (id: number, publishTime?: string) => {
  return request.post<MerchantAnnouncement>(`/api/merchant/announcements/${id}/publish`, { publishTime })
}
export const archiveAnnouncement = (id: number) => {
  return request.post<MerchantAnnouncement>(`/api/merchant/announcements/${id}/archive`)
}
export const getMessagePushSettings = () => {
  return request.get<MessagePushSettings>('/api/merchant/settings/message-push')
}
export const updateMessagePushSettings = (data: MessagePushSettings) => {
  return request.put<MessagePushSettings>('/api/merchant/settings/message-push', data)
}
export const getMerchantReviewManagementStats = () => {
  return request.get<ReviewManagementStats>('/api/merchant/reviews/management/stats')
}
export const getReviewsForManagement = (params: ReviewQuery) => {
  return request.get<ReviewListResponse>('/api/merchant/reviews/management', { params })
}
export const replyToReview = (id: number, replyContent: string) => {
  return request.post<Review>(`/api/merchant/reviews/${id}/reply`, { replyContent })
}
export const deleteReviewForManagement = (id: number) => {
  return request.delete(`/api/merchant/reviews/${id}`)
}
export const markReviewAsRead = (ids: number[]) => {
  return request.post('/api/merchant/reviews/mark-read', { ids })
}
export const saveSpec = (data: { name: string; code: string; type: string; values?: ProductSpecValue[] }) => {
  return request.post('/api/merchant/product-specs', data)
}
export const deleteSpec = (id: number) => {
  return request.delete(`/api/merchant/product-specs/${id}`)
}
export const getSpecTemplates = () => {
  return request.get<ProductSpecTemplate[]>('/api/merchant/product-specs/templates')
}
export const saveSpecTemplate = (data: ProductSpecTemplate) => {
  return request.post('/api/merchant/product-specs/templates', data)
}
export const deleteSpecTemplate = (id: number) => {
  return request.delete(`/api/merchant/product-specs/templates/${id}`)
}
export const batchDeleteSkus = (ids: number[]) => {
  return request.delete('/api/merchant/product-specs/skus/batch', { data: { ids } })
}
export const updateSkuStatus = (id: number, status: 'enabled' | 'disabled') => {
  return request.put(`/api/merchant/product-specs/skus/${id}/status`, { status })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export interface ProductSpec {
  id: number
  merchantId: number
  name: string
  code: string
  type: 'text' | 'image' | 'number'
  sortOrder: number
  enabled: boolean
  values?: ProductSpecValue[]
  createdAt?: string
  updatedAt?: string
}
export interface ProductSku {
  id: number
  productId: number
  merchantId: number
  skuCode?: string
  specs: any
  specText?: string
  price: number
  originalPrice?: number
  costPrice?: number
  stock: number
  lowStockThreshold?: number
  image?: string
  barcode?: string
  status: 'enabled' | 'disabled'
  sortOrder?: number
  salesCount?: number
  createdAt?: string
  updatedAt?: string
}
export interface MerchantInfo {
  id: number
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  logo?: string
  description?: string
  status?: 'pending' | 'approved' | 'rejected'
  createdAt?: string
}
export type CategoryFormData = any
export type MarketingPromotion = any
export type MerchantDashboardData = any
export interface ProductOrder {
  id: number
  userId: number
  userName: string
  productId: number
  productName: string
  quantity: number
  totalPrice: number
  status: string
  address?: string
  phone?: string
  receiverName?: string
  createTime: string
  trackingNumber?: string
  logisticsCompany?: string
  // 新增字段
  orderType?: 'live_pet' | 'regular'
  category?: string
  tradeMode?: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  deliveryMethod?: 'logistics' | 'pickup' | 'express'
  breedName?: string
  prescriptionStatus?: 'pending' | 'approved' | 'rejected'
  prescriptionImage?: string
  verificationCode?: string
  verificationStatus?: 'pending' | 'verified' | 'cancelled'
  customInfo?: string
  adoptionInfo?: string
  adoptionStatus?: 'pending' | 'approved' | 'rejected'
  specialAttributes?: string[]
  expiryDate?: string
  isNearExpiry?: boolean
  coldChain?: boolean
  auctionConfig?: string
  auctionCurrentPrice?: number
  auctionBidCount?: number
  crowdfundingConfig?: string
  crowdfundingCurrentAmount?: number
  crowdfundingTargetAmount?: number
}
export type Service = any
export type ServiceListParams = any
export type Announcement = any
export interface PricingSettings {
  servicePricing: {
    defaultPriceStrategy: 'cost_plus' | 'market_based' | 'value_based'
    memberDiscountRate: number
    peakHourMultiplier: number
    weekendMultiplier: number
    holidayMultiplier: number
    bulkDiscounts: {
      minQuantity: number
      discountRate: number
    }[]
  }
  productPricing: {
    defaultPriceStrategy: 'cost_plus' | 'market_based' | 'competition_based'
    memberDiscountRate: number
    bulkDiscounts: {
      minQuantity: number
      discountRate: number
    }[]
    clearanceThreshold: number
    clearanceDiscountRate: number
  }
  memberPricing: {
    levels: {
      level: number
      name: string
      serviceDiscountRate: number
      productDiscountRate: number
    }[]
  }
}
export type ServicePricing = any
export interface RuleSettings {
  appointmentRules: {
    minAdvanceHours: number
    maxAdvanceDays: number
    cancellationDeadlineHours: number
    cancellationFeeRate: number
    noShowFeeRate: number
    allowSameDayBooking: boolean
    maxAppointmentsPerSlot: number
    slotDurationMinutes: number
  }
  queueRules: {
    autoCallEnabled: boolean
    callAheadMinutes: number
    maxQueueSize: number
    vipPriority: boolean
    estimatedWaitTimeEnabled: boolean
  }
  cancellationRules: {
    freeCancellationHours: number
    partialRefundRate: number
    noRefundHours: number
    merchantCancellationPenalty: number
    forceMajeurePolicy: 'full_refund' | 'reschedule' | 'credit'
  }
}
export interface MerchantQualification {
  id: number
  type: 'business_license' | 'other'
  name: string
  imageUrl: string
  fileName?: string
  status: 'pending' | 'approved' | 'rejected' | 'deleted'
  rejectReason?: string
  uploadedAt: string
  approvedAt?: string
}
export type QualificationImage = any
export type Staff = any
export type StaffFormData = any
export type StaffListParams = any

/* ===== 补齐迁移页面引用的类型定义 ===== */
export interface InventoryCheckItem {
  inventoryId: number
  productId: number
  productName: string
  spec?: string
  systemStock: number
  actualStock: number
  discrepancy: number
  unit: string
  unitCost: number
  discrepancyValue: number
  reason?: string
  status: 'pending' | 'checked' | 'confirmed'
  checkedBy?: number
  checkedAt?: string
}
export interface InventoryTransferItem {
  productId: number
  productName: string
  spec?: string
  quantity: number
  unit: string
  unitCost: number
  totalValue: number
  batchNumber?: string
  expiryDate?: string
}
export interface PurchaseOrderItem {
  productId: number
  productName: string
  spec?: string
  quantity: number
  unit: string
  unitPrice: number
  totalAmount: number
  expectedDate: string
  actualDate?: string
  receivedQuantity?: number
  qualifiedQuantity?: number
  unqualifiedQuantity?: number
  batchNumber?: string
  expiryDate?: string
  remarks?: string
}
export interface PurchasePlanItem {
  productId: number
  productName: string
  spec?: string
  plannedQuantity: number
  purchasedQuantity: number
  unit: string
  estimatedPrice: number
  actualPrice?: number
  totalBudget: number
  actualCost?: number
  supplierId?: number
  supplierName?: string
  expectedDate: string
  status: 'pending' | 'ordered' | 'received'
}
export interface PurchaseCheckItem {
  orderId: number
  productId: number
  productName: string
  spec?: string
  orderedQuantity: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unit: string
  unitPrice: number
  totalAmount: number
  batchNumber?: string
  expiryDate?: string
  checkStatus: 'pending' | 'pass' | 'fail'
  unqualifiedReason?: string
  disposalMethod?: 'return' | 'exchange' | 'discount' | 'scrap'
}
export interface ReconciliationItem {
  date: string
  orderCount: number
  orderAmount: number
  refundCount: number
  refundAmount: number
  paymentFee: number
  actualReceived: number
  paymentMethod: 'wechat' | 'alipay' | 'bank_card' | 'cash' | 'credit'
  status: 'matched' | 'unmatched' | 'discrepancy'
  discrepancy?: number
  remarks?: string
}
