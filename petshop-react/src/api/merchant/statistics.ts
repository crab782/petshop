import request from '../request'

/**
 * 数据统计相关 API
 */

/**
 * 统计概览数据
 */
export interface StatisticsOverview {
  // 订单统计
  todayOrders: number
  yesterdayOrders: number
  orderGrowth: number
  monthOrders: number
  lastMonthOrders: number
  monthOrderGrowth: number
  
  // 收入统计
  todayRevenue: number
  yesterdayRevenue: number
  revenueGrowth: number
  monthRevenue: number
  lastMonthRevenue: number
  monthRevenueGrowth: number
  
  // 客户统计
  todayCustomers: number
  monthCustomers: number
  totalCustomers: number
  newCustomersToday: number
  newCustomersMonth: number
  
  // 服务统计
  totalServices: number
  activeServices: number
  totalProducts: number
  activeProducts: number
  
  // 评价统计
  averageRating: number
  totalReviews: number
  todayReviews: number
  ratingGrowth: number
  
  // 预约统计
  pendingAppointments: number
  todayAppointments: number
  completedAppointments: number
  cancellationRate: number
}

/**
 * 订单统计参数
 */
export interface OrderStatsParams {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 订单统计数据
 */
export interface OrderStatistics {
  summary: {
    totalOrders: number
    completedOrders: number
    cancelledOrders: number
    pendingOrders: number
    totalRevenue: number
    avgOrderValue: number
  }
  trendData: {
    date: string
    orderCount: number
    revenue: number
    completedCount: number
  }[]
  statusDistribution: {
    status: string
    count: number
    percentage: number
  }[]
  paymentMethodDistribution: {
    method: string
    count: number
    amount: number
  }[]
}

/**
 * 收入统计参数
 */
export interface RevenueStatsParams {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 收入统计数据
 */
export interface RevenueStatistics {
  summary: {
    totalRevenue: number
    serviceRevenue: number
    productRevenue: number
    otherRevenue: number
    refundAmount: number
    netRevenue: number
  }
  trendData: {
    date: string
    revenue: number
    serviceRevenue: number
    productRevenue: number
  }[]
  categoryBreakdown: {
    category: string
    revenue: number
    percentage: number
  }[]
  dailyComparison: {
    date: string
    revenue: number
    previousDay: number
    growth: number
  }[]
}

/**
 * 客户统计参数
 */
export interface CustomerStatsParams {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 客户统计数据
 */
export interface CustomerStatistics {
  summary: {
    totalCustomers: number
    newCustomers: number
    activeCustomers: number
    returningCustomers: number
    avgCustomerValue: number
  }
  trendData: {
    date: string
    newCustomers: number
    activeCustomers: number
    totalCustomers: number
  }[]
  customerLevelDistribution: {
    level: string
    count: number
    percentage: number
  }[]
  topCustomers: {
    customerId: number
    customerName: string
    totalOrders: number
    totalAmount: number
  }[]
}

/**
 * 商品统计参数
 */
export interface ProductStatsParams {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 商品统计数据
 */
export interface ProductStatistics {
  summary: {
    totalProducts: number
    activeProducts: number
    outOfStockProducts: number
    totalSales: number
    totalRevenue: number
  }
  topProducts: {
    productId: number
    productName: string
    salesCount: number
    revenue: number
    stock: number
  }[]
  categoryDistribution: {
    category: string
    productCount: number
    salesCount: number
    revenue: number
  }[]
  stockWarning: {
    productId: number
    productName: string
    currentStock: number
    minStock: number
  }[]
}

/**
 * 预约统计参数
 */
export interface AppointmentStatsParams {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 预约统计数据
 */
export interface AppointmentStatistics {
  summary: {
    totalAppointments: number
    completedAppointments: number
    cancelledAppointments: number
    pendingAppointments: number
    cancellationRate: number
    avgServiceDuration: number
  }
  trendData: {
    date: string
    appointmentCount: number
    completedCount: number
    cancelledCount: number
  }[]
  serviceDistribution: {
    serviceId: number
    serviceName: string
    count: number
    percentage: number
  }[]
  timeSlotDistribution: {
    timeSlot: string
    count: number
    percentage: number
  }[]
  staffPerformance: {
    staffId: number
    staffName: string
    appointmentCount: number
    completedCount: number
    avgRating: number
  }[]
}

/**
 * 评价统计参数
 */
export interface ReviewStatsParams {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 评价统计数据
 */
export interface ReviewStatistics {
  summary: {
    totalReviews: number
    averageRating: number
    fiveStarCount: number
    fourStarCount: number
    threeStarCount: number
    twoStarCount: number
    oneStarCount: number
    replyRate: number
    avgReplyTime: number
  }
  trendData: {
    date: string
    reviewCount: number
    averageRating: number
  }[]
  serviceDistribution: {
    serviceId: number
    serviceName: string
    reviewCount: number
    averageRating: number
  }[]
  recentReviews: {
    reviewId: number
    customerName: string
    serviceName: string
    rating: number
    content: string
    reviewTime: string
    replyStatus: 'replied' | 'pending'
  }[]
}

/**
 * 获取统计概览
 */
export const getStatisticsOverview = () => {
  return request.get<StatisticsOverview>('/api/merchant/statistics/overview')
}

/**
 * 获取订单统计
 */
export const getOrderStatistics = (params: OrderStatsParams) => {
  return request.get<OrderStatistics>('/api/merchant/statistics/orders', { params })
}

/**
 * 获取收入统计
 */
export const getRevenueStatistics = (params: RevenueStatsParams) => {
  return request.get<RevenueStatistics>('/api/merchant/statistics/revenue', { params })
}

/**
 * 获取客户统计
 */
export const getCustomerStatistics = (params: CustomerStatsParams) => {
  return request.get<CustomerStatistics>('/api/merchant/statistics/customers', { params })
}

/**
 * 获取商品统计
 */
export const getProductStatistics = (params: ProductStatsParams) => {
  return request.get<ProductStatistics>('/api/merchant/statistics/products', { params })
}

/**
 * 获取预约统计
 */
export const getAppointmentStatistics = (params: AppointmentStatsParams) => {
  return request.get<AppointmentStatistics>('/api/merchant/statistics/appointments', { params })
}

/**
 * 获取评价统计
 */
export const getReviewStatistics = (params: ReviewStatsParams) => {
  return request.get<ReviewStatistics>('/api/merchant/statistics/reviews', { params })
}

/**
 * 导出统计数据
 */
export const exportStatistics = (
  type: 'orders' | 'revenue' | 'customers' | 'products' | 'appointments' | 'reviews',
  params: any
) => {
  return request.get<Blob>(`/api/merchant/statistics/${type}/export`, {
    params,
    responseType: 'blob'
  })
}
