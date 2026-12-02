---
name: 'drummer'
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: 'functional core / imperative shell, unidirectional data flow'
scope: 'Whole app: installable web drum machine for laptop + iPad landscape'
status: final
created: '2026-11-28'
updated: '2026-12-01'
binds: [CAP-1, CAP-2, CAP-3, CAP-4, CAP-5, CAP-6, CAP-7, CAP-8, CAP-9]
sources: [../../../specs/spec-techno-drum-machine/SPEC.md]
companions:
  - ../../../specs/spec-techno-drum-machine/SPEC.md
  - ../../../specs/spec-techno-drum-machine/layout.md
  - ../../../specs/spec-techno-drum-machine/sounds.md
  - ../../../specs/spec-techno-drum-machine/grooves.md
  - ../../../specs/spec-techno-drum-machine/audio-engine.md
  - ../../../../docs/ui-design/drummer_design_system.md
---

# Architecture Spine — drummer

## Design Paradigm

**Functional core, imperative shell, with one-way data flow.** The core is pure TypeScript: the data model, the actions that change it, hit planning, the groove data and save-file upgrades. Around it is a shell:
- a reactive **store** that holds the one live project
- an **audio engine** that owns time and sound
- **platform** adapters
- the **UI** in Svelte

All of these are wired together in exactly one place: `src/main.ts`.

| Layer | Directory | Holds |
|---|---|---|
| Domain (core) | `src/domain/` | Types, sound registry, pure actions, `planHits`, grooves, save-file upgrades. No Svelte, no Web Audio, no browser APIs. |
| Store | `src/store/` | The single live project (`$state.raw`), the action dispatcher, autosave |
| Engine | `src/engine/` | Plain TypeScript using Web Audio: clock and scheduler, voices, mix bus, offline export render |
| Platform | `src/platform/` | IndexedDB, audio unlock and the audio session, share/download, service worker, storage persistence |
| UI | `src/ui/` | Svelte components. Draws the store and the engine's clock, and dispatches actions. |
| Composition root | `src/main.ts` | Creates the store, the engine and platform. Connects engine events to store actions. Mounts the UI. |

## Invariants & Rules

```mermaid
graph LR
  main[main.ts] --> ui[ui]
  main --> store[store]
  main --> engine[engine]
  main --> platform[platform]
  ui --> store
  ui --> engine
  ui --> platform
  store --> domain[domain]
  store --> platform
  engine --> domain
```

Only the arrows shown are allowed. Nothing imports `ui` or `main.ts`. `domain` imports nothing from the app.

### AD-1 — Installable single-codebase web app [ADOPTED]

- **Binds:** all, CAP-8
- **Prevents:** a native or wrapper split, and features that work on one device only
- **Rule:**
  - One Vite + Svelte PWA with display `standalone`.
  - Every feature works in current desktop Chromium/Safari and in iPad Safari 17+ as a home-screen app. APIs missing there (e.g. Web MIDI) are out of scope.
  - iPadOS ignores manifest orientation, so portrait shows a visible "rotate to landscape" overlay.

### AD-2 — Layer boundaries, enforced by lint

- **Binds:** all
- **Prevents:** audio timing coupled to UI rendering, and logic duplicated across layers
- **Rule:**
  - Imports follow the diagram above.
  - `engine` never imports `store`, `ui` or `svelte`. It receives a read-only `getProject(): Project` and talks back only through typed events.
  - `eslint-plugin-boundaries` encodes the allowed arrows, and CI fails on any violation.

### AD-3 — One project store, changed only through named actions

- **Binds:** all
- **Prevents:** a screen value and the played value disagreeing, and two owners of one field
- **Rule:**
  - Exactly one `Project` lives in `store` as `$state.raw`, replaced on every change and never mutated in place.
  - It changes only by dispatching a named pure domain action (`src/domain/actions/`). Examples:
    - `toggleStep`, `setKnob`, `setTempo`, `setSwing`, `setAccent`, `setLength`, `toggleMute`, `focusSound`
    - `queuePattern`, `commitSwitch`
    - `loadGroove`, `emptyGrid`
    - `commitTake`
  - Components and the engine never assign to project fields directly.
  - `getProject()` returns the current frozen plain object.

### AD-4 — The engine owns time

