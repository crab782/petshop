import request from '../request'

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
  let startDate = query.startDate;
  let endDate = query.endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (query.type) {
      case 'today':
        startDate = now.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        startDate = weekStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = monthStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        startDate = yearStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<RevenueStats>('/api/merchant/revenue-stats', { params: { startDate, endDate } })
}

export const exportRevenueStats = (query: RevenueQuery) => {
  let startDate = query.startDate;
  let endDate = query.endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (query.type) {
      case 'today':
        startDate = now.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        startDate = weekStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = monthStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        startDate = yearStart.toISOString().split('T')[0];
        endDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<Blob>('/api/merchant/revenue-stats/export', {
    params: { startDate, endDate },
    responseType: 'blob'
  })
}

export interface OrderStats {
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

export const getMerchantOrderStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<OrderStats>('/api/merchant/order-stats', { params: { startDate: actualStartDate, endDate: actualEndDate } })
}

export const exportOrderStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<Blob>('/api/merchant/order-stats/export', {
    params: { startDate: actualStartDate, endDate: actualEndDate },
    responseType: 'blob'
  })
}

export interface UserStats {
  totalUsers: number
  newUsers: number
  activeUsers: number
  returningUsers: number
  growthRate?: number
  trendData: { date: string; count: number }[]
  ageDistribution: { name: string; value: number }[]
  genderDistribution: { name: string; value: number }[]
  petTypeDistribution: { name: string; value: number }[]
  activityData: { date: string; activeCount: number; visitCount: number }[]
}

export const getMerchantUserStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<UserStats>('/api/merchant/user-stats', { params: { startDate: actualStartDate, endDate: actualEndDate } })
}

export const exportUserStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<Blob>('/api/merchant/user-stats/export', {
    params: { startDate: actualStartDate, endDate: actualEndDate },
    responseType: 'blob'
  })
}

export interface ServiceStats {
  totalServices: number
  enabledServices: number
  disabledServices: number
  totalBookings: number
  avgRating: number
  serviceList: ServiceStatItem[]
  technicianList: TechnicianStatItem[]
  satisfactionData: { date: string; rating: number }[]
}

export interface ServiceStatItem {
  id: number
  name: string
  category?: string
  bookingCount: number
  revenue: number
  rating: number
  status: 'enabled' | 'disabled'
}

export interface TechnicianStatItem {
  id: number
  name: string
  serviceCount: number
  revenue: number
  rating: number
  workingHours: number
}

export const getMerchantServiceStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<ServiceStats>('/api/merchant/service-stats', { params: { startDate: actualStartDate, endDate: actualEndDate } })
}

export const exportServiceStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<Blob>('/api/merchant/service-stats/export', {
    params: { startDate: actualStartDate, endDate: actualEndDate },
    responseType: 'blob'
  })
}

export interface ProductStats {
  totalProducts: number
  enabledProducts: number
  disabledProducts: number
  totalSales: number
  totalRevenue: number
  productList: ProductStatItem[]
  salesTrendData: { date: string; count: number; revenue: number }[]
  categoryData: { name: string; value: number }[]
  warningList: ProductWarningItem[]
}

export interface ProductStatItem {
  id: number
  name: string
  category?: string
  salesCount: number
  revenue: number
  stock: number
  status: 'enabled' | 'disabled'
}

export interface ProductWarningItem {
  productId: number
  productName: string
  currentStock: number
  minStock: number
  warningType: 'shortage' | 'overstock' | 'expiry'
  warningLevel: 'low' | 'medium' | 'high'
}

export const getMerchantProductStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<ProductStats>('/api/merchant/product-stats', { params: { startDate: actualStartDate, endDate: actualEndDate } })
}

export const exportProductStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<Blob>('/api/merchant/product-stats/export', {
    params: { startDate: actualStartDate, endDate: actualEndDate },
    responseType: 'blob'
  })
}

export interface WarningStats {
  totalWarnings: number
  pendingWarnings: number
  processedWarnings: number
  warningList: WarningItem[]
  warningTrendData: { date: string; count: number }[]
  typeDistribution: { name: string; value: number }[]
  levelDistribution: { name: string; value: number }[]
}

export interface WarningItem {
  id: number
  warningType: 'inventory' | 'order' | 'service' | 'product' | 'customer' | 'finance'
  warningLevel: 'low' | 'medium' | 'high' | 'critical'
  title: string
  description: string
  relatedId?: number
  relatedType?: string
  status: 'pending' | 'processing' | 'processed' | 'ignored'
  createdAt: string
  processedAt?: string
  processedBy?: number
  processedByName?: string
  remarks?: string
}

export const getMerchantWarningStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<WarningStats>('/api/merchant/warning-stats', { params: { startDate: actualStartDate, endDate: actualEndDate } })
}

export const processWarning = (id: number, remarks?: string) => {
  return request.put<WarningItem>(`/api/merchant/warnings/${id}/process`, { remarks })
}

export const ignoreWarning = (id: number, reason?: string) => {
  return request.put<WarningItem>(`/api/merchant/warnings/${id}/ignore`, { reason })
}

export const exportWarningStats = (timeRange: string, startDate?: string, endDate?: string) => {
  let actualStartDate = startDate;
  let actualEndDate = endDate;

  if (!startDate || !endDate) {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        actualStartDate = now.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        actualStartDate = weekStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        actualStartDate = monthStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
      case 'year': {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        actualStartDate = yearStart.toISOString().split('T')[0];
        actualEndDate = now.toISOString().split('T')[0];
        break;
      }
    }
  }

  return request.get<Blob>('/api/merchant/warning-stats/export', {
    params: { startDate: actualStartDate, endDate: actualEndDate },
    responseType: 'blob'
  })
}
