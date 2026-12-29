import { useCallback, useEffect, useRef, useState } from 'react'
import type { TrackingEvent, EventProperty, TrackingConfig } from '@/tracking/types'
import { getConfig, setConfig } from '@/tracking/config'
import { formatEvent } from '@/tracking/formatter'
import { EventSender } from '@/tracking/sender/EventSender'
import { OfflineStorage } from '@/tracking/storage/OfflineStorage'
import { InteractionCollector } from '@/tracking/collectors/InteractionCollector'
import { PageViewCollector } from '@/tracking/collectors/PageViewCollector'
import { ErrorCollector } from '@/tracking/collectors/ErrorCollector'
import { PerformanceCollector } from '@/tracking/collectors/PerformanceCollector'
import { sendEvents } from '@/api/tracking'

interface Collector {
  start(): void
  stop(): void
}

const offlineStorage = new OfflineStorage()
let activeTrackingUsers = 0

const eventSender = new EventSender(
  async (events) => {
    await sendEvents(events)
  },
  async (event) => {
    await offlineStorage.save(event)
  }
)

/**
 * 对应 Vue useTracking：
 * - onMounted → useEffect 挂载时初始化采集器
 * - onUnmounted → useEffect 清理函数 flush + destroy，避免事件监听残留
 * - composable 中的 ref 状态改为 useState / useRef，handleEvent 通过 ref 读取最新值以保持回调稳定
 */
export function useTracking() {
  const [isInitialized, setIsInitialized] = useState<boolean>(false)
  const isInitializedRef = useRef<boolean>(false)
  const userIdRef = useRef<number | undefined>(undefined)
  const customPropertiesRef = useRef<EventProperty[]>([])
  const collectorsRef = useRef<Collector[]>([])
  const mountedRef = useRef(true)

  const handleEvent = useCallback((event: TrackingEvent): void => {
    if (userIdRef.current) {
      event.userId = userIdRef.current
    }

    if (customPropertiesRef.current.length > 0) {
      event.properties = [...(event.properties || []), ...customPropertiesRef.current]
    }

    eventSender.send(event)
  }, [])

  const syncOfflineEvents = useCallback(async (): Promise<void> => {
    const events = await offlineStorage.getAll()
    if (events.length === 0) return

    try {
      await sendEvents(events)
      const eventIds = events.map((event) => event.eventId)
      await offlineStorage.remove(eventIds)
      console.log(`Synced ${events.length} offline events`)
    } catch (error) {
      console.error('Failed to sync offline events:', error)
    }
  }, [])

  const destroy = useCallback((): void => {
    collectorsRef.current.forEach((collector) => collector.stop())
    collectorsRef.current = []
    isInitializedRef.current = false
    if (mountedRef.current) setIsInitialized(false)
  }, [])

  const init = useCallback((config?: Partial<TrackingConfig>): void => {
    if (config) {
      setConfig(config)
    }

    const trackingConfig = getConfig()
    if (trackingConfig.enabled && collectorsRef.current.length === 0) {
      const collectors: Collector[] = [
        new InteractionCollector(handleEvent),
        new PageViewCollector(handleEvent),
        new ErrorCollector(handleEvent),
        new PerformanceCollector(handleEvent)
      ]
      collectorsRef.current = collectors
      collectors.forEach((collector) => collector.start())
      void syncOfflineEvents()
    }

    isInitializedRef.current = true
    setIsInitialized(true)
  }, [handleEvent, syncOfflineEvents])

  const track = useCallback((eventName: string, properties?: EventProperty[]): void => {
    const event = formatEvent({
      eventName,
      eventCategory: 'custom',
      properties
    })
    handleEvent(event)
  }, [handleEvent])

  const trackEvent = useCallback((event: Partial<TrackingEvent>): void => {
    handleEvent(formatEvent(event))
  }, [handleEvent])

  const trackPageView = useCallback((pageUrl?: string, pageTitle?: string): void => {
    const event = formatEvent({
      eventName: 'page_view',
      eventCategory: 'pageview',
      pageUrl,
      pageTitle,
      properties: [
        { key: 'manual_track', value: 'true', type: 'boolean' }
      ]
    })
    handleEvent(event)
  }, [handleEvent])

  const setUserId = useCallback((id: number | undefined): void => {
    userIdRef.current = id
  }, [])

  const setCustomProperties = useCallback((properties: EventProperty[]): void => {
    customPropertiesRef.current = properties
  }, [])

  const addCustomProperty = useCallback((property: EventProperty): void => {
    customPropertiesRef.current = [...customPropertiesRef.current, property]
  }, [])

  const clearCustomProperties = useCallback((): void => {
    customPropertiesRef.current = []
  }, [])

  const flush = useCallback((): void => {
    eventSender.flush()
  }, [])

  useEffect(() => {
    mountedRef.current = true
    activeTrackingUsers += 1
    return () => {
      mountedRef.current = false
      activeTrackingUsers -= 1
      if (activeTrackingUsers <= 0) {
        activeTrackingUsers = 0
        eventSender.destroy?.()
      }
    }
  }, [])

  useEffect(() => {
    if (!isInitializedRef.current) {
      init()
    }

    return () => {
      flush()
      destroy()
    }
  }, [init, flush, destroy])

  return {
    isInitialized,
    init,
    track,
    trackEvent,
    trackPageView,
    setUserId,
    setCustomProperties,
    addCustomProperty,
    clearCustomProperties,
    flush,
    destroy
  }
}
