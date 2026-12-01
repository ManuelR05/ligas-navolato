
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://ligas-navolato.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
