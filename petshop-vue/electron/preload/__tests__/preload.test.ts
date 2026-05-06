import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockIpcRenderer = {
  send: vi.fn(),
  on: vi.fn(),
  invoke: vi.fn(),
  removeListener: vi.fn(),
  removeAllListeners: vi.fn(),
}

const mockContextBridge = {
  exposeInMainWorld: vi.fn(),
}

vi.mock('electron', () => ({
  contextBridge: mockContextBridge,
  ipcRenderer: mockIpcRenderer,
}))

describe('Preload Script', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.contextIsolated = true
  })

  it('should expose electron API to main world', async () => {
    await import('../preload')

    expect(mockContextBridge.exposeInMainWorld).toHaveBeenCalledWith(
      'electronAPI',
      expect.any(Object)
    )
  })

  describe('electronAPI', () => {
    let electronAPI: Record<string, unknown>

    beforeEach(async () => {
      vi.clearAllMocks()
      await import('../preload')
      const exposeCall = mockContextBridge.exposeInMainWorld.mock.calls[0]
      electronAPI = exposeCall[1] as Record<string, unknown>
    })

    describe('ping', () => {
      it('should send ping message', () => {
        const ping = electronAPI.ping as () => void
        ping()

        expect(mockIpcRenderer.send).toHaveBeenCalledWith('ping')
      })
    })

    describe('getVersion', () => {
      it('should invoke app:getVersion', async () => {
        const mockVersion = {
          app: '1.0.0',
          electron: '28.0.0',
          chrome: '120.0.0',
          node: '20.0.0',
          v8: '12.0.0',
        }
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockVersion })

        const getVersion = electronAPI.getVersion as () => Promise<unknown>
        const result = await getVersion()

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('app:getVersion')
        expect(result).toEqual({ success: true, data: mockVersion })
      })
    })

    describe('getSystemInfo', () => {
      it('should invoke app:getSystemInfo', async () => {
        const mockSystemInfo = {
          platform: 'win32',
          arch: 'x64',
          version: '10.0.0',
          hostname: 'test-host',
          homedir: 'C:\\Users\\Test',
          tmpdir: 'C:\\Users\\Test\\AppData\\Local\\Temp',
        }
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockSystemInfo })

        const getSystemInfo = electronAPI.getSystemInfo as () => Promise<unknown>
        const result = await getSystemInfo()

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('app:getSystemInfo')
        expect(result).toEqual({ success: true, data: mockSystemInfo })
      })
    })

    describe('selectFile', () => {
      it('should invoke dialog:openFile with options', async () => {
        const mockFilePaths = ['C:\\test\\file.txt']
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockFilePaths })

        const selectFile = electronAPI.selectFile as (options?: unknown) => Promise<unknown>
        const options = {
          title: 'Select File',
          filters: [{ name: 'Text Files', extensions: ['txt'] }],
        }
        const result = await selectFile(options)

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('dialog:openFile', options)
        expect(result).toEqual({ success: true, data: mockFilePaths })
      })
    })

    describe('saveFile', () => {
      it('should invoke dialog:saveFile with options', async () => {
        const mockFilePath = 'C:\\test\\saved.txt'
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockFilePath })

        const saveFile = electronAPI.saveFile as (options?: unknown) => Promise<unknown>
        const options = {
          title: 'Save File',
          defaultPath: 'untitled.txt',
        }
        const result = await saveFile(options)

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('dialog:saveFile', options)
        expect(result).toEqual({ success: true, data: mockFilePath })
      })
    })

    describe('readFile', () => {
      it('should invoke file:read', async () => {
        const mockContent = 'file content'
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockContent })

        const readFile = electronAPI.readFile as (filePath: string) => Promise<unknown>
        const result = await readFile('C:\\test\\file.txt')

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('file:read', 'C:\\test\\file.txt')
        expect(result).toEqual({ success: true, data: mockContent })
      })
    })

    describe('writeFile', () => {
      it('should invoke file:write', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true })

        const writeFile = electronAPI.writeFile as (filePath: string, content: string) => Promise<unknown>
        const result = await writeFile('C:\\test\\file.txt', 'content')

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('file:write', 'C:\\test\\file.txt', 'content')
        expect(result).toEqual({ success: true })
      })
    })

    describe('copyText', () => {
      it('should invoke clipboard:copyText', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true })

        const copyText = electronAPI.copyText as (text: string) => Promise<unknown>
        const result = await copyText('test text')

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('clipboard:copyText', 'test text')
        expect(result).toEqual({ success: true })
      })
    })

    describe('getText', () => {
      it('should invoke clipboard:getText', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: 'test text' })

        const getText = electronAPI.getText as () => Promise<unknown>
        const result = await getText()

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('clipboard:getText')
        expect(result).toEqual({ success: true, data: 'test text' })
      })
    })

    describe('showNotification', () => {
      it('should invoke notification:show', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true })

        const showNotification = electronAPI.showNotification as (title: string, body: string) => Promise<unknown>
        const result = await showNotification('Test Title', 'Test Body')

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('notification:show', {
          title: 'Test Title',
          body: 'Test Body',
        })
        expect(result).toEqual({ success: true })
      })
    })

    describe('saveToken', () => {
      it('should invoke auth:saveToken', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true })

        const saveToken = electronAPI.saveToken as (tokenData: unknown) => Promise<unknown>
        const tokenData = {
          accessToken: 'test-token',
          refreshToken: 'refresh-token',
        }
        const result = await saveToken(tokenData)

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('auth:saveToken', tokenData)
        expect(result).toEqual({ success: true })
      })
    })

    describe('getToken', () => {
      it('should invoke auth:getToken', async () => {
        const mockToken = {
          accessToken: 'test-token',
          refreshToken: 'refresh-token',
        }
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockToken })

        const getToken = electronAPI.getToken as () => Promise<unknown>
        const result = await getToken()

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('auth:getToken')
        expect(result).toEqual({ success: true, data: mockToken })
      })
    })

    describe('setCache', () => {
      it('should invoke cache:set', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true })

        const setCache = electronAPI.setCache as <T>(key: string, data: T, duration?: number) => Promise<unknown>
        const result = await setCache('test-key', { name: 'test' }, 5000)

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cache:set', 'test-key', { name: 'test' }, 5000)
        expect(result).toEqual({ success: true })
      })
    })

    describe('getCache', () => {
      it('should invoke cache:get', async () => {
        const mockData = { name: 'test' }
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true, data: mockData })

        const getCache = electronAPI.getCache as <T>(key: string) => Promise<unknown>
        const result = await getCache('test-key')

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('cache:get', 'test-key')
        expect(result).toEqual({ success: true, data: mockData })
      })
    })

    describe('window controls', () => {
      it('should send window:minimize', () => {
        const minimize = electronAPI.minimize as () => void
        minimize()

        expect(mockIpcRenderer.send).toHaveBeenCalledWith('window:minimize')
      })

      it('should send window:maximize', () => {
        const maximize = electronAPI.maximize as () => void
        maximize()

        expect(mockIpcRenderer.send).toHaveBeenCalledWith('window:maximize')
      })

      it('should send window:close', () => {
        const close = electronAPI.close as () => void
        close()

        expect(mockIpcRenderer.send).toHaveBeenCalledWith('window:close')
      })
    })

    describe('send', () => {
      it('should send to valid channel', () => {
        const send = electronAPI.send as (channel: string, data?: unknown) => void
        send('ping', { test: 'data' })

        expect(mockIpcRenderer.send).toHaveBeenCalledWith('ping', { test: 'data' })
      })

      it('should warn on invalid channel', () => {
        const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const send = electronAPI.send as (channel: string, data?: unknown) => void
        send('invalid-channel')

        expect(consoleSpy).toHaveBeenCalledWith('Invalid channel: invalid-channel')
        expect(mockIpcRenderer.send).not.toHaveBeenCalled()
        consoleSpy.mockRestore()
      })
    })

    describe('receive', () => {
      it('should register listener on valid channel', () => {
        const callback = vi.fn()
        const receive = electronAPI.receive as (channel: string, callback: (...args: unknown[]) => void) => void
        receive('pong', callback)

        expect(mockIpcRenderer.on).toHaveBeenCalledWith('pong', expect.any(Function))
      })

      it('should warn on invalid channel', () => {
        const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const callback = vi.fn()
        const receive = electronAPI.receive as (channel: string, callback: (...args: unknown[]) => void) => void
        receive('invalid-channel', callback)

        expect(consoleSpy).toHaveBeenCalledWith('Invalid channel: invalid-channel')
        expect(mockIpcRenderer.on).not.toHaveBeenCalled()
        consoleSpy.mockRestore()
      })
    })

    describe('invoke', () => {
      it('should invoke valid channel', async () => {
        mockIpcRenderer.invoke.mockResolvedValueOnce({ success: true })

        const invoke = electronAPI.invoke as (channel: string, data?: unknown) => Promise<unknown>
        const result = await invoke('app:getVersion')

        expect(mockIpcRenderer.invoke).toHaveBeenCalledWith('app:getVersion', undefined)
        expect(result).toEqual({ success: true })
      })

      it('should warn on invalid channel', async () => {
        const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const invoke = electronAPI.invoke as (channel: string, data?: unknown) => Promise<unknown>
        const result = await invoke('invalid-channel')

        expect(consoleSpy).toHaveBeenCalledWith('Invalid channel: invalid-channel')
        expect(result).toBeUndefined()
        consoleSpy.mockRestore()
      })
    })

    describe('removeListener', () => {
      it('should remove listener on valid channel', () => {
        const callback = vi.fn()
        const removeListener = electronAPI.removeListener as (channel: string, callback: (...args: unknown[]) => void) => void
        removeListener('pong', callback)

        expect(mockIpcRenderer.removeListener).toHaveBeenCalledWith('pong', callback)
      })

      it('should warn on invalid channel', () => {
        const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const callback = vi.fn()
        const removeListener = electronAPI.removeListener as (channel: string, callback: (...args: unknown[]) => void) => void
        removeListener('invalid-channel', callback)

        expect(consoleSpy).toHaveBeenCalledWith('Invalid channel: invalid-channel')
        expect(mockIpcRenderer.removeListener).not.toHaveBeenCalled()
        consoleSpy.mockRestore()
      })
    })

    describe('removeAllListeners', () => {
      it('should remove all listeners on valid channel', () => {
        const removeAllListeners = electronAPI.removeAllListeners as (channel: string) => void
        removeAllListeners('pong')

        expect(mockIpcRenderer.removeAllListeners).toHaveBeenCalledWith('pong')
      })

      it('should warn on invalid channel', () => {
        const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const removeAllListeners = electronAPI.removeAllListeners as (channel: string) => void
        removeAllListeners('invalid-channel')

        expect(consoleSpy).toHaveBeenCalledWith('Invalid channel: invalid-channel')
        expect(mockIpcRenderer.removeAllListeners).not.toHaveBeenCalled()
        consoleSpy.mockRestore()
      })
    })
  })

  describe('Non-contextIsolated environment', () => {
    it('should attach electronAPI to window', async () => {
      vi.clearAllMocks()
      vi.resetModules()
      process.contextIsolated = false

      const mockWindow = {} as Window & { electronAPI?: unknown }
      global.window = mockWindow as Window & typeof globalThis

      await import('../preload')

      expect(mockWindow.electronAPI).toBeDefined()
      expect(mockContextBridge.exposeInMainWorld).not.toHaveBeenCalled()
    })
  })
})
