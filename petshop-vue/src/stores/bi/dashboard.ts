import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  KeyMetrics,
  TrendAnalysis,
  RankingItem,
  AlertInfo
} from '@/api/bi/dashboard'
import {
  getKeyMetrics,
  getRevenueTrend,
  getOrderTrend,
  getUserTrend,
  getServiceRanking,
  getProductRanking,
  getAlerts,
  getRealtimeData
} from '@/api/bi/dashboard'

/**
 * 实时数据类型
 */
interface RealtimeData {
  currentOnlineUsers: number
  currentOrders: number
  currentRevenue: number
  pendingAppointments: number
  lastUpdated: string
}

/**
 * 图表配置类型
 */
interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'area'
  title: string
  visible: boolean
}

/**
 * BI Dashboard Store
 */
export const useBiDashboardStore = defineStore('biDashboard', () => {
  // 状态
  const loading = ref(false)
  const metricsLoading = ref(false)
  const keyMetrics = ref<KeyMetrics | null>(null)
  const realtimeData = ref<RealtimeData | null>(null)
  
  // 趋势数据
  const revenueTrend = ref<TrendAnalysis | null>(null)
  const orderTrend = ref<TrendAnalysis | null>(null)
  const userTrend = ref<TrendAnalysis | null>(null)
  
  // 排行榜数据
  const serviceRanking = ref<RankingItem[]>([])
  const productRanking = ref<RankingItem[]>([])
  const merchantRanking = ref<RankingItem[]>([])
  
  // 预警信息
  const alerts = ref<AlertInfo[]>([])
  const alertStatistics = ref<{
    totalAlerts: number
    activeAlerts: number
    criticalAlerts: number
  } | null>(null)
  
  // 图表配置
  const chartConfigs = ref<Record<string, ChartConfig>>({
    revenue: {
      type: 'line',
      title: '营收趋势',
      visible: true
    },
    order: {
      type: 'bar',
      title: '订单趋势',
      visible: true
    },
    user: {
      type: 'line',
      title: '用户趋势',
      visible: true
    }
  })
  
  // 时间范围
  const dateRange = ref<[string, string]>([
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    new Date().toISOString().split('T')[0]
  ])
  
  // 自动刷新配置
  const autoRefreshEnabled = ref(true)
  const autoRefreshInterval = ref(30000) // 30 秒
  let refreshTimer: number | null = null
  
  // Actions
  /**
   * 加载关键指标
   */
  const loadKeyMetrics = async () => {
    try {
      metricsLoading.value = true
      const data = await getKeyMetrics({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        comparePeriod: true
      })
      keyMetrics.value = data
    } catch (error) {
      console.error('加载关键指标失败:', error)
      throw error
    } finally {
      metricsLoading.value = false
    }
  }
  
  /**
   * 加载营收趋势
   */
  const loadRevenueTrend = async () => {
    try {
      const data = await getRevenueTrend({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        timeUnit: 'day'
      })
      revenueTrend.value = data.totalRevenue
    } catch (error) {
      console.error('加载营收趋势失败:', error)
      throw error
    }
  }
  
  /**
   * 加载订单趋势
   */
  const loadOrderTrend = async () => {
    try {
      const data = await getOrderTrend({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        timeUnit: 'day'
      })
      orderTrend.value = data.totalOrders
    } catch (error) {
      console.error('加载订单趋势失败:', error)
      throw error
    }
  }
  
  /**
   * 加载用户趋势
   */
  const loadUserTrend = async () => {
    try {
      const data = await getUserTrend({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        timeUnit: 'day'
      })
      userTrend.value = data.totalUsers
    } catch (error) {
      console.error('加载用户趋势失败:', error)
      throw error
    }
  }
  
  /**
   * 加载服务排行榜
   */
  const loadServiceRanking = async (sortBy: 'revenue' | 'appointments' = 'revenue') => {
    try {
      const data = await getServiceRanking({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        limit: 10,
        sortBy
      })
      serviceRanking.value = data
    } catch (error) {
      console.error('加载服务排行榜失败:', error)
      throw error
    }
  }
  
  /**
   * 加载商品排行榜
   */
  const loadProductRanking = async (sortBy: 'sales' | 'revenue' = 'sales') => {
    try {
      const data = await getProductRanking({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        limit: 10,
        sortBy
      })
      productRanking.value = data
    } catch (error) {
      console.error('加载商品排行榜失败:', error)
      throw error
    }
  }
  
  /**
   * 加载商家排行榜
   */
  const loadMerchantRanking = async (sortBy: 'revenue' | 'orders' | 'rating' = 'revenue') => {
    try {
      const data = await getMerchantRanking({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
        limit: 10,
        sortBy
      })
      merchantRanking.value = data
    } catch (error) {
      console.error('加载商家排行榜失败:', error)
      throw error
    }
  }
  
  /**
   * 加载预警信息
   */
  const loadAlerts = async () => {
    try {
      const data = await getAlerts({
        status: 'active',
        limit: 10
      })
      alerts.value = data
      
      // 加载预警统计
      const stats = await getAlertStatistics()
      alertStatistics.value = {
        totalAlerts: stats.totalAlerts,
        activeAlerts: stats.activeAlerts,
        criticalAlerts: stats.criticalAlerts
      }
    } catch (error) {
      console.error('加载预警信息失败:', error)
      throw error
    }
  }
  
  /**
   * 加载实时数据
   */
  const loadRealtimeData = async () => {
    try {
      const data = await getRealtimeData()
      realtimeData.value = data
    } catch (error) {
      console.error('加载实时数据失败:', error)
      throw error
    }
  }
  
  /**
   * 加载所有数据
   */
  const loadAllData = async () => {
    loading.value = true
    try {
      await Promise.all([
        loadKeyMetrics(),
        loadRevenueTrend(),
        loadOrderTrend(),
        loadUserTrend(),
        loadServiceRanking(),
        loadProductRanking(),
        loadAlerts(),
        loadRealtimeData()
      ])
    } catch (error) {
      console.error('加载数据失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 设置自动刷新
   */
  const startAutoRefresh = () => {
    if (!autoRefreshEnabled.value) return
    
    stopAutoRefresh()
    
    refreshTimer = window.setInterval(() => {
      loadRealtimeData()
    }, autoRefreshInterval.value)
  }
  
  /**
   * 停止自动刷新
   */
  const stopAutoRefresh = () => {
    if (refreshTimer) {
      window.clearInterval(refreshTimer)
      refreshTimer = null
    }
  }
  
  /**
   * 切换自动刷新
   */
  const toggleAutoRefresh = () => {
    autoRefreshEnabled.value = !autoRefreshEnabled.value
    if (autoRefreshEnabled.value) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
  }
  
  /**
   * 设置时间范围
   */
  const setDateRange = (range: [string, string]) => {
    dateRange.value = range
    loadAllData()
  }
  
  /**
   * 更新图表配置
   */
  const updateChartConfig = (key: string, config: Partial<ChartConfig>) => {
    if (chartConfigs.value[key]) {
      chartConfigs.value[key] = {
        ...chartConfigs.value[key],
        ...config
      }
    }
  }
  
  /**
   * 切换图表可见性
   */
  const toggleChartVisibility = (key: string) => {
    if (chartConfigs.value[key]) {
      chartConfigs.value[key].visible = !chartConfigs.value[key].visible
    }
  }
  
  /**
   * 确认预警
   */
  const acknowledgeAlert = async (alertId: number) => {
    // 这里可以调用 API 确认预警
    const index = alerts.value.findIndex(a => a.id === alertId)
    if (index !== -1) {
      alerts.value[index].status = 'acknowledged'
    }
  }
  
  /**
   * 清除所有数据
   */
  const clearData = () => {
    keyMetrics.value = null
    revenueTrend.value = null
    orderTrend.value = null
    userTrend.value = null
    serviceRanking.value = []
    productRanking.value = []
    merchantRanking.value = []
    alerts.value = []
    alertStatistics.value = null
    realtimeData.value = null
    stopAutoRefresh()
  }
  
  // 初始化时启动自动刷新
  startAutoRefresh()
  
  return {
    // State
    loading,
    metricsLoading,
    keyMetrics,
    realtimeData,
    revenueTrend,
    orderTrend,
    userTrend,
    serviceRanking,
    productRanking,
    merchantRanking,
    alerts,
    alertStatistics,
    chartConfigs,
    dateRange,
    autoRefreshEnabled,
    autoRefreshInterval,
    
    // Actions
    loadKeyMetrics,
    loadRevenueTrend,
    loadOrderTrend,
    loadUserTrend,
    loadServiceRanking,
    loadProductRanking,
    loadMerchantRanking,
    loadAlerts,
    loadRealtimeData,
    loadAllData,
    startAutoRefresh,
    stopAutoRefresh,
    toggleAutoRefresh,
    setDateRange,
    updateChartConfig,
    toggleChartVisibility,
    acknowledgeAlert,
    clearData
  }
})
