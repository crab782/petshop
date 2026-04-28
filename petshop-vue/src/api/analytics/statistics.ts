import request from '../request'

export interface DashboardStats {
  statDate: string
  totalOrders: number
  completedOrders: number
  totalRevenue: number
  actualRevenue: number
  totalUsers: number
  newUsers: number
  activeUsers: number
  conversionRate: number
  avgOrderValue: number
  serviceBookings: number
  serviceSatisfaction: number
  orderTrend: TrendDataPoint[]
  revenueTrend: TrendDataPoint[]
  topShops: TopItem[]
  topServices: TopItem[]
  topProducts: TopItem[]
  realtimeMetrics: RealtimeMetrics
}

export interface TrendDataPoint {
  date: string
  value: number
  count: number
}

export interface TopItem {
  id: number
  name: string
  value: number
  count: number
}

export interface RealtimeMetrics {
  onlineUsers: number
  pendingOrders: number
  todayRevenue: number
  todayOrders: number
  activeServices: number
}

export interface BusinessStats {
  startDate: string
  endDate: string
  metricType: string
  shopId: number
  summary: BusinessSummary
  dailyStats: DailyStats[]
  categoryStats: CategoryStats[]
  shopStats: ShopStats[]
}

export interface BusinessSummary {
  totalOrders: number
  completedOrders: number
  cancelledOrders: number
  totalRevenue: number
  actualRevenue: number
  refundAmount: number
  totalUsers: number
  newUsers: number
  activeUsers: number
  conversionRate: number
  avgOrderValue: number
  repurchaseRate: number
}

export interface DailyStats {
  date: string
  orders: number
  revenue: number
  users: number
  conversionRate: number
}

export interface CategoryStats {
  categoryId: number
  categoryName: string
  orderCount: number
  revenue: number
  percentage: number
}

export interface ShopStats {
  shopId: number
  shopName: string
  orderCount: number
  revenue: number
  avgRating: number
}

export interface UserAnalysis {
  startDate: string
  endDate: string
  summary: UserSummary
  dailyStats: DailyUserStats[]
  regionStats: RegionStats[]
  deviceStats: DeviceStats[]
  channelStats: ChannelStats[]
  hourlyActivity: HourlyActivity[]
  funnel: FunnelAnalysis
}

export interface UserSummary {
  totalUsers: number
  newUsers: number
  activeUsers: number
  returningUsers: number
  avgSessionDuration: number
  bounceRate: number
  retentionRate: number
}

export interface DailyUserStats {
  date: string
  pageViews: number
  uniqueVisitors: number
  sessions: number
  newUsers: number
  activeUsers: number
}

export interface RegionStats {
  region: string
  userCount: number
  percentage: number
}

export interface DeviceStats {
  deviceType: string
  userCount: number
  percentage: number
}

export interface ChannelStats {
  channel: string
  userCount: number
  conversionRate: number
}

export interface HourlyActivity {
  hour: number
  dayOfWeek: number
  activeCount: number
}

export interface FunnelAnalysis {
  funnelName: string
  steps: FunnelStep[]
}

export interface FunnelStep {
  stepName: string
  stepOrder: number
  userCount: number
  conversionRate: number
  dropOffRate: number
}

export interface ServiceAnalysis {
  startDate: string
  endDate: string
  shopId: number
  categoryId: number
  summary: ServiceSummary
  dailyStats: DailyServiceStats[]
  topServices: ServiceRanking[]
  categoryStats: CategoryServiceStats[]
  timeSlotStats: TimeSlotStats[]
  technicianStats: TechnicianStats[]
}

export interface ServiceSummary {
  totalBookings: number
  completedBookings: number
  cancelledBookings: number
  noShowBookings: number
  totalRevenue: number
  avgRating: number
  customerSatisfaction: number
  onTimeRate: number
  avgDuration: number
}

export interface DailyServiceStats {
  date: string
  bookings: number
  completed: number
  revenue: number
  avgRating: number
}

export interface ServiceRanking {
  serviceId: number
  serviceName: string
  bookingCount: number
  revenue: number
  avgRating: number
  satisfaction: number
}

export interface CategoryServiceStats {
  categoryId: number
  categoryName: string
  serviceCount: number
  bookingCount: number
  revenue: number
}

export interface TimeSlotStats {
  timeSlot: string
  bookingCount: number
  avgWaitTime: number
}

export interface TechnicianStats {
  technicianId: number
  technicianName: string
  serviceCount: number
  revenue: number
  avgRating: number
  commission: number
}

export function getDashboardStats(startDate?: string, endDate?: string) {
  return request.get<DashboardStats>('/api/analytics/dashboard', {
    params: { startDate, endDate }
  })
}

export function getRealtimeMetrics() {
  return request.get<RealtimeMetrics>('/api/analytics/realtime')
}

export function getBusinessStats(startDate: string, endDate: string, metricType?: string, shopId?: number) {
  return request.get<BusinessStats>('/api/analytics/business', {
    params: { startDate, endDate, metricType, shopId }
  })
}

export function getUserAnalysis(startDate: string, endDate: string) {
  return request.get<UserAnalysis>('/api/analytics/user', {
    params: { startDate, endDate }
  })
}

export function getServiceAnalysis(startDate: string, endDate: string, shopId?: number, categoryId?: number) {
  return request.get<ServiceAnalysis>('/api/analytics/service', {
    params: { startDate, endDate, shopId, categoryId }
  })
}

export function refreshDailyStats(date: string) {
  return request.post('/api/analytics/refresh/daily', null, {
    params: { date }
  })
}

export function refreshHourlyStats() {
  return request.post('/api/analytics/refresh/hourly')
}
