import { Client, IMessage, IFrame } from '@stomp/stompjs'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export interface WebSocketConfig {
  url?: string
  reconnectAttempts?: number
  heartbeatInterval?: number
  debug?: boolean
}

export interface Subscription {
  destination: string
  callback: (message: any) => void
  unsubscribe?: () => void
}

class WebSocketService {
  private client: Client | null = null
  private config: WebSocketConfig
  private status: ConnectionStatus = 'disconnected'
  private reconnectCount = 0
  private maxReconnectAttempts: number
  private heartbeatInterval: number
  private subscriptions: Map<string, Subscription> = new Map()
  private statusListeners: Set<(status: ConnectionStatus) => void> = new Set()
  private reconnectTimer: number | null = null
  private heartbeatTimer: number | null = null

  constructor(config: WebSocketConfig = {}) {
    this.config = {
      url: config.url || 'ws://localhost:8080/ws/bi',
      reconnectAttempts: config.reconnectAttempts ?? 3,
      heartbeatInterval: config.heartbeatInterval ?? 30000,
      debug: config.debug ?? false
    }
    this.maxReconnectAttempts = this.config.reconnectAttempts || 3
    this.heartbeatInterval = this.config.heartbeatInterval || 30000
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.status === 'connected' || this.status === 'connecting') {
        resolve()
        return
      }

      this.status = 'connecting'
      this.notifyStatusChange()

      this.client = new Client({
        brokerURL: this.config.url,
        connectHeaders: {},
        debug: this.config.debug ? (str: string) => console.log('[STOMP]', str) : undefined,
        reconnectDelay: 5000,
        heartbeatIncoming: this.heartbeatInterval,
        heartbeatOutgoing: this.heartbeatInterval,
        onConnect: (frame: IFrame) => {
          void frame
          this.status = 'connected'
          this.reconnectCount = 0
          this.notifyStatusChange()
          this.startHeartbeat()
          this.resubscribeAll()
          if (this.config.debug) {
            console.log('[WebSocket] Connected successfully')
          }
          resolve()
        },
        onDisconnect: (frame: IFrame) => {
          void frame
          this.status = 'disconnected'
          this.notifyStatusChange()
          this.stopHeartbeat()
          if (this.config.debug) {
            console.log('[WebSocket] Disconnected')
          }
          this.attemptReconnect()
        },
        onStompError: (frame: IFrame) => {
          this.status = 'error'
          this.notifyStatusChange()
          console.error('[WebSocket] STOMP error:', frame.headers['message'])
          reject(new Error(frame.headers['message']))
        },
        onWebSocketError: (event: Event) => {
          this.status = 'error'
          this.notifyStatusChange()
          console.error('[WebSocket] WebSocket error:', event)
          reject(new Error('WebSocket connection error'))
        }
      })

      this.client.activate()
    })
  }

  disconnect(): void {
    this.stopHeartbeat()
    this.clearReconnectTimer()
    
    if (this.client && this.client.active) {
      this.client.deactivate()
    }
    
    this.client = null
    this.status = 'disconnected'
    this.notifyStatusChange()
    this.subscriptions.clear()
  }

  subscribe(destination: string, callback: (message: any) => void): () => void {
    if (!this.client || !this.client.connected) {
      console.warn('[WebSocket] Cannot subscribe, not connected')
      return () => {}
    }

    const subscription = this.client.subscribe(destination, (message: IMessage) => {
      try {
        const body = JSON.parse(message.body)
        callback(body)
      } catch (error) {
        callback(message.body)
      }
    })

    const sub: Subscription = {
      destination,
      callback,
      unsubscribe: () => subscription.unsubscribe()
    }

    this.subscriptions.set(destination, sub)

    return () => {
      subscription.unsubscribe()
      this.subscriptions.delete(destination)
    }
  }

  send(destination: string, message: any, headers: any = {}): void {
    if (!this.client || !this.client.connected) {
      console.warn('[WebSocket] Cannot send message, not connected')
      return
    }

    const body = typeof message === 'string' ? message : JSON.stringify(message)
    this.client.publish({
      destination,
      body,
      headers
    })
  }

  getStatus(): ConnectionStatus {
    return this.status
  }

  isConnected(): boolean {
    return this.status === 'connected'
  }

  onStatusChange(listener: (status: ConnectionStatus) => void): () => void {
    this.statusListeners.add(listener)
    return () => {
      this.statusListeners.delete(listener)
    }
  }

  private notifyStatusChange(): void {
    this.statusListeners.forEach(listener => listener(this.status))
  }

  private startHeartbeat(): void {
    this.stopHeartbeat()
    
    this.heartbeatTimer = window.setInterval(() => {
      if (this.client && this.client.connected) {
        /* keep-alive */
      }
    }, this.heartbeatInterval)
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      window.clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectCount >= this.maxReconnectAttempts) {
      console.error('[WebSocket] Max reconnect attempts reached')
      this.clearReconnectTimer()
      return
    }

    this.clearReconnectTimer()
    
    this.reconnectCount++
    const delay = Math.min(1000 * Math.pow(2, this.reconnectCount), 30000)
    
    if (this.config.debug) {
      console.log(`[WebSocket] Attempting reconnect ${this.reconnectCount}/${this.maxReconnectAttempts} in ${delay}ms`)
    }

    this.reconnectTimer = window.setTimeout(() => {
      this.connect().catch(error => {
        console.error('[WebSocket] Reconnect failed:', error)
      })
    }, delay)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  private resubscribeAll(): void {
    this.subscriptions.forEach((sub, destination) => {
      this.subscribe(destination, sub.callback)
    })
  }
}

let instance: WebSocketService | null = null

export function getWebSocketService(config?: WebSocketConfig): WebSocketService {
  if (!instance) {
    instance = new WebSocketService(config)
  }
  return instance
}

export function createWebSocketService(config?: WebSocketConfig): WebSocketService {
  return new WebSocketService(config)
}

export default getWebSocketService
