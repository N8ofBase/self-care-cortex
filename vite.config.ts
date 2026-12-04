import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon-48.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Self-Care Cortex',
        short_name: 'Self-Care',
        description: 'Become a N.E.W. person through Nutrition, Exercise, and Wisdom.',
        theme_color: '#bc1d96',
        background_color: '#fff7fb',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Cache the whole app (including bundled content) so it works with no signal.
        globPatterns: ['**/*.{js,css,html,png,svg,ico,webmanifest,mp3,m4a,ogg,mp4,jpg}'],
        // Room for the 21-minute walking meditation, so it plays outdoors with no signal.
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
        // Guided-voice tracks download on first play instead (see src/lib/voiceCache.ts).
        globIgnores: ['**/audio/voices/**'],
        navigateFallback: '/index.html',
      },
    }),
  ],
})
