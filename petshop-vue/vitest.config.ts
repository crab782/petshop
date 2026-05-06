import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'

export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    include: [
      'src/**/*.test.ts',
      'src/**/*.test.tsx',
      'src/**/*.spec.ts',
      'src/**/*.spec.tsx',
      'electron/**/*.test.ts',
      'electron/**/*.spec.ts',
      'tests/unit/**/*.test.ts',
      'tests/unit/**/*.spec.ts',
      'tests/integration/**/*.test.ts',
      'tests/integration/**/*.spec.ts'
    ],
    exclude: ['**/node_modules/**', '**/dist/**', '**/out/**', '**/e2e/**', '**/cypress/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: [
        'src/**/*.{vue,ts}',
        'electron/**/*.{ts,js}'
      ],
      exclude: [
        'src/**/*.d.ts',
        'src/main.ts',
        'src/**/index.ts',
        'src/mock/**',
        'src/**/mock.ts',
        '**/*.test.ts',
        '**/*.spec.ts',
        'electron/**/*.d.ts',
        'electron/main/main.ts',
        'electron/preload/preload.ts'
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80
      }
    },
    server: {
      deps: {
        inline: ['element-plus']
      }
    },
    testTimeout: 10000,
    hookTimeout: 10000,
    setupFiles: ['./src/test/setup.ts']
  }
})
