
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.png',
        'favicon.svg',
      ],

      manifest: {
        name: 'LIGAS NAVOLATO',
        short_name: 'LIGAS NAVOLATO',
        description: 'Aplicación oficial de las Ligas Municipales de Navolato. Formando talentos, construyendo futuro.',
        lang: 'es-MX',
        theme_color: '#b5121b',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',

        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],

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
