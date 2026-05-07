# 监控和日志文档

## 概述

本文档详细说明宠物服务平台 Electron 桌面应用的监控和日志系统，包括日志收集、错误监控、性能监控以及最佳实践。

## 日志系统

### 日志架构

```
┌─────────────────────────────────────────────────────────┐
│                    日志系统架构                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  主进程日志   │───►│  日志管理器   │───►│  日志文件  ││
│  │              │    │              │    │           ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│         │                   │                   │       │
│         │                   │                   │       │
│         ▼                   ▼                   ▼       │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  渲染进程日志 │───►│  IPC 传输     │───►│  主进程    ││
│  │              │    │              │    │  日志文件  ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│         │                   │                   │       │
│         │                   │                   │       │
│         ▼                   ▼                   ▼       │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐│
│  │  错误监控     │───►│  错误上报     │───►│  监控平台  ││
│  │              │    │              │    │           ││
│  └──────────────┘    └──────────────┘    └───────────┘│
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### 日志级别

#### 日志级别定义

| 级别 | 说明 | 使用场景 |
|------|------|----------|
| `ERROR` | 错误 | 应用错误、异常、崩溃 |
| `WARN` | 警告 | 潜在问题、不推荐的用法 |
| `INFO` | 信息 | 应用状态、重要操作 |
| `DEBUG` | 调试 | 调试信息、详细日志 |
| `TRACE` | 跟踪 | 详细跟踪信息 |

#### 日志级别配置

```typescript
enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
  TRACE = 'trace',
}

interface LogConfig {
  level: LogLevel
  enableConsole: boolean
  enableFile: boolean
  logDirectory: string
  maxFileSize: number
  maxFiles: number
}

const defaultConfig: LogConfig = {
  level: process.env.NODE_ENV === 'development' ? LogLevel.DEBUG : LogLevel.INFO,
  enableConsole: true,
  enableFile: true,
  logDirectory: join(app.getPath('userData'), 'logs'),
  maxFileSize: 10 * 1024 * 1024,
  maxFiles: 5,
}
```

### 主进程日志

#### 日志管理器

```typescript
import { app } from 'electron'
import { join } from 'path'
import * as fs from 'fs'
import * as path from 'path'

class Logger {
  private logDirectory: string
  private currentLogFile: string
  private logStream: fs.WriteStream | null = null

  constructor() {
    this.logDirectory = join(app.getPath('userData'), 'logs')
    this.currentLogFile = join(this.logDirectory, `app-${this.getDateString()}.log`)
    this.init()
  }

  private init(): void {
    if (!fs.existsSync(this.logDirectory)) {
      fs.mkdirSync(this.logDirectory, { recursive: true })
    }

    this.logStream = fs.createWriteStream(this.currentLogFile, { flags: 'a' })
  }

  private getDateString(): string {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  }

  private getTimestamp(): string {
    const now = new Date()
    return now.toISOString()
  }

