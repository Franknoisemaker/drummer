---
title: 'Story 1.2 — See the drum machine with the classic grooves loaded'
type: 'feature'
created: '2026-12-05'
status: 'done'
baseline_commit: '73cd7dfd307326b788387f794ae24861427dc3cc'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/specs/spec-techno-drum-machine/sounds.md'
  - '{project-root}/_bmad-output/specs/spec-techno-drum-machine/grooves.md'
  - '{project-root}/_bmad-output/specs/spec-techno-drum-machine/layout.md'
  - '{project-root}/docs/ui-design/drummer_design_system.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The app shows only "DRUMMER". A beginner has to see the whole machine, with grooves already on the pads, before pressing anything, and later stories need the domain model, the sound registry and the store to build on.

**Approach:** Add the domain model (types, sound registry, 12 grooves, first-launch project), the project store with `dispatch`, the design tokens, and a static main screen that draws every zone from the Stitch design using the first-launch project. Nothing plays or reacts to input yet.

## Boundaries & Constraints

**Always:**
- Layers per AD-2 (lint already enforces them). Only `main.ts` creates the store and passes it to `App` (AD-19).
- `Pattern`: per `SoundId`, 16 booleans for the steps plus `level`, `decay` and deep knobs (0–1). Also a 16-boolean `accent` lane and `length` (1–16, default 16). `Project`: `patterns` (16), `tempo` (int BPM), `swing` (int %), `accent` (0–1), `mute` per `SoundId`, `focusedSound`, `playingPad` (0-based). Plain JSON-safe data, no classes. `Take` and `SavedProject` are not added here.
- `sounds.ts` is the single registry: 12 ids in row order (`kick` … `cowbell`), uppercase name, color token name, deep knobs `{key, label, low, high}` per `sounds.md`, defaults for every knob including `level`/`decay`, and `chokes: { 'closed-hat': 'open-hat' }`. Other code takes ids, order and knobs from here.
- `grooves.ts`: 12 entries `{ name, pattern, tempo, swing }`. Start from the Stitch `GROOVE_LIBRARY` (names, BPMs, kick/clap/hat/accent steps; Stitch steps are 1-based, store them 0-based). Where Stitch and `grooves.md` differ, follow `grooves.md` (e.g. pad 1 has open hats on the off-beats, pad 2 adds a rimshot pattern, pad 8 RUMBLE has long distorted kick decay plus ghost kicks). Detroit tempos 120–135 with swing 54–62, Berlin 130–150 with swing 50–53. Pad 12 ≥ 140 BPM.
- `createFirstLaunchProject()`: grooves on pads 0–11, empty pads 12–15 (no steps, default knobs), tempo and swing from groove 0, nothing muted, `accent` 0.5, `focusedSound` `kick`, `playingPad` 0.
- Store `src/store/project.svelte.ts`: `createProjectStore(initial)` holding `$state.raw`, `dispatch(action)`, and `getProject()` returning a deeply frozen plain object. Actions live in `src/domain/actions/` as pure `(project, args) => project`; this story adds only `focusSound`.
- Tokens: every color, font, spacing, radius and motion value from the design system goes in `src/ui/theme.css` `@theme`. Fonts are self-hosted through `@fontsource/space-grotesk`, `@fontsource/instrument-sans` and `@fontsource/space-mono` so they work offline. Lint (`no-restricted-syntax` or equivalent) rejects hex color literals in `src/**/*.{ts,svelte}`; `theme.css` is the only place for them.
- Screen at 1440×900 and 1180×820: no scrolling; zones as in `layout.md`/UX-DR8–10, UX-DR13 and UX-DR15; touch targets ≥ 32 px; copy per UX-DR16 (spec labels win: "straight … shuffle").
- Controls from later stories are drawn in their resting state: PLAY, REC, PLAY TAKE (dim), `BAR 000/256` (dim), EXPORT (dim), the TEMPO/SWING/ACCENT knobs, the LENGTH stepper, EMPTY GRID, GROOVES, M/LVL/DCY per row, the status line reading READY, and the choke bracket.

