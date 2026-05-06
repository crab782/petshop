import request from '@/utils/request'

/**
 * 营收统计接口
 */
export interface RevenueStats {
  totalRevenue: number
  serviceRevenue: number
  productRevenue: number
  orderCount: number
  avgOrderValue: number
  growthRate: number
  dailyRevenue: Array<{
    date: string
    serviceAmount: number
    productAmount: number
    totalAmount: number
  }>
  topServices: Array<{
    name: string
    count: number
    revenue: number
  }>
  topProducts: Array<{
    name: string
    count: number
    revenue: number
  }>
}

/**
 * 营收查询参数接口
 */
export interface RevenueQuery {
  type: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 预约统计接口
 */
export interface AppointmentStats {
  totalCount: number
  pendingCount: number
  completedCount: number
  cancelledCount: number
  growthRate: number
  trendData: Array<{
    date: string
    count: number
  }>
  sourceData: Array<{
    name: string
    value: number
  }>
  hourData: Array<{
    hour: number
    count: number
  }>
  hotServices: Array<{
    name: string
    count: number
  }>
}

/**
 * 预约统计查询参数接口
 */
export interface AppointmentStatsQuery {
  timeRange: 'today' | 'week' | 'month' | 'year' | 'custom'
  startDate?: string
  endDate?: string
}

/**
 * 服务统计接口
 */
export interface ServiceStats {
  totalServices: number
  completedServices: number
  totalRevenue: number
  avgRating: number
  serviceCategories: Array<{
    name: string
    count: number
    revenue: number
  }>
  technicianRanking: Array<{
    name: string
    count: number
    revenue: number
    rating: number
  }>
}

/**
 * 客户统计接口
 */
export interface CustomerStatsData {
  totalCustomers: number
  newCustomers: number
  activeCustomers: number
  totalConsumption: number
  avgConsumption: number
  levelDistribution: Array<{
    level: string
    levelName: string
    count: number
  }>
  consumptionDistribution: Array<{
    range: string
    count: number
  }>
}

/**
 * 获取营收统计
 * @param query 查询参数
 * @returns 营收统计数据
 */
export const getRevenueStats = (query: RevenueQuery) => {
  return request<RevenueStats>({
    url: '/api/merchant/stats/revenue',
    method: 'GET',
    data: query
  })
}

/**
 * 获取预约统计
 * @param query 查询参数
 * @returns 预约统计数据
 */
export const getAppointmentStats = (query: AppointmentStatsQuery) => {
  return request<AppointmentStats>({
    url: '/api/merchant/stats/appointment',
    method: 'GET',
    data: query
  })
}

/**
 * 获取服务统计
 * @param query 查询参数
 * @returns 服务统计数据
 */
export const getServiceStats = (query?: RevenueQuery) => {
  return request<ServiceStats>({
    url: '/api/merchant/stats/service',
    method: 'GET',
    data: query
  })
}

/**
 * 获取客户统计
 * @returns 客户统计数据
 */
export const getCustomerStatsData = () => {
  return request<CustomerStatsData>({
    url: '/api/merchant/stats/customer',
    method: 'GET'
  })
}
