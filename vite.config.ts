import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  // Images aur icons sirf asli build mein copy hon, prerender wale build mein nahi.
  publicDir: isSsrBuild ? false : 'public',
  plugins: [
    react(),
    !isSsrBuild &&
      process.env.PWA !== 'off' &&
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: './',
          name: 'Oye! Cafe',
          short_name: 'Oye! Cafe',
          description: 'Garam paratha aur karak chai, Lahore. WhatsApp par order karo.',
          lang: 'ur-Latn',
          start_url: './',
          scope: './',
          display: 'standalone',
          background_color: '#ffffff',
          theme_color: '#ffffff',
          categories: ['food'],
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'icon-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            { name: 'Deals', url: './#deals' },
            { name: 'Menu', url: './#menu' },
            { name: 'Hisaab', url: './#hisaab' },
          ],
        },
        workbox: { globPatterns: ['**/*.{js,css,html,webp,png,svg,woff2}'] },
      }),
  ],
}));
