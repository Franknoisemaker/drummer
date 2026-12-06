---
title: 'Story 1.1 — Installable app skeleton live on GitHub Pages'
type: 'feature'
created: '2026-12-05'
status: 'done'
baseline_commit: 'ad5710f2847c5378e50686457a67f3ca5ac943e4'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-drummer-2026-11-28/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The repo has only planning docs. Later stories need a project that builds, lint-enforces the layer rules and deploys automatically, so each one can be tried on the laptop and installed on the iPad.

**Approach:** Scaffold the Vite svelte-ts template with the pinned stack, add the five layer folders and a boundaries lint, and add a GitHub Actions pipeline that runs lint → svelte-check → Vitest → build and then deploys to GitHub Pages at `/drummer/`. The page is a dark screen that says DRUMMER and installs as a standalone PWA.

## Boundaries & Constraints

**Always:**
- Pinned versions: vite ~8.4, svelte ~5.59, typescript ~6.0.3, svelte-check ~4.7, tailwindcss + @tailwindcss/vite ~4.3, vite-plugin-pwa ~2.0, vitest ~5.1, eslint ~10.16, typescript-eslint ~8.74, eslint-plugin-svelte ~3.24, eslint-plugin-boundaries ~7.4. `.nvmrc` = `24`.
- Allowed imports (AD-2): main→ui/store/engine/platform; ui→store/engine/platform; store→domain/platform; engine→domain; domain→nothing in the app; platform→nothing in the app. Nothing imports `ui` or `main.ts`. `engine` and `domain` must not import `svelte`.
- Vite `base: '/drummer/'`. The manifest `scope` and `start_url` resolve to `/drummer/`.
- vite-plugin-pwa: `registerType: 'prompt'`, no prompt UI, no `skipWaiting`/`clientsClaim`. Manifest: `name` "DRUMMER", `short_name` "DRUMMER", `display: 'standalone'`, `orientation: 'landscape'`, `background_color` and `theme_color` `#121214`, 192 px, 512 px and maskable icons, and an `apple-touch-icon` (180 px).
- App icon (owner decision): a 4×4 pad grid on `#121214` with one pad lit in the Kick row color, drawn as SVG and rendered to the PNG sizes.
- CI deploys only when all four checks pass. Actions: checkout@v7, setup-node@v7 (`node-version-file: .nvmrc`, npm cache), configure-pages@v6, upload-pages-artifact@v5 (`dist`), deploy-pages@v5. Permissions: `pages: write`, `id-token: write`, `contents: read`.

**Never:**
- No app logic, domain types, store, audio or grid UI. Those belong to Stories 1.2 and later.
- No update prompt UI, no `skipWaiting`, no samples, no Roland names.
- Never copy code from the Stitch `code.html` files.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Allowed import | `src/store/x.ts` imports `src/domain/y.ts` | `npm run lint` passes | N/A |
| Forbidden engine import | `src/engine/*` imports `src/store`, `src/ui` or `svelte` | lint fails with a boundaries error | test asserts the error |
| Forbidden domain import | `src/domain/*` imports any other app layer | lint fails | test asserts the error |
| Failing check on push | any of lint/check/test/build fails | no deploy job runs | job shows the failure |

</frozen-after-approval>

## Code Map

