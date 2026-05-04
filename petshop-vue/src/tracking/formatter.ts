import type { TrackingEvent, EventProperty } from './types'

export function formatEvent(event: Partial<TrackingEvent>): TrackingEvent {
  return {
    eventId: event.eventId || generateEventId(),
    eventName: event.eventName || '',
    eventCategory: event.eventCategory,
    userId: event.userId,
    sessionId: event.sessionId || getSessionId(),
    deviceId: event.deviceId || getDeviceId(),
    pageUrl: event.pageUrl || window.location.href,
    pageTitle: event.pageTitle || document.title,
    referrer: event.referrer || document.referrer,
    deviceType: event.deviceType || getDeviceType(),
    os: event.os || getOS(),
    browser: event.browser || getBrowser(),
    screenResolution: event.screenResolution || getScreenResolution(),
    timestamp: event.timestamp || Date.now(),
    properties: event.properties || []
  }
}

function generateEventId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function getSessionId(): string {
  let sessionId = sessionStorage.getItem('tracking_session_id')
  if (!sessionId) {
    sessionId = generateEventId()
    sessionStorage.setItem('tracking_session_id', sessionId)
  }
  return sessionId
}

function getDeviceId(): string {
  let deviceId = localStorage.getItem('tracking_device_id')
  if (!deviceId) {
    deviceId = generateEventId()
    localStorage.setItem('tracking_device_id', deviceId)
  }
  return deviceId
}

function getDeviceType(): string {
  const ua = navigator.userAgent
  if (/mobile/i.test(ua)) return 'mobile'
  if (/tablet/i.test(ua)) return 'tablet'
  return 'desktop'
}

function getOS(): string {
  const ua = navigator.userAgent
  if (/Windows/i.test(ua)) return 'Windows'
  if (/Mac/i.test(ua)) return 'MacOS'
  if (/Linux/i.test(ua)) return 'Linux'
  if (/Android/i.test(ua)) return 'Android'
  if (/iOS/i.test(ua)) return 'iOS'
  return 'Unknown'
}

function getBrowser(): string {
  const ua = navigator.userAgent
  if (/Chrome/i.test(ua)) return 'Chrome'
  if (/Firefox/i.test(ua)) return 'Firefox'
  if (/Safari/i.test(ua)) return 'Safari'
  if (/Edge/i.test(ua)) return 'Edge'
  return 'Unknown'
}

function getScreenResolution(): string {
  return `${window.screen.width}x${window.screen.height}`
}
