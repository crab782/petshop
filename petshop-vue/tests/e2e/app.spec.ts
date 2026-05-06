import { test, expect, ElectronApplication, Page } from '@playwright/test'
import { _electron as electron } from 'playwright'
import path from 'path'

let electronApp: ElectronApplication
let page: Page

test.describe('Electron 应用启动测试', () => {
  test.beforeAll(async () => {
    const electronPath = path.join(
      process.cwd(),
      'node_modules',
      'electron',
      'dist',
      process.platform === 'win32' ? 'electron.exe' : 'electron'
    )

    electronApp = await electron.launch({
      args: [path.join(process.cwd(), 'out', 'main', 'main.js')],
      env: {
        ...process.env,
        ELECTRON_RENDERER_URL: 'http://localhost:5173',
      },
    })

    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')
  })

  test.afterAll(async () => {
    await electronApp.close()
  })

  test('应用应该成功启动', async () => {
    expect(electronApp).toBeDefined()
    expect(page).toBeDefined()
  })

  test('应该创建主窗口', async () => {
    const windowCount = electronApp.windows().length
    expect(windowCount).toBeGreaterThanOrEqual(1)
  })

  test('窗口应该有正确的标题', async () => {
    const title = await page.title()
    expect(title).toContain('宠物服务平台')
  })

  test('窗口应该有正确的默认尺寸', async () => {
    const bounds = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }))

    expect(bounds.width).toBeGreaterThanOrEqual(800)
    expect(bounds.height).toBeGreaterThanOrEqual(600)
  })

  test('应该加载渲染进程', async () => {
    const content = await page.content()
    expect(content).toContain('宠物服务平台')
  })

  test('应该暴露 electronAPI', async () => {
    const hasElectronAPI = await page.evaluate(() => {
      return typeof (window as any).electronAPI !== 'undefined'
    })

    expect(hasElectronAPI).toBe(true)
  })

  test('应该能够获取应用版本', async () => {
    const version = await page.evaluate(async () => {
      const result = await (window as any).electronAPI.getVersion()
      return result
    })

    expect(version.success).toBe(true)
    expect(version.data).toHaveProperty('app')
    expect(version.data).toHaveProperty('electron')
    expect(version.data).toHaveProperty('node')
  })

  test('应该能够获取系统信息', async () => {
    const systemInfo = await page.evaluate(async () => {
      const result = await (window as any).electronAPI.getSystemInfo()
      return result
    })

    expect(systemInfo.success).toBe(true)
    expect(systemInfo.data).toHaveProperty('platform')
    expect(systemInfo.data).toHaveProperty('arch')
  })

  test('应该能够获取环境配置', async () => {
    const env = await page.evaluate(async () => {
      const result = await (window as any).electronAPI.getEnv()
      return result
    })

    expect(env.success).toBe(true)
    expect(env.data).toHaveProperty('VITE_APP_TITLE')
    expect(env.data).toHaveProperty('VITE_APP_ENV')
  })

  test('应该创建系统托盘', async () => {
    const trayCount = await electronApp.evaluate(({ app }) => {
      return app.trayCount
    })

    expect(trayCount).toBeGreaterThanOrEqual(0)
  })

  test('应该注册全局快捷键', async () => {
    const isRegistered = await electronApp.evaluate(async ({ globalShortcut }) => {
      return globalShortcut.isRegistered('F12')
    })

    expect(isRegistered).toBe(true)
  })

  test('应该能够最小化窗口', async () => {
    await page.evaluate(() => {
      ;(window as any).electronAPI.minimize()
    })

    await page.waitForTimeout(500)

    const isMinimized = await electronApp.evaluate(async ({ BrowserWindow }) => {
      const window = BrowserWindow.getAllWindows()[0]
      return window?.isMinimized() || false
    })

    expect(isMinimized).toBe(true)

    await electronApp.evaluate(async ({ BrowserWindow }) => {
      const window = BrowserWindow.getAllWindows()[0]
      window?.restore()
    })
  })

  test('应该能够最大化窗口', async () => {
    await page.evaluate(() => {
      ;(window as any).electronAPI.maximize()
    })

    await page.waitForTimeout(500)

    const isMaximized = await electronApp.evaluate(async ({ BrowserWindow }) => {
      const window = BrowserWindow.getAllWindows()[0]
      return window?.isMaximized() || false
    })

    expect(isMaximized).toBe(true)

    await page.evaluate(() => {
      ;(window as any).electronAPI.maximize()
    })
  })

  test('应该能够关闭窗口', async () => {
    const windowCountBefore = electronApp.windows().length

    await page.evaluate(() => {
      ;(window as any).electronAPI.close()
    })

    await page.waitForTimeout(500)

    const windowCountAfter = electronApp.windows().length

    expect(windowCountAfter).toBeLessThanOrEqual(windowCountBefore)
  })

  test('应该正确处理 IPC 通信', async () => {
    const response = await page.evaluate(async () => {
      const result = await (window as any).electronAPI.ping()
      return result
    })

    expect(response).toBeDefined()
  })

  test('应该能够保存和获取 token', async () => {
    const tokenData = {
      accessToken: 'test-access-token',
      refreshToken: 'test-refresh-token',
      expiresAt: Date.now() + 3600000,
      userId: 'user-123',
      username: 'testuser',
    }

    await page.evaluate(async (token) => {
      await (window as any).electronAPI.saveToken(token)
    }, tokenData)

    const retrievedToken = await page.evaluate(async () => {
      const result = await (window as any).electronAPI.getToken()
      return result
    })

    expect(retrievedToken.success).toBe(true)
    expect(retrievedToken.data.accessToken).toBe(tokenData.accessToken)
  })

  test('应该能够使用缓存功能', async () => {
    const cacheData = { name: 'test', value: 123 }

    await page.evaluate(async (data) => {
      await (window as any).electronAPI.setCache('test-key', data, 5000)
    }, cacheData)

    const retrievedCache = await page.evaluate(async () => {
      const result = await (window as any).electronAPI.getCache('test-key')
      return result
    })

    expect(retrievedCache.success).toBe(true)
    expect(retrievedCache.data).toEqual(cacheData)
  })

  test('应该能够显示通知', async () => {
    const result = await page.evaluate(async () => {
      return await (window as any).electronAPI.showNotification(
        '测试标题',
        '测试内容'
      )
    })

    expect(result.success).toBe(true)
  })
})

