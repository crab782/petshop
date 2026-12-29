import './api/interceptors'
import { appEnv } from './config/env'
import { restoreAuthFromStorage, type AuthSession } from './auth'
import { useAppStore } from './stores/useAppStore'
import type { UserRole } from './types'

/** 与 Vue 三端 Pinia store 一致的 localStorage / sessionStorage token 键 */
const AUTH_STORAGE_KEYS: Array<[UserRole, string]> = [
  ['admin', 'admin_token'],
  ['merchant', 'merchant_token'],
  ['user', 'user_token'],
]

export function syncTheme(theme: 'light' | 'dark') {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export function hydrateAuthFromStorage(): AuthSession {
  return restoreAuthFromStorage()
}

/** 应用启动初始化：HTML 语言、默认标题、主题类与鉴权状态恢复 */
export function bootstrapApp() {
  document.documentElement.lang = 'zh-CN'
  document.title = appEnv.appTitle
  hydrateAuthFromStorage()
  syncTheme(useAppStore.getState().config.theme)
}

export { AUTH_STORAGE_KEYS }
