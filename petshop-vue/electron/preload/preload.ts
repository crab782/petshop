import { contextBridge, ipcRenderer } from 'electron'

interface FileFilter {
  name: string
  extensions: string[]
}

interface OpenFileOptions {
  title?: string
  filters?: FileFilter[]
  multiSelections?: boolean
}

interface SaveFileOptions {
  title?: string
  defaultPath?: string
  filters?: FileFilter[]
}

interface SelectFolderOptions {
  title?: string
}

interface NotificationOptions {
  title: string
  body: string
  icon?: string
  silent?: boolean
}

interface SystemInfo {
  platform: string
  arch: string
  version: string
  hostname: string
  homedir: string
  tmpdir: string
}

interface VersionInfo {
  app: string
  electron: string
  chrome: string
  node: string
  v8: string
}

interface TokenData {
  accessToken: string
  refreshToken?: string
  expiresAt?: number
  userId?: string
  username?: string
}

interface UserInfo {
  userId?: string
  username?: string
}

interface EnvConfig {
  VITE_API_BASE_URL: string
  VITE_APP_TITLE: string
  VITE_APP_ENV: string
  VITE_ENABLE_OFFLINE_CACHE: boolean
  VITE_USE_MOCK: boolean
}

interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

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
    'window:minimize',
    'window:maximize',
    'window:close',
    'window:show',
    'window:hide',
  ],
  send: ['ping', 'window:minimize', 'window:maximize', 'window:close', 'window:show', 'window:hide'],
  receive: ['pong', 'notification:clicked'],
}