- Repo root has only `_bmad/`, `_bmad-output/`, `docs/`, `.claude/` and `.gitignore` (ignores `.DS_Store`, `.env*`, `.claude/settings.local.json`). No `package.json` or `src/` yet. Keep these and extend `.gitignore` (`node_modules`, `dist`, `dev-dist`, `coverage`).
- `docs/ui-design/drummer_design_system.md` gives the canvas `#121214`, Space Grotesk for labels and the Kick row color. Use it only for the icon and placeholder page. The full theme is Story 1.2.
- GitHub: `gh` is logged in as the repo owner; `gh api repos/Franknoisemaker/drummer/pages` returns 404 (Pages is off).
- Local Node is 22.15 (no Node 24 installed); every pinned package's engine range allows 22.12+, so local commands run on 22. CI uses 24.
- Checked on npm on 2026-12-05: all peer ranges are compatible (typescript-eslint requires TS <6.1, svelte-check accepts TS 6).
- Remote operations (enabling Pages, pushing) are done by the orchestrator after review, not by the implementer. Implement everything else, including the workflow file.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `vite.config.ts`, `tsconfig*.json`, `svelte.config.js`, `index.html`, `src/main.ts`, `src/App.svelte` -- scaffold `npm create vite@latest -- --template svelte-ts` in the scratchpad, copy it in, pin the versions, remove the demo assets and counter. Scripts: `dev`, `build`, `preview`, `lint` (`eslint .`), `check` (`svelte-check`), `test` (`vitest run`) -- starting point fixed by the architecture.
- [x] `src/{domain,store,engine,platform,ui}/index.ts` -- an empty placeholder module per layer (`export {}`), so the folders exist and are tracked.
- [x] `src/ui/App.svelte` + `src/ui/app.css` -- full-viewport `#121214` page with centered "DRUMMER" (Tailwind via `@tailwindcss/vite`, `@import "tailwindcss"`); `main.ts` mounts it -- the visible smoke test.
- [x] `eslint.config.js` -- flat config: typescript-eslint, eslint-plugin-svelte, and eslint-plugin-boundaries with the element types `main`, `domain`, `store`, `engine`, `platform` and `ui`, `boundaries/element-types` set to default `disallow` with the allow list above, plus `boundaries/external` (or `no-restricted-imports`) blocking `svelte` in `engine`/`domain` -- AD-2.
- [x] `tests/lint/boundaries.test.ts` -- uses the ESLint Node API (`lintText` with a `filePath` inside each layer) to prove the forbidden imports in the matrix produce errors and that an allowed import gives none.
- [x] `vite.config.ts` -- `base`, the svelte, tailwind and PWA plugins, and a Vitest `test` block.
- [x] `public/` icons -- the pad-grid icon (SVG source, PNGs via `@vite-pwa/assets-generator` or a one-off script): `pwa-192x192.png`, `pwa-512x512.png`, `maskable-512x512.png`, `apple-touch-icon-180x180.png`, `favicon.svg`; link the apple-touch-icon and `theme-color` in `index.html`.
- [x] `.nvmrc`, `.gitignore` -- Node 24; build output ignores.
- [x] `.github/workflows/deploy.yml` -- on push to `main` and `workflow_dispatch`; one `build` job running `npm ci`, lint, check, test, build and upload, then a `deploy` job (`needs: build`, environment `github-pages`); `concurrency: pages`.
- [x] GitHub Pages -- enable it with Actions as the source: `gh api -X POST repos/Franknoisemaker/drummer/pages -f build_type=workflow` (the default `GITHUB_TOKEN` can't do this through `enablement: true`).

**Acceptance Criteria:**
- Given a clean clone on Node 22.12+ or 24, when `npm ci && npm run lint && npm run check && npm test && npm run build` runs, then every command exits 0 and `dist/` contains `manifest.webmanifest` and `sw.js`.
- Given a push to `main`, when the workflow finishes, then https://franknoisemaker.github.io/drummer/ serves the dark DRUMMER page and its manifest.
- Given iPad Safari 17+, when the user taps Share → Add to Home Screen, then the installed icon opens DRUMMER without the Safari UI.

## Implementation Notes

- eslint-plugin-boundaries 7.4 deprecates `boundaries/element-types` and `boundaries/external` (they emit deprecation warnings). The config uses their replacement, `boundaries/dependencies` (default `disallow`, one allow policy per layer), plus `no-restricted-imports` blocking `svelte` and `svelte/*` in `src/engine/**` and `src/domain/**`. `boundaries/no-unknown-files` rejects files under `src/` outside the layers.
- v7 element descriptors are folders only (`mode: 'file'` is deprecated), so the five layers are folder elements and the composition root is a file descriptor (`boundaries/files`: `src/main.ts`, category `main`). The main policy selects `from: { file: { categories: 'main' } }`, and `checkUnknownLocals: true` makes imports of `main.ts` fall under default `disallow`. Any other file in `src/` outside the layers is reported by `boundaries/no-unknown-files`. Node globals apply only to root config files and `tests/**`; `src/**` gets browser globals.
- `import/resolver` node with `.ts/.js/.svelte/.json` extensions so extensionless layer imports resolve.
- Icons: `public/favicon.svg` is the source; `npm run icons` (`@vite-pwa/assets-generator`, `pwa-assets.config.ts`, custom preset with no padding and the spec file names) renders the committed PNGs. The grid stays inside the maskable safe zone.
- vite-plugin-pwa prompt mode still ships workbox's standard `SKIP_WAITING` message listener in `sw.js`; nothing posts that message, so a new version activates only on the next launch.
- Space Grotesk is not loaded yet (system sans fallback); fonts and the full `@theme` are Story 1.2.
- Enabling Pages (`gh api -X POST .../pages -f build_type=workflow`) and pushing are left to the orchestrator (Code Map).

## Spec Change Log

## Review Triage Log

| # | Layer | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | blind, edge, verif | `main` element (`pattern: 'src'`) swallows any unlisted `src/` folder; `no-unknown-files` never fires | medium | Two reviewers linted `src/foo/x.ts`: classified as main, may import `../ui`. Breaks AD-2. patch |
| 2 | blind, edge, verif | Boundary tests miss main→domain, platform→X, X→main, no-unknown-files and `.svelte` files | medium | Confirmed by reading the test probe list; deleting rules leaves tests green. patch |
| 3 | blind, verif | Built bundle (manifest, base path, sw.js) not checked in CI | medium | No dist assertion in workflow; wrong `base` would deploy. patch |
| 4 | blind | `globals.node` applied to browser code in `src/**` | low | Config applies node globals to all files. Trivial scoping. patch |
| 5 | blind | No `timeout-minutes` on jobs | low | Direct one-line addition. patch |
| 6 | blind | `/* Bundler mode */` comment over `module: nodenext` | low | Misleading comment; trivial. patch |
| 7 | blind | PNG icons and lockfile missing from diff | false | Excluded from the review diff on purpose (binary/lockfile); files exist in `public/` and repo root and will be committed. |
| 8 | blind | Space Grotesk not loaded | low | Real, but fonts and theme are Story 1.2 per epic plan; rejected (no everyday harm in a placeholder page). |
| 9 | blind | No `pull_request` trigger | low | Owner works directly on `main`; no PR flow. Rejected. |
| 10 | blind | `engines >=22.12` vs `.nvmrc 24` | false | Intended: Code Map says local runs on Node 22.12+, CI on 24. |
| 11 | blind, edge | Waiting SW may never activate while iPad app is suspended | false | `registerType: 'prompt'` without skipWaiting is AD-16 as decided; behaviour is the intended "next real launch" model. |
| 12 | edge | `h-dvh` unsupported before Safari 15.4 | false | Minimum target is iPadOS 17 (NFR7), which supports `dvh`. |
| 13 | edge | Pages not enabled before first push → failed deploy | false | Enabling Pages is ordered before the push in the release step (Code Map: orchestrator does remote ops). |
| 14 | edge | Allowed-import cases could pass vacuously if resolution fails | false | Verification reviewer showed `main`→`../domain` is rejected by boundaries, proving targets resolve and are classified. |

## Verification

**Commands:**
- `npm run lint && npm run check && npm test && npm run build` -- expected: all exit 0
- `grep -E '"display": ?"standalone"' dist/manifest.webmanifest && grep -q '/drummer/' dist/manifest.webmanifest` -- expected: both match
- `gh run list --workflow deploy.yml --limit 1` -- expected: conclusion `success`
- `curl -sI https://franknoisemaker.github.io/drummer/` -- expected: HTTP 200

**Manual checks:**
- Owner: open the URL in desktop Chrome and Safari, then Add to Home Screen on the iPad (10th gen); the app opens standalone on a dark DRUMMER screen.

- 2026-12-05: Pages enabled (build_type workflow), pushed ba93242, deploy run succeeded; owner confirmed the iPad home-screen install opens standalone on the DRUMMER page.
