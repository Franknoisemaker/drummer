---
review: currency / reality check
target: ARCHITECTURE-SPINE.md (updated 2026-12-01)
reviewer: independent (currency lens)
date: 2026-12-01
method: npm registry (`npm view`), create-vite@9.4.0 tarball inspected, `gh api .../releases/latest`, platform knowledge for iPad Safari APIs
---

# Currency review: drummer architecture spine

## Verdict

**The pinned stack is current and every listed pair is compatible (checked live today).** The spine still has some unchecked claims:
- AD-2 promises lint enforcement, but no lint toolchain is named.
- Four platform assumptions are asserted without being tested against iPad Safari or vite-plugin-pwa behaviour: `orientation: landscape`, PWA `autoUpdate` "on next launch", Web Share after an export render, and IndexedDB durability in a Safari tab.

## 1. Version and compatibility verification (registry, 2026-12-01)

| Package | Spine | Latest today | Peer / engine check | Result |
|---|---|---|---|---|
| vite | 8.4 | 8.4.0 | node `^20.19 \|\| >=22.12` | OK |
| svelte | 5.59 | 5.59.2 | node >=18 | OK |
| @sveltejs/vite-plugin-svelte | 7.3 | 7.3.2 | vite `^8`, svelte `^5.46.4`; node `^20.19 \|\| ^22.12 \|\| >=24` | OK with svelte 5.59 |
| typescript | 6.0.3 (pinned) | 7.0.2 latest | see below | Pin is correct |
| svelte-check | 4.7 | 4.7.9 | typescript `^5 \|\| ^6`, svelte `^4 \|\| ^5` | OK with TS 6.0.3; TS 7 is rejected, as the spine says |
| tailwindcss / @tailwindcss/vite | 4.3 | 4.3.5 / 4.3.5 | vite `^5.2 \|\| ^6 \|\| ^7 \|\| ^8` | OK |
| vite-plugin-pwa | 2.0 | 2.0.0 (2026-10-03) | vite `^3…^8`; workbox-build/window `^7.4.1` (bundled deps); node >=20.19 | OK. Vite 8 support arrived in 1.3.0. 2.0's only breaking change is the `@vite-pwa/assets-generator` ^2 peer. |
| vitest | 5.1 | 5.1.2 | vite `^6.4 \|\| ^7 \|\| ^8`; node `^22.12 \|\| ^24 \|\| >=26`; @types/node `^22 \|\| >=24` | OK. Vitest is the strictest Node constraint; see finding 7. |
| create-vite | (template) | 9.4.0 | n/a | see §2 |
| GitHub Actions | checkout v7, setup-node v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5 | v7.0.1, v7.1.0, v6.0.0, v5.0.0, v5.0.1 | n/a | All current majors |

**TypeScript pin.** svelte-check is not the only reason to pin TypeScript. **typescript-eslint 8.74.0 peers `typescript >=4.8.4 <6.1.0`**, so any lint setup (finding 1) also blocks TS 7. The spine should:
- list typescript-eslint as a second reason for the pin
- pin TypeScript with `~6.0.3` (tilde, which is what the template uses) rather than `^6`, so a future 6.1 can't break typescript-eslint

## 2. create-vite `svelte-ts` template, live defaults (create-vite 9.4.0)

The `package.json` devDependencies are:
- `vite ^8.4.0`
- `svelte ^5.59.1`
- `@sveltejs/vite-plugin-svelte ^7.3.1`
- `svelte-check ^4.7.8`
- `typescript ~6.0.3`
- `@tsconfig/svelte ^5.0.9`
- `@types/node ^26.6.6`

Scripts: `check` = `svelte-check --tsconfig ./tsconfig.app.json && tsc -p tsconfig.node.json`.

The template uses a split tsconfig (`tsconfig.json` with references to `tsconfig.app.json` and `tsconfig.node.json`), `svelte.config.js` is empty, and `vite.config.ts` loads only `svelte()`.

- **No conflict with the spine.** The template already pins `typescript ~6.0.3` and svelte-check 4.7.x, which matches the spine exactly.
- The template ships **no** ESLint, Vitest, Tailwind or PWA. Every one of those is added by hand, so the spine (or the first story) should list the exact install set. See finding 1.
- `tsconfig.app.json` sets `types: ["svelte", "vite/client"]`. To type-check tests, either add `vitest/globals` or import from `vitest` explicitly. Also put `test` config in `vite.config.ts` via `/// <reference types="vitest/config" />`, or use a separate `vitest.config.ts`. Store tests that run runes in `.svelte.ts` need the svelte plugin active in Vitest (it is, if Vitest reuses `vite.config.ts`).
- `@types/node ^26` satisfies Vitest's `>=24` peer.
- CI should run `npm run check` together with the tests. AD-16 says only "tests and a build".

## 3. Findings

### F1. AD-2 says "lint config enforces import boundaries", but no linter is named (High)

The template ships no ESLint, and the Stack table has none. Without named tools, a build agent will either skip enforcement or pick something ad hoc.

**Fix.** Add to the Stack table:
- `eslint 10.16`
- `typescript-eslint 8.74` (TS `<6.1`, compatible with 6.0.3)
- `eslint-plugin-svelte 3.24`
- `eslint-plugin-boundaries 7.4`

Then add one line to AD-2:
- Element types: `domain`, `store`, `engine`, `platform` and `ui`, one per `src/*` directory.
- `boundaries/element-types` allows exactly the diagram's arrows.
- `boundaries/external` (or `no-restricted-imports`) forbids `svelte` / `svelte/*` in `domain` and `engine`.

The plugin resolves imports through `eslint-import-resolver-node`, so configure `.ts` and `.svelte.ts` extensions, or add `eslint-import-resolver-typescript`.

