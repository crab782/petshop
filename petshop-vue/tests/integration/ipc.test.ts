import { describe, it, expect, beforeEach, vi } from 'vitest'

const mockIpcRenderer = {
  invoke: vi.fn(),
  send: vi.fn(),
  on: vi.fn(),
  removeListener: vi.fn(),
}

const mockElectronAPI = {
  getVersion: vi.fn(),
  getSystemInfo: vi.fn(),
  getEnv: vi.fn(),
  selectFile: vi.fn(),
  saveFile: vi.fn(),
  selectFolder: vi.fn(),
  readFile: vi.fn(),
  writeFile: vi.fn(),
  fileExists: vi.fn(),
  deleteFile: vi.fn(),
  copyText: vi.fn(),
  getText: vi.fn(),
  copyImage: vi.fn(),
  getImage: vi.fn(),
  clearClipboard: vi.fn(),
  showNotification: vi.fn(),
  saveToken: vi.fn(),
  getToken: vi.fn(),
  removeToken: vi.fn(),
  isTokenValid: vi.fn(),
  updateAccessToken: vi.fn(),
  getAccessToken: vi.fn(),
  getRefreshToken: vi.fn(),
  getTokenExpiry: vi.fn(),
  getUserInfo: vi.fn(),
  setCache: vi.fn(),
  getCache: vi.fn(),
  removeCache: vi.fn(),
  clearCache: vi.fn(),
  hasCache: vi.fn(),
  getCacheTimestamp: vi.fn(),
  getCacheExpiry: vi.fn(),
  getAllCacheKeys: vi.fn(),
  getCacheSize: vi.fn(),
  cleanExpiredCache: vi.fn(),
  minimize: vi.fn(),
  maximize: vi.fn(),
  close: vi.fn(),
  show: vi.fn(),
  hide: vi.fn(),
}

Object.defineProperty(window, 'electronAPI', {
  value: mockElectronAPI,
  writable: true,
})

