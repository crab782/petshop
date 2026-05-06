import {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
  shell,
  globalShortcut,
  Notification,
  dialog,
  clipboard,
  nativeTheme,
  MenuItemConstructorOptions,
} from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import Store from 'electron-store'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import {
  saveToken,
  getToken,
  removeToken,
  isTokenValid,
  updateAccessToken,
  getAccessToken,
  getRefreshToken,
  getTokenExpiry,
  getUserInfo,
} from '../utils/auth'
import {
  setCache,
  getCache,
  removeCache,
  clearCache,
  hasCache,
  getCacheTimestamp,
  getCacheExpiry,
  getAllCacheKeys,
  getCacheSize,
  cleanExpiredCache,
} from '../utils/cache'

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

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
const isQuitting = false

function getWindowIcon(): nativeImage {
  const iconPath = is.dev
    ? join(__dirname, '../../resources/icon.png')
    : join(__dirname, '../../resources/icon.png')

  try {
    return nativeImage.createFromPath(iconPath)
  } catch (error) {
    console.error('Failed to load window icon:', error)
    return nativeImage.createEmpty()
  }
}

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

  template.push({
    label: '编辑',
    submenu: [
      { role: 'undo' as const, label: '撤销' },
      { role: 'redo' as const, label: '重做' },
      { type: 'separator' },
      { role: 'cut' as const, label: '剪切' },
      { role: 'copy' as const, label: '复制' },
      { role: 'paste' as const, label: '粘贴' },
      { role: 'selectAll' as const, label: '全选' },
    ],
  })

  template.push({
    label: '视图',
    submenu: [
      { role: 'reload' as const, label: '重新加载' },
      { role: 'forceReload' as const, label: '强制重新加载' },
      { role: 'toggleDevTools' as const, label: '切换开发工具' },
      { type: 'separator' },
      { role: 'resetZoom' as const, label: '实际大小' },
      { role: 'zoomIn' as const, label: '放大' },
      { role: 'zoomOut' as const, label: '缩小' },
      { type: 'separator' },
      { role: 'togglefullscreen' as const, label: '全屏' },
    ],
  })

  template.push({
    label: '帮助',
    submenu: [
      {
        label: '关于',
        click: (): void => {
          dialog.showMessageBox(mainWindow!, {
            type: 'info',
            title: '关于宠物服务平台',
            message: '宠物服务平台',
            detail: `版本: ${app.getVersion()}\n一个现代化的宠物服务电商平台`,
            buttons: ['确定'],
          })
        },
      },
      {
        label: '文档',
        click: async (): Promise<void> => {
          await shell.openExternal('https://github.com/your-repo/petshop')
        },
      },
      { type: 'separator' },
      {
        label: '切换开发者工具',
        accelerator: process.platform === 'darwin' ? 'Alt+Cmd+I' : 'Ctrl+Shift+I',
        click: (): void => {
          if (mainWindow) {
            if (mainWindow.webContents.isDevToolsOpened()) {
              mainWindow.webContents.closeDevTools()
            } else {
              mainWindow.webContents.openDevTools()
            }
          }
        },
      },
    ],
  })

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

interface NotificationOptions {
  title: string
  body: string
  icon?: string
  silent?: boolean
}

function showNotification(options: NotificationOptions): void {
  if (!Notification.isSupported()) {
    console.warn('Notification is not supported on this system')
    return
  }

  const notification = new Notification({
    title: options.title,
    body: options.body,
    icon: options.icon ? nativeImage.createFromPath(options.icon) : undefined,
    silent: options.silent ?? false,
  })

  notification.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.show()
      mainWindow.focus()
    }
  })

  notification.show()
}

function setupNotificationIPC(): void {
  ipcMain.handle('notification:show', async (_event, options: NotificationOptions) => {
    try {
      showNotification(options)
      return { success: true }
    } catch (error) {
      console.error('Failed to show notification:', error)
      return { success: false, error: String(error) }
    }
  })
}

interface FileFilter {
  name: string
  extensions: string[]
}

async function showOpenFileDialog(
  title: string = '选择文件',
  filters: FileFilter[] = [{ name: '所有文件', extensions: ['*'] }],
  multiSelections: boolean = false,
): Promise<string[] | null> {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title,
    filters,
    properties: multiSelections ? ['openFile', 'multiSelections'] : ['openFile'],
  })

  return result.canceled ? null : result.filePaths
}

async function showSaveFileDialog(
  title: string = '保存文件',
  defaultPath: string = '',
  filters: FileFilter[] = [{ name: '所有文件', extensions: ['*'] }],
): Promise<string | null> {
  const result = await dialog.showSaveDialog(mainWindow!, {
    title,
    defaultPath,
    filters,
  })

  return result.canceled ? null : result.filePath ?? null
}

async function showSelectFolderDialog(title: string = '选择文件夹'): Promise<string | null> {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title,
    properties: ['openDirectory'],
  })

  return result.canceled ? null : result.filePaths[0] ?? null
}

