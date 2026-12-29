import { create } from 'zustand'
import type {
  KeyMetrics,
  TrendAnalysis,
  RankingItem,
  AlertInfo,
} from '../../api/bi/dashboard'
import {
  getKeyMetrics,
  getRevenueTrend,
  getOrderTrend,
  getUserTrend,
  getServiceRanking,
  getProductRanking,
  getMerchantRanking,
  getAlerts,
  getAlertStatistics,
  getRealtimeData,
} from '../../api/bi/dashboard'

export interface RealtimeData {
  currentOnlineUsers: number
  currentOrders: number
  currentRevenue: number
  pendingAppointments: number
  lastUpdated: string
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'area'
  title: string
  visible: boolean
}

export interface BiDashboardState {
  loading: boolean
  metricsLoading: boolean
  keyMetrics: KeyMetrics | null
  realtimeData: RealtimeData | null
  revenueTrend: TrendAnalysis | null
  orderTrend: TrendAnalysis | null
  userTrend: TrendAnalysis | null
  serviceRanking: RankingItem[]
  productRanking: RankingItem[]
  merchantRanking: RankingItem[]
  alerts: AlertInfo[]
  alertStatistics: { totalAlerts: number; activeAlerts: number; criticalAlerts: number } | null
  chartConfigs: Record<string, ChartConfig>
  dateRange: [string, string]
  autoRefreshEnabled: boolean
  autoRefreshInterval: number
  loadKeyMetrics: () => Promise<void>
  loadRevenueTrend: () => Promise<void>
  loadOrderTrend: () => Promise<void>
  loadUserTrend: () => Promise<void>
  loadServiceRanking: (sortBy?: 'revenue' | 'appointments') => Promise<void>
  loadProductRanking: (sortBy?: 'sales' | 'revenue') => Promise<void>
  loadMerchantRanking: (sortBy?: 'revenue' | 'orders' | 'rating') => Promise<void>
  loadAlerts: () => Promise<void>
  loadRealtimeData: () => Promise<void>
  loadAllData: () => Promise<void>
  startAutoRefresh: () => void
  stopAutoRefresh: () => void
  toggleAutoRefresh: () => void
  setDateRange: (range: [string, string]) => void
  updateChartConfig: (key: string, config: Partial<ChartConfig>) => void
  toggleChartVisibility: (key: string) => void
  acknowledgeAlert: (alertId: number) => Promise<void>
  clearData: () => void
}

let refreshTimer: number | null = null

