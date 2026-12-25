import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import electron from 'vite-plugin-electron'
import path from 'node:path'

export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    electron([
      {
        entry: 'electron/main/main.ts',
        onstart(options) {
          options.reload()
        },
        vite: {
          build: {
            outDir: 'out/main',
            rollupOptions: {
              external: ['electron']
            },
            minify: 'oxc'
          }
        }
      },
      {
        entry: 'electron/preload/preload.ts',
        onstart(options) {
          options.reload()
        },
        vite: {
          build: {
            outDir: 'out/preload',
            rollupOptions: {
              external: ['electron']
            },
            minify: 'oxc'
          }
        }
      }
    ])
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        ws: true,
        rewrite: (path) => path,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err)
          })
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.url)
          })
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url)
          })
        }
      }
    }
  },
  build: {
    cssMinify: true,
    outDir: 'out/renderer',
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vue-vendor',
              test: /[\\/]node_modules[\\/](vue|vue-router|pinia)[\\/]/
            },
            {
              name: 'element-plus',
              test: /[\\/]node_modules[\\/](element-plus|@element-plus[\\/]icons-vue)[\\/]/
            },
            {
              name: 'echarts',
              test: /[\\/]node_modules[\\/](echarts|vue-echarts)[\\/]/
            },
            {
              name: 'antd',
              test: /[\\/]node_modules[\\/](antd|@ant-design[\\/]icons-vue)[\\/]/
            },
            {
              name: 'utils',
              test: /[\\/]node_modules[\\/](axios|dayjs|lodash-es)[\\/]/
            }
          ]
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
      }
    },
    minify: 'oxc'
  },
  base: './',
  optimizeDeps: {
    include: [
      'vue',
      'vue-router',
      'pinia',
      'element-plus/es',
      'element-plus/es/components/message/style/css',
      'element-plus/es/components/notification/style/css',
      'element-plus/es/components/message-box/style/css',
      'axios'
    ],
    exclude: ['@iconify/json']
  }
})
