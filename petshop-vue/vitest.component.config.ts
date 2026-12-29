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
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      sonner: fileURLToPath(new URL('./src/utils/sonner-vue.ts', import.meta.url))
    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['src/components/__tests__/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'src/components/ui/button/**/*.{vue,ts}',
        'src/components/ui/card/**/*.{vue,ts}',
        'src/components/ui/input/**/*.{vue,ts}',
        'src/components/ProductTypeTag.vue',
        'src/components/ReviewCard.vue',
        'src/components/ImageGallery.vue',
        'src/components/VideoPlayer.vue'
      ],
      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.spec.ts',
        '**/*.spec.tsx'
      ]
    },
    server: {
      deps: {
        inline: ['element-plus']
      }
    }
  }
})