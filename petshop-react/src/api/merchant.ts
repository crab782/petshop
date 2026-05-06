import { api } from './index'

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

export const getMerchantOrders = (query?: OrderQuery) => {
  const params = {
    page: query?.page || 0,
    size: query?.pageSize || 10,
    status: query?.status,
    startDate: query?.startDate,
    endDate: query?.endDate,
    keyword: query?.keyword
  }
  return api.get<MerchantProductOrder[]>('/api/merchant/product-orders', { params })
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