- Owner decision: the spec stays whole, so tests must leave nothing to chance. Every Acceptance Criterion has an automated check: component tests for content, and a real-browser check at both viewports for no scrolling and target sizes.

**Never:**
- No audio, no click or drag handling, no persistence, no groove picker, no portrait overlay. No Roland names.
- Never copy code from the Stitch `code.html` files; they are a visual reference only.

</frozen-after-approval>

## Code Map

- `src/main.ts` -- mounts `ui/App.svelte`. Add store creation here and pass the store as a prop.
- `src/{domain,store,ui}/index.ts` -- `export {}` placeholders; delete them once real modules exist (lint `no-unknown-files` still requires every `src/` file to sit in a layer folder).
- `src/ui/app.css` -- holds a placeholder `@theme`; replace it with an import of `theme.css`.
- `eslint.config.js` -- boundaries via `boundaries/dependencies` and a `boundaries/files` main descriptor (see Story 1.1 notes). Add the hex-literal rule here.
- `tests/lint/boundaries.test.ts` -- pattern for testing lint rules through `ESLint.lintText`. Reuse it for the hex rule.
- `docs/ui-design/drummer_main_sequencer/code.html` -- Stitch desktop mock. `GROOVE_LIBRARY` is at about line 429, and the per-sound defaults on lines 415–426 are a usable starting point for knob values (they use 0–100; divide by 100).
- `docs/ui-design/drummer_ipad_landscape/code.html` -- the 1180×820 reference.

## Tasks & Acceptance

**Execution:**
- [x] `src/domain/types.ts` -- `SoundId`, `Pattern`, `Project` and `Action` types.
- [x] `src/domain/sounds.ts` -- the registry above.
- [x] `src/domain/grooves.ts` -- the 12 grooves, with full rows and knob values per `grooves.md`.
- [x] `src/domain/first-launch.ts` -- `createFirstLaunchProject()` and an `emptyPattern()` helper.
- [x] `src/domain/actions/focus-sound.ts` (+ `index.ts`) -- the pure `focusSound`.
- [x] `src/store/project.svelte.ts` -- the store.
- [x] `src/ui/theme.css` -- `@theme` tokens and `@fontsource` imports.
- [x] `src/ui/App.svelte` + zone components (`TopBar`, `PatternPads`, `StatusLine`, `StepGrid`, `SoundRow`, `SoundPanel`, `Knob`) -- render from the store. `Knob` is display-only for now (value arc, label, end labels; sizes mini, standard and large); Story 1.6 adds dragging.
- [x] `eslint.config.js` -- the hex-literal rule.
- [x] `tests/domain/*.test.ts` -- registry integrity (12 unique ids in row order, 1–3 deep knobs each, every knob has a default in 0–1, every color token exists); grooves (12 entries, tempo ranges, at least one step each, 0-based indexes < 16); `createFirstLaunchProject`; `focusSound` purity (returns a new object, leaves the input untouched); `getProject()` frozen.
- [x] `tests/ui/main-screen.test.ts` -- render `App` with the first-launch store (Vitest + `@testing-library/svelte`, jsdom) and assert: the top-bar controls in UX-DR8 order with their labels; 16 pads with dots on 01–12 and 01 playing; 12 rows in registry order plus ACCENT; pad 1's on-steps and accents match `grooves[0]`; the KICK row is tinted; the panel shows KICK with TUNE/ATTACK/DRIVE and no LVL/DCY; the end labels come from the registry; the choke bracket and the READY status line are present.
- [x] `tests/e2e/layout.spec.ts` + `playwright.config.ts` -- Playwright (Chromium) against `vite preview`: at 1440×900 and 1180×820, `scrollWidth/scrollHeight` do not exceed the viewport, no zone is clipped, and every button and step is at least 32×32 px. Script `test:e2e`; CI runs it after the build (install Chromium in CI).
- [x] `tests/lint/hex-colors.test.ts` -- a hex literal in a `.svelte` and a `.ts` file under `src/ui` fails lint; `theme.css` is not linted.

