// Generates the PNG app icons in public/ from public/favicon.svg.
// Run with `npm run icons`; the outputs are committed.
// The SVG already keeps the pad grid inside the maskable safe zone, so no padding is added.
import { defineConfig, type Preset } from '@vite-pwa/assets-generator/config'

const background = '#121214'

const preset: Preset = {
  transparent: { sizes: [192, 512], padding: 0, resizeOptions: { background } },
  maskable: { sizes: [512], padding: 0, resizeOptions: { background } },
  apple: { sizes: [180], padding: 0, resizeOptions: { background } },
  assetName: (type, size) => {
    const dims = `${size.width}x${size.height}`
    if (type === 'maskable') return `maskable-${dims}.png`
    if (type === 'apple') return `apple-touch-icon-${dims}.png`
    return `pwa-${dims}.png`
  },
}

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset,
  images: ['public/favicon.svg'],
})
