import type { TrackingEvent } from '../types'
import { formatEvent } from '../formatter'

export abstract class EventCollector {
  protected collect(partialEvent: Partial<TrackingEvent>): TrackingEvent {
    return formatEvent(partialEvent)
  }
  
  abstract start(): void
  abstract stop(): void
}
