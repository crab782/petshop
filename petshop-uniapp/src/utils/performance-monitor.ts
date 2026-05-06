/**
 * 性能监控模块
 * 提供响应时间监控、错误率监控、资源利用率监控、网络性能监控等功能
 */

/**
 * 性能指标类型
 */
export interface PerformanceMetrics {
  /** API 响应时间 (ms) */
  responseTime: number
  /** P95 延迟 (ms) */
  p95Latency: number
  /** P99 延迟 (ms) */
  p99Latency: number
  /** 错误率 (0-1) */
  errorRate: number
  /** 请求成功率 (0-1) */
  successRate: number
  /** 重试次数 */
  retryCount: number
  /** 内存使用 (MB) */
  memoryUsage?: number
  /** CPU 使用率 (0-1) */
  cpuUsage?: number
  /** 存储空间使用 (MB) */
  storageUsage?: number
}

/**
 * 错误信息
 */
export interface ErrorInfo {
  /** 错误类型 */
  type: string
  /** 错误消息 */
  message: string
  /** 错误堆栈 */
  stack?: string
  /** 发生时间 */
  timestamp: number
  /** 页面路径 */
  pagePath: string
  /** 额外信息 */
  extra?: Record<string, any>
}

/**
 * 网络请求指标
 */
export interface NetworkMetrics {
  /** 请求 URL */
  url: string
  /** 请求方法 */
  method: string
  /** 响应时间 (ms) */
  responseTime: number
  /** 状态码 */
  statusCode: number
  /** 是否成功 */
  success: boolean
  /** 重试次数 */
  retryCount: number
  /** 错误信息 */
  error?: string
  /** 时间戳 */
  timestamp: number
}

/**
 * 告警配置
 */
export interface AlertConfig {
  /** 告警名称 */
  name: string
  /** 告警类型 */
  type: 'responseTime' | 'errorRate' | 'memory' | 'cpu' | 'storage'
  /** 阈值 */
  threshold: number
  /** 比较操作符 */
  operator: '>' | '<' | '>=' | '<=' | '=='
  /** 告警级别 */
  level: 'info' | 'warning' | 'error' | 'critical'
  /** 是否启用 */
  enabled: boolean
  /** 通知方式 */
  notifications: NotificationChannel[]
  /** 冷却时间 (秒) */
  cooldown?: number
}

/**
 * 通知渠道
 */
export type NotificationChannel = 'email' | 'sms' | 'webhook'

/**
 * 性能监控配置
 */
export interface PerformanceMonitorConfig {
  /** 是否启用监控 */
  enabled: boolean
  /** 数据上报地址 */
  reportUrl: string
  /** 上报间隔 (毫秒) */
  reportInterval: number
  /** 是否启用批量上报 */
  enableBatchReport: boolean
  /** 批量上报最大条数 */
  maxBatchSize: number
  /** 采样率 (0-1) */
  sampleRate: number
  /** 告警配置 */
  alertConfigs: AlertConfig[]
  /** 是否记录详细日志 */
  enableDetailedLog: boolean
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: PerformanceMonitorConfig = {
  enabled: true,
  reportUrl: '/api/performance/report',
  reportInterval: 30000,
  enableBatchReport: true,
  maxBatchSize: 50,
  sampleRate: 0.1,
  alertConfigs: [
    {
      name: '高响应时间告警',
      type: 'responseTime',
      threshold: 3000,
      operator: '>',
      level: 'warning',
      enabled: true,
      notifications: ['webhook'],
      cooldown: 300
    },
    {
      name: '高错误率告警',
      type: 'errorRate',
      threshold: 0.05,
      operator: '>',
      level: 'error',
      enabled: true,
      notifications: ['email', 'webhook'],
      cooldown: 600
    },
    {
      name: '内存使用告警',
      type: 'memory',
      threshold: 800,
      operator: '>',
      level: 'warning',
      enabled: true,
      notifications: ['webhook'],
      cooldown: 300
    }
  ],
  enableDetailedLog: false
}

/**
 * 性能监控器类
 */
class PerformanceMonitor {
  private config: PerformanceMonitorConfig
  private metricsBuffer: NetworkMetrics[] = []
  private errorsBuffer: ErrorInfo[] = []
  private responseTimes: number[] = []
  private errorCount: number = 0
  private totalCount: number = 0
  private retryCount: number = 0
  private reportTimer: any = null
  private lastAlertTimes: Map<string, number> = new Map()

