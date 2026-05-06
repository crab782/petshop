import { autoUpdater } from 'electron-updater'
import { dialog, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { readFileSync } from 'fs'

let mainWindow: BrowserWindow | null = null

export interface UpdateInfo {
  version: string
  releaseDate: string
  releaseNotes?: string
}

export class AppUpdater {
  private updateAvailable = false
  private updateDownloaded = false
  private updateInfo: UpdateInfo | null = null

  constructor(window: BrowserWindow) {
    mainWindow = window
    this.initUpdater()
    this.setupIpcHandlers()
  }

  private initUpdater(): void {
    autoUpdater.logger = console
    autoUpdater.autoDownload = false
    autoUpdater.autoInstallOnAppQuit = true

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    autoUpdater.on('checking-for-update', () => {
      console.log('正在检查更新...')
      this.sendStatusToWindow('checking-for-update')
    })

    autoUpdater.on('update-available', (info) => {
      console.log('发现新版本:', info.version)
      this.updateAvailable = true
      this.updateInfo = {
        version: info.version,
        releaseDate: info.releaseDate,
        releaseNotes: info.releaseNotes as string
      }
      this.sendStatusToWindow('update-available', this.updateInfo)
      this.showUpdateDialog()
    })

    autoUpdater.on('update-not-available', (info) => {
      console.log('当前已是最新版本')
      this.sendStatusToWindow('update-not-available')
    })

    autoUpdater.on('error', (err) => {
      console.error('更新错误:', err)
      this.sendStatusToWindow('error', err.message)
    })

    autoUpdater.on('download-progress', (progressObj) => {
      const logMessage = `下载速度: ${progressObj.bytesPerSecond} - 已下载 ${progressObj.percent}% (${progressObj.transferred}/${progressObj.total})`
      console.log(logMessage)
      this.sendStatusToWindow('download-progress', {
        bytesPerSecond: progressObj.bytesPerSecond,
        percent: progressObj.percent,
        transferred: progressObj.transferred,
        total: progressObj.total
      })
    })

    autoUpdater.on('update-downloaded', (info) => {
      console.log('更新下载完成')
      this.updateDownloaded = true
      this.sendStatusToWindow('update-downloaded', {
        version: info.version,
        releaseDate: info.releaseDate
      })
      this.showInstallDialog()
    })
  }

  private setupIpcHandlers(): void {
    ipcMain.handle('check-for-updates', async () => {
      try {
        const result = await autoUpdater.checkForUpdates()
        return {
          available: result.updateInfo && result.updateInfo.version !== autoUpdater.currentVersion.version,
          version: result.updateInfo?.version,
          releaseDate: result.updateInfo?.releaseDate
        }
      } catch (error) {
        console.error('检查更新失败:', error)
        throw error
      }
    })

    ipcMain.handle('download-update', async () => {
      try {
        await autoUpdater.downloadUpdate()
        return { success: true }
      } catch (error) {
        console.error('下载更新失败:', error)
        throw error
      }
    })

    ipcMain.handle('install-update', () => {
      setImmediate(() => {
        autoUpdater.quitAndInstall()
      })
    })

    ipcMain.handle('get-app-version', () => {
      try {
        const packagePath = join(__dirname, '../../package.json')
        const packageJson = JSON.parse(readFileSync(packagePath, 'utf-8'))
        return packageJson.version
      } catch {
        return autoUpdater.currentVersion.version
      }
    })
  }

  private sendStatusToWindow(status: string, data?: any): void {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('update-status', { status, data })
    }
  }

  private async showUpdateDialog(): Promise<void> {
    if (!mainWindow) return

    const result = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: '发现新版本',
      message: `发现新版本 ${this.updateInfo?.version}`,
      detail: `发布日期: ${this.updateInfo?.releaseDate}\n\n是否立即下载更新？`,
      buttons: ['立即下载', '稍后提醒'],
      defaultId: 0,
      cancelId: 1
    })

    if (result.response === 0) {
      await this.downloadUpdate()
    }
  }

  private async showInstallDialog(): Promise<void> {
    if (!mainWindow) return

    const result = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: '更新已就绪',
      message: '新版本已下载完成',
      detail: '是否立即安装更新？\n应用将重新启动以完成安装。',
      buttons: ['立即安装', '稍后安装'],
      defaultId: 0,
      cancelId: 1
    })

    if (result.response === 0) {
      autoUpdater.quitAndInstall()
    }
  }

  public async checkForUpdates(): Promise<void> {
    try {
      await autoUpdater.checkForUpdates()
    } catch (error) {
      console.error('检查更新失败:', error)
    }
  }

  public async downloadUpdate(): Promise<void> {
    try {
      await autoUpdater.downloadUpdate()
    } catch (error) {
      console.error('下载更新失败:', error)
      if (mainWindow) {
        dialog.showErrorBox('下载失败', '更新下载失败，请检查网络连接后重试。')
      }
    }
  }

  public quitAndInstall(): void {
    autoUpdater.quitAndInstall()
  }
}

export function createUpdater(window: BrowserWindow): AppUpdater {
  return new AppUpdater(window)
}