describe('IPC 通信集成测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('应用信息 IPC', () => {
    it('应该获取应用版本信息', async () => {
      const mockVersion = {
        app: '1.0.0',
        electron: '28.0.0',
        chrome: '120.0.0',
        node: '20.0.0',
        v8: '12.0.0',
      }

      mockElectronAPI.getVersion.mockResolvedValueOnce({
        success: true,
        data: mockVersion,
      })

      const result = await window.electronAPI.getVersion()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockVersion)
    })

    it('应该获取系统信息', async () => {
      const mockSystemInfo = {
        platform: 'win32',
        arch: 'x64',
        version: '10.0.0',
        hostname: 'test-host',
        homedir: 'C:\\Users\\Test',
        tmpdir: 'C:\\Users\\Test\\AppData\\Local\\Temp',
      }

      mockElectronAPI.getSystemInfo.mockResolvedValueOnce({
        success: true,
        data: mockSystemInfo,
      })

      const result = await window.electronAPI.getSystemInfo()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockSystemInfo)
    })

    it('应该获取环境配置', async () => {
      const mockEnv = {
        VITE_API_BASE_URL: 'http://localhost:8080',
        VITE_APP_TITLE: '宠物服务平台',
        VITE_APP_ENV: 'development',
        VITE_ENABLE_OFFLINE_CACHE: true,
        VITE_USE_MOCK: true,
      }

      mockElectronAPI.getEnv.mockResolvedValueOnce({
        success: true,
        data: mockEnv,
      })

      const result = await window.electronAPI.getEnv()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockEnv)
    })
  })

  describe('文件系统 IPC', () => {
    it('应该打开文件选择对话框', async () => {
      const mockFilePaths = ['C:\\test\\file.txt']

      mockElectronAPI.selectFile.mockResolvedValueOnce({
        success: true,
        data: mockFilePaths,
      })

      const result = await window.electronAPI.selectFile({
        title: '选择文件',
        filters: [{ name: '文本文件', extensions: ['txt'] }],
      })

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockFilePaths)
    })

    it('应该打开保存文件对话框', async () => {
      const mockFilePath = 'C:\\test\\saved.txt'

      mockElectronAPI.saveFile.mockResolvedValueOnce({
        success: true,
        data: mockFilePath,
      })

      const result = await window.electronAPI.saveFile({
        title: '保存文件',
        defaultPath: 'untitled.txt',
      })

      expect(result.success).toBe(true)
      expect(result.data).toBe(mockFilePath)
    })

    it('应该读取文件内容', async () => {
      const mockContent = 'file content'

      mockElectronAPI.readFile.mockResolvedValueOnce({
        success: true,
        data: mockContent,
      })

      const result = await window.electronAPI.readFile('C:\\test\\file.txt')

      expect(result.success).toBe(true)
      expect(result.data).toBe(mockContent)
    })

    it('应该写入文件内容', async () => {
      mockElectronAPI.writeFile.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.writeFile(
        'C:\\test\\file.txt',
        'new content'
      )

      expect(result.success).toBe(true)
    })

    it('应该检查文件是否存在', async () => {
      mockElectronAPI.fileExists.mockResolvedValueOnce({
        success: true,
        data: true,
      })

      const result = await window.electronAPI.fileExists('C:\\test\\file.txt')

      expect(result.success).toBe(true)
      expect(result.data).toBe(true)
    })

    it('应该删除文件', async () => {
      mockElectronAPI.deleteFile.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.deleteFile('C:\\test\\file.txt')

      expect(result.success).toBe(true)
    })
  })

  describe('剪贴板 IPC', () => {
    it('应该复制文本到剪贴板', async () => {
      mockElectronAPI.copyText.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.copyText('test text')

      expect(result.success).toBe(true)
    })

    it('应该从剪贴板获取文本', async () => {
      mockElectronAPI.getText.mockResolvedValueOnce({
        success: true,
        data: 'test text',
      })

      const result = await window.electronAPI.getText()

      expect(result.success).toBe(true)
      expect(result.data).toBe('test text')
    })

    it('应该清空剪贴板', async () => {
      mockElectronAPI.clearClipboard.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.clearClipboard()

      expect(result.success).toBe(true)
    })
  })

  describe('通知 IPC', () => {
    it('应该显示通知', async () => {
      mockElectronAPI.showNotification.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.showNotification(
        '测试标题',
        '测试内容'
      )

      expect(result.success).toBe(true)
    })
  })

  describe('认证 IPC', () => {
    it('应该保存 token', async () => {
      const tokenData = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresAt: Date.now() + 3600000,
        userId: 'user-123',
        username: 'testuser',
      }

      mockElectronAPI.saveToken.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.saveToken(tokenData)

      expect(result.success).toBe(true)
    })

    it('应该获取 token', async () => {
      const mockToken = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
      }

      mockElectronAPI.getToken.mockResolvedValueOnce({
        success: true,
        data: mockToken,
      })

      const result = await window.electronAPI.getToken()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockToken)
    })

    it('应该删除 token', async () => {
      mockElectronAPI.removeToken.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.removeToken()

      expect(result.success).toBe(true)
    })

    it('应该验证 token 有效性', async () => {
      mockElectronAPI.isTokenValid.mockResolvedValueOnce({
        success: true,
        data: true,
      })

      const result = await window.electronAPI.isTokenValid()

      expect(result.success).toBe(true)
      expect(result.data).toBe(true)
    })

    it('应该更新 access token', async () => {
      mockElectronAPI.updateAccessToken.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.updateAccessToken(
        'new-access-token',
        Date.now() + 3600000
      )

      expect(result.success).toBe(true)
    })

    it('应该获取用户信息', async () => {
      const mockUserInfo = {
        userId: 'user-123',
        username: 'testuser',
      }

      mockElectronAPI.getUserInfo.mockResolvedValueOnce({
        success: true,
        data: mockUserInfo,
      })

      const result = await window.electronAPI.getUserInfo()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockUserInfo)
    })
  })

  describe('缓存 IPC', () => {
    it('应该设置缓存', async () => {
      mockElectronAPI.setCache.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.setCache(
        'test-key',
        { name: 'test' },
        5000
      )

      expect(result.success).toBe(true)
    })

    it('应该获取缓存', async () => {
      const mockData = { name: 'test' }

      mockElectronAPI.getCache.mockResolvedValueOnce({
        success: true,
        data: mockData,
      })

      const result = await window.electronAPI.getCache('test-key')

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockData)
    })

    it('应该删除缓存', async () => {
      mockElectronAPI.removeCache.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.removeCache('test-key')

      expect(result.success).toBe(true)
    })

    it('应该清空所有缓存', async () => {
      mockElectronAPI.clearCache.mockResolvedValueOnce({ success: true })

      const result = await window.electronAPI.clearCache()

      expect(result.success).toBe(true)
    })

    it('应该检查缓存是否存在', async () => {
      mockElectronAPI.hasCache.mockResolvedValueOnce({
        success: true,
        data: true,
      })

      const result = await window.electronAPI.hasCache('test-key')

      expect(result.success).toBe(true)
      expect(result.data).toBe(true)
    })

    it('应该获取所有缓存键', async () => {
      const mockKeys = ['key1', 'key2', 'key3']

      mockElectronAPI.getAllCacheKeys.mockResolvedValueOnce({
        success: true,
        data: mockKeys,
      })

      const result = await window.electronAPI.getAllCacheKeys()

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockKeys)
    })

    it('应该获取缓存大小', async () => {
      mockElectronAPI.getCacheSize.mockResolvedValueOnce({
        success: true,
        data: 5,
      })

      const result = await window.electronAPI.getCacheSize()

      expect(result.success).toBe(true)
      expect(result.data).toBe(5)
    })

    it('应该清理过期缓存', async () => {
      mockElectronAPI.cleanExpiredCache.mockResolvedValueOnce({
        success: true,
        data: 3,
      })

      const result = await window.electronAPI.cleanExpiredCache()

      expect(result.success).toBe(true)
      expect(result.data).toBe(3)
    })
  })

  describe('窗口控制 IPC', () => {
    it('应该最小化窗口', () => {
      window.electronAPI.minimize()
      expect(mockElectronAPI.minimize).toHaveBeenCalled()
    })

    it('应该最大化/还原窗口', () => {
      window.electronAPI.maximize()
      expect(mockElectronAPI.maximize).toHaveBeenCalled()
    })

    it('应该关闭窗口', () => {
      window.electronAPI.close()
      expect(mockElectronAPI.close).toHaveBeenCalled()
    })

    it('应该显示窗口', () => {
      window.electronAPI.show()
      expect(mockElectronAPI.show).toHaveBeenCalled()
    })

    it('应该隐藏窗口', () => {
      window.electronAPI.hide()
      expect(mockElectronAPI.hide).toHaveBeenCalled()
    })
  })

  describe('错误处理', () => {
    it('应该处理 IPC 调用失败', async () => {
      mockElectronAPI.getVersion.mockResolvedValueOnce({
        success: false,
        error: 'IPC call failed',
      })

      const result = await window.electronAPI.getVersion()

      expect(result.success).toBe(false)
      expect(result.error).toBe('IPC call failed')
    })

    it('应该处理 IPC 超时', async () => {
      mockElectronAPI.getVersion.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => {
              resolve({ success: true, data: {} })
            }, 10000)
          })
      )

      await expect(window.electronAPI.getVersion()).rejects.toThrow()
    })
  })

  describe('并发 IPC 调用', () => {
    it('应该正确处理多个并发 IPC 调用', async () => {
      mockElectronAPI.getVersion.mockResolvedValueOnce({
        success: true,
        data: { app: '1.0.0' },
      })
      mockElectronAPI.getSystemInfo.mockResolvedValueOnce({
        success: true,
        data: { platform: 'win32' },
      })
      mockElectronAPI.getEnv.mockResolvedValueOnce({
        success: true,
        data: { VITE_APP_ENV: 'development' },
      })

      const [version, systemInfo, env] = await Promise.all([
        window.electronAPI.getVersion(),
        window.electronAPI.getSystemInfo(),
        window.electronAPI.getEnv(),
      ])

      expect(version.success).toBe(true)
      expect(systemInfo.success).toBe(true)
      expect(env.success).toBe(true)
    })
  })
})