  constructor(config?: Partial<PerformanceMonitorConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.init()
  }

  /**
   * 初始化监控
   */
  private init(): void {
    if (!this.config.enabled) {
      return
    }

    this.startPeriodicReport()
    this.setupErrorHandlers()
  }

  /**
   * 设置错误处理器
   */
  private setupErrorHandlers(): void {
    if (typeof uni !== 'undefined') {
      uni.onError((res: any) => {
        this.captureError({
          type: 'uni_error',
          message: res?.errMsg || '未知错误',
          stack: res?.stack,
          extra: res
        })
      })
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('error', (event) => {
        this.captureError({
          type: 'window_error',
          message: event.message,
          stack: event.error?.stack,
          extra: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno
          }
        })
      })

      window.addEventListener('unhandledrejection', (event) => {
        this.captureError({
          type: 'unhandled_rejection',
          message: event.reason?.message || 'Promise 拒绝',
          stack: event.reason?.stack,
          extra: { reason: event.reason }
        })
      })
    }
  }

  /**
   * 记录 API 请求开始
   */
  startRecording(url: string, method: string = 'GET'): string {
    const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    ;(this as any).requestStartTime = (this as any).requestStartTime || new Map()
    ;(this as any).requestStartTime.set(requestId, {
      url,
      method,
      startTime: Date.now()
    })
    return requestId
  }

  /**
   * 记录 API 请求结束
   */
  endRecording(
    requestId: string,
    statusCode: number,
    success: boolean,
    error?: string,
    retryCount: number = 0
  ): void {
    const startTimeMap = (this as any).requestStartTime as Map<string, any>
    const startTimeInfo = startTimeMap?.get(requestId)

    if (!startTimeInfo) {
      return
    }

    const responseTime = Date.now() - startTimeInfo.startTime
    const metrics: NetworkMetrics = {
      url: startTimeInfo.url,
      method: startTimeInfo.method,
      responseTime,
      statusCode,
      success,
      retryCount,
      timestamp: Date.now()
    }

    if (error) {
      metrics.error = error
    }

    this.recordMetrics(metrics)
    startTimeMap.delete(requestId)
  }

  /**
   * 记录性能指标
   */
  recordMetrics(metrics: NetworkMetrics): void {
    if (!this.config.enabled) {
      return
    }

    if (Math.random() > this.config.sampleRate) {
      return
    }

    this.metricsBuffer.push(metrics)
    this.responseTimes.push(metrics.responseTime)
    this.totalCount++

    if (!metrics.success) {
      this.errorCount++
    }

    this.retryCount += metrics.retryCount

    if (this.config.enableBatchReport && this.metricsBuffer.length >= this.config.maxBatchSize) {
      this.reportMetrics()
    }
  }

  /**
   * 捕获错误
   */
  captureError(error: Partial<ErrorInfo>): void {
    if (!this.config.enabled) {
      return
    }

    const errorInfo: ErrorInfo = {
      type: error.type || 'unknown',
      message: error.message || '未知错误',
      stack: error.stack,
      timestamp: Date.now(),
      pagePath: this.getCurrentPagePath(),
      extra: error.extra
    }

    this.errorsBuffer.push(errorInfo)
    this.errorCount++
    this.totalCount++

    if (this.config.enableDetailedLog) {
      console.error('[Performance Monitor] Error captured:', errorInfo)
    }

    if (this.config.enableBatchReport && this.errorsBuffer.length >= this.config.maxBatchSize) {
      this.reportMetrics()
    }
  }