/** 对应 Pinia useBiDashboardStore('biDashboard')，保留自动刷新定时器逻辑 */
export const useBiDashboardStore = create<BiDashboardState>()((set, get) => ({
  loading: false,
  metricsLoading: false,
  keyMetrics: null,
  realtimeData: null,
  revenueTrend: null,
  orderTrend: null,
  userTrend: null,
  serviceRanking: [],
  productRanking: [],
  merchantRanking: [],
  alerts: [],
  alertStatistics: null,
  chartConfigs: {
    revenue: { type: 'line', title: '营收趋势', visible: true },
    order: { type: 'bar', title: '订单趋势', visible: true },
    user: { type: 'line', title: '用户趋势', visible: true },
  },
  dateRange: [
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    new Date().toISOString().split('T')[0],
  ],
  autoRefreshEnabled: true,
  autoRefreshInterval: 30000,

  loadKeyMetrics: async () => {
    try {
      set({ metricsLoading: true })
      const [startDate, endDate] = get().dateRange
      const data = await getKeyMetrics({ startDate, endDate, comparePeriod: true })
      set({ keyMetrics: data })
    } catch (error) {
      console.error('加载关键指标失败:', error)
      throw error
    } finally {
      set({ metricsLoading: false })
    }
  },
  loadRevenueTrend: async () => {
    try {
      const [startDate, endDate] = get().dateRange
      const data = await getRevenueTrend({ startDate, endDate, timeUnit: 'day' })
      set({ revenueTrend: data.totalRevenue })
    } catch (error) {
      console.error('加载营收趋势失败:', error)
      throw error
    }
  },
  loadOrderTrend: async () => {
    try {
      const [startDate, endDate] = get().dateRange
      const data = await getOrderTrend({ startDate, endDate, timeUnit: 'day' })
      set({ orderTrend: data.totalOrders })
    } catch (error) {
      console.error('加载订单趋势失败:', error)
      throw error
    }
  },
  loadUserTrend: async () => {
    try {
      const [startDate, endDate] = get().dateRange
      const data = await getUserTrend({ startDate, endDate, timeUnit: 'day' })
      set({ userTrend: data.totalUsers })
    } catch (error) {
      console.error('加载用户趋势失败:', error)
      throw error
    }
  },
  loadServiceRanking: async (sortBy = 'revenue') => {
    try {
      const [startDate, endDate] = get().dateRange
      const data = await getServiceRanking({ startDate, endDate, limit: 10, sortBy })
      set({ serviceRanking: data })
    } catch (error) {
      console.error('加载服务排行榜失败:', error)
      throw error
    }
  },
  loadProductRanking: async (sortBy = 'sales') => {
    try {
      const [startDate, endDate] = get().dateRange
      const data = await getProductRanking({ startDate, endDate, limit: 10, sortBy })
      set({ productRanking: data })
    } catch (error) {
      console.error('加载商品排行榜失败:', error)
      throw error
    }
  },
  loadMerchantRanking: async (sortBy = 'revenue') => {
    try {
      const [startDate, endDate] = get().dateRange
      const data = await getMerchantRanking({ startDate, endDate, limit: 10, sortBy })
      set({ merchantRanking: data })
    } catch (error) {
      console.error('加载商家排行榜失败:', error)
      throw error
    }
  },
  loadAlerts: async () => {
    try {
      const data = await getAlerts({ status: 'active', limit: 10 })
      const stats = await getAlertStatistics()
      set({
        alerts: data,
        alertStatistics: {
          totalAlerts: stats.totalAlerts,
          activeAlerts: stats.activeAlerts,
          criticalAlerts: stats.criticalAlerts,
        },
      })
    } catch (error) {
      console.error('加载预警信息失败:', error)
      throw error
    }
  },
  loadRealtimeData: async () => {
    try {
      const data = await getRealtimeData()
      set({ realtimeData: data })
    } catch (error) {
      console.error('加载实时数据失败:', error)
      throw error
    }
  },
  loadAllData: async () => {
    set({ loading: true })
    try {
      const s = get()
      await Promise.all([
        s.loadKeyMetrics(),
        s.loadRevenueTrend(),
        s.loadOrderTrend(),
        s.loadUserTrend(),
        s.loadServiceRanking(),
        s.loadProductRanking(),
        s.loadAlerts(),
        s.loadRealtimeData(),
      ])
    } catch (error) {
      console.error('加载数据失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  startAutoRefresh: () => {
    if (!get().autoRefreshEnabled) return
    get().stopAutoRefresh()
    refreshTimer = window.setInterval(() => {
      get().loadRealtimeData()
    }, get().autoRefreshInterval)
  },
  stopAutoRefresh: () => {
    if (refreshTimer) {
      window.clearInterval(refreshTimer)
      refreshTimer = null
    }
  },
  toggleAutoRefresh: () => {
    const enabled = !get().autoRefreshEnabled
    set({ autoRefreshEnabled: enabled })
    if (enabled) get().startAutoRefresh()
    else get().stopAutoRefresh()
  },
  setDateRange: (range) => {
    set({ dateRange: range })
    get().loadAllData()
  },
  updateChartConfig: (key, config) => {
    const current = get().chartConfigs[key]
    if (current) {
      set({ chartConfigs: { ...get().chartConfigs, [key]: { ...current, ...config } } })
    }
  },
  toggleChartVisibility: (key) => {
    const current = get().chartConfigs[key]
    if (current) {
      set({
        chartConfigs: {
          ...get().chartConfigs,
          [key]: { ...current, visible: !current.visible },
        },
      })
    }
  },
  acknowledgeAlert: async (alertId) => {
    set({
      alerts: get().alerts.map((a) =>
        a.id === alertId ? { ...a, status: 'acknowledged' as AlertInfo['status'] } : a
      ),
    })
  },
  clearData: () => {
    set({
      keyMetrics: null,
      revenueTrend: null,
      orderTrend: null,
      userTrend: null,
      serviceRanking: [],
      productRanking: [],
      merchantRanking: [],
      alerts: [],
      alertStatistics: null,
      realtimeData: null,
    })
    get().stopAutoRefresh()
  },
}))

// 与 Vue store 初始化行为一致：创建时启动自动刷新
useBiDashboardStore.getState().startAutoRefresh()
