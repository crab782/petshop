import { EventCollector } from './EventCollector'
import type { TrackingEvent } from '../types'

export class PerformanceCollector extends EventCollector {
  constructor(private onEvent: (event: TrackingEvent) => void) {
    super()
  }
  
  start(): void {
    if (document.readyState === 'complete') {
      this.collectPerformanceMetrics()
    } else {
      window.addEventListener('load', () => {
        setTimeout(() => this.collectPerformanceMetrics(), 0)
      })
    }
  }
  
  stop(): void {
    // Nothing to stop
  }
  
  private collectPerformanceMetrics(): void {
    if (!window.performance || !window.performance.timing) {
      return
    }
    
    const timing = window.performance.timing
    const navigationStart = timing.navigationStart
    
    const metrics = {
      dns: timing.domainLookupEnd - timing.domainLookupStart,
      tcp: timing.connectEnd - timing.connectStart,
      request: timing.responseStart - timing.requestStart,
      response: timing.responseEnd - timing.responseStart,
      domProcessing: timing.domComplete - timing.domInteractive,
      totalLoadTime: timing.loadEventEnd - navigationStart
    }
    
    const eventData = this.collect({
      eventName: 'performance_metrics',
      eventCategory: 'performance',
      properties: [
        { key: 'dns_time', value: metrics.dns.toString(), type: 'number' },
        { key: 'tcp_time', value: metrics.tcp.toString(), type: 'number' },
        { key: 'request_time', value: metrics.request.toString(), type: 'number' },
        { key: 'response_time', value: metrics.response.toString(), type: 'number' },
        { key: 'dom_processing_time', value: metrics.domProcessing.toString(), type: 'number' },
        { key: 'total_load_time', value: metrics.totalLoadTime.toString(), type: 'number' }
      ]
    })
    
    this.onEvent(eventData)
  }
}