**Acceptance Criteria:**
- Given a fresh load at 1440×900, when the screen renders, then all zones appear without scrolling: pads 01–12 have the has-steps dot, 01 is solid (playing), the KICK row is tinted, the panel shows KICK with TUNE, ATTACK and DRIVE, pad 1's steps and accents show in the grid, and the status line reads READY.
- Given a 1180×820 viewport, when it renders, then nothing scrolls or clips and every control is at least 32 px.
- Given the deployed app offline after one visit, when it reopens, then the fonts still render.

## Implementation Notes

- AD-2 lets neither `ui` nor `main.ts` import `domain`. They get domain data (registry, ranges, grooves, `createFirstLaunchProject`, actions, types) from `src/store/index.ts`, which re-exports it from `src/domain/index.ts`. The data is still defined only in `domain`; the store is just the doorway the lint rules allow.
- The `src/domain/index.ts` and `src/store/index.ts` placeholders are now real barrels. They are kept because they are also what the boundary tests resolve `'../domain'` and `'../store'` against. `src/ui/index.ts` is deleted, and the boundary tests now import `../ui/App.svelte`. The `engine` and `platform` placeholders stay until those layers get modules.
- `dispatch(action, args)`: actions are `(project, args) => project` (`Action<Args>`), so the store takes the action and its args. The store deep-freezes each new project; `getProject()` returns it.
- `Pattern` keeps per-sound data in `tracks: Record<SoundId, { steps, level, decay, knobs }>`. `domain/globals.ts` holds the Tempo/Swing/Accent/Length ranges and end labels. `domain/pattern.ts` holds `emptyPattern` (re-exported by `first-launch.ts`) and is separate so `grooves.ts` and `first-launch.ts` do not import each other. `LEVEL_KNOB`/`DECAY_KNOB` in `sounds.ts` give the row knobs their labels (LVL/DCY, "quiet … loud", "short … long").
- Grooves: Stitch steps converted to 0-based, with the `grooves.md` changes (pad 1 open hats on the off-beats, pad 2 rimshot pattern, pad 6 16th hats and accented claps, pad 7 closed-hat 16ths, pad 8 RUMBLE kick decay 0.9 and drive 0.8 with unaccented ghost kicks on 2/7/10/15, pad 12 open-hat roll at 145 BPM). The owner approves them by listening in Story 1.4.
- Theme: `@theme static`, because Tailwind otherwise drops variables that no class uses, and the sound colors are only reached through `var(--color-<token>)`. Tailwind's default palette is cleared (`--color-*: initial`). Fonts use the latin subsets of the `@fontsource` packages, and `woff2` is in the workbox `globPatterns` so they are precached.
- Hex rule: `no-restricted-syntax` on `Literal`, `TemplateElement`, `SvelteLiteral` and `SvelteText`, which covers Svelte attributes, style directives, arbitrary classes and `<style>` blocks. CSS files are not linted.
- Layout (UX-DR15): the app frame is a size container. The pad column width, zone gaps, top-bar gaps and the grid's label column scale with `cqw` through `clamp()`. Grid rows share the zone height equally. There are no breakpoints. The 1180 px top bar has about 7 px to spare; the e2e overlap check guards it.
- Row colors are set as a `--row-color` custom property per row, and Tailwind token classes read it (`bg-(--row-color)`), so no color value appears in components.
- e2e: Playwright 1.65 has no bundled Chromium for macOS 13, so local runs use `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` (installed Google Chrome). CI installs Playwright's Chromium. Instrument Sans has no text on the main screen yet, so the font check loads each family explicitly through `document.fonts.load`. The offline check also uses the service worker cache.

