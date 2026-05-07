# Electron 架构说明文档

## 概述

本文档详细说明宠物服务平台 Electron 桌面应用的架构设计，包括主进程、渲染进程、IPC 通信机制以及安全最佳实践。

## 架构总览

```
┌─────────────────────────────────────────────────────────┐
│                    Electron 应用                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────┐          ┌──────────────────┐   │
│  │   主进程 (Main)   │◄────────►│  渲染进程 (Vue)   │   │
│  │                  │   IPC    │                  │   │
│  │  - 窗口管理       │  通信    │  - 用户界面       │   │
│  │  - 原生 API      │          │  - 业务逻辑       │   │
│  │  - 文件系统       │          │  - 状态管理       │   │
│  │  - 系统托盘       │          │  - API 调用       │   │
│  └──────────────────┘          └──────────────────┘   │
│         │                               │               │
│         │                               │               │
│         ▼                               ▼               │
│  ┌──────────────────┐          ┌──────────────────┐   │
│  │   工具模块        │          │  预加载脚本       │   │
│  │  - auth.ts       │          │  - preload.ts    │   │
│  │  - cache.ts      │          │  - API 桥接      │   │
│  │  - updater.ts    │          │  - 安全隔离      │   │
│  └──────────────────┘          └──────────────────┘   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## 主进程架构

### 核心职责

主进程（Main Process）是 Electron 应用的入口点，负责：

1. **窗口管理**：创建、控制和管理应用窗口
2. **原生 API**：提供访问操作系统原生功能的能力
3. **生命周期管理**：处理应用的启动、退出等生命周期事件
4. **IPC 服务端**：响应渲染进程的 IPC 请求

### 主进程文件结构

```
electron/
├── main/
│   ├── main.ts          # 主进程入口文件
│   └── __tests__/       # 主进程测试
├── preload/
│   ├── preload.ts       # 预加载脚本
│   └── __tests__/       # 预加载脚本测试
└── utils/
    ├── auth.ts          # 认证工具
    ├── cache.ts         # 缓存工具
    ├── updater.ts       # 自动更新工具
    └── __tests__/       # 工具测试
```

### 主进程核心模块

#### 1. 窗口管理

```typescript
function createWindow(): void {
  const savedState = restoreWindowState()

  mainWindow = new BrowserWindow({
    width: savedState.width,
    height: savedState.height,
    minWidth: 800,
    minHeight: 600,
    x: savedState.x,
    y: savedState.y,
    title: '宠物服务平台',
    icon: getWindowIcon(),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: !isDev,
    },
  })

  if (savedState.isMaximized) {
    mainWindow.maximize()
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })
}
```

**关键配置说明**：
- `contextIsolation: true`：启用上下文隔离，提高安全性
- `nodeIntegration: false`：禁用 Node.js 集成，防止渲染进程直接访问 Node.js
- `sandbox: false`：禁用沙箱以支持预加载脚本
- `webSecurity`：生产环境启用 Web 安全策略

#### 2. 系统托盘

```typescript
function createTray(): void {
  const icon = getWindowIcon()
  tray = new Tray(icon.resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: (): void => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) {
            mainWindow.restore()
          }
          mainWindow.show()
          mainWindow.focus()
        }
      },
    },
    {
      label: '重新加载',
      click: (): void => {
        if (mainWindow) {
          mainWindow.reload()
        }
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: (): void => {
        app.quit()
      },
    },
  ])

  tray.setToolTip('宠物服务平台')
  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.show()
      mainWindow.focus()
    }
  })
}
```

#### 3. 应用菜单

```typescript
function createApplicationMenu(): void {
  const template: MenuItemConstructorOptions[] = []

  if (process.platform === 'darwin') {
    template.push({
      label: app.name,
      submenu: [
        { role: 'about' as const, label: '关于宠物服务平台' },
        { type: 'separator' },
        { role: 'services' as const },
        { type: 'separator' },
        { role: 'hide' as const, label: '隐藏' },
        { role: 'hideOthers' as const, label: '隐藏其他' },
        { role: 'unhide' as const, label: '显示所有' },
        { type: 'separator' },
        { role: 'quit' as const, label: '退出' },
      ],
    })
  }

  template.push({
    label: '文件',
    submenu: [
      {
        label: '新建窗口',
        accelerator: process.platform === 'darwin' ? 'Cmd+N' : 'Ctrl+N',
        click: (): void => {
          createWindow()
        },
      },
      { type: 'separator' },
      {
        label: '关闭窗口',
        accelerator: process.platform === 'darwin' ? 'Cmd+W' : 'Ctrl+W',
        click: (): void => {
          mainWindow?.close()
        },
      },
      { type: 'separator' },
      {
        label: '退出',
        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Alt+F4',
        click: (): void => {
          app.quit()
        },
      },
    ],
  })

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}
```

#### 4. 窗口状态持久化

```typescript
interface WindowState {
  width: number
  height: number
  x?: number
  y?: number
  isMaximized: boolean
}

