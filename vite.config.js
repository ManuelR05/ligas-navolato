
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      devOptions: {
        enabled: true,
        type: 'module',
      },

      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',

      injectManifest: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,webp,woff2}',
        ],

        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },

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
    host: '0.0.0.0',
  },
})