  /**
   * 获取当前页面路径
   */
  private getCurrentPagePath(): string {
    try {
      const pages = getCurrentPages()
      if (pages && pages.length > 0) {
        return pages[pages.length - 1].route
      }
    } catch (e) {
      // 忽略错误
    }
    return 'unknown'
  }

  /**
   * 计算性能指标
   */
  getMetrics(): PerformanceMetrics {
    const sorted = [...this.responseTimes].sort((a, b) => a - b)
    const p95Index = Math.floor(sorted.length * 0.95)
    const p99Index = Math.floor(sorted.length * 0.99)

    return {
      responseTime: this.responseTimes.length > 0
        ? this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length
        : 0,
      p95Latency: sorted[p95Index] || 0,
      p99Latency: sorted[p99Index] || 0,
      errorRate: this.totalCount > 0 ? this.errorCount / this.totalCount : 0,
      successRate: this.totalCount > 0 ? 1 - (this.errorCount / this.totalCount) : 0,
      retryCount: this.retryCount,
      memoryUsage: this.getMemoryUsage(),
      cpuUsage: this.getCPUUsage(),
      storageUsage: this.getStorageUsage()
    }
  }

  /**
   * 获取内存使用情况
   */
  private getMemoryUsage(): number | undefined {
    try {
      if (typeof uni !== 'undefined' && uni.getSystemInfoSync) {
        const info = uni.getSystemInfoSync()
        return (info as any).memorySize ? (info as any).memorySize / 1024 / 1024 : undefined
      }
    } catch (e) {
      // 忽略错误
    }
    return undefined
  }

  /**
   * 获取 CPU 使用率
   */
  private getCPUUsage(): number | undefined {
    try {
      if (typeof uni !== 'undefined' && uni.getSystemInfoSync) {
        const info = uni.getSystemInfoSync()
        return (info as any).cpuUsage || undefined
      }
    } catch (e) {
      // 忽略错误
    }
    return undefined
  }

  /**
   * 获取存储使用情况
   */
  private getStorageUsage(): number | undefined {
    try {
      if (typeof uni !== 'undefined') {
        const info = uni.getStorageInfoSync()
        return (info.currentSize || 0) / 1024
      }
    } catch (e) {
      // 忽略错误
    }
    return undefined
  }

  /**
   * 上报性能数据
   */
  async reportMetrics(): Promise<void> {
    if (!this.config.enabled || !this.config.reportUrl) {
      return
    }

    const metricsToReport = {
      timestamp: Date.now(),
      pagePath: this.getCurrentPagePath(),
      performance: this.getMetrics(),
      networkMetrics: [...this.metricsBuffer],
      errors: [...this.errorsBuffer]
    }

    try {
      if (typeof uni !== 'undefined') {
        uni.request({
          url: this.config.reportUrl,
          method: 'POST',
          data: metricsToReport,
          header: {
            'Content-Type': 'application/json'
          }
        })
      }
    } catch (e) {
      if (this.config.enableDetailedLog) {
        console.error('[Performance Monitor] Report failed:', e)
      }
    } finally {
      this.metricsBuffer = []
      this.errorsBuffer = []
    }

    this.checkAlerts(metricsToReport.performance)
  }

  /**
   * 检查告警
   */
  private checkAlerts(metrics: PerformanceMetrics): void {
    const now = Date.now()

    this.config.alertConfigs.forEach((config) => {
      if (!config.enabled) {
        return
      }

      const lastAlertTime = this.lastAlertTimes.get(config.name) || 0
      if (now - lastAlertTime < (config.cooldown || 0) * 1000) {
        return
      }

      let shouldAlert = false
      let currentValue = 0

      switch (config.type) {
        case 'responseTime':
          currentValue = metrics.p95Latency
          break
        case 'errorRate':
          currentValue = metrics.errorRate
          break
        case 'memory':
          currentValue = metrics.memoryUsage || 0
          break
        case 'cpu':
          currentValue = metrics.cpuUsage || 0
          break
        case 'storage':
          currentValue = metrics.storageUsage || 0
          break
      }

      switch (config.operator) {
        case '>':
          shouldAlert = currentValue > config.threshold
          break
        case '<':
          shouldAlert = currentValue < config.threshold
          break
        case '>=':
          shouldAlert = currentValue >= config.threshold
          break
        case '<=':
          shouldAlert = currentValue <= config.threshold
          break
        case '==':
          shouldAlert = currentValue === config.threshold
          break
      }

      if (shouldAlert) {
        this.sendAlert(config, currentValue, metrics)
        this.lastAlertTimes.set(config.name, now)
      }
    })
  }

