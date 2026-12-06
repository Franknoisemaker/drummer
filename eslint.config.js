// ESLint flat config.
// Layer boundaries (AD-2) are enforced by eslint-plugin-boundaries:
//   main     -> ui, store, engine, platform
//   ui       -> store, engine, platform
//   store    -> domain, platform
//   engine   -> domain
//   domain   -> (nothing in the app)
//   platform -> (nothing in the app)
// Nothing imports `ui` or `main.ts`. `engine` and `domain` must not import `svelte`.
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import boundaries from 'eslint-plugin-boundaries'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'
import ts from 'typescript-eslint'
import svelteConfig from './svelte.config.js'

const LAYERS = ['domain', 'store', 'engine', 'platform', 'ui']

/** Allowed layer -> layer imports (AD-2). Anything not listed is disallowed. */
const ALLOWED = {
  main: ['ui', 'store', 'engine', 'platform'],
  ui: ['store', 'engine', 'platform'],
  store: ['domain', 'platform'],
  engine: ['domain'],
  domain: [],
  platform: [],
}

const NO_SVELTE = {
  paths: [{ name: 'svelte', message: 'engine and domain must not import svelte (AD-2).' }],
  patterns: [{ group: ['svelte/*'], message: 'engine and domain must not import svelte (AD-2).' }],
}

const HEX = String.raw`/#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![0-9a-z_-])/i`
const HEX_SELECTORS = [
  `Literal[value=${HEX}]`,
  `TemplateElement[value.raw=${HEX}]`,
  `SvelteLiteral[value=${HEX}]`,
  `SvelteText[value=${HEX}]`,
]
const HEX_MESSAGE = 'Use a design token from src/ui/theme.css instead of a hex color (AD-15).'

export default defineConfig(
  { ignores: ['dist/', 'dev-dist/', 'coverage/', 'node_modules/', '_bmad/', '_bmad-output/', 'docs/', '.claude/'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  {
    // App code runs in the browser only.
    files: ['src/**'],
    languageOptions: { globals: globals.browser },
  },
  {
    // Config files and tests run in Node.
    files: ['*.{js,ts}', 'tests/**'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: ['.svelte'],
        parser: ts.parser,
        svelteConfig,
      },
    },
  },
  {
    files: ['src/**/*.{ts,js,svelte}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        node: { extensions: ['.ts', '.js', '.svelte', '.json'] },
      },
      // The five layers are folder elements.
      'boundaries/elements': LAYERS.map((layer) => ({ type: layer, pattern: `src/${layer}`, partialMatch: false })),
      // Element descriptors are always folders in boundaries 7, so the composition root is a
      // file descriptor: exactly src/main.ts, nothing else in src/.
      'boundaries/files': [{ pattern: 'src/main.ts', category: 'main' }],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: Object.entries(ALLOWED)
            .filter(([, targets]) => targets.length > 0)
            .map(([from, targets]) => ({
              from: from === 'main' ? { file: { categories: 'main' } } : { element: { type: from } },
              allow: { to: { element: { types: targets } } },
            })),
          // Also check imports of local files outside the layers (e.g. ../main), so default disallow applies.
          checkUnknownLocals: true,
        },
      ],
      // Every file under src/ must be in one of the five layers or be src/main.ts.
      'boundaries/no-unknown-files': 'error',
    },
  },
  {
    // Design tokens (AD-15, UX-DR1): colors come from src/ui/theme.css only. Hex color literals are
    // rejected in app code: JS/TS strings and templates, and Svelte attribute values and text.
    files: ['src/**/*.{ts,js,svelte}'],
    rules: {
      'no-restricted-syntax': ['error', ...HEX_SELECTORS.map((selector) => ({ selector, message: HEX_MESSAGE }))],
    },
  },
  {
    files: ['src/engine/**/*.{ts,js}', 'src/domain/**/*.{ts,js}'],
    rules: {
      'no-restricted-imports': ['error', NO_SVELTE],
    },
  },
)
