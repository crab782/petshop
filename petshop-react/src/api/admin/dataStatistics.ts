import request from '../request'

export interface OverviewData {
  totalUsers: number
  todayNewUsers: number
  totalMerchants: number
  pendingMerchants: number
  todayOrders: number
  todayServiceOrders: number
  todayProductOrders: number
  monthRevenue: number
  monthServiceRevenue: number
  monthProductRevenue: number
  totalOrders: number
  totalReviews: number
  averageRating: number
  activeMerchants: number
  activeUsers: number
}

export interface RevenueStats {
  totalRevenue: number
  serviceRevenue: number
  productRevenue: number
  totalOrders: number
  serviceOrderCount: number
  productOrderCount: number
  averageOrderValue: number
  growthRate: number
  dailyRevenue: Record<string, number>
  weeklyStats: Array<{ week: string; revenue: number; orderCount: number }>
  monthlyStats: Array<{ month: string; revenue: number; orderCount: number }>
  composition: { servicePercentage: number; productPercentage: number }
}

export interface OrderStats {
  totalOrders: number
  serviceOrderCount: number
  productOrderCount: number
  pendingOrders: number
  completedOrders: number
  cancelledOrders: number
  completionRate: number
  cancellationRate: number
  statusDistribution: Record<string, number>
  typeDistribution: Record<string, number>
  dailyOrders: Record<string, number>
  hourlyDistribution: Record<string, number>
}

export interface UserGrowthStatsItem {
  date: string
  newUsers: number
  activeUsers: number
  retentionRate: number
}

export interface UserStats {
  totalUsers: number
  todayNewUsers: number
  weekNewUsers: number
  monthNewUsers: number
  activeUsers: number
  monthlyActiveUsers: number
  retentionRate: number
  dailyRetentionRate: number
  weeklyRetentionRate: number
  monthlyRetentionRate: number
  newUserTrend: Record<string, number>
  activeUserTrend: Record<string, number>
  growthStats: UserGrowthStatsItem[]
}

export interface ShopGrowthStatsItem {
  date: string
  newShops: number
  approvedShops: number
}

export interface ShopStats {
  totalShops: number
  approvedShops: number
  pendingShops: number
  rejectedShops: number
  todayNewShops: number
  weekNewShops: number
  monthNewShops: number
  activeShops: number
  statusDistribution: Record<string, number>
  regionDistribution: Record<string, number>
  growthStats: ShopGrowthStatsItem[]
  ratingStats: { averageRating: number; ratingDistribution: Record<string, number> }
}

export interface ProductRankingItem {
  productId: number
  productName: string
  merchantId?: number
  merchantName?: string
  sales: number
  revenue: number
}

export interface ProductGrowthStatsItem {
  date: string
  newProducts: number
  onSaleProducts: number
}

export interface ProductStats {
  totalProducts: number
  onSaleProducts: number
  offSaleProducts: number
  lowStockProducts: number
  todayNewProducts: number
  weekNewProducts: number
  monthNewProducts: number
  categoryDistribution: Record<string, number>
  priceRangeDistribution: Record<string, number>
  topSalesProducts: ProductRankingItem[]
  topRevenueProducts: ProductRankingItem[]
  growthStats: ProductGrowthStatsItem[]
}

export interface DataExportRequest {
  exportType: string
  startDate?: string
  endDate?: string
  format?: string
  merchantId?: number
  fields?: string[]
}

export interface DataExportResponse {
  fileUrl: string
  fileName: string
  fileSize: number
  status: string
  errorMessage?: string
  exportTime: string
}

export interface WarningData {
  id: number
  warningType: string
  level: string
  title: string
  content: string
  dataValue?: string
  threshold?: string
  triggeredAt?: string
  status: string
  handler?: string
  handledAt?: string
  handleRemark?: string
  createdAt?: string
}

export interface WarningRule {
  id: number
  ruleType?: string
  ruleName: string
  description?: string
  metric?: string
  operator?: string
  threshold?: string
  level?: string
  enabled?: boolean
  checkFrequency?: string
  notificationMethods?: string[]
  receivers?: string[]
  lastCheckTime?: string
  updatedAt?: string
}

export interface DateRangeParams {
  startDate: string
  endDate: string
}

export const getOverviewData = () =>
  request.get<OverviewData>('/api/admin/data/overview')

export const getRevenueStats = (params: DateRangeParams) =>
  request.get<RevenueStats>('/api/admin/data/revenue', { params })

export const getOrderStats = (params: DateRangeParams) =>
  request.get<OrderStats>('/api/admin/data/orders', { params })

export const getUserStats = (params: DateRangeParams) =>
  request.get<UserStats>('/api/admin/data/users', { params })

export const getShopStats = (params: DateRangeParams) =>
  request.get<ShopStats>('/api/admin/data/shops', { params })

export const getProductStats = (params: DateRangeParams) =>
  request.get<ProductStats>('/api/admin/data/products', { params })

export const exportData = (data: DataExportRequest) =>
  request.post<DataExportResponse>('/api/admin/data/export', data)

export const getWarningList = (params?: { status?: string; level?: string }) =>
  request.get<WarningData[]>('/api/admin/data/warnings', { params })

export const handleWarning = (id: number, handler: string, remark?: string) =>
  request.put<boolean>(`/api/admin/data/warnings/${id}/handle`, undefined, {
    params: { handler, remark },
  })

export const getWarningRules = () =>
  request.get<WarningRule[]>('/api/admin/data/warnings/rules')

export const updateWarningRule = (data: WarningRule) =>
  request.put<boolean>('/api/admin/data/warnings/rules', data)

export type WarningCheckType = 'revenue' | 'orders' | 'users' | 'shops' | 'products'

export const triggerWarningCheck = (type: WarningCheckType) =>
  request.post(`/api/admin/data/check/${type}`)
