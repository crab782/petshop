/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_MOCK: string
  /** 留空表示同源 /api，由 Vite 代理或 Nginx 转发 */
  readonly VITE_API_BASE_URL: string
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_ENV: string
  readonly VITE_ENABLE_OFFLINE_CACHE: string
  readonly VITE_AMAP_KEY?: string
  readonly VITE_BAIDU_AK?: string
  readonly VITE_TEST_SERVICE_ID?: string
  readonly VITE_TEST_PET_ID?: string
  readonly VITE_TEST_MERCHANT_ID?: string
  readonly VITE_TEST_USER_ID?: string
  readonly VITE_TEST_MERCHANT_PHONE?: string
  readonly VITE_TEST_MERCHANT_PASSWORD?: string
  readonly VITE_TEST_USER_PHONE?: string
  readonly VITE_TEST_USER_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