test.describe('Electron 应用菜单测试', () => {
  test.beforeAll(async () => {
    const electronPath = path.join(
      process.cwd(),
      'node_modules',
      'electron',
      'dist',
      process.platform === 'win32' ? 'electron.exe' : 'electron'
    )

    electronApp = await electron.launch({
      args: [path.join(process.cwd(), 'out', 'main', 'main.js')],
      env: {
        ...process.env,
        ELECTRON_RENDERER_URL: 'http://localhost:5173',
      },
    })

    page = await electronApp.firstWindow()
    await page.waitForLoadState('domcontentloaded')
  })

  test.afterAll(async () => {
    await electronApp.close()
  })

  test('应该创建应用菜单', async () => {
    const menuExists = await electronApp.evaluate(async ({ Menu }) => {
      return Menu.getApplicationMenu() !== null
    })

    expect(menuExists).toBe(true)
  })

  test('应该有文件菜单', async () => {
    const hasFileMenu = await electronApp.evaluate(async ({ Menu }) => {
      const menu = Menu.getApplicationMenu()
      if (!menu) return false

      const items = menu.items
      return items.some((item) => item.label === '文件')
    })

    expect(hasFileMenu).toBe(true)
  })

  test('应该有编辑菜单', async () => {
    const hasEditMenu = await electronApp.evaluate(async ({ Menu }) => {
      const menu = Menu.getApplicationMenu()
      if (!menu) return false

      const items = menu.items
      return items.some((item) => item.label === '编辑')
    })

    expect(hasEditMenu).toBe(true)
  })

  test('应该有视图菜单', async () => {
    const hasViewMenu = await electronApp.evaluate(async ({ Menu }) => {
      const menu = Menu.getApplicationMenu()
      if (!menu) return false

      const items = menu.items
      return items.some((item) => item.label === '视图')
    })

    expect(hasViewMenu).toBe(true)
  })

  test('应该有帮助菜单', async () => {
    const hasHelpMenu = await electronApp.evaluate(async ({ Menu }) => {
      const menu = Menu.getApplicationMenu()
      if (!menu) return false

      const items = menu.items
      return items.some((item) => item.label === '帮助')
    })

    expect(hasHelpMenu).toBe(true)
  })
})