async function readFile(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        reject(err)
      } else {
        resolve(data)
      }
    })
  })
}

async function writeFile(filePath: string, content: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    fs.writeFile(filePath, content, 'utf8', (err) => {
      if (err) {
        reject(err)
      } else {
        resolve()
      }
    })
  })
}

async function fileExists(filePath: string): Promise<boolean> {
  return new Promise((resolve) => {
    fs.access(filePath, fs.constants.F_OK, (err) => {
      resolve(!err)
    })
  })
}

async function deleteFile(filePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (err) => {
      if (err) {
        reject(err)
      } else {
        resolve()
      }
    })
  })
}

function setupFileSystemIPC(): void {
  ipcMain.handle('dialog:openFile', async (_event, options) => {
    try {
      const result = await showOpenFileDialog(
        options?.title,
        options?.filters,
        options?.multiSelections,
      )
      return { success: true, data: result }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('dialog:saveFile', async (_event, options) => {
    try {
      const result = await showSaveFileDialog(options?.title, options?.defaultPath, options?.filters)
      return { success: true, data: result }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('dialog:selectFolder', async (_event, options) => {
    try {
      const result = await showSelectFolderDialog(options?.title)
      return { success: true, data: result }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('file:read', async (_event, filePath: string) => {
    try {
      const content = await readFile(filePath)
      return { success: true, data: content }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('file:write', async (_event, filePath: string, content: string) => {
    try {
      await writeFile(filePath, content)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('file:exists', async (_event, filePath: string) => {
    try {
      const exists = await fileExists(filePath)
      return { success: true, data: exists }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('file:delete', async (_event, filePath: string) => {
    try {
      await deleteFile(filePath)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })
}

function copyTextToClipboard(text: string): boolean {
  try {
    clipboard.writeText(text)
    return true
  } catch (error) {
    console.error('Failed to copy text to clipboard:', error)
    return false
  }
}

function getTextFromClipboard(): string {
  try {
    return clipboard.readText()
  } catch (error) {
    console.error('Failed to get text from clipboard:', error)
    return ''
  }
}

function copyImageToClipboard(imagePath: string): boolean {
  try {
    const image = nativeImage.createFromPath(imagePath)
    if (image.isEmpty()) {
      console.error('Failed to create image from path:', imagePath)
      return false
    }
    clipboard.writeImage(image)
    return true
  } catch (error) {
    console.error('Failed to copy image to clipboard:', error)
    return false
  }
}

function getImageFromClipboard(): nativeImage {
  try {
    return clipboard.readImage()
  } catch (error) {
    console.error('Failed to get image from clipboard:', error)
    return nativeImage.createEmpty()
  }
}

function clearClipboard(): boolean {
  try {
    clipboard.clear()
    return true
  } catch (error) {
    console.error('Failed to clear clipboard:', error)
    return false
  }
}

function setupClipboardIPC(): void {
  ipcMain.handle('clipboard:copyText', async (_event, text: string) => {
    try {
      const result = copyTextToClipboard(text)
      return { success: result }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('clipboard:getText', async () => {
    try {
      const text = getTextFromClipboard()
      return { success: true, data: text }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('clipboard:copyImage', async (_event, imagePath: string) => {
    try {
      const result = copyImageToClipboard(imagePath)
      return { success: result }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('clipboard:getImage', async () => {
    try {
      const image = getImageFromClipboard()
      const buffer = image.toPNG()
      return { success: true, data: buffer.toString('base64') }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('clipboard:clear', async () => {
    try {
      const result = clearClipboard()
      return { success: result }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })
}

interface VersionInfo {
  app: string
  electron: string
  chrome: string
  node: string
  v8: string
}

interface SystemInfo {
  platform: string
  arch: string
  version: string
  hostname: string
  homedir: string
  tmpdir: string
}

function setupAppIPC(): void {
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

  ipcMain.handle('app:getSystemInfo', async () => {
    try {
      const systemInfo: SystemInfo = {
        platform: process.platform,
        arch: process.arch,
        version: os.release(),
        hostname: os.hostname(),
        homedir: os.homedir(),
        tmpdir: os.tmpdir(),
      }
      return { success: true, data: systemInfo }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('app:getEnv', async () => {
    try {
      const env = {
        VITE_API_BASE_URL: process.env.VITE_API_BASE_URL || '',
        VITE_APP_TITLE: process.env.VITE_APP_TITLE || '宠物服务平台',
        VITE_APP_ENV: process.env.VITE_APP_ENV || 'development',
        VITE_ENABLE_OFFLINE_CACHE: process.env.VITE_ENABLE_OFFLINE_CACHE === 'true',
        VITE_USE_MOCK: process.env.VITE_USE_MOCK === 'true',
      }
      return { success: true, data: env }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })
}

function setupAuthIPC(): void {
  ipcMain.handle('auth:saveToken', async (_event, tokenData) => {
    try {
      saveToken(tokenData)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:getToken', async () => {
    try {
      const token = getToken()
      return { success: true, data: token }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:removeToken', async () => {
    try {
      removeToken()
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:isTokenValid', async () => {
    try {
      const isValid = isTokenValid()
      return { success: true, data: isValid }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:updateAccessToken', async (_event, accessToken, expiresAt) => {
    try {
      updateAccessToken(accessToken, expiresAt)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:getAccessToken', async () => {
    try {
      const accessToken = getAccessToken()
      return { success: true, data: accessToken }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:getRefreshToken', async () => {
    try {
      const refreshToken = getRefreshToken()
      return { success: true, data: refreshToken }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:getTokenExpiry', async () => {
    try {
      const expiry = getTokenExpiry()
      return { success: true, data: expiry }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('auth:getUserInfo', async () => {
    try {
      const userInfo = getUserInfo()
      return { success: true, data: userInfo }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })
}

function setupCacheIPC(): void {
  ipcMain.handle('cache:set', async (_event, key: string, data: unknown, duration?: number) => {
    try {
      setCache(key, data, duration)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:get', async (_event, key: string) => {
    try {
      const data = getCache(key)
      return { success: true, data }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:remove', async (_event, key: string) => {
    try {
      removeCache(key)
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:clear', async () => {
    try {
      clearCache()
      return { success: true }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:has', async (_event, key: string) => {
    try {
      const exists = hasCache(key)
      return { success: true, data: exists }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:getTimestamp', async (_event, key: string) => {
    try {
      const timestamp = getCacheTimestamp(key)
      return { success: true, data: timestamp }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:getExpiry', async (_event, key: string) => {
    try {
      const expiry = getCacheExpiry(key)
      return { success: true, data: expiry }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:getAllKeys', async () => {
    try {
      const keys = getAllCacheKeys()
      return { success: true, data: keys }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:getSize', async () => {
    try {
      const size = getCacheSize()
      return { success: true, data: size }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('cache:cleanExpired', async () => {
    try {
      const count = cleanExpiredCache()
      return { success: true, data: count }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  })
}

function setupWindowIPC(): void {
  ipcMain.on('window:minimize', () => {
    mainWindow?.minimize()
  })

  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })

  ipcMain.on('window:close', () => {
    mainWindow?.close()
  })

  ipcMain.on('window:show', () => {
    mainWindow?.show()
  })

  ipcMain.on('window:hide', () => {
    mainWindow?.hide()
  })
}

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

function registerDevToolsShortcuts(): void {
  if (!is.dev) return

  const toggleDevTools = (): void => {
    if (mainWindow) {
      if (mainWindow.webContents.isDevToolsOpened()) {
        mainWindow.webContents.closeDevTools()
      } else {
        mainWindow.webContents.openDevTools()
      }
    }
  }

  globalShortcut.register('F12', toggleDevTools)

  if (process.platform === 'darwin') {
    globalShortcut.register('Command+Option+I', toggleDevTools)
  } else {
    globalShortcut.register('Control+Shift+I', toggleDevTools)
  }
}

function unregisterDevToolsShortcuts(): void {
  if (!is.dev) return

  globalShortcut.unregister('F12')

  if (process.platform === 'darwin') {
    globalShortcut.unregister('Command+Option+I')
  } else {
    globalShortcut.unregister('Control+Shift+I')
  }
}

function createWindow(): void {
  const savedState = restoreWindowState()

  const isDev = is.dev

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

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      saveWindowState()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.on('resize', () => {
    if (mainWindow && !mainWindow.isMaximized()) {
      saveWindowState()
    }
  })

  mainWindow.on('move', () => {
    if (mainWindow && !mainWindow.isMaximized()) {
      saveWindowState()
    }
  })

  mainWindow.on('maximize', () => {
    saveWindowState()
  })

  mainWindow.on('unmaximize', () => {
    saveWindowState()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.petshop')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.on('ping', () => console.log('pong'))

  createApplicationMenu()
  createWindow()
  createTray()
  registerDevToolsShortcuts()

  setupAppIPC()
  setupAuthIPC()
  setupCacheIPC()
  setupNotificationIPC()
  setupFileSystemIPC()
  setupClipboardIPC()
  setupWindowIPC()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
})

app.on('before-quit', () => {
  saveWindowState()
  unregisterDevToolsShortcuts()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  unregisterDevToolsShortcuts()
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
  const logPath = join(app.getPath('userData'), 'error.log')
  const timestamp = new Date().toISOString()
  const logMessage = `[${timestamp}] Uncaught Exception: ${error.stack || error.message}\n`

  try {
    const fs = require('fs')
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
    const fs = require('fs')
    fs.appendFileSync(logPath, logMessage, 'utf8')
  } catch (logError) {
    console.error('Failed to write error log:', logError)
  }
})
