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

interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

const validChannels = {
  invoke: [
    'app:getVersion',
    'app:getSystemInfo',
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

export type { FileFilter, OpenFileOptions, SaveFileOptions, SelectFolderOptions, NotificationOptions, SystemInfo, VersionInfo, ApiResponse }