  private formatMessage(level: string, message: string, data?: unknown): string {
    const timestamp = this.getTimestamp()
    const dataStr = data ? ` ${JSON.stringify(data)}` : ''
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${dataStr}\n`
  }

  error(message: string, data?: unknown): void {
    const formatted = this.formatMessage('error', message, data)
    console.error(formatted.trim())
    this.write(formatted)
  }

  warn(message: string, data?: unknown): void {
    const formatted = this.formatMessage('warn', message, data)
    console.warn(formatted.trim())
    this.write(formatted)
  }

  info(message: string, data?: unknown): void {
    const formatted = this.formatMessage('info', message, data)
    console.info(formatted.trim())
    this.write(formatted)
  }

  debug(message: string, data?: unknown): void {
    if (process.env.NODE_ENV === 'development') {
      const formatted = this.formatMessage('debug', message, data)
      console.debug(formatted.trim())
      this.write(formatted)
    }
  }

  private write(message: string): void {
    if (this.logStream) {
      this.logStream.write(message)
    }
  }

  close(): void {
    if (this.logStream) {
      this.logStream.end()
    }
  }
}

export const logger = new Logger()
```

#### 使用示例

```typescript
import { logger } from './logger'

logger.info('Application started', { version: app.getVersion() })
logger.error('Failed to load file', { path: filePath, error: error.message })
logger.warn('API rate limit reached', { endpoint: '/api/users' })
logger.debug('Cache hit', { key: 'user-123', size: cache.size })
```

### 渲染进程日志

#### IPC 日志接口

```typescript
const validChannels = {
  invoke: [
    'log:error',
    'log:warn',
    'log:info',
    'log:debug',
  ],
}

const electronAPI = {
  logError: async (message: string, data?: unknown): Promise<void> => {
    return await ipcRenderer.invoke('log:error', message, data)
  },

  logWarn: async (message: string, data?: unknown): Promise<void> => {
    return await ipcRenderer.invoke('log:warn', message, data)
  },

  logInfo: async (message: string, data?: unknown): Promise<void> => {
    return await ipcRenderer.invoke('log:info', message, data)
  },

  logDebug: async (message: string, data?: unknown): Promise<void> => {
    return await ipcRenderer.invoke('log:debug', message, data)
  },
}
```

#### 主进程 IPC 处理

```typescript
function setupLogIPC(): void {
  ipcMain.handle('log:error', async (_event, message: string, data?: unknown) => {
    logger.error(message, data)
  })

  ipcMain.handle('log:warn', async (_event, message: string, data?: unknown) => {
    logger.warn(message, data)
  })

  ipcMain.handle('log:info', async (_event, message: string, data?: unknown) => {
    logger.info(message, data)
  })

  ipcMain.handle('log:debug', async (_event, message: string, data?: unknown) => {
    logger.debug(message, data)
  })
}
```

#### 渲染进程使用

```typescript
window.electronAPI.logError('Failed to fetch user data', { userId: 123 })
window.electronAPI.logInfo('User logged in', { username: 'john' })
```

### 日志文件管理

#### 日志文件轮转

```typescript
class LogManager {
  private maxFileSize: number = 10 * 1024 * 1024
  private maxFiles: number = 5

  rotateLogs(): void {
    const files = fs.readdirSync(this.logDirectory)
      .filter(file => file.startsWith('app-') && file.endsWith('.log'))
      .sort()
      .reverse()

    if (files.length >= this.maxFiles) {
      const filesToDelete = files.slice(this.maxFiles - 1)
      filesToDelete.forEach(file => {
        fs.unlinkSync(join(this.logDirectory, file))
      })
    }
  }

  checkLogSize(): void {
    const stats = fs.statSync(this.currentLogFile)
    if (stats.size >= this.maxFileSize) {
      this.rotateLogs()
      this.currentLogFile = join(this.logDirectory, `app-${this.getDateString()}.log`)
      this.logStream = fs.createWriteStream(this.currentLogFile, { flags: 'a' })
    }
  }
}
```

#### 日志清理

```typescript
function cleanOldLogs(): void {
  const logDirectory = join(app.getPath('userData'), 'logs')
  const files = fs.readdirSync(logDirectory)
  const now = Date.now()
  const maxAge = 30 * 24 * 60 * 60 * 1000

  files.forEach(file => {
    const filePath = join(logDirectory, file)
    const stats = fs.statSync(filePath)
    if (now - stats.mtimeMs > maxAge) {
      fs.unlinkSync(filePath)
      logger.info('Deleted old log file', { file })
    }
  })
}
```

## 错误监控

### 错误捕获

#### 主进程错误捕获

```typescript
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', {
    message: error.message,
    stack: error.stack,
    name: error.name,
  })

  reportError(error)

  dialog.showErrorBox(
    '应用程序错误',
    `发生了一个错误：${error.message}\n\n错误日志已保存到：${join(app.getPath('userData'), 'logs')}`
  )
})

process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
  logger.error('Unhandled Rejection', {
    reason: String(reason),
    promise: String(promise),
  })

  reportError(new Error(String(reason)))
})
```

#### 渲染进程错误捕获

```typescript
window.addEventListener('error', (event: ErrorEvent) => {
  window.electronAPI.logError('Renderer Error', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
    stack: event.error?.stack,
  })
})

window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  window.electronAPI.logError('Unhandled Rejection', {
    reason: String(event.reason),
  })
})
```

### 错误上报

#### 错误上报接口

```typescript
interface ErrorReport {
  timestamp: string
  appVersion: string
  electronVersion: string
  platform: string
  arch: string
  error: {
    name: string
    message: string
    stack?: string
  }
  context?: Record<string, unknown>
  userId?: string
  sessionId?: string
}

async function reportError(error: Error, context?: Record<string, unknown>): Promise<void> {
  const report: ErrorReport = {
    timestamp: new Date().toISOString(),
    appVersion: app.getVersion(),
    electronVersion: process.versions.electron,
    platform: process.platform,
    arch: process.arch,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    context,
    userId: getUserId(),
    sessionId: getSessionId(),
  }

  try {
    await fetch('https://api.pet-service.com/errors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(report),
    })
  } catch (err) {
    logger.error('Failed to report error', err)
  }
}
```

#### 使用 Sentry

```typescript
import * as Sentry from '@sentry/electron'

Sentry.init({
  dsn: 'https://your-sentry-dsn@sentry.io/project-id',
  environment: process.env.NODE_ENV,
  release: app.getVersion(),
  beforeSend(event, hint) {
    if (event.exception) {
      logger.error('Exception captured by Sentry', event.exception)
    }
    return event
  },
})

Sentry.captureException(error)
Sentry.captureMessage('Something went wrong')
```

### 错误分类

#### 错误类型

```typescript
enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  FILE_SYSTEM_ERROR = 'FILE_SYSTEM_ERROR',
  API_ERROR = 'API_ERROR',
  RENDER_ERROR = 'RENDER_ERROR',
  IPC_ERROR = 'IPC_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

function classifyError(error: Error): ErrorType {
  if (error.message.includes('network') || error.message.includes('fetch')) {
    return ErrorType.NETWORK_ERROR
  }

  if (error.message.includes('ENOENT') || error.message.includes('EACCES')) {
    return ErrorType.FILE_SYSTEM_ERROR
  }

  if (error.message.includes('API') || error.message.includes('HTTP')) {
    return ErrorType.API_ERROR
  }

  if (error.message.includes('render') || error.message.includes('Vue')) {
    return ErrorType.RENDER_ERROR
  }

  if (error.message.includes('IPC') || error.message.includes('channel')) {
    return ErrorType.IPC_ERROR
  }

  return ErrorType.UNKNOWN_ERROR
}
```

## 性能监控

### 性能指标

#### 应用启动时间

```typescript
const startTime = Date.now()

app.whenReady().then(() => {
  const readyTime = Date.now()
  const startupTime = readyTime - startTime

  logger.info('Application startup time', { startupTime })

  reportMetric('app_startup_time', startupTime)
})
```

#### 窗口加载时间

```typescript
mainWindow.webContents.on('did-finish-load', () => {
  const loadTime = Date.now() - startTime
  logger.info('Window load time', { loadTime })

  reportMetric('window_load_time', loadTime)
})
```

#### 内存使用

```typescript
function monitorMemory(): void {
  const memoryUsage = process.memoryUsage()

  logger.info('Memory usage', {
    rss: formatBytes(memoryUsage.rss),
    heapTotal: formatBytes(memoryUsage.heapTotal),
    heapUsed: formatBytes(memoryUsage.heapUsed),
    external: formatBytes(memoryUsage.external),
  })

  reportMetric('memory_rss', memoryUsage.rss)
  reportMetric('memory_heap_used', memoryUsage.heapUsed)
}

setInterval(monitorMemory, 60000)
```

#### CPU 使用

```typescript
import * as os from 'os'

function monitorCPU(): void {
  const cpus = os.cpus()
  const cpuUsage = cpus.map(cpu => {
    const total = Object.values(cpu.times).reduce((acc, time) => acc + time, 0)
    const idle = cpu.times.idle
    const usage = ((total - idle) / total) * 100
    return usage
  })

  const avgCPUUsage = cpuUsage.reduce((acc, usage) => acc + usage, 0) / cpuUsage.length

  logger.info('CPU usage', { avgCPUUsage })

  reportMetric('cpu_usage', avgCPUUsage)
}

setInterval(monitorCPU, 60000)
```

### 性能上报

#### 性能指标上报

```typescript
interface PerformanceMetric {
  name: string
  value: number
  unit: string
  timestamp: string
  appVersion: string
  platform: string
  userId?: string
  sessionId?: string
}

async function reportMetric(name: string, value: number, unit: string = 'ms'): Promise<void> {
  const metric: PerformanceMetric = {
    name,
    value,
    unit,
    timestamp: new Date().toISOString(),
    appVersion: app.getVersion(),
    platform: process.platform,
    userId: getUserId(),
    sessionId: getSessionId(),
  }

  try {
    await fetch('https://api.pet-service.com/metrics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metric),
    })
  } catch (error) {
    logger.error('Failed to report metric', error)
  }
}
```

### 性能分析

#### 使用 Chrome DevTools

```typescript
mainWindow.webContents.openDevTools()

mainWindow.webContents.session.webRequest.onCompleted((details) => {
  logger.debug('Network request completed', {
    url: details.url,
    method: details.method,
    status: details.statusCode,
    time: details.time,
  })
})
```

#### 性能追踪

```typescript
function tracePerformance(name: string, fn: () => Promise<void>): Promise<void> {
  const startTime = Date.now()

  return fn()
    .then(() => {
      const duration = Date.now() - startTime
      logger.info(`Performance trace: ${name}`, { duration })
      reportMetric(`trace_${name}`, duration)
    })
    .catch((error) => {
      const duration = Date.now() - startTime
      logger.error(`Performance trace failed: ${name}`, { duration, error })
      throw error
    })
}
```

## 用户行为分析

### 事件追踪

#### 事件定义

```typescript
enum EventType {
  APP_START = 'app_start',
  APP_CLOSE = 'app_close',
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  PAGE_VIEW = 'page_view',
  BUTTON_CLICK = 'button_click',
  API_CALL = 'api_call',
  ERROR_OCCURRED = 'error_occurred',
}

interface AnalyticsEvent {
  type: EventType
  timestamp: string
  userId?: string
  sessionId?: string
  properties?: Record<string, unknown>
}
```

#### 事件上报

```typescript
async function trackEvent(
  type: EventType,
  properties?: Record<string, unknown>
): Promise<void> {
  const event: AnalyticsEvent = {
    type,
    timestamp: new Date().toISOString(),
    userId: getUserId(),
    sessionId: getSessionId(),
    properties,
  }

  logger.info('Analytics event', event)

  try {
    await fetch('https://api.pet-service.com/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    })
  } catch (error) {
    logger.error('Failed to track event', error)
  }
}
```

#### 使用示例

```typescript
trackEvent(EventType.APP_START, { version: app.getVersion() })
trackEvent(EventType.USER_LOGIN, { username: 'john' })
trackEvent(EventType.PAGE_VIEW, { page: '/dashboard' })
trackEvent(EventType.BUTTON_CLICK, { button: 'submit', form: 'login' })
```

### 会话管理

#### 会话 ID 生成

```typescript
import { v4 as uuidv4 } from 'uuid'

let sessionId: string | null = null

function getSessionId(): string {
  if (!sessionId) {
    sessionId = uuidv4()
  }
  return sessionId
}

function resetSessionId(): void {
  sessionId = null
}
```

#### 会话追踪

```typescript
app.on('ready', () => {
  trackEvent(EventType.APP_START, { sessionId: getSessionId() })
})

app.on('before-quit', () => {
  trackEvent(EventType.APP_CLOSE, { sessionId: getSessionId() })
  resetSessionId()
})
```

## 监控面板

### 日志查看器

#### 主进程日志查看器

```typescript
import { dialog } from 'electron'

async function openLogViewer(): Promise<void> {
  const logDirectory = join(app.getPath('userData'), 'logs')
  await shell.openPath(logDirectory)
}

ipcMain.handle('log:openViewer', async () => {
  await openLogViewer()
})
```

#### 渲染进程日志查看器

```typescript
async function viewLogs(): Promise<void> {
  await window.electronAPI.invoke('log:openViewer')
}
```

### 监控数据可视化

#### 使用 Grafana

1. 安装 Grafana
2. 配置数据源（InfluxDB、Prometheus 等）
3. 创建监控面板
4. 配置告警规则

#### 监控指标

- 应用启动时间
- 窗口加载时间
- 内存使用
- CPU 使用
- 错误率
- API 响应时间
- 用户活跃度

## 最佳实践

### 1. 日志最佳实践

#### 使用结构化日志

```typescript
logger.info('User action', {
  action: 'login',
  userId: 123,
  username: 'john',
  timestamp: new Date().toISOString(),
})
```

#### 避免敏感信息

```typescript
logger.info('User logged in', {
  userId: user.id,
  username: user.username,
})
```

#### 使用合适的日志级别

```typescript
logger.error('Failed to connect to database', { error: error.message })
logger.warn('API rate limit approaching', { current: 95, limit: 100 })
logger.info('User logged in', { userId: 123 })
logger.debug('Cache hit', { key: 'user-123' })
```

### 2. 错误处理最佳实践

#### 捕获所有错误

```typescript
try {
  await riskyOperation()
} catch (error) {
  logger.error('Operation failed', { error: error.message })
  reportError(error)
  showUserError('操作失败，请稍后重试')
}
```

#### 提供有用的错误信息

```typescript
throw new Error(`Failed to load file ${filePath}: ${error.message}`)
```

#### 分类错误

```typescript
function handleError(error: Error): void {
  const errorType = classifyError(error)

  switch (errorType) {
    case ErrorType.NETWORK_ERROR:
      showNetworkError()
      break
    case ErrorType.FILE_SYSTEM_ERROR:
      showFileSystemError()
      break
    default:
      showGenericError()
  }
}
```

### 3. 性能监控最佳实践

#### 监控关键指标

- 应用启动时间
- 窗口加载时间
- API 响应时间
- 内存使用
- CPU 使用

#### 设置性能阈值

```typescript
const THRESHOLDS = {
  startupTime: 3000,
  loadTime: 2000,
  apiResponseTime: 1000,
  memoryUsage: 500 * 1024 * 1024,
}

function checkPerformance(metric: string, value: number): void {
  const threshold = THRESHOLDS[metric]
  if (threshold && value > threshold) {
    logger.warn(`Performance threshold exceeded: ${metric}`, { value, threshold })
  }
}
```

### 4. 隐私保护

#### 匿名化用户数据

```typescript
function anonymizeUserId(userId: string): string {
  return crypto.createHash('sha256').update(userId).digest('hex')
}
```

#### 遵守隐私法规

- GDPR（欧盟）
- CCPA（加州）
- 其他地区隐私法规

## 总结

本文档详细介绍了宠物服务平台 Electron 桌面应用的监控和日志系统，包括：

1. **日志系统**：日志级别、主进程日志、渲染进程日志、日志文件管理
2. **错误监控**：错误捕获、错误上报、错误分类
3. **性能监控**：性能指标、性能上报、性能分析
4. **用户行为分析**：事件追踪、会话管理
5. **监控面板**：日志查看器、监控数据可视化
6. **最佳实践**：日志最佳实践、错误处理最佳实践、性能监控最佳实践、隐私保护

通过完善的监控和日志系统，可以及时发现和解决问题，提高应用的稳定性和用户体验。
