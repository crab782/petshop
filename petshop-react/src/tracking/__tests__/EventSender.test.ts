// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { EventSender } from '../sender/EventSender'
import type { TrackingEvent } from '../types'

function makeEvent(name: string): TrackingEvent {
  return {
    eventId: name,
    eventName: name,
    eventCategory: 'custom',
    timestamp: Date.now(),
    pageUrl: '/',
    pageTitle: 'test',
    userId: undefined,
    sessionId: 'session',
    deviceId: 'device',
    properties: [],
  } as TrackingEvent
}

describe('EventSender 生命周期清理', () => {
  let addSpy: ReturnType<typeof vi.spyOn>
  let removeSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.useFakeTimers()
    addSpy = vi.spyOn(window, 'addEventListener')
    removeSpy = vi.spyOn(window, 'removeEventListener')
  })

  afterEach(() => {
    vi.useRealTimers()
    addSpy.mockRestore()
    removeSpy.mockRestore()
  })

  it('destroy 移除 online/offline 监听并清理待发送队列', async () => {
    const sendCallback = vi.fn().mockResolvedValue(undefined)
    const offlineCallback = vi.fn()
    const sender = new EventSender(sendCallback, offlineCallback)

    expect(addSpy).toHaveBeenCalledWith('online', expect.any(Function))
    expect(addSpy).toHaveBeenCalledWith('offline', expect.any(Function))

    sender.send(makeEvent('first'))
    sender.destroy()

    expect(removeSpy).toHaveBeenCalledWith('online', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('offline', expect.any(Function))

    vi.advanceTimersByTime(10000)
    sender.send(makeEvent('second'))
    vi.advanceTimersByTime(10000)
    await Promise.resolve()

    expect(sendCallback).not.toHaveBeenCalled()
    expect(offlineCallback).not.toHaveBeenCalled()
  })
})
