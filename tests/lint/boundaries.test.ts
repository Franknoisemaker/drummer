// Proves the AD-2 layer rules in eslint.config.js: forbidden imports fail lint, allowed ones pass.
import { ESLint } from 'eslint'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../..', import.meta.url))
const eslint = new ESLint({ cwd: root })

const BOUNDARY_RULES = new Set(['boundaries/dependencies', 'boundaries/no-unknown-files', 'no-restricted-imports'])

/** Lints `code` as if it were a file at `filePath` (relative to the repo root) and returns the boundary errors. */
async function boundaryErrors(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath: `${root}${filePath}` })
  return result.messages.filter((m) => m.severity === 2 && m.ruleId && BOUNDARY_RULES.has(m.ruleId))
}

describe('layer boundaries (AD-2)', () => {
  // The first lint loads the parsers and plugins; do it once outside the per-test timeout.
  beforeAll(async () => {
    await eslint.lintText('', { filePath: `${root}src/domain/probe.ts` })
    await eslint.lintText('<p>x</p>\n', { filePath: `${root}src/ui/App.svelte` })
  }, 120_000)

  it.each([
    ['src/main.ts', './ui/App.svelte'],
    ['src/main.ts', './store'],
    ['src/main.ts', './engine'],
    ['src/main.ts', './platform'],
    ['src/ui/probe.ts', '../store'],
    ['src/ui/probe.ts', '../engine'],
    ['src/ui/probe.ts', '../platform'],
    ['src/ui/probe.ts', 'svelte'],
    ['src/store/probe.ts', '../domain'],
    ['src/store/probe.ts', '../platform'],
    ['src/engine/probe.ts', '../domain'],
  ])('allows %s to import %s', async (file, spec) => {
    expect(await boundaryErrors(file, `import '${spec}'\n`)).toEqual([])
  })

  it.each([
    ['src/engine/probe.ts', '../store', 'boundaries/dependencies'],
    ['src/engine/probe.ts', '../ui/App.svelte', 'boundaries/dependencies'],
    ['src/engine/probe.ts', '../platform', 'boundaries/dependencies'],
    ['src/engine/probe.ts', 'svelte', 'no-restricted-imports'],
    ['src/engine/probe.ts', 'svelte/store', 'no-restricted-imports'],
    ['src/domain/probe.ts', '../store', 'boundaries/dependencies'],
    ['src/domain/probe.ts', '../engine', 'boundaries/dependencies'],
    ['src/domain/probe.ts', '../platform', 'boundaries/dependencies'],
    ['src/domain/probe.ts', '../ui/App.svelte', 'boundaries/dependencies'],
    ['src/domain/probe.ts', 'svelte', 'no-restricted-imports'],
    ['src/store/probe.ts', '../ui/App.svelte', 'boundaries/dependencies'],
    ['src/store/probe.ts', '../engine', 'boundaries/dependencies'],
    ['src/platform/probe.ts', '../domain', 'boundaries/dependencies'],
    ['src/ui/probe.ts', '../domain', 'boundaries/dependencies'],
    ['src/ui/probe.ts', '../main', 'boundaries/dependencies'],
    ['src/main.ts', './domain', 'boundaries/dependencies'],
    ['src/platform/probe.ts', '../store', 'boundaries/dependencies'],
    ['src/platform/probe.ts', '../engine', 'boundaries/dependencies'],
    ['src/platform/probe.ts', '../ui/App.svelte', 'boundaries/dependencies'],
    ['src/store/probe.ts', '../main', 'boundaries/dependencies'],
    ['src/engine/probe.ts', '../main', 'boundaries/dependencies'],
    ['src/platform/probe.ts', '../main', 'boundaries/dependencies'],
    ['src/domain/probe.ts', '../main', 'boundaries/dependencies'],
    ['src/foo/probe.ts', '../ui/App.svelte', 'boundaries/no-unknown-files'],
  ])('rejects %s importing %s (%s)', async (file, spec, ruleId) => {
    const errors = await boundaryErrors(file, `import '${spec}'\n`)
    expect(errors.map((e) => e.ruleId)).toContain(ruleId)
  })

  it('applies the layer rules inside .svelte components', async () => {
    const errors = await boundaryErrors('src/ui/App.svelte', `<script lang="ts">import '../domain'</script>\n`)
    expect(errors.map((e) => e.ruleId)).toContain('boundaries/dependencies')
    // The first .svelte lint starts the type-aware Svelte parser, which can take longer than 5 s.
  }, 60_000)
})
