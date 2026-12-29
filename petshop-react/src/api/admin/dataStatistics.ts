/**
 * 平台端数据统计 API 调用模块
 */
import request from '../request'

/**
 * 概览数据类型
 */
export interface OverviewData {
  totalRevenue: number
  totalOrders: number
  totalUsers: number
  totalShops: number
  totalProducts: number
  revenueGrowth: number
  ordersGrowth: number
  usersGrowth: number
  shopsGrowth: number
  productsGrowth: number
  updateTime: string
}

/**
 * 营收统计数据类型
 */
export interface RevenueTrendData {
  date: string
  serviceRevenue: number
  productRevenue: number
  totalRevenue: number
}

export interface RevenueComposition {
  serviceRevenue: number
  productRevenue: number
  serviceRate: number
  productRate: number
}

/**
 * 订单统计数据类型
 */
export interface OrderTrendData {
  date: string
  serviceOrders: number
  productOrders: number
  totalOrders: number
}

export interface OrderStatusDistribution {
  pending: number
  paid: number
  shipped: number
  completed: number
  cancelled: number
}

/**
 * 用户统计数据类型
 */
export interface UserTrendData {
  date: string
  newUsers: number
  activeUsers: number
}

export interface UserActiveData {
  dau: number
  wau: number
  mau: number
}

export interface UserRetentionData {
  day1: number
  day3: number
  day7: number
  day14: number
  day30: number
}

export interface UserDistribution {
  region: Array<{ name: string; value: number }>
  age: Array<{ name: string; value: number }>
  gender: Array<{ name: string; value: number }>
}

/**
 * 店铺统计数据类型
 */
export interface ShopTrendData {
  date: string
  newShops: number
  activeShops: number
}

export interface ShopStatusDistribution {
  operating: number
  resting: number
  closed: number
}

export interface ShopRegionDistribution {
  region: string
  count: number
}

/**
 * 商品统计数据类型
 */
export interface ProductTrendData {
  date: string
  newProducts: number
  activeProducts: number
}

export interface ProductCategoryDistribution {
  category: string
  count: number
  rate: number
}

export interface ProductSalesRank {
  id: number
  name: string
  merchantName: string
  sales: number
  revenue: number
}

export interface ProductStatusDistribution {
  active: number
  inactive: number
  outOfStock: number
}

/**
 * 数据预警数据类型
 */
export interface WarningData {
  id: number
  type: string
  level: 'low' | 'medium' | 'high' | 'critical'
  title: string
  content: string
  status: 'pending' | 'processing' | 'resolved'
  createTime: string
  resolveTime?: string
  resolveNote?: string
}

export interface WarningRule {
  id: number
  name: string
  type: string
  metric: string
  threshold: number
  operator: '>' | '<' | '>=' | '<=' | '=='
  level: 'low' | 'medium' | 'high' | 'critical'
  enabled: boolean
}

export interface WarningStats {
  total: number
  pending: number
  processing: number
  resolved: number
  today: number
}

/**
 * 时间维度枚举
 */
export type TimeDimension = 'day' | 'week' | 'month' | 'year'

/**
 * 获取概览数据
 */
export function getOverviewData() {
  return request<OverviewData>({
    url: '/api/admin/statistics/overview',
    method: 'get'
  })
}

/**
 * 获取营收趋势数据
 */
export function getRevenueTrend(params: {
  startDate: string
  endDate: string
  dimension: TimeDimension
}) {
  return request<RevenueTrendData[]>({
    url: '/api/admin/statistics/revenue/trend',
    method: 'get',
    params
  })
}

/**
 * 获取营收构成数据
 */
export function getRevenueComposition(params: {
  startDate: string
  endDate: string
}) {
  return request<RevenueComposition>({
    url: '/api/admin/statistics/revenue/composition',
    method: 'get',
    params
  })
}

/**
 * 导出营收数据
 */