const store = new Store<{ windowState: WindowState }>({
  defaults: {
    windowState: {
      width: 1200,
      height: 800,
      isMaximized: false,
    },
  },
})

function saveWindowState(): void {
  if (!mainWindow) return

  const windowState: WindowState = {
    width: mainWindow.getBounds().width,
    height: mainWindow.getBounds().height,
    x: mainWindow.getBounds().x,
    y: mainWindow.getBounds().y,
    isMaximized: mainWindow.isMaximized(),
  }

  store.set('windowState', windowState)
}

function restoreWindowState(): WindowState {
  return store.get('windowState')
}
```

## 渲染进程架构

### 核心职责

渲染进程（Renderer Process）负责：

1. **用户界面渲染**：使用 Vue 3 渲染用户界面
2. **业务逻辑处理**：处理用户交互和业务逻辑
3. **状态管理**：使用 Pinia 管理应用状态
4. **API 调用**：通过 HTTP 或 IPC 与后端通信

### 渲染进程技术栈

- **框架**：Vue 3.5 + TypeScript
- **构建工具**：Vite 8.x
- **UI 库**：Element Plus 2.13
- **状态管理**：Pinia 3.x
- **路由**：Vue Router 5.x

### 渲染进程目录结构

```
src/
├── api/              # API 调用模块
├── assets/           # 静态资源
├── components/       # 公共组件
├── composables/      # 组合式函数
├── router/           # 路由配置
├── stores/           # Pinia 状态管理
├── types/            # TypeScript 类型定义
├── utils/            # 工具函数
└── views/            # 页面组件
```

### 渲染进程入口

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
```

## IPC 通信机制

### IPC 架构

Electron 使用 IPC（Inter-Process Communication）实现主进程和渲染进程之间的通信。

```
┌──────────────────┐                    ┌──────────────────┐
│   渲染进程        │                    │   主进程          │
│                  │                    │                  │
│  electronAPI     │                    │  ipcMain         │
│    .invoke() ────┼─────── ipc ───────►│    .handle()     │
│    .send()    ───┼─────── ipc ───────►│    .on()         │
│    .receive() ◄──┼─────── ipc ────────│    .send()       │
│                  │                    │                  │
└──────────────────┘                    └──────────────────┘
```

### IPC 通信方式

#### 1. 渲染进程 → 主进程（请求-响应模式）

**渲染进程**：
```typescript
const result = await window.electronAPI.getVersion()
console.log(result.data)
```

**主进程**：
```typescript
ipcMain.handle('app:getVersion', async () => {
  try {
    const versionInfo: VersionInfo = {
      app: app.getVersion(),
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
      v8: process.versions.v8,
    }
    return { success: true, data: versionInfo }
  } catch (error) {
    return { success: false, error: String(error) }
  }
})
```

#### 2. 渲染进程 → 主进程（单向消息）

**渲染进程**：
```typescript
window.electronAPI.minimize()
```

**主进程**：
```typescript
ipcMain.on('window:minimize', () => {
  mainWindow?.minimize()
})
```

#### 3. 主进程 → 渲染进程（推送消息）

**主进程**：
```typescript
mainWindow.webContents.send('notification:clicked', { id: 123 })
```

