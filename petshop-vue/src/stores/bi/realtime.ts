import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WebSocketConfig, ConnectionStatus } from '../../utils/websocket'
import { getWebSocketService } from '../../utils/websocket'

export interface RealtimeMetric {
  name: string
  value: number
  unit?: string
  trend: 'up' | 'down' | 'stable'
  changeRate: number
  timestamp: string
}

export interface RealtimeAlert {
  id: number
  type: string
  title: string
  message: string
  level: 'low' | 'medium' | 'high' | 'critical'
  status: 'active' | 'resolved'
  createdAt: string
  read?: boolean
}

export interface RegionData {
  code: string
  name: string
  value: number
  level: 'province' | 'city' | 'district'
  children?: RegionData[]
}

export const useBIRealtimeStore = defineStore('bi-realtime', () => {
  const metrics = ref<RealtimeMetric[]>([])
  const alerts = ref<RealtimeAlert[]>([])
  const regionData = ref<RegionData[]>([])
  const websocketConnected = ref(false)
  const websocketStatus = ref<ConnectionStatus>('disconnected')
  const loading = ref(false)

  let wsService: ReturnType<typeof getWebSocketService> | null = null
  let unsubscribers: Array<() => void> = []

  const getMetricByName = computed(() => {
    return (name: string) => metrics.value.find(m => m.name === name)
  })

  const getUnreadAlerts = computed(() => {
    return alerts.value.filter(a => !a.read && a.status === 'active')
  })

  const getTotalAlerts = computed(() => {
    return alerts.value.filter(a => a.status === 'active').length
  })

  const getCriticalAlerts = computed(() => {
    return alerts.value.filter(a => a.level === 'critical' && a.status === 'active')
  })

  function connectWebSocket(config?: WebSocketConfig) {
    if (wsService) {
      disconnectWebSocket()
    }

    wsService = getWebSocketService(config)

    const unsubscribeStatus = wsService.onStatusChange((status: ConnectionStatus) => {
      websocketStatus.value = status
      websocketConnected.value = status === 'connected'
    })

    unsubscribers.push(unsubscribeStatus)

    wsService.connect()
      .then(() => {
        subscribeToTopics()
      })
      .catch((error: any) => {
        console.error('[BI Store] WebSocket connection failed:', error)
      })
  }

  function disconnectWebSocket() {
    unsubscribers.forEach(unsubscribe => unsubscribe())
    unsubscribers = []

    if (wsService) {
      wsService.disconnect()
      wsService = null
    }

    websocketConnected.value = false
    websocketStatus.value = 'disconnected'
  }

  function subscribeToTopics() {
    if (!wsService) return

    const metricsUnsub = wsService.subscribe('/topic/metrics', (data: any) => {
      updateMetrics(data)
    })

    const alertsUnsub = wsService.subscribe('/topic/alerts', (data: any) => {
      addAlert(data)
    })

    const regionsUnsub = wsService.subscribe('/topic/regions', (data: any) => {
      updateRegionData(data)
    })

    unsubscribers.push(metricsUnsub, alertsUnsub, regionsUnsub)
  }

  function updateMetrics(data: RealtimeMetric | RealtimeMetric[]) {
    if (Array.isArray(data)) {
      data.forEach(metric => {
        const index = metrics.value.findIndex(m => m.name === metric.name)
        if (index >= 0) {
          metrics.value[index] = metric
        } else {
          metrics.value.push(metric)
        }
      })
    } else {
      const index = metrics.value.findIndex(m => m.name === data.name)
      if (index >= 0) {
        metrics.value[index] = data
      } else {
        metrics.value.push(data)
      }
    }
  }

  function addAlert(alert: RealtimeAlert) {
    const index = alerts.value.findIndex(a => a.id === alert.id)
    if (index >= 0) {
      alerts.value[index] = alert
    } else {
      alerts.value.unshift(alert)
    }
  }

  function markAlertAsRead(alertId: number) {
    const alert = alerts.value.find(a => a.id === alertId)
    if (alert) {
      alert.read = true
    }
  }

  function markAllAlertsAsRead() {
    alerts.value.forEach(alert => {
      alert.read = true
    })
  }

  function updateRegionData(data: RegionData[]) {
    regionData.value = data
  }

  function sendMetricsRequest(destination: string, payload?: any) {
    if (!wsService || !websocketConnected.value) {
      console.warn('[BI Store] Cannot send message, WebSocket not connected')
      return
    }
    wsService.send(destination, payload)
  }

  function clearMetrics() {
    metrics.value = []
  }

  function clearAlerts() {
    alerts.value = []
  }

  function clearRegionData() {
    regionData.value = []
  }

  function setLoading(value: boolean) {
    loading.value = value
  }

  return {
    metrics,
    alerts,
    regionData,
    websocketConnected,
    websocketStatus,
    loading,
    getMetricByName,
    getUnreadAlerts,
    getTotalAlerts,
    getCriticalAlerts,
    connectWebSocket,
    disconnectWebSocket,
    updateMetrics,
    addAlert,
    markAlertAsRead,
    markAllAlertsAsRead,
    updateRegionData,
    sendMetricsRequest,
    clearMetrics,
    clearAlerts,
    clearRegionData,
    setLoading
  }
})

export default useBIRealtimeStore
