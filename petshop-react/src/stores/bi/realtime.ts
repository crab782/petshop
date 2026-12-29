import { create } from 'zustand'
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

interface RealtimeCore {
  metrics: RealtimeMetric[]
  alerts: RealtimeAlert[]
  regionData: RegionData[]
  websocketConnected: boolean
  websocketStatus: ConnectionStatus
  loading: boolean
}

export interface BIRealtimeState extends RealtimeCore {
  getMetricByName: (name: string) => RealtimeMetric | undefined
  getUnreadAlerts: RealtimeAlert[]
  getTotalAlerts: number
  getCriticalAlerts: RealtimeAlert[]
  connectWebSocket: (config?: WebSocketConfig) => void
  disconnectWebSocket: () => void
  updateMetrics: (data: RealtimeMetric | RealtimeMetric[]) => void
  addAlert: (alert: RealtimeAlert) => void
  markAlertAsRead: (alertId: number) => void
  markAllAlertsAsRead: () => void
  updateRegionData: (data: RegionData[]) => void
  sendMetricsRequest: (destination: string, payload?: any) => void
  clearMetrics: () => void
  clearAlerts: () => void
  clearRegionData: () => void
  setLoading: (value: boolean) => void
}

const core = (state: RealtimeCore): RealtimeCore => ({
  metrics: state.metrics,
  alerts: state.alerts,
  regionData: state.regionData,
  websocketConnected: state.websocketConnected,
  websocketStatus: state.websocketStatus,
  loading: state.loading,
})

function derive(state: RealtimeCore) {
  return {
    ...state,
    getMetricByName: (name: string) => state.metrics.find((m) => m.name === name),
    getUnreadAlerts: state.alerts.filter((a) => !a.read && a.status === 'active'),
    getTotalAlerts: state.alerts.filter((a) => a.status === 'active').length,
    getCriticalAlerts: state.alerts.filter(
      (a) => a.level === 'critical' && a.status === 'active'
    ),
  }
}

let wsService: ReturnType<typeof getWebSocketService> | null = null
let unsubscribers: Array<() => void> = []

/** 对应 Pinia useBIRealtimeStore('bi-realtime')，保留 WebSocket 单例与订阅清理 */
export const useBIRealtimeStore = create<BIRealtimeState>()((set, get) => {
  const update = (patch: Partial<RealtimeCore>) => set(derive({ ...core(get()), ...patch }))

  const subscribeToTopics = () => {
    if (!wsService) return
    const metricsUnsub = wsService.subscribe('/topic/metrics', (data: any) =>
      get().updateMetrics(data)
    )
    const alertsUnsub = wsService.subscribe('/topic/alerts', (data: any) =>
      get().addAlert(data)
    )
    const regionsUnsub = wsService.subscribe('/topic/regions', (data: any) =>
      get().updateRegionData(data)
    )
    unsubscribers.push(metricsUnsub, alertsUnsub, regionsUnsub)
  }

  return {
    ...derive({
      metrics: [],
      alerts: [],
      regionData: [],
      websocketConnected: false,
      websocketStatus: 'disconnected',
      loading: false,
    }),
    connectWebSocket: (config?: WebSocketConfig) => {
      if (wsService) get().disconnectWebSocket()
      wsService = getWebSocketService(config)
      const unsubscribeStatus = wsService.onStatusChange((status: ConnectionStatus) => {
        update({ websocketStatus: status, websocketConnected: status === 'connected' })
      })
      unsubscribers.push(unsubscribeStatus)
      wsService
        .connect()
        .then(() => subscribeToTopics())
        .catch((error: any) => console.error('[BI Store] WebSocket connection failed:', error))
    },
    disconnectWebSocket: () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe())
      unsubscribers = []
      if (wsService) {
        wsService.disconnect()
        wsService = null
      }
      update({ websocketConnected: false, websocketStatus: 'disconnected' })
    },
    updateMetrics: (data) => {
      const list = Array.isArray(data) ? data : [data]
      const metrics = [...get().metrics]
      list.forEach((metric) => {
        const index = metrics.findIndex((m) => m.name === metric.name)
        if (index >= 0) metrics[index] = metric
        else metrics.push(metric)
      })
      update({ metrics })
    },
    addAlert: (alert) => {
      const alerts = [...get().alerts]
      const index = alerts.findIndex((a) => a.id === alert.id)
      if (index >= 0) alerts[index] = alert
      else alerts.unshift(alert)
      update({ alerts })
    },
    markAlertAsRead: (alertId) =>
      update({
        alerts: get().alerts.map((a) => (a.id === alertId ? { ...a, read: true } : a)),
      }),
    markAllAlertsAsRead: () =>
      update({ alerts: get().alerts.map((a) => ({ ...a, read: true })) }),
    updateRegionData: (data) => update({ regionData: data }),
    sendMetricsRequest: (destination, payload) => {
      if (!wsService || !get().websocketConnected) {
        console.warn('[BI Store] Cannot send message, WebSocket not connected')
        return
      }
      wsService.send(destination, payload)
    },
    clearMetrics: () => update({ metrics: [] }),
    clearAlerts: () => update({ alerts: [] }),
    clearRegionData: () => update({ regionData: [] }),
    setLoading: (value) => update({ loading: value }),
  }
})

export default useBIRealtimeStore
