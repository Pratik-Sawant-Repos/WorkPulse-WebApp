import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const sharedDir = path.resolve(import.meta.dirname, '../../shared')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      // Dummy JSON + color tokens shared with the Flutter app
      '@shared': sharedDir,
    },
  },
  server: {
    port: 5173,
    fs: { allow: [import.meta.dirname, sharedDir] },
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } },
  },
  build: {
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'charts', test: /node_modules[\/](recharts|d3-|victory)/ },
            { name: 'vendor', test: /node_modules/ },
          ],
        },
      },
    },
  },
})