**渲染进程**：
```typescript
window.electronAPI.receive('notification:clicked', (data) => {
  console.log('Notification clicked:', data)
})
```

### IPC API 分类

#### 应用信息 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `getVersion()` | 获取应用版本信息 | 无 | `VersionInfo` |
| `getSystemInfo()` | 获取系统信息 | 无 | `SystemInfo` |
| `getEnv()` | 获取环境变量配置 | 无 | `EnvConfig` |

#### 文件系统 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `selectFile(options)` | 选择文件 | `OpenFileOptions` | `string[] \| null` |
| `saveFile(options)` | 保存文件 | `SaveFileOptions` | `string \| null` |
| `selectFolder(options)` | 选择文件夹 | `SelectFolderOptions` | `string \| null` |
| `readFile(filePath)` | 读取文件 | `string` | `string` |
| `writeFile(filePath, content)` | 写入文件 | `string, string` | `void` |
| `fileExists(filePath)` | 检查文件是否存在 | `string` | `boolean` |
| `deleteFile(filePath)` | 删除文件 | `string` | `void` |

#### 剪贴板 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `copyText(text)` | 复制文本 | `string` | `void` |
| `getText()` | 获取文本 | 无 | `string` |
| `copyImage(imagePath)` | 复制图片 | `string` | `void` |
| `getImage()` | 获取图片 | 无 | `string` (base64) |
| `clearClipboard()` | 清空剪贴板 | 无 | `void` |

#### 通知 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `showNotification(title, body)` | 显示通知 | `string, string` | `void` |

#### 认证 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `saveToken(tokenData)` | 保存令牌 | `TokenData` | `void` |
| `getToken()` | 获取令牌 | 无 | `TokenData \| null` |
| `removeToken()` | 移除令牌 | 无 | `void` |
| `isTokenValid()` | 检查令牌是否有效 | 无 | `boolean` |
| `updateAccessToken(accessToken, expiresAt)` | 更新访问令牌 | `string, number` | `void` |
| `getAccessToken()` | 获取访问令牌 | 无 | `string \| null` |
| `getRefreshToken()` | 获取刷新令牌 | 无 | `string \| null` |
| `getTokenExpiry()` | 获取令牌过期时间 | 无 | `number \| null` |
| `getUserInfo()` | 获取用户信息 | 无 | `UserInfo \| null` |

#### 缓存 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `setCache(key, data, duration?)` | 设置缓存 | `string, T, number?` | `void` |
| `getCache(key)` | 获取缓存 | `string` | `T \| null` |
| `removeCache(key)` | 移除缓存 | `string` | `void` |
| `clearCache()` | 清空缓存 | 无 | `void` |
| `hasCache(key)` | 检查缓存是否存在 | `string` | `boolean` |
| `getCacheTimestamp(key)` | 获取缓存时间戳 | `string` | `number \| null` |
| `getCacheExpiry(key)` | 获取缓存过期时间 | `string` | `number \| null` |
| `getAllCacheKeys()` | 获取所有缓存键 | 无 | `string[]` |
| `getCacheSize()` | 获取缓存大小 | 无 | `number` |
| `cleanExpiredCache()` | 清理过期缓存 | 无 | `number` |

#### 窗口控制 API

| API | 说明 | 参数 | 返回值 |
|-----|------|------|--------|
| `minimize()` | 最小化窗口 | 无 | `void` |
| `maximize()` | 最大化/还原窗口 | 无 | `void` |
| `close()` | 关闭窗口 | 无 | `void` |
| `show()` | 显示窗口 | 无 | `void` |
| `hide()` | 隐藏窗口 | 无 | `void` |

### 预加载脚本

预加载脚本（Preload Script）是连接主进程和渲染进程的桥梁，负责：

1. **API 桥接**：将主进程的 IPC 接口暴露给渲染进程
2. **安全隔离**：通过 `contextBridge` 安全地暴露 API
3. **类型安全**：提供 TypeScript 类型定义