const electronAPI = {
  ping: (): void => {
    ipcRenderer.send('ping')
  },

  getVersion: async (): Promise<ApiResponse<VersionInfo>> => {
    return await ipcRenderer.invoke('app:getVersion')
  },

  getSystemInfo: async (): Promise<ApiResponse<SystemInfo>> => {
    return await ipcRenderer.invoke('app:getSystemInfo')
  },

  getEnv: async (): Promise<ApiResponse<EnvConfig>> => {
    return await ipcRenderer.invoke('app:getEnv')
  },

  selectFile: async (options?: OpenFileOptions): Promise<ApiResponse<string[] | null>> => {
    return await ipcRenderer.invoke('dialog:openFile', options)
  },

  saveFile: async (options?: SaveFileOptions): Promise<ApiResponse<string | null>> => {
    return await ipcRenderer.invoke('dialog:saveFile', options)
  },

  selectFolder: async (options?: SelectFolderOptions): Promise<ApiResponse<string | null>> => {
    return await ipcRenderer.invoke('dialog:selectFolder', options)
  },

  readFile: async (filePath: string): Promise<ApiResponse<string>> => {
    return await ipcRenderer.invoke('file:read', filePath)
  },

  writeFile: async (filePath: string, content: string): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('file:write', filePath, content)
  },

  fileExists: async (filePath: string): Promise<ApiResponse<boolean>> => {
    return await ipcRenderer.invoke('file:exists', filePath)
  },

  deleteFile: async (filePath: string): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('file:delete', filePath)
  },

  copyText: async (text: string): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('clipboard:copyText', text)
  },

  getText: async (): Promise<ApiResponse<string>> => {
    return await ipcRenderer.invoke('clipboard:getText')
  },

  copyImage: async (imagePath: string): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('clipboard:copyImage', imagePath)
  },

  getImage: async (): Promise<ApiResponse<string>> => {
    return await ipcRenderer.invoke('clipboard:getImage')
  },

  clearClipboard: async (): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('clipboard:clear')
  },

  showNotification: async (title: string, body: string): Promise<ApiResponse<void>> => {
    const options: NotificationOptions = { title, body }
    return await ipcRenderer.invoke('notification:show', options)
  },

  saveToken: async (tokenData: TokenData): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('auth:saveToken', tokenData)
  },

  getToken: async (): Promise<ApiResponse<TokenData | null>> => {
    return await ipcRenderer.invoke('auth:getToken')
  },

  removeToken: async (): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('auth:removeToken')
  },

  isTokenValid: async (): Promise<ApiResponse<boolean>> => {
    return await ipcRenderer.invoke('auth:isTokenValid')
  },

  updateAccessToken: async (accessToken: string, expiresAt?: number): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('auth:updateAccessToken', accessToken, expiresAt)
  },

  getAccessToken: async (): Promise<ApiResponse<string | null>> => {
    return await ipcRenderer.invoke('auth:getAccessToken')
  },

  getRefreshToken: async (): Promise<ApiResponse<string | null>> => {
    return await ipcRenderer.invoke('auth:getRefreshToken')
  },

  getTokenExpiry: async (): Promise<ApiResponse<number | null>> => {
    return await ipcRenderer.invoke('auth:getTokenExpiry')
  },

  getUserInfo: async (): Promise<ApiResponse<UserInfo | null>> => {
    return await ipcRenderer.invoke('auth:getUserInfo')
  },

  setCache: async <T = unknown>(key: string, data: T, duration?: number): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('cache:set', key, data, duration)
  },

  getCache: async <T = unknown>(key: string): Promise<ApiResponse<T | null>> => {
    return await ipcRenderer.invoke('cache:get', key)
  },

  removeCache: async (key: string): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('cache:remove', key)
  },

  clearCache: async (): Promise<ApiResponse<void>> => {
    return await ipcRenderer.invoke('cache:clear')
  },

  hasCache: async (key: string): Promise<ApiResponse<boolean>> => {
    return await ipcRenderer.invoke('cache:has', key)
  },

  getCacheTimestamp: async (key: string): Promise<ApiResponse<number | null>> => {
    return await ipcRenderer.invoke('cache:getTimestamp', key)
  },

  getCacheExpiry: async (key: string): Promise<ApiResponse<number | null>> => {
    return await ipcRenderer.invoke('cache:getExpiry', key)
  },

  getAllCacheKeys: async (): Promise<ApiResponse<string[]>> => {
    return await ipcRenderer.invoke('cache:getAllKeys')
  },

  getCacheSize: async (): Promise<ApiResponse<number>> => {
    return await ipcRenderer.invoke('cache:getSize')
  },

  cleanExpiredCache: async (): Promise<ApiResponse<number>> => {
    return await ipcRenderer.invoke('cache:cleanExpired')
  },

  minimize: (): void => {
    ipcRenderer.send('window:minimize')
  },

  maximize: (): void => {
    ipcRenderer.send('window:maximize')
  },

  close: (): void => {
    ipcRenderer.send('window:close')
  },

  show: (): void => {
    ipcRenderer.send('window:show')
  },

  hide: (): void => {
    ipcRenderer.send('window:hide')
  },

  send: (channel: string, data?: unknown): void => {
    if (validChannels.send.includes(channel)) {
      ipcRenderer.send(channel, data)
    } else {
      console.warn(`Invalid channel: ${channel}`)
    }
  },

  receive: (channel: string, callback: (...args: unknown[]) => void): void => {
    if (validChannels.receive.includes(channel)) {
      const subscription = (_event: Electron.IpcRendererEvent, ...args: unknown[]): void => {
        callback(...args)
      }
      ipcRenderer.on(channel, subscription)
    } else {
      console.warn(`Invalid channel: ${channel}`)
    }
  },

  invoke: async (channel: string, data?: unknown): Promise<unknown> => {
    if (validChannels.invoke.includes(channel)) {
      return await ipcRenderer.invoke(channel, data)
    } else {
      console.warn(`Invalid channel: ${channel}`)
      return undefined
    }
  },

  removeListener: (channel: string, callback: (...args: unknown[]) => void): void => {
    if (validChannels.receive.includes(channel)) {
      ipcRenderer.removeListener(channel, callback)
    }
  },

  removeAllListeners: (channel: string): void => {
    if (validChannels.receive.includes(channel)) {
      ipcRenderer.removeAllListeners(channel)
    }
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

export type { FileFilter, OpenFileOptions, SaveFileOptions, SelectFolderOptions, NotificationOptions, SystemInfo, VersionInfo, TokenData, UserInfo, EnvConfig, ApiResponse }
