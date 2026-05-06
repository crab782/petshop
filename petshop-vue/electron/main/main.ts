import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell, globalShortcut } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import Store from 'electron-store'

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
      webSecurity: true,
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

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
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

  createWindow()
  createTray()
  registerDevToolsShortcuts()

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
