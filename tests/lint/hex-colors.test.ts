// Proves the design-token rule in eslint.config.js (AD-15, UX-DR1): hex color literals fail lint in
// app code (.ts and .svelte under src/), while src/ui/theme.css, the one home of the hex values, is not linted.
import { ESLint } from 'eslint'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../..', import.meta.url))
const eslint = new ESLint({ cwd: root })

/** Lints `code` as if it were the file at `filePath` and returns the hex-rule errors. */
async function hexErrors(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath: `${root}${filePath}` })
  const fatal = result.messages.filter((m) => m.fatal)
  expect(fatal, 'parse errors').toEqual([])
  return result.messages.filter((m) => m.severity === 2 && m.ruleId === 'no-restricted-syntax')
}

// Svelte files are type-aware, so probes reuse the path of an existing component.
const SVELTE = 'src/ui/App.svelte'
const TS = 'src/ui/probe.ts'

describe('hex color rule (AD-15)', () => {
  // Warm up both parsers once (the type-aware Svelte parser is slow to start) outside the per-test timeout.
  beforeAll(async () => {
    await eslint.lintText('', { filePath: `${root}${TS}` })
    await eslint.lintText('<p>x</p>\n', { filePath: `${root}${SVELTE}` })
  }, 120_000)

  it.each([
    ['a .ts string', TS, "export const c = '#e8553d'\n"],
    ['a .ts template literal', TS, 'export const c = `color: #FFF`\n'],
    ['a short .ts hex', 'src/store/probe.ts', "export const c = '#fff'\n"],
    ['a .svelte script string', SVELTE, `<script lang="ts">const c = '#abc'</script>\n<p>{c}</p>\n`],
    ['a .svelte style attribute', SVELTE, '<div style="color: #ff0000">x</div>\n'],
    ['a .svelte style directive', SVELTE, '<div style:color="#EDEDED">x</div>\n'],
    ['a .svelte arbitrary class', SVELTE, '<div class="bg-[#123456]">x</div>\n'],
    ['a .svelte <style> block', SVELTE, '<p>x</p>\n<style>p { color: #fff; }</style>\n'],
  ])('rejects %s', async (_, file, code) => {
    expect(await hexErrors(file, code)).toHaveLength(1)
  })

  it.each([
    ['a token class', SVELTE, '<div class="bg-surface-panel text-(--row-color)">x</div>\n'],
    ['a var() color', SVELTE, '<div style:color="var(--color-kick)">x</div>\n'],
    ['a # that is not a color', TS, "export const a = 'PATTERN #1'\nexport const b = '#add-button'\n"],
  ])('allows %s', async (_, file, code) => {
    expect(await hexErrors(file, code)).toEqual([])
  })

  it('does not lint theme.css, the one place for hex values', async () => {
    const [result] = await eslint.lintText(':root { --color-kick: #e8553d; }\n', {
      filePath: `${root}src/ui/theme.css`,
      warnIgnored: true,
    })
    expect(result.errorCount).toBe(0)
    expect(result.messages.map((m) => m.message).join()).toMatch(/ignored/i)
  })
})