A dependency-free alternative is the built-in `no-restricted-imports` with one `files:` override per layer. Also possible: `dependency-cruiser 18.9` run as a CI step. Pick one and name it. Run lint in CI (AD-16).

### F2. `orientation: landscape` in the manifest is not honoured on iPad (Medium)

iPadOS Safari and home-screen web apps ignore the manifest `orientation` member, and iPadOS doesn't support `screen.orientation.lock()` for web apps. AD-1 reads as though landscape is guaranteed.

**Fix.** Keep the manifest field, which Chromium installs honour. Also add a rule to AD-1/CAP-8: in portrait, the UI shows a "rotate to landscape" overlay (CSS `@media (orientation: portrait)`) instead of a broken layout.

### F3. AD-16 "auto-updates, activates on next launch with no prompt" conflicts with vite-plugin-pwa `registerType: 'autoUpdate'` (Medium)

`autoUpdate` sets `skipWaiting` and `clientsClaim`. The registration helper then **reloads the open page as soon as the new SW takes control**. That is mid-session, possibly while the user is playing or recording a take, which is not "on next launch".

**Fix.** Choose one:
- (a) `registerType: 'prompt'`, never render a prompt, and leave `skipWaiting` off. The waiting SW activates once all clients close, which is a true next launch. iPad home-screen apps can stay suspended for a long time, so updates may lag.
- (b) `autoUpdate` with `injectRegister: false`, and register manually without the reload.

State the chosen mechanism in AD-16. Note that the autosave (~1 s debounce) only reduces data loss from an unexpected reload. It does not prevent the reload.

### F4. Web Share with files after an `OfflineAudioContext` render will fail the user-activation check (Medium)

`navigator.share({ files })` with `navigator.canShare` works in iPadOS Safari 15+ and in home-screen apps. It requires **transient user activation**, which expires during a multi-second `await offlineCtx.startRendering()`. The call then throws `NotAllowedError`.

**Fix.** Write the flow into AD-10 or the platform rule:
1. The Export tap renders.
2. A "Share" (iPad) or "Download" (desktop) button appears.
3. A second tap calls `share()` or triggers the download with a `File([...], 'name.wav', { type: 'audio/wav' })`.

Always fall back to the `<a download>` Blob URL when `canShare({files})` is false. Desktop Chromium on Linux, and Firefox, lack file share.

### F5. Export memory on A12-era iPads is unbounded at the worst case (Medium)

The worst case is 256 bars at 60 BPM, about 17 minutes. At 48 kHz stereo that is about 390 MB of float32 render buffer, plus about 49k scheduled hits × several AudioNodes created before `startRendering()`. Safari can kill the tab, losing in-memory state.

**Fix.** Add to AD-10:
- Render in chunks: one `OfflineAudioContext` per N bars, with a voice tail overlap.
- Stream the chunks into the 24-bit WAV encoder.
- Alternatively, cap the export length and say so in the spec.

Test the worst case on the target iPad.

### F6. Audio unlock and silent mode need named mechanisms; IndexedDB durability in a Safari tab (Low–Medium)

`AudioContext.resume()` inside a `click`/`touchend` handler works on iPadOS. AD-13 should also cover:
- **Interruptions.** The context can enter the WebKit-specific `"interrupted"` state (or `suspended`) after backgrounding, a call or Siri. Listen for `statechange` and re-resume on the next tap. Show the "audio blocked" status from Consistency Conventions.
- **Silent / mute.** Name the workaround. Set `navigator.audioSession.type = 'playback'` (Audio Session API, Safari 16.4+/iPadOS 17). On older iPadOS, fall back to looping a silent `<audio>` element. Most current iPads have no hardware switch, so the case is mute from Control Center.
- **IndexedDB.** Home-screen web apps are exempt from WebKit's 7-day script-writable-storage eviction. Laptop **Safari tabs are not**: the project disappears after 7 days without a visit. Call `navigator.storage.persist()` (Safari 17+, Chromium) at first launch, and state in AD-12 or Deferred that laptop-Safari-tab data is best effort.
- **Minimum iPadOS.** The spine names no minimum iPadOS. Add one, e.g. iPadOS 17, since the audio-session and persistence behaviour depend on it.

### F7. Node version: the spine says ≥22.12, but Vitest 5 excludes some versions (Low)

Vitest 5.1.2 requires `^22.12 || ^24 || >=26`, so Node 23 and 25 fail. Vite 8 also allows 20.19, which Vitest does not.

**Fix.** Change the Stack row to "Node 22.12+ or 24 LTS (not 23/25)". Add `.nvmrc` / `engines`, and set `node-version: 24` (or `22`) explicitly in `actions/setup-node@v7`.

## 4. What was verified as correct (no action)

- Svelte 5 runes in `.svelte.ts` modules (store layer) are supported by svelte 5.59 and vite-plugin-svelte 7.3.
- Tailwind v4 `@theme` in CSS with `@tailwindcss/vite` works with Vite 8 (AD-15).
- `OfflineAudioContext` (unprefixed since Safari 14.1) accepts `sampleRate: 48000`. Sharing voice code through `BaseAudioContext` is sound. Note that WAV 24-bit encoding is hand-written, since there is no native encoder; that is fine.
- IndexedDB works in iPad home-screen apps, with storage separate from Safari tabs. The spine already defers sync for that reason.
- Web MIDI is unavailable on iPadOS Safari, so the MIDI deferral is correct.
- GitHub Pages with Vite `base: '/<repo>/'`: vite-plugin-pwa derives SW scope and `start_url` from `base`. Check that the manifest `scope` and `start_url` resolve to `/<repo>/`.
- The decision log records the registry checks (2026-11-28) and the Actions check (2026-12-01), and corrects its own earlier mistakes (TS 7, vitest 4).
