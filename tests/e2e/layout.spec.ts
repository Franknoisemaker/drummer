// The main screen fits both reference viewports (UX-DR15, NFR2, NFR11): nothing scrolls, no zone or
// control is clipped, every control is at least 32×32 px, and the self-hosted fonts load, also offline.
import { expect, test, type Page } from '@playwright/test'

const VIEWPORTS = [
  { name: 'laptop 1440×900', width: 1440, height: 900 },
  { name: 'iPad landscape 1180×820', width: 1180, height: 820 },
]

const ZONES = ['app', 'top-bar', 'pattern-pads', 'status-line', 'step-grid', 'sound-panel']
const FONTS = ['Space Grotesk', 'Instrument Sans', 'Space Mono']
const MIN_TARGET = 32

async function open(page: Page) {
  await page.goto('./')
  await page.locator('[data-zone="step-grid"]').waitFor()
  await page.evaluate(() => document.fonts.ready)
}

/**
 * Loads each design-system family (as the page would when it first uses it) and returns the families
 * whose font file actually loaded. Instrument Sans has no text on the main screen yet, so it is loaded
 * explicitly rather than waiting for the page to use it.
 */
function loadedFonts(page: Page) {
  return page.evaluate(async (families) => {
    const loaded: string[] = []
    for (const family of families) {
      const faces = await document.fonts.load(`12px "${family}"`, 'DRUMMER 0123')
      if (faces.length > 0 && faces.every((f) => f.status === 'loaded')) loaded.push(family)
    }
    return loaded
  }, FONTS)
}

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })

    test('nothing scrolls', async ({ page }) => {
      await open(page)
      const size = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        bodyWidth: document.body.scrollWidth,
        bodyHeight: document.body.scrollHeight,
      }))
      expect(size.scrollWidth).toBeLessThanOrEqual(vp.width)
      expect(size.scrollHeight).toBeLessThanOrEqual(vp.height)
      expect(size.bodyWidth).toBeLessThanOrEqual(vp.width)
      expect(size.bodyHeight).toBeLessThanOrEqual(vp.height)
    })

    test('every zone is inside the viewport and nothing overflows it', async ({ page }) => {
      await open(page)
      for (const zone of ZONES) {
        const box = await page.locator(`[data-zone="${zone}"]`).evaluate((el) => {
          const r = el.getBoundingClientRect()
          return {
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
            overflowX: el.scrollWidth - el.clientWidth,
            overflowY: el.scrollHeight - el.clientHeight,
          }
        })
        expect(box.left, zone).toBeGreaterThanOrEqual(0)
        expect(box.top, zone).toBeGreaterThanOrEqual(0)
        expect(box.right, zone).toBeLessThanOrEqual(vp.width)
        expect(box.bottom, zone).toBeLessThanOrEqual(vp.height)
        expect(box.overflowX, `${zone} overflows horizontally`).toBeLessThanOrEqual(0)
        expect(box.overflowY, `${zone} overflows vertically`).toBeLessThanOrEqual(0)
      }
    })

    test('every button, step and knob is at least 32×32 px and fully inside its zone', async ({ page }) => {
      await open(page)
      const controls = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('button, [data-knob] svg')].map((el) => {
          const r = el.getBoundingClientRect()
          const zone = el.closest('[data-zone]:not([data-zone="app"])')!.getBoundingClientRect()
          const name = el.getAttribute('aria-label') ?? el.textContent?.trim() ?? el.tagName
          return {
            name,
            width: r.width,
            height: r.height,
            inside:
              r.left >= zone.left - 0.5 &&
              r.right <= zone.right + 0.5 &&
              r.top >= zone.top - 0.5 &&
              r.bottom <= zone.bottom + 0.5,
          }
        }),
      )
      // 11 top-bar controls + 2 stepper buttons, 16 pads, 13 × 16 steps, 12 × (name + M + 2 knobs), 1–3 panel knobs.
      expect(controls.length).toBeGreaterThan(280)
      const small = controls.filter((c) => c.width < MIN_TARGET - 0.01 || c.height < MIN_TARGET - 0.01)
      expect(small, 'controls under 32 px').toEqual([])
      expect(controls.filter((c) => !c.inside).map((c) => c.name), 'clipped controls').toEqual([])
    })

    test('top-bar controls do not overlap or cut off their contents', async ({ page }) => {
      await open(page)
      const boxes = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[data-zone="top-bar"] [data-control]')].map((el) => {
          const r = el.getBoundingClientRect()
          return { name: el.dataset.control!, left: r.left, right: r.right, cut: el.scrollWidth - el.clientWidth }
        }),
      )
      expect(boxes).toHaveLength(11)
      for (let i = 1; i < boxes.length; i++) {
        expect(boxes[i].left, `${boxes[i].name} overlaps ${boxes[i - 1].name}`).toBeGreaterThanOrEqual(boxes[i - 1].right)
      }
      expect(boxes.filter((b) => b.cut > 0).map((b) => b.name), 'cut-off controls').toEqual([])
    })

    test('every color token the rows use is defined', async ({ page }) => {
      await open(page)
      const missing = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[style*="--row-color"]')].flatMap((el) => {
          const token = el.style.getPropertyValue('--row-color').match(/var\((--[\w-]+)\)/)![1]
          return getComputedStyle(el).getPropertyValue(token).trim() === '' ? [token] : []
        }),
      )
      expect(missing).toEqual([])
    })

    test('all 16 steps of every row line up in one band per row', async ({ page }) => {
      await open(page)
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll('[data-row]')].map((row) => {
          const steps = [...row.querySelectorAll('[data-step]')].map((s) => s.getBoundingClientRect())
          return { count: steps.length, tops: new Set(steps.map((s) => Math.round(s.top))).size }
        }),
      )
      expect(rows).toHaveLength(13)
      for (const r of rows) expect(r).toEqual({ count: 16, tops: 1 })
    })

    test('loads the self-hosted fonts', async ({ page }) => {
      await open(page)
      const loaded = await loadedFonts(page)
      expect(loaded).toEqual(FONTS)
    })
  })
}

test('fonts still render offline after one visit', async ({ page, context }) => {
  await open(page)
  // First visit installs the service worker and precaches the app, fonts included.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await page.reload()
  await page.locator('[data-zone="step-grid"]').waitFor()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  const loaded = await loadedFonts(page)
  expect(loaded).toEqual(FONTS)
})