  /**
   * 发送告警
   */
  private async sendAlert(
    config: AlertConfig,
    currentValue: number,
    metrics: PerformanceMetrics
  ): Promise<void> {
    const alertData = {
      alertName: config.name,
      alertType: config.type,
      alertLevel: config.level,
      currentValue,
      threshold: config.threshold,
      timestamp: Date.now(),
      pagePath: this.getCurrentPagePath(),
      metrics
    }

    if (this.config.enableDetailedLog) {
      console.warn('[Performance Monitor] Alert triggered:', alertData)
    }

    for (const channel of config.notifications) {
      try {
        switch (channel) {
          case 'webhook':
            await this.sendWebhookAlert(alertData)
            break
          case 'email':
            await this.sendEmailAlert(alertData)
            break
          case 'sms':
            await this.sendSmsAlert(alertData)
            break
        }
      } catch (e) {
        if (this.config.enableDetailedLog) {
          console.error(`[Performance Monitor] Failed to send ${channel} alert:`, e)
        }
      }
    }
  }

  /**
   * 发送 Webhook 告警
   */
  private async sendWebhookAlert(data: any): Promise<void> {
    if (typeof uni !== 'undefined') {
      uni.request({
        url: '/api/alerts/webhook',
        method: 'POST',
        data,
        header: {
          'Content-Type': 'application/json'
        }
      })
    }
  }

  /**
   * 发送邮件告警
   */
  private async sendEmailAlert(data: any): Promise<void> {
    if (typeof uni !== 'undefined') {
      uni.request({
        url: '/api/alerts/email',
        method: 'POST',
        data,
        header: {
          'Content-Type': 'application/json'
        }
      })
    }
  }

  /**
   * 发送短信告警
   */
  private async sendSmsAlert(data: any): Promise<void> {
    if (typeof uni !== 'undefined') {
      uni.request({
        url: '/api/alerts/sms',
        method: 'POST',
        data,
        header: {
          'Content-Type': 'application/json'
        }
      })
    }
  }

  /**
   * 启动定时上报
   */
  private startPeriodicReport(): void {
    if (this.reportTimer) {
      clearInterval(this.reportTimer)
    }

    this.reportTimer = setInterval(() => {
      if (this.metricsBuffer.length > 0 || this.errorsBuffer.length > 0) {
        this.reportMetrics()
      }
    }, this.config.reportInterval)
  }

  /**
   * 停止监控
   */
  stop(): void {
    if (this.reportTimer) {
      clearInterval(this.reportTimer)
      this.reportTimer = null
    }
    this.metricsBuffer = []
    this.errorsBuffer = []
    this.responseTimes = []
    this.errorCount = 0
    this.totalCount = 0
    this.retryCount = 0
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<PerformanceMonitorConfig>): void {
    this.config = { ...this.config, ...config }
    if (config.reportInterval) {
      this.startPeriodicReport()
    }
  }

  /**
   * 重置指标
   */
  resetMetrics(): void {
    this.metricsBuffer = []
    this.errorsBuffer = []
    this.responseTimes = []
    this.errorCount = 0
    this.totalCount = 0
    this.retryCount = 0
  }
}

let instance: PerformanceMonitor | null = null

export function getPerformanceMonitor(): PerformanceMonitor {
  if (!instance) {
    instance = new PerformanceMonitor()
  }
  return instance
}

export function createPerformanceMonitor(config?: Partial<PerformanceMonitorConfig>): PerformanceMonitor {
  instance = new PerformanceMonitor(config)
  return instance
}

export default PerformanceMonitor
