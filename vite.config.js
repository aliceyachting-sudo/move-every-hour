import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

const base = '/move-every-hour/'

// https://vite.dev/config/
export default defineConfig({
  base,
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [tailwindcss(), react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['apple-touch-icon.png'],
    manifest: {
      name: 'Движение каждый час',
      short_name: 'Двигайся',
      description: 'Мягкие трёхминутные паузы для заботы о теле',
      theme_color: '#eef6fb',
      background_color: '#eef6fb',
      display: 'standalone',
      orientation: 'portrait',
      start_url: base,
      scope: base,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: 'apple-touch-icon.png', sizes: '180x180', type: 'image/png', purpose: 'any' },
      ],
    },
  })],
})
