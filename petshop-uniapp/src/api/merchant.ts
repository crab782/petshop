import request from '@/utils/request'

export interface MerchantInfo {
  id: number
  name: string
  logo?: string
  phone?: string
  email?: string
  contactPerson?: string
  address?: string
  status?: string
  createdAt?: string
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

export interface MerchantDashboardData {
  todayOrders: number
  todayAppointments: Appointment[]
  totalCustomers: number
  monthlyRevenue: number
  pendingOrders: Order[]
  recentNotifications: Notification[]
}

export interface Appointment {
  id: number
  userName: string
  petName: string
  serviceName: string
  appointmentTime: string
  queueNumber?: number
  totalPrice: number
  status: string
  remark?: string
}

export interface Order {
  id: number
  userName: string
  serviceName: string
  petName?: string
  breedName?: string
  appointmentTime: string
  totalPrice: number
  status: string
  remark?: string
  orderType?: string
  deliveryMethod?: string
}

export interface Product {
  id: number
  name: string
  image?: string
  price: number
  stock: number
  category?: string
  status: string
  type?: string
  tradeMode?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  secondHandCondition?: string
  createdAt?: string
}

export interface MerchantService {
  id: number
  name: string
  description?: string
  price: number
  duration: number
  category?: string
  image?: string
  status: string
  createdAt?: string
}

export interface MerchantLoanProduct {
  id: number
  name: string
  minAmount: number
  maxAmount: number
  minPeriod: number
  maxPeriod: number
  minInterestRate: number
  maxInterestRate: number
  requirement?: string
  status: string
}

export interface AppointmentStats {
  totalCount: number
  pendingCount: number
  completedCount: number
  cancelledCount: number
  growthRate: number
  trendData: Array<{ date: string; count: number }>
  sourceData: Array<{ name: string; value: number }>
  hourData: Array<{ hour: number; count: number }>
  hotServices: Array<{ name: string; count: number }>
  dailyStats?: Record<string, { completedCount: number; cancelledCount: number; totalRevenue: number }>
}

export const getMerchantInfo = () => {
  return request<MerchantInfo>({
    url: '/api/merchant/info',
    method: 'GET'
  })
}

export const getMerchantSettings = () => {
  return request<MerchantSettings>({
    url: '/api/merchant/settings',
    method: 'GET'
  })
}

export const updateMerchantSettings = (data: Partial<MerchantSettings>) => {
  return request({
    url: '/api/merchant/settings',
    method: 'PUT',
    data
  })
}

export const getMerchantDashboard = () => {
  return request<MerchantDashboardData>({
    url: '/api/merchant/dashboard',
    method: 'GET'
  })
}

export const getMerchantAppointments = () => {
  return request<Appointment[]>({
    url: '/api/merchant/appointments',
    method: 'GET'
  })
}

export const updateAppointmentStatus = (id: number, status: string, reason?: string) => {
  return request({
    url: `/api/merchant/appointments/${id}/status`,
    method: 'PUT',
    data: { status, reason }
  })
}

export const getMerchantOrders = () => {
  return request<Order[]>({
    url: '/api/merchant/orders',
    method: 'GET'
  })
}

export const updateOrderStatus = (id: number, status: string, reason?: string) => {
  return request({
    url: `/api/merchant/orders/${id}/status`,
    method: 'PUT',
    data: { status, reason }
  })
}

export const getMerchantProducts = (params?: {
  name?: string
  categoryId?: number
  status?: string
  type?: string
}) => {
  return request<{ content: Product[]; totalElements: number }>({
    url: '/api/merchant/products',
    method: 'GET',
    data: params
  })
}

export const deleteProduct = (id: number) => {
  return request({
    url: `/api/merchant/products/${id}`,
    method: 'DELETE'
  })
}

export const updateProductStatus = (id: number, status: string) => {
  return request({
    url: `/api/merchant/products/${id}/status`,
    method: 'PUT',
    data: { status }
  })
}

export const getMerchantServices = () => {
  return request<MerchantService[]>({
    url: '/api/merchant/services',
    method: 'GET'
  })
}

export const addService = (data: Partial<MerchantService>) => {
  return request({
    url: '/api/merchant/services',
    method: 'POST',
    data
  })
}

export const updateService = (id: number, data: Partial<MerchantService>) => {
  return request({
    url: `/api/merchant/services/${id}`,
    method: 'PUT',
    data
  })
}

export const deleteService = (id: number) => {
  return request({
    url: `/api/merchant/services/${id}`,
    method: 'DELETE'
  })
}

export const getLoanProducts = () => {
  return request<{ data: MerchantLoanProduct[] }>({
    url: '/api/merchant/loan/products',
    method: 'GET'
  })
}

export const getAvailableProducts = (amount: number, period: number) => {
  return request<{ data: MerchantLoanProduct[] }>({
    url: '/api/merchant/loan/available',
    method: 'GET',
    data: { amount, period }
  })
}

export const getMerchantAppointmentStats = (timeRange: string, startDate?: string, endDate?: string) => {
  return request<AppointmentStats>({
    url: '/api/merchant/stats/appointments',
    method: 'GET',
    data: { timeRange, startDate, endDate }
  })
}

export const changePassword = (data: { oldPassword: string; newPassword: string }) => {
  return request({
    url: '/api/merchant/password',
    method: 'PUT',
    data
  })
}

export const bindPhone = (data: { phone: string; verifyCode: string }) => {
  return request({
    url: '/api/merchant/bind-phone',
    method: 'POST',
    data
  })
}

export const bindEmail = (data: { email: string; verifyCode: string }) => {
  return request({
    url: '/api/merchant/bind-email',
    method: 'POST',
    data
  })
}

export const sendVerifyCode = (type: 'phone' | 'email', target: string) => {
  return request({
    url: '/api/merchant/send-verify-code',
    method: 'POST',
    data: { type, target }
  })
}
