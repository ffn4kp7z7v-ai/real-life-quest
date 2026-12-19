import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE_PATH wird fuer GitHub Pages gesetzt (z. B. /real-life-quest/).
// Lokal und spaeter in Capacitor bleibt es '/'.
const base = process.env.BASE_PATH ?? '/';
// Versionskennung: steht im Code und in version.json. Weicht sie ab, holt sich die App die neue Version.
const build = new Date().toISOString().slice(0, 16).replace('T', ' ');

export default defineConfig({
  base,
  define: { __BUILD__: JSON.stringify(build) },
  plugins: [
    react(),
    {
      name: 'version-json',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build }) });
      },
    },
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/ocr/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/ocr/'),
            handler: 'CacheFirst',
            options: { cacheName: 'ocr-v1', expiration: { maxEntries: 10 } },
          },
          {
            // PDF-Leser: wird erst beim ersten PDF geladen, danach offline verfuegbar
            urlPattern: ({ url }) => url.pathname.includes('pdf.worker'),
            handler: 'CacheFirst',
            options: { cacheName: 'pdf-v1', expiration: { maxEntries: 2 } },
          },
        ],
      },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Real-Life-Quest',
        short_name: 'RL-Quest',
        description: 'Alltags-Papierkram als Ladenspiel – Dschungel-Café',
        lang: 'de',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#173f26',
        theme_color: '#173f26',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Android: aus der Mail-App "Teilen" -> Real-Life-Quest -> landet im Briefkasten
        share_target: { action: `${base}?share=1`, method: 'GET', params: { title: 'title', text: 'text', url: 'url' } },
      },
    }),
  ],
});