- **Binds:** CAP-3, CAP-5, CAP-6, CAP-7, CAP-9
- **Prevents:** drift from UI timers or background-tab throttling, and a display that runs ahead of the sound
- **Rule:**
  - Hits are scheduled on `AudioContext.currentTime`, with about 100 ms of lookahead.
  - The lookahead tick is driven by a dedicated Worker timer. Nothing that makes sound is triggered by `setTimeout`, `setInterval` or `requestAnimationFrame` on the main thread.
  - The engine publishes clock positions `{ step, bar, at }`, where `at` is audio time. The UI displays the latest one with `at ≤ currentTime − outputLatency`.
  - The Stitch prototypes' timing code is never reused.

### AD-5 — The engine reads live and writes only through events

- **Binds:** CAP-4, CAP-6, CAP-7
- **Prevents:** a stale copy of the project in the engine, and the engine changing the project
- **Rule:**
  - On each scheduling pass, the engine calls `getProject()` and uses `planHits` (AD-17).
  - Hits already scheduled are never moved or cancelled. A change applies from the first step not yet scheduled.
  - At each downbeat it is about to schedule, the engine picks the next pad, from `queuedPad` or the take, and emits `patternStarted { bar, pad, at }`. Its only private state is that bar-to-pad decision.
  - `main.ts` turns the event into `commitSwitch`.

### AD-6 — Data ownership: per pad vs project-wide

- **Binds:** CAP-2 to CAP-7
- **Prevents:** two units storing the same setting at different levels, and edits landing on the wrong pad
- **Rule:**
  - **Each pad (`Pattern`) stores:**
    - steps and an accent lane, 16 each
    - `length` (1–16)
    - per sound: Level, Decay and deep-knob values
  - **The project stores:** Tempo, Swing, Accent amount, Mute per sound, `focusedSound`, `playingPad`, and the committed take.
  - `queuedPad` and the transport state are transient: held in the store, never saved.
  - Only `commitSwitch` changes `playingPad`.
  - Edits target `playingPad` at the moment of dispatch. A drag or turn locks onto its pad on pointer-down and keeps writing to that pad until pointer-up.
  - A new `queuePattern` replaces a pending one.
  - `loadGroove` replaces the playing pad with the groove's pattern and also sets Tempo and Swing.
  - `emptyGrid` clears the playing pad's steps and accent only.

### AD-7 — Take = a list of pattern switches, live-linked

- **Binds:** CAP-7, CAP-9
- **Prevents:** a take stored as a frozen copy in one place and a reference in another, takes that record knob moves, and lost takes
- **Rule:**
  - `Take = { lengthBars ≤ 256, switches: { bar, pad }[] }`, and `switches[0]` is always `{ bar: 0, pad }`.
  - A switch is recorded only when the pad changes.
  - Playback reads the pads' current contents and the current project settings.
  - Tempo, Swing, Mute and knob moves are never recorded.
  - A pad referenced by the committed take shows a visible marker.

### AD-8 — One sound registry

- **Binds:** CAP-3, CAP-4
- **Prevents:** UI and engine disagreeing about sounds, knobs, labels or defaults
- **Rule:**
  - `src/domain/sounds.ts` is the only definition of the 12 `SoundId`s in row order, as in `sounds.md`. For each sound it holds:
    - its color token
    - its deep knobs (key, label, end labels)
    - every knob's default normalized value, including Level and Decay
  - It also holds the choke relation (the closed hat chokes the open hat).
  - Per-sound data is keyed by `SoundId`, never by row index.
  - Changing an id or knob key requires a `schemaVersion` bump and an upgrade step.

### AD-9 — Normalized knob values

- **Binds:** CAP-4, CAP-5
- **Prevents:** UI and engine using different units or ranges
- **Rule:**
  - Sound knobs and Accent amount are stored as numbers from 0 to 1.
  - Mapping to Hz, ms or dB, including curves and the `sounds.md` ranges (e.g. Kick Decay 40 ms–2 s), lives only in the engine's parameter tables.
  - Tempo is stored as whole BPM (60–200, default 128), Swing as a whole percent (50–75, default 50), and length as whole steps (1–16).

### AD-10 — Deterministic synthesis, one code path for playback and export

