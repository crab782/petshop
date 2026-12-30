import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    env: {
      VITE_API_BASE_URL: 'http://localhost:8080',
      VITE_APP_TITLE: '宠物服务平台',
      VITE_APP_ENV: 'test',
      VITE_USE_MOCK: 'false',
    },
    include: [
      'src/utils/__tests__/**/*.test.ts',
      'src/hooks/__tests__/**/*.test.ts',
      'src/hooks/__tests__/**/*.test.tsx',
      'src/components/__tests__/**/*.test.tsx',
      'src/components/layout/__tests__/**/*.test.tsx',
      'src/permissions/__tests__/**/*.test.tsx',
      'src/auth/__tests__/**/*.test.ts',
      'src/auth/__tests__/**/*.test.tsx',
      'src/migration/__tests__/**/*.test.tsx',
      'src/tracking/__tests__/**/*.test.ts',
      'src/api/__tests__/**/*.test.ts',
      'src/router/__tests__/**/*.test.tsx',
      'src/views/**/__tests__/**/*.test.tsx',
    ],
    exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],
  },
})
