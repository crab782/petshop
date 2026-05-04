import { ref, onMounted, onUnmounted } from 'vue'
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

const eventSender = new EventSender(
  async (events) => {
    await sendEvents(events)
  },
  async (event) => {
    const storage = new OfflineStorage()
    await storage.save(event)
  }
)

const offlineStorage = new OfflineStorage()
const collectors: any[] = []

export function useTracking() {
  const isInitialized = ref(false)
  const userId = ref<number | undefined>(undefined)
  const customProperties = ref<EventProperty[]>([])
  
  const init = (config?: Partial<TrackingConfig>) => {
    if (config) {
      setConfig(config)
    }
    
    const trackingConfig = getConfig()
    
    if (trackingConfig.enabled) {
      collectors.push(
        new InteractionCollector(handleEvent),
        new PageViewCollector(handleEvent),
        new ErrorCollector(handleEvent),
        new PerformanceCollector(handleEvent)
      )
      
      collectors.forEach(collector => collector.start())
      
      syncOfflineEvents()
    }
    
    isInitialized.value = true
  }
  
  const handleEvent = (event: TrackingEvent) => {
    if (userId.value) {
      event.userId = userId.value
    }
    
    if (customProperties.value.length > 0) {
      event.properties = [...(event.properties || []), ...customProperties.value]
    }
    
    eventSender.send(event)
  }
  
  const track = (eventName: string, properties?: EventProperty[]) => {
    const event = formatEvent({
      eventName,
      eventCategory: 'custom',
      properties
    })
    
    handleEvent(event)
  }
  
  const trackEvent = (event: Partial<TrackingEvent>) => {
    const formattedEvent = formatEvent(event)
    handleEvent(formattedEvent)
  }
  
  const trackPageView = (pageUrl?: string, pageTitle?: string) => {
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
  }
  
  const setUserId = (id: number | undefined) => {
    userId.value = id
  }
  
  const setCustomProperties = (properties: EventProperty[]) => {
    customProperties.value = properties
  }
  
  const addCustomProperty = (property: EventProperty) => {
    customProperties.value.push(property)
  }
  
  const clearCustomProperties = () => {
    customProperties.value = []
  }
  
  const syncOfflineEvents = async () => {
    const events = await offlineStorage.getAll()
    
    if (events.length > 0) {
      try {
        await sendEvents(events)
        const eventIds = events.map(e => e.eventId)
        await offlineStorage.remove(eventIds)
        console.log(`Synced ${events.length} offline events`)
      } catch (error) {
        console.error('Failed to sync offline events:', error)
      }
    }
  }
  
  const flush = () => {
    eventSender.flush()
  }
  
  const destroy = () => {
    collectors.forEach(collector => collector.stop())
    collectors.length = 0
    isInitialized.value = false
  }
  
  onMounted(() => {
    if (!isInitialized.value) {
      init()
    }
  })
  
  onUnmounted(() => {
    flush()
  })
  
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