- **Binds:** CAP-3, CAP-4, CAP-9
- **Prevents:** an export that sounds different from playback, and running out of memory on iPad
- **Rule:**
  - **Synthesis:**
    - All 12 sounds are built from native AudioNodes, with no samples.
    - Voice and mix code takes a `BaseAudioContext` and gets all rates from `ctx.sampleRate`.
    - Noise is seeded per hit from `(soundId, bar, step)`.
  - **Voices:**
    - Each sound plays one voice at a time: a new hit or a preview cuts the previous one with a 2–5 ms fade.
    - Preview ignores Mute and is never recorded or exported.
  - **Export:**
    - Export deep-freezes the project and take, then renders from that snapshot.
    - It renders in chunks of 32 bars, each with 2 s of pre-roll that is thrown away, and streams the result into a 48 kHz, 24-bit stereo WAV Blob.
    - The length is `lengthBars` × 16 steps plus a 2 s tail.

### AD-11 — Fixed output chain

- **Binds:** CAP-4, CAP-9
- **Prevents:** different units adding gain in different places, which causes clipping
- **Rule:** Each voice goes Drive → Level → Mute → mix bus. Accent adds about +3–4 dB plus brightness inside the voice. The master chain is a soft clipper, then a brickwall limiter at −1 dBFS, then the destination. No other gain stage is allowed.

### AD-12 — Saving: one versioned document, autosaved

- **Binds:** CAP-1
- **Prevents:** data spread across several stores, and old saves breaking after an update
- **Rule:**
  - An explicit `SavedProject` type (the `Project` without transient state) is written as one IndexedDB record about 1 s after any change, with `schemaVersion`.
  - Loading runs the upgrade steps in `src/domain/migrations/` in order.
  - **First-launch project:**
    - the 12 grooves on pads 1–12, with pads 13–16 empty
    - pad 1's Tempo and Swing
    - nothing muted, Accent at its default, Kick focused
  - There is no Save button and no list of projects.

### AD-13 — Audio unlock and the iPad audio session

- **Binds:** CAP-1, CAP-8
- **Prevents:** silence on iPad, and some code paths starting audio while others can't
- **Rule:**
  - Only `platform/audio` creates or resumes the `AudioContext`. Every tap handler that can make sound calls `unlockAudio()` first.
  - It sets `navigator.audioSession.type = 'playback'`, falling back to a silent `<audio>` loop, so the silent switch doesn't mute the app.
  - It resumes from `interrupted` or `suspended` on the next tap.
  - Hints for blocked audio, the silent switch and Bluetooth latency appear in one visible status line.

### AD-14 — No hidden input paths, visible automatic behaviour [ADOPTED]

- **Binds:** all
- **Prevents:** functions reachable only through shortcuts, and automatic behaviour the user can't see
- **Rule:**
  - No keyboard shortcuts, long-press, double-click, right-click or modifier-key behaviour.
  - Every action comes from exactly one visible control. Standard keyboard focus and activation of visible controls is allowed.
  - Every automatic behaviour has a visible cue:
    - the choke link line
    - the pad dot showing it has steps
    - the queued-pad blink
    - the take marker
    - dimmed steps beyond the pattern length

### AD-15 — Design tokens come from Stitch

- **Binds:** CAP-8, all UI
- **Prevents:** colors, fonts and spacing drifting from the approved design
- **Rule:**
  - The tokens in `docs/ui-design/drummer_design_system.md` are defined once, as Tailwind v4 `@theme` in `src/ui/theme.css`.
  - Components use token classes only. A lint rule rejects raw hex values in components.
  - Stitch `code.html` files are a visual reference, not code to copy.
  - Where the spec's labels differ from the design-system text, the spec wins. There are no Roland names anywhere.

### AD-16 — Build and release [ADOPTED]

- **Binds:** CAP-8
- **Prevents:** a broken install path, deploys that differ from builds, and the app reloading in the middle of a performance
- **Rule:**
  - Every push to `main` runs lint, `svelte-check`, Vitest and the build, then deploys to public GitHub Pages.
  - Vite `base` equals the Pages path (`/<repo>/`).
  - `vite-plugin-pwa` uses `registerType: 'prompt'`, with no prompt shown and no `skipWaiting`, so a new version activates on the next launch.
  - The Node version is pinned in `.nvmrc` and in `setup-node`.

### AD-17 — Bar and step timing

- **Binds:** CAP-3, CAP-5, CAP-6, CAP-7, CAP-9
- **Prevents:** the clock, the recorder and the exporter each counting time differently
- **Rule:**
  - **A bar is always 16 steps.** One step lasts `60 / (4 × Tempo)` s.
  - **Short pads:** a pad of length L plays its step `barStep mod L` and restarts at every downbeat. Steps beyond L are kept, but they are dimmed, can't be toggled, and are not played.
  - **Swing** delays odd-numbered steps (counted from the start of the bar, 0-based) by `(2 × Swing% − 1) × stepDuration`.
  - **`planHits`:** one pure function, `planHits(project, take | null, fromStep, toStep)` in `domain`, is the only source of hit times and pads. Both the live clock and the export use it.
  - **Pattern switches:**
    - A switch locks in when the engine schedules step 0 of a bar.
    - A pad queued after that waits for the following downbeat.

