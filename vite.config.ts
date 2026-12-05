import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// "preview" mode builds a look-only copy (no install, relative paths)
// so the design can be viewed as a Claude artifact on a phone.
export default defineConfig(({ mode }) => {
  const isPreview = mode === 'preview';
  // The Android app loads files from inside the APK, so it needs no service worker.
  const isAndroid = mode === 'android';

  return {
    base: isPreview ? './' : '/',
    build: { outDir: isPreview ? 'dist-preview' : 'dist' },
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __IS_PREVIEW__: JSON.stringify(isPreview),
    },
    plugins: [
      react(),
      VitePWA({
        disable: isPreview || isAndroid,
        registerType: 'autoUpdate',
        includeAssets: ['icons/favicon.svg', 'icons/apple-touch-icon.png'],
        manifest: {
          name: 'Yzelle Active',
          short_name: 'Yzelle Active',
          description: 'MOVE. TRAIN. BECOME. Everyday movement, training and habits.',
          theme_color: '#111111',
          background_color: '#111111',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          lang: 'en-AU',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Cache the app shell so it opens offline. Personal data is never cached here.
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
          navigateFallback: '/index.html',
        },
      }),
    ],
  };
});
