import type { TrackingConfig } from './types'

const defaultConfig: TrackingConfig = {
  enabled: true,
  endpoint: '/api/tracking/events',
  batchSize: 10,
  batchDelay: 5000,
  retryAttempts: 3,
  retryDelay: 1000,
  enableOfflineStorage: true,
  debug: false
}

let config: TrackingConfig = { ...defaultConfig }

export function getConfig(): TrackingConfig {
  return config
}

export function setConfig(newConfig: Partial<TrackingConfig>): void {
  config = { ...config, ...newConfig }
}

export function resetConfig(): void {
  config = { ...defaultConfig }
}