```typescript
const electronAPI = {
  getVersion: async (): Promise<ApiResponse<VersionInfo>> => {
    return await ipcRenderer.invoke('app:getVersion')
  },

  selectFile: async (options?: OpenFileOptions): Promise<ApiResponse<string[] | null>> => {
    return await ipcRenderer.invoke('dialog:openFile', options)
  },

  minimize: (): void => {
    ipcRenderer.send('window:minimize')
  },
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electronAPI', electronAPI)
  } catch (error) {
    console.error('Failed to expose electron API:', error)
  }
} else {
  (window as unknown as { electronAPI: typeof electronAPI }).electronAPI = electronAPI
}
```

### IPC 安全机制

#### 1. 频道白名单

```typescript
const validChannels = {
  invoke: [
    'app:getVersion',
    'app:getSystemInfo',
    'app:getEnv',
    'dialog:openFile',
    'dialog:saveFile',
    'dialog:selectFolder',
    'file:read',
    'file:write',
    'file:exists',
    'file:delete',
    'clipboard:copyText',
    'clipboard:getText',
    'clipboard:copyImage',
    'clipboard:getImage',
    'clipboard:clear',
    'notification:show',
    'auth:saveToken',
    'auth:getToken',
    'auth:removeToken',
    'auth:isTokenValid',
    'auth:updateAccessToken',
    'auth:getAccessToken',
    'auth:getRefreshToken',
    'auth:getTokenExpiry',
    'auth:getUserInfo',
    'cache:set',
    'cache:get',
    'cache:remove',
    'cache:clear',
    'cache:has',
    'cache:getTimestamp',
    'cache:getExpiry',
    'cache:getAllKeys',
    'cache:getSize',
    'cache:cleanExpired',
  ],
  send: ['ping', 'window:minimize', 'window:maximize', 'window:close', 'window:show', 'window:hide'],
  receive: ['pong', 'notification:clicked'],
}
```

#### 2. 频道验证

```typescript
invoke: async (channel: string, data?: unknown): Promise<unknown> => {
  if (validChannels.invoke.includes(channel)) {
    return await ipcRenderer.invoke(channel, data)
  } else {
    console.warn(`Invalid channel: ${channel}`)
    return undefined
  }
}
```

## 安全最佳实践

### 1. 上下文隔离（Context Isolation）

**启用上下文隔离**：
```typescript
webPreferences: {
  contextIsolation: true,
  nodeIntegration: false,
}
```

**为什么重要**：
- 防止渲染进程直接访问主进程的 JavaScript 对象
- 防止原型污染攻击
- 提供安全的 API 暴露机制

### 2. 禁用 Node.js 集成

**禁用 Node.js 集成**：
```typescript
webPreferences: {
  nodeIntegration: false,
}
```

**为什么重要**：
- 防止渲染进程直接执行 Node.js 代码
- 防止恶意代码访问文件系统
- 降低安全风险

### 3. 安全的预加载脚本

**使用 contextBridge**：
```typescript
contextBridge.exposeInMainWorld('electronAPI', {
  // 只暴露必要的 API
  getVersion: async () => {
    return await ipcRenderer.invoke('app:getVersion')
  },
})
```

**最佳实践**：
- 只暴露必要的 API
- 不要暴露整个 `ipcRenderer` 对象
- 使用频道白名单验证

### 4. Web 安全策略

**生产环境启用 Web 安全**：
```typescript
webPreferences: {
  webSecurity: !isDev,
}
```

**为什么重要**：
- 防止跨域请求
- 防止点击劫持
- 启用同源策略

### 5. 安全的窗口打开

**拦截新窗口请求**：
```typescript
mainWindow.webContents.setWindowOpenHandler((details) => {
  shell.openExternal(details.url)
  return { action: 'deny' }
})
```

**为什么重要**：
- 防止恶意网站在应用内打开
- 使用系统默认浏览器打开外部链接
- 避免安全风险

### 6. 内容安全策略（CSP）

**设置 CSP 头**：
```html
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'"
>
```

**为什么重要**：
- 防止 XSS 攻击
- 限制资源加载来源
- 提高应用安全性

### 7. 安全的数据存储

