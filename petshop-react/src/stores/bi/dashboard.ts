import { create } from 'zustand'
import type { KeyMetrics, TrendAnalysis, RankingItem, AlertInfo } from '../../api/bi/dashboard'
import {
  getKeyMetrics,
  getRevenueTrend,
  getOrderTrend,
  getUserTrend,
  getMerchantRanking,
  getProductRanking,
  getServiceRanking,
  getAlerts,
  getRealtimeData,
} from '../../api/bi/dashboard'
import { toList } from '../../views/admin/bi/components/utils'

export interface RealtimeData {
  currentOnlineUsers?: number
  currentOrders?: number
  currentRevenue?: number
  pendingAppointments?: number
  lastUpdated?: string
  [key: string]: any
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
  loadServiceRanking: () => Promise<void>
  loadProductRanking: () => Promise<void>
  loadMerchantRanking: () => Promise<void>
  loadAlerts: () => Promise<void>
  loadRealtimeData: () => Promise<void>
  loadAllData: () => Promise<void>
  startAutoRefresh: () => void
  stopAutoRefresh: () => void
  toggleAutoRefresh: () => void
  setDateRange: (range: [string, string]) => void
  updateChartConfig: (key: string, config: Partial<ChartConfig>) => void
  toggleChartVisibility: (key: string) => void
  clearData: () => void
}

let refreshTimer: number | null = null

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
    set({ metricsLoading: true })
    try {
      set({ keyMetrics: await getKeyMetrics() })
    } catch (error) {
      console.error('加载关键指标失败:', error)
    } finally {
      set({ metricsLoading: false })
    }
  },
  loadRevenueTrend: async () => {
    const [startDate, endDate] = get().dateRange
    try {
      const data = await getRevenueTrend({ startDate, endDate })
      set({ revenueTrend: (data?.currentPeriod !== undefined ? data : null) as TrendAnalysis | null })
    } catch (error) {
      console.error('加载营收趋势失败:', error)
    }
  },
  loadOrderTrend: async () => {
    const [startDate, endDate] = get().dateRange
    try {
      const data = await getOrderTrend({ startDate, endDate })
      set({ orderTrend: (data?.currentPeriod !== undefined ? data : null) as TrendAnalysis | null })
    } catch (error) {
      console.error('加载订单趋势失败:', error)
    }
  },
  loadUserTrend: async () => {
    const [startDate, endDate] = get().dateRange
    try {
      const data = await getUserTrend({ startDate, endDate })
      set({ userTrend: (data?.currentPeriod !== undefined ? data : null) as TrendAnalysis | null })
    } catch (error) {
      console.error('加载用户趋势失败:', error)
    }
  },
  loadServiceRanking: async () => {
    try {
      set({ serviceRanking: toList(await getServiceRanking({ limit: 10 })) as RankingItem[] })
    } catch (error) {
      console.error('加载服务排行榜失败:', error)
    }
  },
  loadProductRanking: async () => {
    try {
      set({ productRanking: toList(await getProductRanking({ limit: 10 })) as RankingItem[] })
    } catch (error) {
      console.error('加载商品排行榜失败:', error)
    }
  },
  loadMerchantRanking: async () => {
    try {
      set({ merchantRanking: toList(await getMerchantRanking({ limit: 10 })) as RankingItem[] })
    } catch (error) {
      console.error('加载商家排行榜失败:', error)
    }
  },
  loadAlerts: async () => {
    try {
      const res = await getAlerts({ limit: 10 })
      const list = toList(res) as AlertInfo[]
      set({
        alerts: list,
        alertStatistics: {
          totalAlerts: list.length,
          activeAlerts: list.filter((a) => a.status === 'active' || !a.status).length,
          criticalAlerts: list.filter((a) => a.level === 'critical').length,
        },
      })
    } catch (error) {
      console.error('加载预警信息失败:', error)
    }
  },
  loadRealtimeData: async () => {
    try {
      set({ realtimeData: await getRealtimeData() as RealtimeData })
    } catch (error) {
      console.error('加载实时数据失败:', error)
    }
  },
  loadAllData: async () => {
    set({ loading: true })
    const s = get()
    try {
      await Promise.all([
        s.loadKeyMetrics(),
        s.loadRevenueTrend(),
        s.loadOrderTrend(),
        s.loadUserTrend(),
        s.loadServiceRanking(),
        s.loadProductRanking(),
        s.loadMerchantRanking(),
        s.loadAlerts(),
        s.loadRealtimeData(),
      ])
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
      set({ chartConfigs: { ...get().chartConfigs, [key]: { ...current, visible: !current.visible } } })
    }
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

useBiDashboardStore.getState().startAutoRefresh()