### AD-18 — Transport and take state machine

- **Binds:** CAP-6, CAP-7, CAP-9
- **Prevents:** controls that mean different things in different states, and recordings that get lost or have no clear start or end
- **Rule:**
  - States: `stopped`, `playingPattern`, `recording`, `playingTake`. Each state change comes from one visible control (see the diagram below).
  - **Recording:**
    - Pressing REC starts recording at the next downbeat, starting playback if needed, with `switches[0] = { 0, playingPad }`.
    - Pressing STOP or reaching 256 bars ends the recording at the last completed bar.
    - `commitTake` replaces the old take only if at least one bar was completed.
  - **PLAY TAKE** plays the take from bar 0 and stops at its end. It is disabled when there's no take.
  - **Pad presses** queue a switch while playing a pattern or recording. While stopped they select the pad immediately. While playing the take they are ignored.
  - **EXPORT:**
    - It is disabled while recording or when there's no take.
    - The first tap renders, with visible progress.
    - The button then becomes SAVE WAV, which shares the file (`navigator.share`) or falls back to a download.

```mermaid
stateDiagram-v2
  [*] --> stopped
  stopped --> playingPattern: PLAY
  playingPattern --> stopped: STOP
  stopped --> recording: REC
  playingPattern --> recording: REC (next downbeat)
  recording --> stopped: STOP / 256 bars
  stopped --> playingTake: PLAY TAKE
  playingTake --> stopped: STOP / end of take
```

### AD-19 — Composition root

- **Binds:** all
- **Prevents:** engine events wired up twice or not at all
- **Rule:** `src/main.ts` is the only module that creates the store, the engine and platform, and the only place that subscribes engine events (`patternStarted`, `transportStopped`) to store actions.

### AD-20 — Save safety

- **Binds:** CAP-1
- **Prevents:** losing the user's only project
- **Rule:**
  - On startup, request `navigator.storage.persist()`.
  - Keep the previous good record next to the current one.
  - **If the saved record can't be read:**
    - Copy it to a backup key first.
    - Load the previous good record, or the first-launch project if there isn't one.
    - Show a visible status message.
    - Never overwrite the unreadable record.
  - **If the record has a newer `schemaVersion`** than the code understands, open read-only and show a "reload" status message.
  - A single-writer lock (Web Locks) stops two tabs from autosaving over each other.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Sound ids | kebab-case, as in Stitch: `kick`, `snare`, `clap`, `rimshot`, `closed-hat`, `open-hat`, `low-tom`, `mid-tom`, `high-tom`, `crash`, `ride`, `cowbell` |
| Indexes | Pads, steps and bars are 0-based internally. The UI formats them for display (`01`–`16`, `BAR 007/256`). |
| Actions / events | Actions are verb-first camelCase (`toggleStep`). Engine events are past tense (`patternStarted`). |
| Files | Svelte components in `PascalCase.svelte`; everything else `kebab-case.ts`; runes modules `*.svelte.ts` |
| Input controls | One shared Knob component and one Fader component handle pointer drags for mouse and touch (vertical drag changes the value) and expose the same props. Faders replace knobs only on the per-row controls on touch devices. |
| Layout fit | One fixed-layout grid scaled to the viewport, using CSS container units between the 1180×820 and 1440×900 references. No scrolling, no reflow into different zones. |
| Errors | Failures the user must know about show in the visible status line, never only in the console |
| Tests | Vitest. Unit tests for domain actions, `planHits` and migrations. Scheduler tests use an injected fake clock. |
| Copy | UI labels uppercase; knob end labels lowercase, from the registry |

## Stack

