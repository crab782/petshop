import { EventCollector } from './EventCollector'
import type { TrackingEvent } from '../types'

export class PageViewCollector extends EventCollector {
  private handlePopState: () => void
  private startTime: number = Date.now()
  
  constructor(private onEvent: (event: TrackingEvent) => void) {
    super()
    
    this.handlePopState = () => {
      this.trackPageView()
    }
  }
  
  start(): void {
    this.trackPageView()
    window.addEventListener('popstate', this.handlePopState)
  }
  
  stop(): void {
    window.removeEventListener('popstate', this.handlePopState)
    this.trackPageUnload()
  }
  
  private trackPageView(): void {
    const eventData = this.collect({
      eventName: 'page_view',
      eventCategory: 'pageview',
      properties: [
        { key: 'page_url', value: window.location.href },
        { key: 'page_title', value: document.title }
      ]
    })
    this.onEvent(eventData)
    this.startTime = Date.now()
  }
  
  private trackPageUnload(): void {
    const duration = Date.now() - this.startTime
    const eventData = this.collect({
      eventName: 'page_unload',
      eventCategory: 'pageview',
      properties: [
        { key: 'duration', value: duration.toString(), type: 'number' }
      ]
    })
    this.onEvent(eventData)
  }
}
