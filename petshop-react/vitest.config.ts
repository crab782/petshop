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
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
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
