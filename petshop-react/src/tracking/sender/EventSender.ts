import type { TrackingEvent } from '../types'
import { getConfig } from '../config'
import { validateEvent } from '../validator'

export class EventSender {
  private eventQueue: TrackingEvent[] = []
  private batchTimer: number | null = null
  private retryTimers = new Set<number>()
  private isOnline: boolean = navigator.onLine
  private destroyed = false
  private onlineHandler = () => {
    this.isOnline = true
    this.flush()
  }
  private offlineHandler = () => {
    this.isOnline = false
  }

  constructor(
    private sendCallback: (events: TrackingEvent[]) => Promise<void>,
    private offlineCallback: (event: TrackingEvent) => void
  ) {
    window.addEventListener('online', this.onlineHandler)
    window.addEventListener('offline', this.offlineHandler)
  }

  send(event: TrackingEvent): void {
    if (this.destroyed) return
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
        this.batchTimer = null
        this.flush()
      }, config.batchDelay)
    }
  }

  flush(): void {
    if (this.batchTimer) {
      clearTimeout(this.batchTimer)
      this.batchTimer = null
    }

    if (this.destroyed || this.eventQueue.length === 0) {
      return
    }

    const events = [...this.eventQueue]
    this.eventQueue = []

    this.sendWithRetry(events, 0)
  }

  private async sendWithRetry(events: TrackingEvent[], attempt: number): Promise<void> {
    if (this.destroyed) return
    const config = getConfig()

    try {
      await this.sendCallback(events)
      if (config.debug) {
        console.log(`Sent ${events.length} events`)
      }
    } catch (error) {
      if (this.destroyed) return
      if (attempt < config.retryAttempts) {
        const delay = config.retryDelay * Math.pow(2, attempt)
        const timer = window.setTimeout(() => {
          this.retryTimers.delete(timer)
          void this.sendWithRetry(events, attempt + 1)
        }, delay)
        this.retryTimers.add(timer)
      } else {
        console.error('Failed to send events after retries:', error)
        events.forEach(event => this.offlineCallback(event))
      }
    }
  }

  destroy(): void {
    if (this.destroyed) return
    this.destroyed = true
    window.removeEventListener('online', this.onlineHandler)
    window.removeEventListener('offline', this.offlineHandler)
    if (this.batchTimer) {
      clearTimeout(this.batchTimer)
      this.batchTimer = null
    }
    this.retryTimers.forEach((timer) => clearTimeout(timer))
    this.retryTimers.clear()
    this.eventQueue = []
  }
}
