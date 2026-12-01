import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url';
import { VitePWA } from 'vite-plugin-pwa'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,ico,woff2}', 'icon*.{png,webp}', 'favicon-32.png', 'apple-touch-icon.png', 'profile.{webp,avif}', 'logo.webp'],
        // Keep precache lean: screenshots, case study assets, and gallery images
        // are loaded on-demand and cached via runtimeCaching.
        globIgnores: ['gallery/**', 'projects/**', 'arsip/**', '**/*.pdf', 'fonts/inter/Inter-normal-{500,600,900}.woff2'],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: '/',
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'unsplash-images',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\/(projects|gallery)\/.*\.(webp|avif|jpg|png)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'portfolio-media',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\/fonts\/.*\.woff2$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'portfolio-fonts',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      manifest: {
        id: '/',
        name: "QoidLab — Qoid Rif'at | Full-Stack Developer Portfolio",
        short_name: 'QoidLab',
        description: "QoidLab — Qoid Rif'at, Full-Stack Developer from Sumenep, East Java, Indonesia. Building intelligent web experiences.",
        start_url: '/',
        display: 'standalone',
        background_color: '#09090b',
        theme_color: '#09090b',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx,ts}'],
    css: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // motion/react is a pure `export * from 'framer-motion'` re-export;
      // aliasing avoids bundling motion@12's nested framer-motion@12 beside root framer-motion@14.
      'motion/react': 'framer-motion',
    },
    dedupe: ['framer-motion', 'motion-dom', 'motion-utils'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Standalone libraries — safe to split without TDZ risk
          if (id.includes('node_modules')) {
            // @tanstack/react-query is standalone (no internal circular deps)
            if (id.includes('@tanstack')) return 'vendor-query';
            // framer-motion + motion share one runtime since framer v14 — one chunk.
            if (id.includes('framer-motion') || /[\\/]node_modules[\\/]motion[\\/]/.test(id)) return 'vendor-motion';
            // Lucide icons stay in vendor-icons; react-icons stays lazy with TechStackSection
            if (id.includes('lucide-react')) return 'vendor-icons';
            // react-router-dom v7 pulls the whole router runtime into the entry
            // chunk when left unsplit (+26 KB raw / +9 KB gzip on the LCP path).
            if (id.includes('react-router')) return 'vendor-router';
          }
        },
      },
    },
  },
})
