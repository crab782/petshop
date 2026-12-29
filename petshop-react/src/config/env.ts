/** 运行时环境配置：与 Vue 项目 .env.* 保持一致的变量语义 */
export const appEnv = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  appTitle: import.meta.env.VITE_APP_TITLE || '宠物服务平台',
  appEnv: import.meta.env.VITE_APP_ENV || 'development',
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
  enableOfflineCache: import.meta.env.VITE_ENABLE_OFFLINE_CACHE === 'true',
} as const