## Spec Change Log

## Review Triage Log

| # | Layer | Finding | Verdict | Evidence / route |
|---|---|---|---|---|
| 1 | blind | RUMBLE has closed and open hat on step 10 (choked instantly) | medium | `grooves.ts` RUMBLE: closed-hat [2,6,10,13,14], open-hat [10]. patch + test |
| 2 | blind | No test that the UI follows a dispatch | medium | Store reactivity through closure unproven; later stories depend on it. patch |
| 3 | verif | Top-bar and row knob values never asserted | medium | Only panel knob values tested; swapped mappings would pass. patch |
| 4 | verif | Mute display never asserted | medium | Inverted `muted` would pass all tests. patch |
| 5 | blind | Knob aria-label always percent; mini knobs announced twice | low | `Knob.svelte:66` `aria-label="{label} {percent}%"`, plus sr-only text. patch |
| 6 | blind | LENGTH aria-labels not uppercase | low | `TopBar.svelte:82,91`. patch |
| 7 | blind | Sound name is the page's only h1 | low | `SoundPanel.svelte:25`. Trivial heading fix. patch |
| 8 | blind, edge | `test:e2e` can run against a stale `dist` | medium | `playwright.config.ts` webServer runs preview only. patch |
| 9 | blind | Leftover `emptyPattern` re-export in first-launch.ts | low | Trivial deletion. patch |
| 10 | blind | Enabled buttons with no handlers | low | Spec requires resting, non-interactive controls; disabling would change the Stitch look. Rejected. |
| 11 | blind, edge | Hex rule ignores .css files, rgb()/hsl()/named colors, flags `#add` | low | Real but unlikely; the fix adds a new checker. Rejected. |
| 12 | blind | GROOVES/SOUNDS module data is mutable | low | Only read today; first-launch clones. Rejected (revisit with the groove picker in Story 2.x). |
| 13 | blind, edge | deepFreeze early exit; dispatch freezes caller objects | low | Store contents are always deep-frozen, and actions build new objects. Rejected. |
| 14 | blind | CI keeps no e2e artifacts or browser cache; retries hide flakes | low | Convenience only. Rejected. |
| 15 | blind, edge | Fallbacks/no guards for unknown focusedSound or out-of-range playingPad | false | Both are only set by domain code (first launch, `focusSound` typed by `SoundId`); no path produces invalid values. |
| 16 | edge | Knob with NaN value | false | All values come from typed domain data in 0–1; no NaN source. |
| 17 | edge | Steps array shorter than 16 | false | `emptyPattern`/grooves always build 16; grooves test asserts it. |
| 18 | edge | GROOVES count not checked in first-launch | false | Grooves test asserts exactly 12. |
| 19 | edge | e2e helpers throw unhelpfully on null zone/regex miss; knob-color tokens unchecked | low | Test diagnostics only; row-color check covers the same tokens. Rejected. |

## Verification

**Commands:**
- `npm run lint && npm run check && npm test && npm run build && npm run test:e2e` -- expected: all exit 0.

**Manual checks:**
- `npm run dev`: at 1440×900 and 1180×820 in a desktop browser, compare against the Stitch mocks; no scrollbars.
- Owner: after deploy, check the iPad home-screen app shows the full machine in landscape.

- 2026-12-06: first CI run failed the 1180 top-bar overlap check (Linux font metrics ~2.5 px wider; local slack was ~7 px). Top-bar gap now scales `clamp(4px, 1.923cqw - 17.3px, 12px)`: ~5 px at 1180 (24.5 px slack), ~10 px at 1440 (unchanged). Lint tests warm up the Svelte parser in `beforeAll` to stop cold-start timeouts.
- 2026-12-06: owner checked the deployed screen in a desktop browser (~1890 px wide): all zones visible, no scrolling. iPad check deferred until sound arrives.
