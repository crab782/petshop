import { contextBridge, ipcRenderer } from 'electron'

const electronAPI = {
  ping: () => ipcRenderer.send('ping'),
  send: (channel: string, data: unknown) => {
    const validChannels = ['ping']
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data)
    }
  },
  receive: (channel: string, callback: (...args: unknown[]) => void) => {
    const validChannels = ['pong']
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args))
    }
  },
  invoke: async (channel: string, data?: unknown) => {
    const validChannels = ['dialog:open', 'dialog:save']
    if (validChannels.includes(channel)) {
      return await ipcRenderer.invoke(channel, data)
    }
    return undefined
  },
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
  } catch (error) {
    console.error('Failed to expose electron API:', error)
  }
} else {
  window.electron = electronAPI
}
