import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import type {
  RealtimeMetrics,
  TrendDataPoint,
  RegionData,
  AlertAction,
  AlertActionStats,
  MerchantWeight,
  WeightHistory
} from '@/api/bi/realtime'
import {
  getRealtimeMetrics,
  getTrendData,
  getRegionData,
  getAnomalies,
  getAlertActions,
  getAlertActionStats,
  getMerchantWeights,
  getWeightHistory
} from '@/api/bi/realtime'

export const useBiRealtimeStore = defineStore('biRealtime', () => {
  const loading = ref(false)
  const realtimeMetrics = ref<RealtimeMetrics | null>(null)
  const trendData = ref<TrendDataPoint[]>([])
  const regionData = ref<RegionData[]>([])
  const regionStats = ref<{
    topRegion: string
    topValue: number
    bottomRegion: string
    bottomValue: number
    average: number
    total: number
  } | null>(null)
  
  const anomalies = ref<Array<{
    region: string
    metric: string
    surgePercentage: number
    analysis: string
  }>>([])
  
  const alertActions = ref<AlertAction[]>([])
  const alertActionStats = ref<AlertActionStats | null>(null)
  const merchantWeights = ref<MerchantWeight[]>([])
  const weightHistory = ref<WeightHistory[]>([])
  
  const connectionStatus = ref<'connected' | 'disconnected'>('disconnected')
  const isAutoRefresh = ref(true)
  const refreshInterval = ref(5000)
  
  let ws: WebSocket | null = null
  let refreshTimer: number | null = null

  const initWebSocket = () => {
    const wsUrl = `ws://localhost:8080/ws/bi`
    
    try {
      ws = new WebSocket(wsUrl)
      
      ws.onopen = () => {
        connectionStatus.value = 'connected'
      }
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          if (data.topic === '/topic/metrics') {
            realtimeMetrics.value = data.data
          } else if (data.topic === '/topic/region') {
            regionData.value = data.data.regions
          }
        } catch (error) {
          console.error('解析 WebSocket 消息失败:', error)
        }
      }
      
      ws.onerror = () => {
        connectionStatus.value = 'disconnected'
      }
      
      ws.onclose = () => {
        connectionStatus.value = 'disconnected'
        setTimeout(() => {
          initWebSocket()
        }, 5000)
      }
    } catch (error) {
      connectionStatus.value = 'disconnected'
    }
  }

  const loadRealtimeMetrics = async () => {
    try {
      const data = await getRealtimeMetrics()
      realtimeMetrics.value = data
    } catch (error) {
      console.error('加载实时指标失败:', error)
      throw error
    }
  }

  const loadTrendData = async (timeUnit: 'hour' | 'day' | 'week' = 'hour') => {
    try {
      const data = await getTrendData({ timeUnit })
      trendData.value = data.data
    } catch (error) {
      console.error('加载趋势数据失败:', error)
      throw error
    }
  }

  const loadRegionData = async (params?: {
    dataType?: 'orders' | 'sales' | 'users' | 'products'
    timeDimension?: 'realtime' | 'today' | 'week'
  }) => {
    try {
      const data = await getRegionData(params)
      regionData.value = data.regions
      regionStats.value = data.stats
    } catch (error) {
      console.error('加载区域数据失败:', error)
      throw error
    }
  }

  const loadAnomalies = async (threshold = 200, limit = 5) => {
    try {
      const data = await getAnomalies({ threshold, limit })
      anomalies.value = data.anomalies
    } catch (error) {
      console.error('加载异常数据失败:', error)
      throw error
    }
  }

  const loadAlertActions = async (params?: {
    actionType?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }) => {
    try {
      const data = await getAlertActions(params)
      alertActions.value = data.list
    } catch (error) {
      console.error('加载预警处理记录失败:', error)
      throw error
    }
  }

  const loadAlertActionStats = async () => {
    try {
      const data = await getAlertActionStats()
      alertActionStats.value = data
    } catch (error) {
      console.error('加载预警处理统计失败:', error)
      throw error
    }
  }

  const loadMerchantWeights = async (params?: {
    merchantName?: string
    status?: 'normal' | 'demoted' | 'frozen'
    page?: number
    pageSize?: number
  }) => {
    try {
      const data = await getMerchantWeights(params)
      merchantWeights.value = data.list
    } catch (error) {
      console.error('加载商家权重失败:', error)
      throw error
    }
  }

  const loadWeightHistory = async (merchantId: number) => {
    try {
      const data = await getWeightHistory(merchantId)
      weightHistory.value = data.list
    } catch (error) {
      console.error('加载权重历史失败:', error)
      throw error
    }
  }

  const startAutoRefresh = () => {
    if (!isAutoRefresh.value) return
    
    stopAutoRefresh()
    
    refreshTimer = window.setInterval(() => {
      loadRealtimeMetrics()
    }, refreshInterval.value)
  }

  const stopAutoRefresh = () => {
    if (refreshTimer) {
      window.clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  const toggleAutoRefresh = () => {
    isAutoRefresh.value = !isAutoRefresh.value
    if (isAutoRefresh.value) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
  }

  const clearData = () => {
    realtimeMetrics.value = null
    trendData.value = []
    regionData.value = []
    regionStats.value = null
    anomalies.value = []
    alertActions.value = []
    alertActionStats.value = null
    merchantWeights.value = []
    weightHistory.value = []
    stopAutoRefresh()
    if (ws) {
      ws.close()
    }
  }

  return {
    loading,
    realtimeMetrics,
    trendData,
    regionData,
    regionStats,
    anomalies,
    alertActions,
    alertActionStats,
    merchantWeights,
    weightHistory,
    connectionStatus,
    isAutoRefresh,
    refreshInterval,
    initWebSocket,
    loadRealtimeMetrics,
    loadTrendData,
    loadRegionData,
    loadAnomalies,
    loadAlertActions,
    loadAlertActionStats,
    loadMerchantWeights,
    loadWeightHistory,
    startAutoRefresh,
    stopAutoRefresh,
    toggleAutoRefresh,
    clearData
  }
})