**使用 electron-store 安全存储数据**：
```typescript
const store = new Store<{ windowState: WindowState }>({
  defaults: {
    windowState: {
      width: 1200,
      height: 800,
      isMaximized: false,
    },
  },
  encryptionKey: 'your-encryption-key', // 可选：加密存储
})
```

**最佳实践**：
- 敏感数据使用加密存储
- 不要在渲染进程中存储敏感数据
- 使用安全的认证令牌存储机制

### 8. 错误处理和日志

**捕获未处理的异常**：
```typescript
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
  const logPath = join(app.getPath('userData'), 'error.log')
  const timestamp = new Date().toISOString()
  const logMessage = `[${timestamp}] Uncaught Exception: ${error.stack || error.message}\n`

  try {
    fs.appendFileSync(logPath, logMessage, 'utf8')
  } catch (logError) {
    console.error('Failed to write error log:', logError)
  }
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
  const logPath = join(app.getPath('userData'), 'error.log')
  const timestamp = new Date().toISOString()
  const logMessage = `[${timestamp}] Unhandled Rejection: ${reason}\n`

  try {
    fs.appendFileSync(logPath, logMessage, 'utf8')
  } catch (logError) {
    console.error('Failed to write error log:', logError)
  }
})
```

### 9. 依赖安全

**定期更新依赖**：
```bash
npm audit
npm audit fix
npm outdated
```

**最佳实践**：
- 定期检查依赖漏洞
- 及时更新有漏洞的依赖
- 使用 `npm audit` 自动检测

### 10. 代码签名

**Windows 代码签名**：
```yaml
win:
  certificateFile: path/to/certificate.pfx
  certificatePassword: your-password
  signingHashAlgorithms:
    - sha256
  signDlls: true
```

**macOS 代码签名**：
```yaml
mac:
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
```

**为什么重要**：
- 防止应用被篡改
- 提高用户信任度
- 满足应用商店要求

## 性能优化

### 1. 窗口状态持久化

**保存和恢复窗口状态**：
```typescript
function saveWindowState(): void {
  if (!mainWindow) return

  const windowState: WindowState = {
    width: mainWindow.getBounds().width,
    height: mainWindow.getBounds().height,
    x: mainWindow.getBounds().x,
    y: mainWindow.getBounds().y,
    isMaximized: mainWindow.isMaximized(),
  }

  store.set('windowState', windowState)
}

function restoreWindowState(): WindowState {
  return store.get('windowState')
}
```

### 2. 延迟加载

**延迟显示窗口**：
```typescript
mainWindow = new BrowserWindow({
  show: false,
})

mainWindow.on('ready-to-show', () => {
  mainWindow?.show()
})
```

### 3. 缓存机制

**使用缓存减少 IPC 调用**：
```typescript
const cache = new Map<string, { data: unknown; expiry: number }>()

function setCache(key: string, data: unknown, duration: number = 3600000): void {
  const expiry = Date.now() + duration
  cache.set(key, { data, expiry })
}

function getCache(key: string): unknown | null {
  const item = cache.get(key)
  if (!item) return null

  if (Date.now() > item.expiry) {
    cache.delete(key)
    return null
  }

  return item.data
}
```

### 4. ASAR 打包

**启用 ASAR 打包**：
```yaml
asar: true
asarUnpack:
  - "**/*.node"
  - "**/node_modules/sharp/**/*"
  - "**/node_modules/better-sqlite3/**/*"
```

**为什么重要**：
- 减少应用体积
- 提高文件读取速度
- 保护源代码

## 总结

本文档详细介绍了宠物服务平台 Electron 桌面应用的架构设计，包括：

1. **主进程架构**：窗口管理、系统托盘、应用菜单、状态持久化
2. **渲染进程架构**：Vue 3 应用结构、状态管理、路由配置
3. **IPC 通信机制**：通信方式、API 分类、预加载脚本、安全机制
4. **安全最佳实践**：上下文隔离、Node.js 集成、Web 安全、代码签名
5. **性能优化**：状态持久化、延迟加载、缓存机制、ASAR 打包

通过遵循这些架构设计和最佳实践，可以构建一个安全、高性能、易维护的 Electron 桌面应用。
