/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const CANVAS = '#121214'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://franknoisemaker.github.io/drummer/ (AD-16).
  base: '/drummer/',
  plugins: [
    svelte(),
    // Only active under Vitest: resolves Svelte's browser build and cleans up components after each test.
    svelteTesting(),
    tailwindcss(),
    VitePWA({
      // A new version activates on the next launch: no prompt UI, no skipWaiting/clientsClaim (AD-16).
      registerType: 'prompt',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'DRUMMER',
        short_name: 'DRUMMER',
        description: 'A drum machine for laptop and iPad.',
        // scope and start_url default to Vite's base (/drummer/); set explicitly for clarity.
        scope: '/drummer/',
        start_url: '/drummer/',
        display: 'standalone',
        orientation: 'landscape',
        background_color: CANVAS,
        theme_color: CANVAS,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // woff2 so the self-hosted fonts render offline (the CSS lists woff2 first, so woff is never fetched).
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    // Component tests opt into jsdom with a `@vitest-environment jsdom` comment.
    environment: 'node',
  },
})