export function exportRevenueData(params: {
  startDate: string
  endDate: string
  dimension: TimeDimension
}) {
  return request({
    url: '/api/admin/statistics/revenue/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 获取订单趋势数据
 */
export function getOrderTrend(params: {
  startDate: string
  endDate: string
  dimension: TimeDimension
  type?: 'service' | 'product' | 'all'
}) {
  return request<OrderTrendData[]>({
    url: '/api/admin/statistics/orders/trend',
    method: 'get',
    params
  })
}

/**
 * 获取订单状态分布
 */
export function getOrderStatusDistribution(params?: {
  startDate?: string
  endDate?: string
}) {
  return request<OrderStatusDistribution>({
    url: '/api/admin/statistics/orders/status-distribution',
    method: 'get',
    params
  })
}

/**
 * 导出订单数据
 */
export function exportOrderData(params: {
  startDate: string
  endDate: string
  dimension: TimeDimension
  type?: 'service' | 'product' | 'all'
}) {
  return request({
    url: '/api/admin/statistics/orders/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 获取用户趋势数据
 */
export function getUserTrend(params: {
  startDate: string
  endDate: string
}) {
  return request<UserTrendData[]>({
    url: '/api/admin/statistics/users/trend',
    method: 'get',
    params
  })
}

/**
 * 获取用户活跃数据
 */
export function getUserActiveData(params?: {
  date?: string
}) {
  return request<UserActiveData>({
    url: '/api/admin/statistics/users/active',
    method: 'get',
    params
  })
}

/**
 * 获取用户留存率数据
 */
export function getUserRetentionData(params: {
  startDate: string
  endDate: string
}) {
  return request<UserRetentionData>({
    url: '/api/admin/statistics/users/retention',
    method: 'get',
    params
  })
}

/**
 * 获取用户分布数据
 */
export function getUserDistribution(params?: {
  type?: 'region' | 'age' | 'gender' | 'all'
}) {
  return request<UserDistribution>({
    url: '/api/admin/statistics/users/distribution',
    method: 'get',
    params
  })
}

/**
 * 导出用户数据
 */
export function exportUserData(params: {
  startDate: string
  endDate: string
}) {
  return request({
    url: '/api/admin/statistics/users/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 获取店铺趋势数据
 */
export function getShopTrend(params: {
  startDate: string
  endDate: string
}) {
  return request<ShopTrendData[]>({
    url: '/api/admin/statistics/shops/trend',
    method: 'get',
    params
  })
}

/**
 * 获取店铺状态分布
 */
export function getShopStatusDistribution() {
  return request<ShopStatusDistribution>({
    url: '/api/admin/statistics/shops/status-distribution',
    method: 'get'
  })
}

/**
 * 获取店铺地区分布
 */
export function getShopRegionDistribution() {
  return request<ShopRegionDistribution[]>({
    url: '/api/admin/statistics/shops/region-distribution',
    method: 'get'
  })
}

/**
 * 导出店铺数据
 */
export function exportShopData(params: {
  startDate: string
  endDate: string
}) {
  return request({
    url: '/api/admin/statistics/shops/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 获取商品趋势数据
 */
export function getProductTrend(params: {
  startDate: string
  endDate: string
}) {
  return request<ProductTrendData[]>({
    url: '/api/admin/statistics/products/trend',
    method: 'get',
    params
  })
}

/**
 * 获取商品类目分布
 */
export function getProductCategoryDistribution() {
  return request<ProductCategoryDistribution[]>({
    url: '/api/admin/statistics/products/category-distribution',
    method: 'get'
  })
}

/**
 * 获取商品销量排行
 */
export function getProductSalesRank(params?: {
  limit?: number
  type?: 'sales' | 'revenue'
}) {
  return request<ProductSalesRank[]>({
    url: '/api/admin/statistics/products/sales-rank',
    method: 'get',
    params
  })
}

/**
 * 获取商品状态分布
 */
export function getProductStatusDistribution() {
  return request<ProductStatusDistribution>({
    url: '/api/admin/statistics/products/status-distribution',
    method: 'get'
  })
}

/**
 * 导出商品数据
 */
export function exportProductData(params: {
  startDate: string
  endDate: string
}) {
  return request({
    url: '/api/admin/statistics/products/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

/**
 * 获取预警列表
 */
export function getWarningList(params?: {
  page?: number
  pageSize?: number
  level?: string
  type?: string
  status?: string
}) {
  return request<{
    total: number
    list: WarningData[]
  }>({
    url: '/api/admin/statistics/warnings',
    method: 'get',
    params
  })
}

/**
 * 获取预警统计
 */
export function getWarningStats() {
  return request<WarningStats>({
    url: '/api/admin/statistics/warnings/stats',
    method: 'get'
  })
}

/**
 * 处理预警
 */
export function processWarning(id: number, note: string) {
  return request({
    url: `/api/admin/statistics/warnings/${id}/process`,
    method: 'post',
    data: { note }
  })
}

/**
 * 获取预警规则列表
 */
export function getWarningRules() {
  return request<WarningRule[]>({
    url: '/api/admin/statistics/warnings/rules',
    method: 'get'
  })
}

/**
 * 创建预警规则
 */
export function createWarningRule(data: Partial<WarningRule>) {
  return request({
    url: '/api/admin/statistics/warnings/rules',
    method: 'post',
    data
  })
}

/**
 * 更新预警规则
 */
export function updateWarningRule(id: number, data: Partial<WarningRule>) {
  return request({
    url: `/api/admin/statistics/warnings/rules/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除预警规则
 */
export function deleteWarningRule(id: number) {
  return request({
    url: `/api/admin/statistics/warnings/rules/${id}`,
    method: 'delete'
  })
}

/**
 * 切换预警规则状态
 */
export function toggleWarningRule(id: number, enabled: boolean) {
  return request({
    url: `/api/admin/statistics/warnings/rules/${id}/toggle`,
    method: 'put',
    data: { enabled }
  })
}

/**
 * 获取收入来源分布
 */
export function getRevenueSourceDistribution(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/revenue/source-distribution',
    method: 'get',
    params
  })
}

/**
 * 获取退款统计
 */
export function getRefundStatistics(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/refund/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取收入详情
 */
export function getRevenueDetails(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/revenue/details',
    method: 'get',
    params
  })
}

/**
 * 获取用户增长趋势
 */
export function getUserGrowthTrend(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/users/growth-trend',
    method: 'get',
    params
  })
}

/**
 * 获取订单类型分布
 */
export function getOrderTypeDistribution(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/orders/type-distribution',
    method: 'get',
    params
  })
}

/**
 * 获取支付方式分布
 */
export function getPaymentMethodDistribution(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/orders/payment-method-distribution',
    method: 'get',
    params
  })
}

/**
 * 获取最近订单
 */
export function getRecentOrders(params?: { limit?: number }) {
  return request({
    url: '/api/admin/statistics/orders/recent',
    method: 'get',
    params
  })
}

/**
 * 获取用户活动分析
 */
export function getUserActivityAnalysis(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/users/activity-analysis',
    method: 'get',
    params
  })
}

/**
 * 获取用户来源渠道
 */
export function getUserSourceChannels(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/users/source-channels',
    method: 'get',
    params
  })
}

/**
 * 获取用户留存
 */
export function getUserRetention(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/users/retention',
    method: 'get',
    params
  })
}

/**
 * 获取用户人口统计
 */
export function getUserDemographics(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/users/demographics',
    method: 'get',
    params
  })
}

/**
 * 获取活跃用户
 */
export function getActiveUsers(params?: { startDate?: string; endDate?: string }) {
  return request({
    url: '/api/admin/statistics/users/active',
    method: 'get',
    params
  })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type OrderTypeDistribution = any
export type PaymentMethodDistribution = any
export type OrderInfo = any
export type RevenueSourceDistribution = any
export type RefundStatistics = any
export type RevenueDetail = any
export type UserActivityData = any
export type UserChannelData = any
export type UserDemographicsData = any
export type UserInfo = any
export type UserStats = any
