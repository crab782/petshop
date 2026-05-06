import type { FileFilter, OpenFileOptions, SaveFileOptions, SelectFolderOptions, NotificationOptions, SystemInfo, VersionInfo, ApiResponse } from '../electron/preload/preload'

declare global {
  interface Window {
    electronAPI: {
      ping(): void
      getVersion(): Promise<ApiResponse<VersionInfo>>
      getSystemInfo(): Promise<ApiResponse<SystemInfo>>
      selectFile(options?: OpenFileOptions): Promise<ApiResponse<string[] | null>>
      saveFile(options?: SaveFileOptions): Promise<ApiResponse<string | null>>
      selectFolder(options?: SelectFolderOptions): Promise<ApiResponse<string | null>>
      readFile(filePath: string): Promise<ApiResponse<string>>
      writeFile(filePath: string, content: string): Promise<ApiResponse<void>>
      fileExists(filePath: string): Promise<ApiResponse<boolean>>
      deleteFile(filePath: string): Promise<ApiResponse<void>>
      copyText(text: string): Promise<ApiResponse<void>>
      getText(): Promise<ApiResponse<string>>
      copyImage(imagePath: string): Promise<ApiResponse<void>>
      getImage(): Promise<ApiResponse<string>>
      clearClipboard(): Promise<ApiResponse<void>>
      showNotification(title: string, body: string): Promise<ApiResponse<void>>
      minimize(): void
      maximize(): void
      close(): void
      show(): void
      hide(): void
      send(channel: string, data?: unknown): void
      receive(channel: string, callback: (...args: unknown[]) => void): void
      invoke(channel: string, data?: unknown): Promise<unknown>
      removeListener(channel: string, callback: (...args: unknown[]) => void): void
      removeAllListeners(channel: string): void
    }
  }
}

export {}
