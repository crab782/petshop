import { get, post } from '@/utils/request'

/**
 * 数据概览接口响应
 */
export interface OverviewData {
  /** 总用户数 */
  totalUsers: number
  /** 总商家数 */
  totalMerchants: number
  /** 总订单数 */
  totalOrders: number
  /** 总营收 */
  totalRevenue: number
  /** 日活用户数 */
  dailyActiveUsers: number
  /** 月活用户数 */
  monthlyActiveUsers: number
  /** 新增用户数（今日） */
  newUsersToday: number
  /** 新增商家数（今日） */
  newMerchantsToday: number
  /** 新增订单数（今日） */
  newOrdersToday: number
  /** 新增营收（今日） */
  newRevenueToday: number
  /** 用户增长率 */
  userGrowthRate: number
  /** 商家增长率 */
  merchantGrowthRate: number
  /** 订单增长率 */
  orderGrowthRate: number
  /** 营收增长率 */
  revenueGrowthRate: number
}

/**
 * 用户统计参数
 */
export interface UserStatsParams {
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 时间维度：day/week/month */
  dimension?: string
}

/**
 * 用户统计数据
 */
export interface UserStatsData {
  /** 总用户数 */
  totalUsers: number
  /** 新增用户数 */
  newUserCount: number
  /** 活跃用户数 */
  activeUserCount: number
  /** 用户增长率 */
  growthRate: number
  /** 用户趋势数据 */
  trendData: Array<{
    date: string
    count: number
    newUserCount: number
  }>
  /** 用户来源分布 */
  sourceDistribution: Array<{
    source: string
    count: number
    percentage: number
  }>
  /** 用户地域分布 */
  regionDistribution: Array<{
    region: string
    count: number
    percentage: number
  }>
}

/**
 * 商家统计参数
 */
export interface MerchantStatsParams {
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 时间维度：day/week/month */
  dimension?: string
}

/**
 * 商家统计数据
 */
export interface MerchantStatsData {
  /** 总商家数 */
  totalMerchants: number
  /** 新增商家数 */
  newMerchantCount: number
  /** 活跃商家数 */
  activeMerchantCount: number
  /** 商家增长率 */
  growthRate: number
  /** 商家趋势数据 */
  trendData: Array<{
    date: string
    count: number
    newMerchantCount: number
  }>
  /** 商家类型分布 */
  typeDistribution: Array<{
    type: string
    count: number
    percentage: number
  }>
  /** 商家等级分布 */
  levelDistribution: Array<{
    level: string
    count: number
    percentage: number
  }>
}

/**
 * 订单统计参数
 */
export interface OrderStatsParams {
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 时间维度：day/week/month */
  dimension?: string
}

/**
 * 订单统计数据
 */
export interface OrderStatsData {
  /** 总订单数 */
  totalOrders: number
  /** 新增订单数 */
  newOrderCount: number
  /** 完成订单数 */
  completedOrderCount: number
  /** 取消订单数 */
  cancelledOrderCount: number
  /** 订单完成率 */
  completionRate: number
  /** 订单趋势数据 */
  trendData: Array<{
    date: string
    count: number
    completedCount: number
    cancelledCount: number
  }>
  /** 订单类型分布 */
  typeDistribution: Array<{
    type: string
    count: number
    percentage: number
  }>
  /** 订单状态分布 */
  statusDistribution: Array<{
    status: string
    count: number
    percentage: number
  }>
}

/**
 * 营收统计参数
 */
export interface RevenueStatsParams {
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 时间维度：day/week/month */
  dimension?: string
}

/**
 * 营收统计数据
 */
export interface RevenueStatsData {
  /** 总营收 */
  totalRevenue: number
  /** 新增营收 */
  newRevenue: number
  /** 营收增长率 */
  growthRate: number
  /** 平均订单价值 */
  avgOrderValue: number
  /** 营收趋势数据 */
  trendData: Array<{
    date: string
    revenue: number
    orderCount: number
  }>
  /** 收入来源分布 */
  sourceDistribution: Array<{
    source: string
    amount: number
    percentage: number
  }>
  /** 热门服务收入排行 */
  serviceRevenueRanking: Array<{
    serviceName: string
    revenue: number
    orderCount: number
  }>
}

/**
 * 获取数据概览
 */
export function getOverview() {
  return get<OverviewData>('/api/admin/bi/overview')
}

/**
 * 获取用户统计
 */
export function getUserStats(params?: UserStatsParams) {
  return get<UserStatsData>('/api/admin/bi/users', params)
}

/**
 * 获取商家统计
 */
export function getMerchantStats(params?: MerchantStatsParams) {
  return get<MerchantStatsData>('/api/admin/bi/merchants', params)
}

/**
 * 获取订单统计
 */
export function getOrderStats(params?: OrderStatsParams) {
  return get<OrderStatsData>('/api/admin/bi/orders', params)
}

/**
 * 获取营收统计
 */
export function getRevenueStats(params?: RevenueStatsParams) {
  return get<RevenueStatsData>('/api/admin/bi/revenue', params)
}
