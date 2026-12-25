import { defineConfig } from 'vite'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@/styles': path.resolve(import.meta.dirname, './src/styles'),
      '@': path.resolve(import.meta.dirname, './src/app'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 8443,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 8443,
    strictPort: true,
  },
})
