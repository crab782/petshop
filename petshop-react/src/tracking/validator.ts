import type { TrackingEvent, EventProperty } from './types'

export function validateEvent(event: TrackingEvent): boolean {
  if (!event.eventId || typeof event.eventId !== 'string') {
    return false
  }
  if (!event.eventName || typeof event.eventName !== 'string') {
    return false
  }
  if (!/^[a-zA-Z0-9_]+$/.test(event.eventName)) {
    return false
  }
  if (!event.sessionId || typeof event.sessionId !== 'string') {
    return false
  }
  if (!event.deviceId || typeof event.deviceId !== 'string') {
    return false
  }
  if (!event.timestamp || typeof event.timestamp !== 'number') {
    return false
  }
  return true
}

export function validateProperty(property: EventProperty): boolean {
  if (!property.key || typeof property.key !== 'string') {
    return false
  }
  if (property.key.length > 128) {
    return false
  }
  return true
}
