import { EventCollector } from './EventCollector'
import type { TrackingEvent } from '../types'

export class ErrorCollector extends EventCollector {
  private handleError: (event: ErrorEvent) => void
  private handleUnhandledRejection: (event: PromiseRejectionEvent) => void
  
  constructor(private onEvent: (event: TrackingEvent) => void) {
    super()
    
    this.handleError = (e: ErrorEvent) => {
      const eventData = this.collect({
        eventName: 'javascript_error',
        eventCategory: 'error',
        properties: [
          { key: 'error_message', value: e.message },
          { key: 'error_filename', value: e.filename },
          { key: 'error_lineno', value: e.lineno.toString(), type: 'number' },
          { key: 'error_colno', value: e.colno.toString(), type: 'number' }
        ]
      })
      onEvent(eventData)
    }
    
    this.handleUnhandledRejection = (e: PromiseRejectionEvent) => {
      const eventData = this.collect({
        eventName: 'promise_rejection',
        eventCategory: 'error',
        properties: [
          { key: 'error_message', value: String(e.reason) }
        ]
      })
      onEvent(eventData)
    }
  }
  
  start(): void {
    window.addEventListener('error', this.handleError)
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection)
  }
  
  stop(): void {
    window.removeEventListener('error', this.handleError)
    window.removeEventListener('unhandledrejection', this.handleUnhandledRejection)
  }
}
