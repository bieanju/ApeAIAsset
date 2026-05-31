import { defineConfig } from 'vite'
import path from 'node:path'
import electron from 'vite-plugin-electron/simple'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    electron({
      main: {
        entry: 'electron/main.ts',
        vite: {
          build: {
            rollupOptions: {
              external: ['better-sqlite3-multiple-ciphers', 'electron-updater'],
              output: {
                format: 'cjs',
              },
            },
          },
        },
      },
      preload: {
        input: {
          preload: 'electron/preload.ts',
          'creation-toolbar-preload': 'electron/creation-toolbar-preload.ts',
        },
        vite: {
          build: {
            rollupOptions: {
              output: {
                entryFileNames: '[name].cjs',
                inlineDynamicImports: false,
              },
            },
          },
        },
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  optimizeDeps: {
    include: ['diff'],
  },
  build: {
    rollupOptions: {
      external: ['electron'],
    },
  },
})
