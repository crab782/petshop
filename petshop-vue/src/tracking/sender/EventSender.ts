import type { TrackingEvent } from '../types'
import { getConfig } from '../config'
import { validateEvent } from '../validator'

export class EventSender {
  private eventQueue: TrackingEvent[] = []
  private batchTimer: number | null = null
  private isOnline: boolean = navigator.onLine
  
  constructor(
    private sendCallback: (events: TrackingEvent[]) => Promise<void>,
    private offlineCallback: (event: TrackingEvent) => void
  ) {
    window.addEventListener('online', () => {
      this.isOnline = true
      this.flush()
    })
    
    window.addEventListener('offline', () => {
      this.isOnline = false
    })
  }
  
  send(event: TrackingEvent): void {
    if (!validateEvent(event)) {
      console.warn('Invalid event:', event)
      return
    }
    
    if (!this.isOnline) {
      this.offlineCallback(event)
      return
    }
    
    this.eventQueue.push(event)
    
    const config = getConfig()
    
    if (this.eventQueue.length >= config.batchSize) {
      this.flush()
    } else if (!this.batchTimer) {
      this.batchTimer = window.setTimeout(() => {
        this.flush()
      }, config.batchDelay)
    }
  }
  
  flush(): void {
    if (this.batchTimer) {
      clearTimeout(this.batchTimer)
      this.batchTimer = null
    }
    
    if (this.eventQueue.length === 0) {
      return
    }
    
    const events = [...this.eventQueue]
    this.eventQueue = []
    
    this.sendWithRetry(events, 0)
  }
  
  private async sendWithRetry(events: TrackingEvent[], attempt: number): Promise<void> {
    const config = getConfig()
    
    try {
      await this.sendCallback(events)
      if (config.debug) {
        console.log(`Sent ${events.length} events`)
      }
    } catch (error) {
      if (attempt < config.retryAttempts) {
        const delay = config.retryDelay * Math.pow(2, attempt)
        setTimeout(() => {
          this.sendWithRetry(events, attempt + 1)
        }, delay)
      } else {
        console.error('Failed to send events after retries:', error)
        events.forEach(event => this.offlineCallback(event))
      }
    }
  }
}
