import request from './request'
import type { TrackingEvent } from '@/tracking/types'

export async function sendEvent(event: TrackingEvent): Promise<void> {
  await request.post('/api/tracking/events', event)
}

export async function sendEvents(events: TrackingEvent[]): Promise<void> {
  if (events.length === 1) {
    await sendEvent(events[0])
  } else {
    await request.post('/api/tracking/events/batch', { events })
  }
}

export async function queryEvents(params: any): Promise<any> {
  const response = await request.get('/api/tracking/events', { params })
  return response.data
}

export async function getEventStats(params: any): Promise<any> {
  const response = await request.get('/api/tracking/events/stats', { params })
  return response.data
}
