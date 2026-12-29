export interface TrackingEvent {
  eventId: string
  eventName: string
  eventCategory?: string
  userId?: number
  sessionId: string
  deviceId: string
  pageUrl?: string
  pageTitle?: string
  referrer?: string
  deviceType?: string
  os?: string
  browser?: string
  screenResolution?: string
  timestamp: number
  properties?: EventProperty[]
}

export interface EventProperty {
  key: string
  value: string
  type?: 'string' | 'number' | 'boolean'
}

export interface TrackingConfig {
  enabled: boolean
  endpoint: string
  batchSize: number
  batchDelay: number
  retryAttempts: number
  retryDelay: number
  enableOfflineStorage: boolean
  debug: boolean
}

export type EventCategory = 'interaction' | 'pageview' | 'error' | 'performance' | 'custom'