| Name | Version |
| --- | --- |
| Node.js | 24 LTS (or ≥22.12; Vitest 5 rejects 23 and 25) |
| Vite (`create-vite` 9.4 `svelte-ts` template) | 8.4 |
| Svelte | 5.59 |
| @sveltejs/vite-plugin-svelte | 7.3 |
| TypeScript | ~6.0.3 (svelte-check and typescript-eslint don't support 7) |
| svelte-check | 4.7 |
| Tailwind CSS + @tailwindcss/vite | 4.3 |
| vite-plugin-pwa | 2.0 |
| Vitest | 5.1 |
| ESLint / typescript-eslint / eslint-plugin-svelte / eslint-plugin-boundaries | 10.16 / 8.74 / 3.24 / 7.4 |
| GitHub Actions: checkout / setup-node / configure-pages / upload-pages-artifact / deploy-pages | v7 / v7 / v6 / v5 / v5 |

## Structural Seed

```text
src/
  main.ts             # composition root (AD-19)
  domain/
    types.ts          # Project, Pattern, Take, SavedProject
    sounds.ts         # registry: ids, knobs, defaults, choke (AD-8)
    plan-hits.ts      # the only source of hit timing (AD-17)
    grooves.ts        # 12 grooves: {pattern, tempo, swing}
    actions/          # pure actions (AD-3)
    migrations/       # schemaVersion upgrades (AD-12)
  store/project.svelte.ts
  engine/
    clock.ts + tick.worker.ts   # lookahead scheduler (AD-4)
    voices/           # one file per sound family
    mix.ts            # output chain (AD-11)
    render.ts         # chunked offline WAV export (AD-10)
  platform/           # idb.ts, audio.ts, share.ts, pwa.ts, persist.ts
  ui/                 # theme.css, Knob, Fader, zones
.github/workflows/deploy.yml
.nvmrc
```

```mermaid
erDiagram
  PROJECT ||--|{ PATTERN : "16 pads"
  PROJECT ||--o| TAKE : "0 or 1"
  PROJECT ||--|{ SOUND_MUTE : "keyed by SoundId"
  PATTERN ||--|{ SOUND_SETTINGS : "keyed by SoundId"
  PATTERN ||--|{ STEP_ROW : "12 sounds + accent"
  TAKE ||--|{ SWITCH : "bar, pad"
```

```mermaid
graph LR
  dev[push to main] --> ci[GitHub Actions: lint, check, test, build]
  ci --> pages[GitHub Pages, HTTPS, public]
  pages --> laptop[Laptop browser]
  pages --> ipad[iPad home-screen app]
  ipad --> idb[(IndexedDB per install)]
  laptop --> idb2[(IndexedDB per browser)]
```

## Capability → Architecture Map

| Capability | Lives in | Governed by |
| --- | --- | --- |
| CAP-1 first launch + resume | domain/grooves, store, platform | AD-12, AD-13, AD-20 |
| CAP-2 empty grid, groove picker | domain/actions, ui | AD-3, AD-6 |
| CAP-3 step grid + accent | domain, engine/clock, ui | AD-3, AD-4, AD-8, AD-17 |
| CAP-4 row controls + sound panel | domain/sounds, engine/voices, ui | AD-6, AD-8, AD-9, AD-10, AD-11 |
| CAP-5 global controls | store, engine/clock | AD-4, AD-6, AD-9, AD-17 |
| CAP-6 pattern pads, switch on next bar | engine/clock, store, main.ts | AD-5, AD-17, AD-18, AD-19 |
| CAP-7 record and play a take | domain/actions, engine | AD-7, AD-18 |
| CAP-8 laptop + iPad | ui, platform, deploy | AD-1, AD-13, AD-15, AD-16 |
| CAP-9 WAV export | engine/render, platform/share | AD-10, AD-11, AD-18 |

## Open Questions

- **New visible UI not yet in the spec or Stitch:**
  - PLAY TAKE button
  - EXPORT turning into SAVE WAV
  - the take marker on pads
  - the rotate-to-landscape overlay
  - the status line
  - dimmed steps beyond the pattern length

  These go into `layout.md` and a Stitch prompt before the UI stories start.
- **The GitHub repo name, which sets Vite `base`.** The owner creates the remote before the deploy story.

## Deferred

- **AudioWorklet synthesis.** Revisit if an A12-era iPad can't handle 12 voices with Drive on.
- **MIDI clock out.** AD-4's single clock keeps it possible later.
- **Multiple projects, project file save/load, and sync between devices.** One project per install in v1. A WAV export is the song's backup.
- **iPad portrait use and phone.** Out of scope in the spec.
- **Automated audio-output tests** (Vitest browser mode). For now, audio is checked by listening on real devices.
- **Exact sound-design curves per knob.** These are owned by the engine parameter tables, inside the bounds of AD-9.
- **Telemetry, accounts, translation.** None in v1.
